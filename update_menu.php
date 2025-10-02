<?php
session_start();
header("Content-Type: application/json");
if (!isset($_SESSION['username']) || $_SESSION['role'] !== 'admin') {
  echo json_encode(["status"=>"error","message"=>"Not authorized"]); exit;
}
$conn = new mysqli("localhost","root","","menu_system");
if ($conn->connect_error) {
  echo json_encode(["status"=>"error","message"=>"DB failed"]); exit;
}
$id = intval($_POST['id'] ?? 0);
$name = $_POST['name'] ?? '';
$price = floatval($_POST['price'] ?? 0);
$category = $_POST['category'] ?? '';
if ($id<=0 || !$name || !$category) {
  echo json_encode(["status"=>"error","message"=>"Invalid data"]); exit;
}
$stmt = $conn->prepare("UPDATE menu_items SET name=?, price=?, category=? WHERE id=?");
$stmt->bind_param("sdsi",$name,$price,$category,$id);
if ($stmt->execute()) echo json_encode(["status"=>"success","message"=>"Menu updated"]);
else echo json_encode(["status"=>"error","message"=>"Update failed"]);
$stmt->close(); $conn->close();
?>
