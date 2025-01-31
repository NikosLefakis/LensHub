<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header('Content-Type: application/json');

// Ενεργοποίηση εντοπισμού σφαλμάτων
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Διαχείριση preflight request (OPTIONS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Έλεγχος αν το αίτημα είναι POST
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_FILES['profilePicture']) || !isset($_POST['email'])) {
        echo json_encode(['success' => false, 'message' => 'Invalid request.']);
        exit();
    }

    if ($_FILES['profilePicture']['error'] !== UPLOAD_ERR_OK) {
        echo json_encode(['success' => false, 'message' => 'File upload error: ' . $_FILES['profilePicture']['error']]);
        exit();
    }

    // Σύνδεση με τη βάση δεδομένων
    $servername = "localhost";
    $username = "root";
    $password = "";
    $dbname = "testing";

    $conn = new mysqli($servername, $username, $password, $dbname);

    if ($conn->connect_error) {
        echo json_encode(["success" => false, "message" => "Connection failed: " . htmlspecialchars($conn->connect_error)]);
        exit();
    }

    $conn->set_charset("utf8");

    $email = $_POST['email'];
    $imageData = file_get_contents($_FILES['profilePicture']['tmp_name']);

    if ($imageData === false) {
        echo json_encode(['success' => false, 'message' => 'Failed to read the uploaded file.']);
        exit();
    }

    // Ενημέρωση της βάσης δεδομένων
    $stmt = $conn->prepare("UPDATE users SET imageUser = ? WHERE Email = ?");
    $null = NULL;
    $stmt->bind_param("bs", $null, $email);
    $stmt->send_long_data(0, $imageData);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Profile picture uploaded successfully!']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to upload profile picture: ' . htmlspecialchars($stmt->error)]);
    }

    $stmt->close();
    $conn->close();
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method.']);
}
?>
