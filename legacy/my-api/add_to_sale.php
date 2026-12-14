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

// Λάβετε τα δεδομένα από το αίτημα
$itemData = json_decode(file_get_contents("php://input"), true);

if (!isset($itemData['equipmentId'])) {
    echo json_encode(["success" => false, "message" => "Equipment ID is required"]);
    exit;
}

$equipmentId = $itemData['equipmentId'];
$dateAdded = date("Y-m-d H:i:s"); // Τρέχουσα ημερομηνία και ώρα

// Προσθήκη στον πίνακα items_for_sale
$sql = "INSERT INTO items_for_sale (EquipmentID, DateAdded) VALUES (?, ?)";
$query = $conn->prepare($sql);
$query->bind_param("is", $equipmentId, $dateAdded);

if ($query->execute()) {
    echo json_encode(["success" => true, "message" => "Item added for sale successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Error adding item for sale: " . $conn->error]);
}

$conn->close();
?>
