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

$rawInput = file_get_contents("php://input");
$decodedInput = json_decode($rawInput, true);

$email = $decodedInput['email'] ?? null;

if (!$email) {
    echo json_encode(["success" => false, "message" => "User email is required", "debug" => $decodedInput]);
    exit;
}

// Βρείτε το UserID του χρήστη
$userQuery = $conn->prepare("SELECT UserID FROM users WHERE Email = ?");
$userQuery->bind_param("s", $email);
$userQuery->execute();
$userResult = $userQuery->get_result();

if ($userResult->num_rows > 0) {
    $userRow = $userResult->fetch_assoc();
    $userID = $userRow['UserID'];
    file_put_contents("php://stderr", "UserID: " . $userID . PHP_EOL);
} else {
    echo json_encode(["success" => false, "message" => "User not found", "debug" => $email]);
    exit;
}

// Εμφάνιση μόνο των δεδομένων του χρήστη
$sql = "
    SELECT 
        e.EquipmentID, 
        e.EquipmentName, 
        e.SerialNumber, 
        e.Price, 
        e.Situation, 
        e.Description, 
        e.Image, 
        c.CategoryName 
    FROM 
        equipment AS e
    LEFT JOIN 
        category AS c ON e.CategoryID = c.CategoryID
    WHERE 
        e.UserID = ?
";

$query = $conn->prepare($sql);
$query->bind_param("i", $userID);
$query->execute();
$result = $query->get_result();



if ($result->num_rows > 0) {
    $equipments = [];
    while ($row = $result->fetch_assoc()) {
        if (isset($row['Image']) && !empty($row['Image'])) {
            $row['Image'] = "data:image/jpeg;base64," . base64_encode($row['Image']);
        } else {
            $row['Image'] = null;
        }
        $equipments[] = $row;
    }
    echo json_encode(["success" => true, "equipments" => $equipments]);
} else {
    echo json_encode(["success" => false, "message" => "No equipment found", "debug" => $userID]);
}

$conn->close();
?>
