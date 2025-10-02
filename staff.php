<?php
session_start();

if (!isset($_SESSION['username']) || $_SESSION['role'] !== 'staff') {
    header("Location: login.php");
    exit();
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Restaurant POS System</title>
  <link rel="stylesheet" href="style.css" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
</head>
<body>
  <div class="container">
    <aside class="sidebar">
      <div class="logo">
        <i class="fas fa-utensils"></i>
        HighOnn POS
      </div>
      <ul class="nav">
        <li class="nav-item active" onclick="navigateTo('menu')">
          <i class="fas fa-book-open"></i>
          Menu
        </li>
        <li class="nav-item" onclick="navigateTo('table')">
          <i class="fas fa-table"></i>
          Tables
        </li>
        <li class="nav-item" onclick="navigateTo('order')">
          <i class="fas fa-shopping-cart"></i>
          Orders
        </li>
      </ul>
      <div class="logout" onclick="location.href='logout.php'">
        <i class="fas fa-sign-out-alt"></i>
        Logout
      </div>
    </aside>

    <main class="main-content">
      <!-- Menu Section -->
      <div id="menu" class="section active">
        <h1>Menu</h1>
        <div class="tabs">
          <span class="tab active" data-target="appetizers">Appetizers</span>
          <span class="tab" data-target="main-courses">Main Courses</span>
          <span class="tab" data-target="desserts">Desserts</span>
          <span class="tab" data-target="drinks">Drinks</span>
        </div>

        <!-- Category Grids (filled dynamically from PHP) -->
        <div id="appetizers" class="menu-grid"></div>
        <div id="main-courses" class="menu-grid" style="display:none;"></div>
        <div id="desserts" class="menu-grid" style="display:none;"></div>
        <div id="drinks" class="menu-grid" style="display:none;"></div>
      </div>

      <!-- Table Section -->
      <div id="table" class="section">
        <h1><i class="fas fa-table"></i> Restaurant Layout</h1>
        <input type="text" id="search" placeholder="🔍 Search Tables..."/>
        <div class="filters">
          <span class="filter active" data-status="all">All Tables</span>
          <span class="filter" data-status="available">Available</span>
          <span class="filter" data-status="occupied">Occupied</span>
          <span class="filter" data-status="reserved">Reserved</span>
        </div>
        
        <div class="table-layout">
          <div class="table-grid" id="tableGrid">
            <!-- Tables will be rendered here by JavaScript -->
          </div>
          
          <!-- Inline Order Management Panel -->
          <div class="table-order-panel" id="tableOrderPanel" style="display: none;">
            <div class="order-panel-header">
              <h3><i class="fas fa-shopping-cart"></i> Table <span id="selectedTableNumber">-</span> Order</h3>
              <button class="close-panel" onclick="closeOrderPanel()">
                <i class="fas fa-times"></i>
              </button>
            </div>
            
            <div class="order-panel-content">
              <div class="order-items-panel">
                <h4>Current Order Items</h4>
                <div class="order-items-list" id="orderItemsList">
                  <!-- Order items will be rendered here -->
                </div>
              </div>
              
              <div class="order-summary-panel">
                <h4>Order Summary</h4>
                <div class="summary-details">
                  <div class="summary-line">
                    <span>Subtotal:</span>
                    <span id="orderSubtotal">0.00</span>
                  </div>
                  <div class="summary-line">
                    <span>Tax (8.5%):</span>
                    <span id="orderTax">0.00</span>
                  </div>
                  <div class="summary-line">
                    <span>Service Charge:</span>
                    <span id="orderServiceCharge">0.00</span>
                  </div>
                  <div class="summary-line total">
                    <span>Total:</span>
                    <span id="orderTotal">0.00</span>
                  </div>
                </div>
                
                <div class="order-actions">
                  <button class="pos-button success" onclick="placeTableOrder()">
                    <i class="fas fa-check"></i> Place Order
                  </button>
                  <button class="pos-button danger" onclick="cancelTableOrder()">
                    <i class="fas fa-times"></i> Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="table-actions">
          <div class="left-actions">
          </div>
          <div class="right-actions">
            <button class="pos-button success" onclick="addTable()">
              <i class="fas fa-plus"></i> Add Table
            </button>
          </div>
        </div>
      </div>

      <!-- Order Section -->
      <div id="order" class="section">
        <h1><i class="fas fa-shopping-cart"></i> Order Management</h1>
        
        <!-- Order Management Header -->
        <div class="order-management-header">
          <h2><i class="fas fa-list"></i> Orders</h2>
          <div class="order-tabs">
            <span id="ordersTabActive" class="order-tab active" onclick="setOrderView('active')">
              <i class="fas fa-list"></i> Active
            </span>
            <span id="ordersTabCompleted" class="order-tab" onclick="setOrderView('completed')">
              <i class="fas fa-check-circle"></i> Completed
            </span>
          </div>
        </div>
        
        <!-- Orders List -->
        <div class="orders-container">
          <div class="orders-list" id="ordersList">
            <!-- Orders will be rendered here by JavaScript -->
          </div>
        </div>
      </div>
      </div>
    </main>
  </div>


  <script src="utilities.js"></script>
  <script src="navigation.js"></script>
  <script src="table-management.js"></script>
  <script src="menu-system.js"></script>
  <script src="order-management.js"></script>
  <script src="billing.js"></script>
  <script src="main.js"></script>
</body>
</html>

