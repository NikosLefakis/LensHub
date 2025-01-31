<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "testing";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Connection failed: " . $conn->connect_error]);
    exit;
}

$email = $_POST['email'] ?? null;

if (!$email) {
    echo json_encode(["success" => false, "message" => "User email is required"]);
    exit;
}

$userQuery = $conn->prepare("SELECT UserID FROM users WHERE Email = ?");
$userQuery->bind_param("s", $email);
$userQuery->execute();
$userResult = $userQuery->get_result();

if ($userResult->num_rows > 0) {
    $userRow = $userResult->fetch_assoc();
    $userID = $userRow['UserID'];
} else {
    echo json_encode(["success" => false, "message" => "User not found"]);
    exit;
}

$name = $_POST['name'];
$serialNumber = $_POST['serialNumber'];
$price = $_POST['price'];
$situation = $_POST['situation'];
$description = $_POST['description'];
$image = isset($_FILES['image']['tmp_name']) ? file_get_contents($_FILES['image']['tmp_name']) : null;
$categoryId = $_POST['categoryId'];

if (!$name || !$serialNumber || !$price || !$situation || !$description || !$categoryId) {
    echo json_encode(["success" => false, "message" => "All fields are required"]);
    exit;
}

$checkSerialQuery = $conn->prepare("SELECT * FROM equipment WHERE SerialNumber = ?");
$checkSerialQuery->bind_param("s", $serialNumber);
$checkSerialQuery->execute();
$serialResult = $checkSerialQuery->get_result();

if ($serialResult->num_rows > 0) {
    echo json_encode(["success" => false, "message" => "Serial number already exists"]);
    exit;
}

$insertQuery = $conn->prepare("INSERT INTO equipment (EquipmentName, SerialNumber, Price, Situation, Description, Image, UserID, CategoryID) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
$insertQuery->bind_param("ssdsssii", $name, $serialNumber, $price, $situation, $description, $image, $userID, $categoryId);

if ($insertQuery->execute()) {
    echo json_encode(["success" => true, "message" => "Equipment added successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Error adding equipment: " . $conn->error]);
}

$conn->close();
?>
