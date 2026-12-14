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
$id = $data['id'];

if (isset($id)) {
    $sql = "DELETE FROM equipment WHERE EquipmentID = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $id);

    if ($stmt->execute()) {
        echo json_encode(["success" => true, "message" => "Equipment deleted"]);
    } else {
        echo json_encode(["success" => false, "message" => "Failed to delete equipment"]);
    }

    $stmt->close();
} else {
    echo json_encode(["success" => false, "message" => "Invalid ID"]);
}

$conn->close();
?>
