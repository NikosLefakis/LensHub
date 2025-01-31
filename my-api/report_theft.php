<?php
// Set headers for CORS and JSON response
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    // Handle preflight CORS requests
    http_response_code(200);
    exit;
}

// Database connection details
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "testing";

// Establish database connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check if the connection was successful
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database connection failed: " . $conn->connect_error]);
    exit;
}

// Decode the incoming JSON payload
$data = json_decode(file_get_contents("php://input"), true);

// Check if all required fields are present
$requiredFields = ['serialNumber', 'reportLocation', 'incidentDescription', 'userId'];
foreach ($requiredFields as $field) {
    if (empty($data[$field])) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Missing required field: $field"]);
        exit;
    }
}

// Assign values from the JSON payload
$serialNumber = $data['serialNumber'];
$reportLocation = $data['reportLocation'];
$incidentDescription = $data['incidentDescription'];
$userId = $data['userId'];
$reportDate = date('Y-m-d H:i:s'); // Current timestamp

// Step 1: Fetch EquipmentID and CategoryID using the serialNumber
$fetchQuery = "SELECT EquipmentID, CategoryID FROM equipment WHERE SerialNumber = ?";
$stmtFetch = $conn->prepare($fetchQuery);

if (!$stmtFetch) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to prepare fetch statement: " . $conn->error]);
    exit;
}

$stmtFetch->bind_param("s", $serialNumber);
$stmtFetch->execute();
$result = $stmtFetch->get_result();

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();
    $equipmentId = $row['EquipmentID'];
    $categoryId = $row['CategoryID'];
} else {
    http_response_code(404);
    echo json_encode(["success" => false, "message" => "Serial number not found in database"]);
    $stmtFetch->close();
    $conn->close();
    exit;
}
$stmtFetch->close();

// Step 2: Check if a report for this serialNumber already exists
$checkQuery = "SELECT * FROM theftreport WHERE SerialNumber = ?";
$stmtCheck = $conn->prepare($checkQuery);

if (!$stmtCheck) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to prepare check statement: " . $conn->error]);
    exit;
}

$stmtCheck->bind_param("s", $serialNumber);
$stmtCheck->execute();
$checkResult = $stmtCheck->get_result();

if ($checkResult->num_rows > 0) {
    http_response_code(409); // Conflict
    echo json_encode(["success" => false, "message" => "A report already exists for this serial number"]);
    $stmtCheck->close();
    $conn->close();
    exit;
}
$stmtCheck->close();

// Step 3: Insert the theft report
$insertQuery = "INSERT INTO theftreport (EquipmentID, SerialNumber, ReportLocation, IncidentDescription, UserID, CategoryID, ReportDate) 
                VALUES (?, ?, ?, ?, ?, ?, ?)";
$stmtInsert = $conn->prepare($insertQuery);

if (!$stmtInsert) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to prepare insert statement: " . $conn->error]);
    exit;
}

$stmtInsert->bind_param("issssis", $equipmentId, $serialNumber, $reportLocation, $incidentDescription, $userId, $categoryId, $reportDate);

if ($stmtInsert->execute()) {
    http_response_code(201);
    echo json_encode(["success" => true, "message" => "Theft report submitted successfully"]);
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Error executing insert query: " . $stmtInsert->error]);
}

// Close all resources
$stmtInsert->close();
$conn->close();
?>
