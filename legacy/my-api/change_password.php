<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "testing";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Connection failed: " . $conn->connect_error]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['email'], $data['new_password'])) {
    echo json_encode(["success" => false, "message" => "Invalid data"]);
    exit;
}

$email = $conn->real_escape_string($data['email']);
$newPassword = password_hash($data['new_password'], PASSWORD_BCRYPT);

$sql = "UPDATE Users SET Password = '$newPassword' WHERE Email = '$email'";

if ($conn->query($sql) === TRUE) {
    echo json_encode(["success" => true, "message" => "Password updated successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Error updating password: " . $conn->error]);
}

$conn->close();
?>
