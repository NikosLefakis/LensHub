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

// Ανάκτηση όλων των αντικειμένων προς πώληση
$sql = "
    SELECT 
        s.SaleID AS ItemID,
        e.EquipmentID,
        e.EquipmentName,
        e.Description,
        e.Image,
        e.SerialNumber,
        e.Price,
        c.CategoryName
    FROM 
        items_for_sale AS s
    JOIN 
        equipment AS e ON s.EquipmentID = e.EquipmentID
    JOIN 
        category AS c ON e.CategoryID = c.CategoryID
";
$result = $conn->query($sql);

if ($result && $result->num_rows > 0) {
    $items = [];
    while ($row = $result->fetch_assoc()) {
        if ($row['Image']) {
            $row['Image'] = "data:image/jpeg;base64," . base64_encode($row['Image']);
        }
        $items[] = $row;
    }
    echo json_encode(["success" => true, "items" => $items]);
} else {
    echo json_encode(["success" => false, "message" => "No items for sale found"]);
}

$conn->close();
?>
