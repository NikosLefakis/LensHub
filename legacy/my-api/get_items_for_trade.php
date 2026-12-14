<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "testing";

// Σύνδεση με τη βάση δεδομένων
$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Connection failed: " . $conn->connect_error]);
    exit;
}

// SQL ερώτηση για ανάκτηση δεδομένων από το items_for_trade
$sql = "
    SELECT 
        t.TradeID AS ItemID,
        e.EquipmentID,
        e.EquipmentName,
        e.Description,
        e.Image,
        e.SerialNumber,
        NULL AS Price, 
        c.CategoryName,
        u.Name AS UserName,
        u.imageUser AS UserImage
    FROM 
        items_for_trade AS t
    JOIN 
        equipment AS e ON t.EquipmentID = e.EquipmentID
    JOIN 
        category AS c ON e.CategoryID = c.CategoryID
    JOIN 
        users AS u ON e.UserID = u.UserID
";


$result = $conn->query($sql);

// Επεξεργασία αποτελεσμάτων
if ($result && $result->num_rows > 0) {
    $items = [];
    while ($row = $result->fetch_assoc()) {
        // Μετατροπή της εικόνας χρήστη σε base64
        if ($row['UserImage']) {
            $row['UserImage'] = "data:image/jpeg;base64," . base64_encode($row['UserImage']);
        }
        // Μετατροπή της εικόνας εξοπλισμού σε base64
        if ($row['Image']) {
            $row['Image'] = "data:image/jpeg;base64," . base64_encode($row['Image']);
        }
        $items[] = $row;
    }
    echo json_encode(["success" => true, "items" => $items]);
} else {
    echo json_encode(["success" => false, "message" => "No items for trade found"]);
}

$conn->close();
?>
