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

if (!$data || !isset($data['name'], $data['surname'], $data['email'], $data['password'])) {
    echo json_encode(["success" => false, "message" => "Invalid data"]);
    exit;
}

$name = $conn->real_escape_string($data['name']);
$surname = $conn->real_escape_string($data['surname']);
$email = $conn->real_escape_string($data['email']);
$password = password_hash($data['password'], PASSWORD_BCRYPT);
$registrationDate = date('Y-m-d H:i:s');

$sql = "INSERT INTO Users (Name, Surname, Email, Password, RegistrationDate) 
        VALUES ('$name', '$surname', '$email', '$password', '$registrationDate')";

if ($conn->query($sql) === TRUE) {
    echo json_encode(["success" => true, "message" => "Registration successful"]);
} else {
    echo json_encode(["success" => false, "message" => "Error: " . $conn->error]);
}

$conn->close();
?>
