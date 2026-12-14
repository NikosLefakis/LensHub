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

// Validate input
if (
    isset($data['SenderID']) && 
    isset($data['ReceiverID']) && 
    isset($data['EquipmentID']) && 
    isset($data['MessageText']) &&
    isset($data['ItemType']) // Εξασφάλιση ότι παρέχεται το ItemType
) {
    // Escape and sanitize input
    $senderID = $conn->real_escape_string($data['SenderID']);
    $receiverID = $conn->real_escape_string($data['ReceiverID']);
    $equipmentID = $conn->real_escape_string($data['EquipmentID']);
    $messageText = $conn->real_escape_string($data['MessageText']);
    $itemType = $conn->real_escape_string($data['ItemType']); // ItemType πεδίο

    // Insert message into database
    $sql = "INSERT INTO messages (SenderID, ReceiverID, EquipmentID, MessageText, ItemType) 
            VALUES ('$senderID', '$receiverID', '$equipmentID', '$messageText', '$itemType')";

    if ($conn->query($sql) === TRUE) {
        echo json_encode(["success" => true, "message" => "Message saved successfully"]);
    } else {
        echo json_encode(["success" => false, "message" => "Error: " . $conn->error]);
    }
} else {
    // Missing input data
    $missingFields = [];
    if (!isset($data['SenderID'])) $missingFields[] = "SenderID";
    if (!isset($data['ReceiverID'])) $missingFields[] = "ReceiverID";
    if (!isset($data['EquipmentID'])) $missingFields[] = "EquipmentID";
    if (!isset($data['MessageText'])) $missingFields[] = "MessageText";
    if (!isset($data['ItemType'])) $missingFields[] = "ItemType";

    echo json_encode(["success" => false, "message" => "Invalid input: Missing " . implode(", ", $missingFields)]);
}

$conn->close();
?>
