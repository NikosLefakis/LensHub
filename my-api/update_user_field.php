<?php
// Προσθήκη CORS Headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

// Αν πρόκειται για OPTIONS request (preflight), επιστρέφουμε HTTP 200 και τερματίζουμε
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Σύνδεση με τη βάση δεδομένων
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "testing";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit();
}

// Λήψη δεδομένων από το request
$data = json_decode(file_get_contents("php://input"), true);

$email = $data['email'] ?? null;
$field = $data['field'] ?? null;
$value = $data['value'] ?? null;

// Έλεγχος αν όλα τα πεδία υπάρχουν
if (!$email || !$field || $value === null) {
    echo json_encode(["success" => false, "message" => "Missing required fields"]);
    exit();
}

// Ορισμός επιτρεπτών πεδίων
$fieldMap = [
    "name" => "Name",
    "surname" => "Surname",
    "email" => "Email",
    "nickname" => "nickname",
    "address" => "address",
    "dob" => "dob",
];

// Έλεγχος αν το πεδίο είναι επιτρεπτό
if (!array_key_exists($field, $fieldMap)) {
    echo json_encode(["success" => false, "message" => "Invalid field"]);
    exit();
}

$sqlField = $fieldMap[$field]; // Χάρτης του πεδίου στο πραγματικό πεδίο της βάσης

// Ενημέρωση του πεδίου στη βάση δεδομένων
$sql = "UPDATE users SET $sqlField = ? WHERE Email = ?";
$stmt = $conn->prepare($sql);

if ($stmt === false) {
    echo json_encode(["success" => false, "message" => "Invalid SQL statement"]);
    exit();
}

$stmt->bind_param("ss", $value, $email);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Field updated successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to update field"]);
}

// Κλείσιμο σύνδεσης
$stmt->close();
$conn->close();
?>
