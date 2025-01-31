<?php
header("Access-Control-Allow-Origin: *"); // Επιτρέπει αιτήματα από οποιοδήποτε domain
header("Access-Control-Allow-Methods: POST, OPTIONS"); // Επιτρέπει POST και OPTIONS μεθόδους
header("Access-Control-Allow-Headers: Content-Type, Authorization"); // Επιτρέπει συγκεκριμένα headers
header("Content-Type: application/json");


if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}
// Στοιχεία σύνδεσης με τη βάση δεδομένων
$host = "localhost";
$username = "root";
$password = "";
$database = "testing";

$conn = new mysqli($host, $username, $password, $database);

// Έλεγχος σύνδεσης
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit();
}

// Λήψη δεδομένων από τη φόρμα
$data = json_decode(file_get_contents("php://input"), true);

error_log("Received data: " . print_r($data, true)); // Debugging

$name = $data["name"] ?? "";
$email = $data["email"] ?? "";
$message = $data["message"] ?? "";

// Βασικός έλεγχος δεδομένων
if (empty($name) || empty($email) || empty($message)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "All fields are required."]);
    exit();
}

// Προετοιμασία SQL δήλωσης
$stmt = $conn->prepare("INSERT INTO contact (name, email, message) VALUES (?, ?, ?)");
$stmt->bind_param("sss", $name, $email, $message);

// Εκτέλεση SQL δήλωσης
if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Message saved successfully."]);
} else {
    http_response_code(500);
    error_log("SQL Error: " . $conn->error); // Debugging
    echo json_encode(["success" => false, "message" => "Failed to save message."]);
}

// Κλείσιμο σύνδεσης
$stmt->close();
$conn->close();
?>
