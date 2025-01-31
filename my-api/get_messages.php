<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: POST, GET');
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

// **Λήψη JSON εισόδου**
$data = json_decode(file_get_contents("php://input"), true);
$userEmail = isset($data['userEmail']) ? $conn->real_escape_string($data['userEmail']) : null;
$messageSearch = isset($data['searchQuery']) ? "%" . $conn->real_escape_string($data['searchQuery']) . "%" : null;
$filterDate = isset($data['filterDate']) ? $conn->real_escape_string($data['filterDate']) : null;

if (!$userEmail) {
    echo json_encode(["success" => false, "message" => "Invalid or missing userEmail"]);
    exit;
}

// **Βρίσκουμε το UserID από το email**
$userQuery = $conn->prepare("SELECT UserID FROM users WHERE Email = ?");
if (!$userQuery) {
    echo json_encode(["success" => false, "message" => "SQL Error (userQuery): " . $conn->error]);
    exit;
}
$userQuery->bind_param("s", $userEmail);
$userQuery->execute();
$userResult = $userQuery->get_result();

if ($userResult->num_rows === 0) {
    echo json_encode(["success" => false, "message" => "User not found"]);
    exit;
}

$userData = $userResult->fetch_assoc();
$userID = $userData['UserID'];

// **Βασικό SQL Query**
$sql = "
    SELECT 
        m.MessageID,
        m.SenderID,
        m.ReceiverID,
        m.EquipmentID,
        m.MessageText,
        DATE_FORMAT(m.timestamp, '%Y-%m-%dT%H:%i:%sZ') AS timestamp, 
        m.ItemType,
        u.Name AS SenderName,
        e.EquipmentName AS ItemName,
        u.imageUser AS SenderImage
    FROM messages AS m
    JOIN users AS u ON m.SenderID = u.UserID
    JOIN equipment AS e ON m.EquipmentID = e.EquipmentID
    WHERE m.ReceiverID = ?
";


// **Προσθήκη φίλτρου χρονικής περιόδου**

if ($filterDate === "7") {
    $sql .= " AND m.timestamp >= DATE_SUB(NOW(), INTERVAL 7 DAY)";
} elseif ($filterDate === "30") {
    $sql .= " AND m.timestamp >= DATE_SUB(NOW(), INTERVAL 30 DAY)";
} elseif ($filterDate === "90") {
    $sql .= " AND m.timestamp >= DATE_SUB(NOW(), INTERVAL 90 DAY)";
} elseif ($filterDate === "180") {
    $sql .= " AND m.timestamp >= DATE_SUB(NOW(), INTERVAL 6 MONTH)";
} elseif ($filterDate === "365") {
    $sql .= " AND m.timestamp >= DATE_SUB(NOW(), INTERVAL 1 YEAR)";
}


// **Αν υπάρχει αναζήτηση μηνυμάτων**
if ($messageSearch) {
    $sql .= " AND (u.Name LIKE ? OR m.MessageText LIKE ?)";
}

// **Ταξινόμηση από το πιο πρόσφατο προς το παλαιότερο**
$sql .= " ORDER BY m.timestamp DESC";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode(["success" => false, "message" => "SQL Error (prepare): " . $conn->error]);
    exit;
}

// **Διαχείριση δυναμικών παραμέτρων**
if ($messageSearch) {
    $stmt->bind_param("iss", $userID, $messageSearch, $messageSearch);
} else {
    $stmt->bind_param("i", $userID);
}

$stmt->execute();
$result = $stmt->get_result();

$messages = [];
while ($row = $result->fetch_assoc()) {
    if (!empty($row['SenderImage'])) {
        $row['SenderImage'] = "data:image/jpeg;base64," . base64_encode($row['SenderImage']);
    } else {
        $row['SenderImage'] = null;
    }
    $messages[] = $row;
}

echo json_encode(["success" => true, "messages" => $messages]);

$stmt->close();
$userQuery->close();
$conn->close();
?>
