<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With');

// Database connection
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "testing";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Connection failed: " . $conn->connect_error]);
    exit;
}

// Get JSON input
$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['MessageID'])) {
    echo json_encode(["success" => false, "message" => "Invalid input: Missing MessageID"]);
    exit;
}

$messageID = $conn->real_escape_string($data['MessageID']);

$sql = "DELETE FROM messages WHERE MessageID = '$messageID'";

if ($conn->query($sql) === TRUE) {
    echo json_encode(["success" => true, "message" => "Message deleted successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Error deleting message: " . $conn->error]);
}

$conn->close();
?>
