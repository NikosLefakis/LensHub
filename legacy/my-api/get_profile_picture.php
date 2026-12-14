<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: image/jpeg"); // Επιστρέφουμε εικόνα τύπου JPEG

// Σύνδεση με τη βάση δεδομένων
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "testing";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    echo "Database connection failed: " . $conn->connect_error;
    exit();
}

// Έλεγχος αν το email υπάρχει στο query string
if (!isset($_GET['email']) || empty($_GET['email'])) {
    http_response_code(400); // Bad Request
    echo "Invalid or missing email parameter.";
    exit();
}

$email = $_GET['email']; // Παίρνουμε το email από το query string

// Ερώτημα για λήψη της εικόνας
$sql = "SELECT imageUser FROM users WHERE Email = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->store_result();

// Έλεγχος αν υπάρχει το αποτέλεσμα
if ($stmt->num_rows > 0) {
    $stmt->bind_result($imageData);
    $stmt->fetch();

    // Επιστροφή των δεδομένων της εικόνας
    if (!empty($imageData)) {
        echo $imageData;
    } else {
        http_response_code(404); // Επιστροφή σφάλματος αν η εικόνα είναι κενή
        echo "No image found.";
    }
} else {
    http_response_code(404); // Επιστροφή σφάλματος αν το email δεν υπάρχει
    echo "No user found with this email.";
}

$stmt->close();
$conn->close();
?>
