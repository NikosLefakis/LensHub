<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit; // Τερματισμός του προκαταρκτικού αιτήματος
}

// Στοιχεία σύνδεσης στη βάση δεδομένων
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "testing";

// Δημιουργία σύνδεσης
$conn = new mysqli($servername, $username, $password, $dbname);

// Έλεγχος σύνδεσης
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Connection failed: " . $conn->connect_error]);
    exit;
}

// Ανάγνωση δεδομένων από το αίτημα
$data = json_decode(file_get_contents("php://input"), true);

// Έλεγχος αν υπάρχει το EquipmentID
if (empty($data['equipmentId'])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Missing required field: equipmentId"]);
    exit;
}

// Ανάθεση τιμών
$equipmentId = $data['equipmentId'];
$dateAdded = date('Y-m-d H:i:s');

// Εισαγωγή στο πίνακα items_for_trade
$sql = "INSERT INTO items_for_trade (EquipmentID, DateAdded) VALUES (?, ?)";
$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to prepare statement: " . $conn->error]);
    exit;
}

$stmt->bind_param("is", $equipmentId, $dateAdded);

if ($stmt->execute()) {
    http_response_code(201);
    echo json_encode(["success" => true, "message" => "Item added to trade successfully"]);
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to execute query: " . $stmt->error]);
}

// Κλείσιμο σύνδεσης
$stmt->close();
$conn->close();
?>
