<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');

// Database connection
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "testing";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit;
}

// Έλεγχος για το Serial Number από το Request
$serialNumber = isset($_GET['serial']) ? $conn->real_escape_string($_GET['serial']) : null;

if (!$serialNumber) {
    echo json_encode(["success" => false, "message" => "Missing Serial Number"]);
    exit;
}

// SQL Query για ανάκτηση των πληροφοριών
$sql = "SELECT 
            e.SerialNumber, e.EquipmentName, e.Situation, 
            u.UserID, u.Name AS Owner, 
            e.Description AS EquipmentDescription,
            et.ChangeDate,
            t.ReportLocation, t.IncidentDescription, t.ReportDate
        FROM equipment e
        LEFT JOIN equipment_tracking et ON e.EquipmentID = et.EquipmentID
        JOIN users u ON e.UserID = u.UserID
        LEFT JOIN theftreport t ON e.SerialNumber = t.SerialNumber
        WHERE e.SerialNumber = '$serialNumber'
        ORDER BY et.ChangeDate DESC, t.ReportDate DESC";

$result = $conn->query($sql);
$history = [];

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $history[] = $row;
    }
    echo json_encode(["success" => true, "history" => $history]);
} else {
    echo json_encode(["success" => false, "message" => "No tracking data found"]);
}

$conn->close();
?>
