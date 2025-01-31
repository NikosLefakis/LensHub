<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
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

// Έλεγχος για τα απαραίτητα πεδία
if (empty($data['equipmentId']) || empty($data['rentalPrice'])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Missing required fields: equipmentId or rentalPrice"]);
    exit;
}

// Ανάθεση τιμών
$equipmentId = $data['equipmentId'];
$rentalPrice = $data['rentalPrice'];
$dateAdded = date('Y-m-d H:i:s');

// Εισαγωγή στο πίνακα items_for_rent
$sql = "INSERT INTO items_for_rent (EquipmentID, RentalPrice, DateAdded) VALUES (?, ?, ?)";
$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to prepare statement: " . $conn->error]);
    exit;
}

$stmt->bind_param("ids", $equipmentId, $rentalPrice, $dateAdded);

if ($stmt->execute()) {
    http_response_code(201);
    echo json_encode(["success" => true, "message" => "Item added to rent successfully"]);
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to execute query: " . $stmt->error]);
}

// Κλείσιμο σύνδεσης
$stmt->close();
$conn->close();
?>
