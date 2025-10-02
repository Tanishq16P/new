<?php
session_start();
if (!isset($_SESSION['username']) || $_SESSION['role'] !== 'admin') {
    header("Location: login.php");
    exit();
}

$conn = new mysqli("localhost", "root", "", "menu_system");
if ($conn->connect_error) die("DB Connection Failed");

$menu_result = $conn->query("SELECT * FROM menu_items ORDER BY category, name");
$tables_result = $conn->query("SELECT * FROM restaurant_tables ORDER BY table_number");
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Admin Dashboard</title>
  <link rel="stylesheet" href="admin.css">
  <script src="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/js/all.min.js"></script>
</head>
<body class="admin-container">
  <div class="admin-dashboard">
    <div class="admin-header">
      <button class="btn btn-logout" onclick="location.href='logout.php'"><i class="fas fa-sign-out-alt"></i> Logout</button>
      <h1><i class="fas fa-crown"></i> Admin Dashboard</h1>
      <p>Welcome, <?= htmlspecialchars($_SESSION['username']) ?></p>
    </div>

    <div class="admin-content">
      <div class="admin-tabs">
        <button class="admin-tab active" onclick="showSection('menuSection')"><i class="fas fa-utensils"></i> Menu</button>
      </div>

      <!-- Menu -->
      <div id="menuSection" class="section active">
        <div class="form-section">
          <h3>Add Menu Item</h3>
          <form method="POST" action="add_menu.php">
            <input type="text" name="name" placeholder="Item name" required>
            <input type="number" name="price" step="0.01" min="0" placeholder="Price" required>
            <select name="category" required>
              <option value="">Category</option>
              <option>Appetizers</option>
              <option>Main Courses</option>
              <option>Desserts</option>
              <option>Drinks</option>
            </select>
            <button type="submit" class="btn btn-primary">Add</button>
          </form>
        </div>

        <div class="form-section">
          <h3>Menu Items</h3>
          <table class="data-table">
            <thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Actions</th></tr></thead>
            <tbody>
              <?php while($row = $menu_result->fetch_assoc()): ?>
              <tr>
                <td><?= $row['id'] ?></td>
                <td><?= htmlspecialchars($row['name']) ?></td>
                <td><?= htmlspecialchars($row['category']) ?></td>
                <td>₹<?= number_format($row['price'],2) ?></td>
                <td>
                  <button class="btn btn-success" onclick='editMenuItem(<?= json_encode($row) ?>)'>Edit</button>
                  <button class="btn btn-danger" onclick="deleteMenuItem(<?= $row['id'] ?>)">Delete</button>
                </td>
              </tr>
              <?php endwhile; ?>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</div>

  <!-- Edit Modal -->
  <div id="editMenuModal" class="modal">
    <div class="modal-content">
      <h3>Edit Menu Item</h3>
      <form id="editMenuForm">
        <input type="hidden" name="id" id="edit_item_id">
        <input type="text" name="name" id="edit_item_name" required>
        <input type="number" name="price" step="0.01" id="edit_item_price" required>
        <select name="category" id="edit_item_category" required>
          <option>Appetizers</option>
          <option>Main Courses</option>
          <option>Desserts</option>
          <option>Drinks</option>
        </select>
        <button type="submit" class="btn btn-success">Save</button>
        <button type="button" class="btn btn-danger" onclick="closeModal('editMenuModal')">Cancel</button>
      </form>
    </div>
  </div>

  <script src="admin.js"></script>
</body>
</html>
