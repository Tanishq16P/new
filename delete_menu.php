<?php
session_start();
header("Content-Type: application/json");
if (!isset($_SESSION['username']) || $_SESSION['role'] !== 'admin') {
  echo json_encode(["status"=>"error","message"=>"Not authorized"]); exit;
}
$conn = new mysqli("localhost","root","","menu_system");
if ($conn->connect_error) { echo json_encode(["status"=>"error","message"=>"DB failed"]); exit; }
$id = intval($_POST['id'] ?? 0);
if ($id<=0) { echo json_encode(["status"=>"error","message"=>"Invalid ID"]); exit; }
if ($conn->query("DELETE FROM menu_items WHERE id=$id"))
  echo json_encode(["status"=>"success","message"=>"Menu deleted"]);
else
  echo json_encode(["status"=>"error","message"=>"Delete failed"]);
$conn->close();
?>
