<?php
session_start();

// Ensure only admins can add menu items
if (!isset($_SESSION['username']) || $_SESSION['role'] !== 'admin') {
  header("Location: login.php");
  exit();
}

// Accept only POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  header('Location: admin.php?error=invalid_method');
  exit();
}

// Collect and validate inputs
$name = trim($_POST['name'] ?? '');
$price = isset($_POST['price']) ? floatval($_POST['price']) : null;
$category = trim($_POST['category'] ?? '');

if ($name === '' || $category === '' || $price === null || $price < 0) {
  header('Location: admin.php?error=invalid_input');
  exit();
}

// DB connection 
$conn = new mysqli("localhost", "root", "", "menu_system");
if ($conn->connect_error) {
  header('Location: admin.php?error=db_failed');
  exit();
}

// Check if the same item already exists 
$check = $conn->prepare("SELECT id FROM menu_items WHERE LOWER(name)=LOWER(?) AND category=? LIMIT 1");
if (!$check) { $conn->close(); header('Location: admin.php?error=stmt_prepare_failed'); exit(); }
$check->bind_param("ss", $name, $category);
$check->execute();
$check->bind_result($existingId);
$found = $check->fetch();
$check->close();

if ($found) {
  // Update existing item price instead of inserting a duplicate
  $upd = $conn->prepare("UPDATE menu_items SET price=? WHERE id=?");
  if (!$upd) { $conn->close(); header('Location: admin.php?error=stmt_prepare_failed'); exit(); }
  $upd->bind_param("di", $price, $existingId);
  $ok = $upd->execute();
  $upd->close();
  $conn->close();
  header('Location: admin.php?'.($ok ? 'success=item_updated' : 'error=update_failed'));
  exit();
} else {
  // Insert new
  $stmt = $conn->prepare("INSERT INTO menu_items (name, price, category) VALUES (?, ?, ?)");
  if (!$stmt) { $conn->close(); header('Location: admin.php?error=stmt_prepare_failed'); exit(); }
  $stmt->bind_param("sds", $name, $price, $category);
  $ok = $stmt->execute();
  $stmt->close();
  $conn->close();
  header('Location: admin.php?'.($ok ? 'success=item_added' : 'error=insert_failed'));
  exit();
}
?>


