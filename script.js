// Navigation click switching
function navigateTo(sectionId) {
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  const navItem = Array.from(document.querySelectorAll('.nav-item')).find(el => el.textContent.toLowerCase().includes(sectionId));
  if (navItem) navItem.classList.add('active');

  document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
  const section = document.getElementById(sectionId);
  if (section) section.classList.add('active');
  
  // Render order management when switching to order section
  if (sectionId === 'order') {
    renderOrderManagement();
  }
}

//  Improved Tab switching functionality
const tabs = document.querySelectorAll('.tab');
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    document.querySelectorAll('.menu-grid').forEach(grid => grid.style.display = "none");

    const target = tab.getAttribute("data-target");
    const grid = document.getElementById(target);
    if (grid) grid.style.display = "flex";
  });
});

// Menu item click handler
function selectItem(itemName) {
  alert("You selected: " + itemName);
}

// Table system with order management
const tables = [
  { id: 1, status: "available", capacity: 4 },
  { id: 2, status: "occupied", capacity: 6 },
  { id: 3, status: "reserved", capacity: 2 },
  { id: 4, status: "available", capacity: 8 },
  { id: 5, status: "available", capacity: 4 },
  { id: 6, status: "occupied", capacity: 6 },
  { id: 7, status: "available", capacity: 2 },
  { id: 8, status: "occupied", capacity: 8 },
  { id: 9, status: "available", capacity: 4 },
  { id: 10, status: "reserved", capacity: 6 },
  { id: 11, status: "available", capacity: 2 },
  { id: 12, status: "occupied", capacity: 4 },
];

// Order management system
let currentOrders = {}; // Active orders being built
let placedOrders = {}; // Orders that have been placed
let activeTableId = null;
let orderCounter = 1;

function renderTables(filter = "all", keyword = "") {
  const container = document.getElementById("tableGrid");
  container.innerHTML = "";

  tables.forEach((table) => {
    if (
      (filter === "all" || table.status === filter) &&
      (`Table ${table.id}`.toLowerCase().includes(keyword.toLowerCase()))
    ) {
      const div = document.createElement("div");
      div.className = `table-card ${table.status}`;
      div.setAttribute('data-table', table.id);
      
      let statusText = capitalize(table.status);
      
      div.innerHTML = `
        <h4>Table ${table.id}</h4>
        <div class="status">${statusText}</div>
        <div class="capacity">Seats: ${table.capacity}</div>
        <div class="actions">
          <button class="action-btn view" onclick="viewTableDetails(${table.id})">View</button>
          <button class="action-btn edit" onclick="editTable(${table.id})">Edit</button>
        </div>
      `;
      
      // Add click handler for table card
      div.onclick = (e) => {
        // Don't trigger if clicking on action buttons
        if (!e.target.classList.contains('action-btn')) {
          openTableOrderPanel(table.id);
        }
      };
      
      container.appendChild(div);
    }
  });
}

function openTableOrderPanel(tableId) {
  const table = tables.find(t => t.id === tableId);
  
  if (table.status === "reserved") {
    showNotification(`Table ${tableId} is reserved`, 'warning');
    return;
  }
  
  // Set active table
  activeTableId = tableId;
  
  // Show the order panel
  const orderPanel = document.getElementById('tableOrderPanel');
  const selectedTableNumber = document.getElementById('selectedTableNumber');
  
  selectedTableNumber.textContent = tableId;
  orderPanel.style.display = 'block';
  
  // Initialize order for this table if not exists
  if (!currentOrders[tableId]) {
    currentOrders[tableId] = {
      items: [],
      subtotal: 0,
      tax: 0,
      serviceCharge: 0,
      total: 0
    };
  }
  
  // Render order items in the panel
  renderTableOrderItems();
  
  // If table is available, change status to occupied
  if (table.status === "available") {
    table.status = "occupied";
    renderTables(getActiveFilter(), document.getElementById("search").value);
    showNotification(`Taking order for Table ${tableId}`, 'success');
  } else {
    showNotification(`Viewing order for Table ${tableId}`, 'info');
  }
}

function closeOrderPanel() {
  const orderPanel = document.getElementById('tableOrderPanel');
  orderPanel.style.display = 'none';
  activeTableId = null;
}

function renderTableOrderItems() {
  const orderItemsList = document.getElementById('orderItemsList');
  
  if (!activeTableId || !currentOrders[activeTableId]) {
    orderItemsList.innerHTML = `
      <div class="empty-order">
        <i class="fas fa-shopping-cart"></i>
        <p>No items in order</p>
        <p>Go to Menu to add items</p>
      </div>
    `;
    updateOrderSummary();
    return;
  }
  
  const order = currentOrders[activeTableId];
  
  if (order.items.length === 0) {
    orderItemsList.innerHTML = `
      <div class="empty-order">
        <i class="fas fa-shopping-cart"></i>
        <p>No items in order</p>
        <p>Go to Menu to add items</p>
      </div>
    `;
  } else {
    let itemsHtml = '';
    order.items.forEach((item, index) => {
      itemsHtml += `
        <div class="order-item-panel">
          <div class="order-item-info">
            <div class="order-item-name">${item.name}</div>
            <div class="order-item-price">$${item.price.toFixed(2)} each</div>
          </div>
          <div class="order-item-controls">
            <button class="quantity-btn" onclick="updateTableOrderQuantity(${index}, -1)">-</button>
            <span class="quantity-display">${item.quantity}</span>
            <button class="quantity-btn" onclick="updateTableOrderQuantity(${index}, 1)">+</button>
            <button class="remove-item" onclick="removeTableOrderItem(${index})">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      `;
    });
    orderItemsList.innerHTML = itemsHtml;
  }
  
  updateOrderSummary();
}

function updateOrderSummary() {
  if (!activeTableId || !currentOrders[activeTableId]) {
    document.getElementById('orderSubtotal').textContent = '$0.00';
    document.getElementById('orderTax').textContent = '$0.00';
    document.getElementById('orderServiceCharge').textContent = '$0.00';
    document.getElementById('orderTotal').textContent = '$0.00';
    return;
  }
  
  const order = currentOrders[activeTableId];
  document.getElementById('orderSubtotal').textContent = `$${order.subtotal.toFixed(2)}`;
  document.getElementById('orderTax').textContent = `${order.tax.toFixed(2)}`;
  document.getElementById('orderServiceCharge').textContent = `$${order.serviceCharge.toFixed(2)}`;
  document.getElementById('orderTotal').textContent = `$${order.total.toFixed(2)}`;
}

function updateTableOrderQuantity(itemIndex, change) {
  if (!activeTableId || !currentOrders[activeTableId]) return;
  
  const order = currentOrders[activeTableId];
  const item = order.items[itemIndex];
  
  item.quantity += change;
  
  if (item.quantity <= 0) {
    order.items.splice(itemIndex, 1);
  } else {
    item.total = item.price * item.quantity;
  }
  
  calculateOrderTotal();
  renderTableOrderItems();
}

function removeTableOrderItem(itemIndex) {
  if (!activeTableId || !currentOrders[activeTableId]) return;
  
  currentOrders[activeTableId].items.splice(itemIndex, 1);
  calculateOrderTotal();
  renderTableOrderItems();
}

function placeTableOrder() {
  if (!activeTableId || !currentOrders[activeTableId] || currentOrders[activeTableId].items.length === 0) {
    showNotification('No items in order to place', 'warning');
    return;
  }
  
  const order = currentOrders[activeTableId];
  const orderId = `ORD-${orderCounter.toString().padStart(4, '0')}`;
  orderCounter++;
  
  // Create placed order with additional metadata
  const placedOrder = {
    ...order,
    orderId: orderId,
    tableId: activeTableId,
    status: 'placed',
    placedAt: new Date().toLocaleString(),
    items: [...order.items] // Deep copy of items
  };
  
  // Add to placed orders
  if (!placedOrders[activeTableId]) {
    placedOrders[activeTableId] = [];
  }
  placedOrders[activeTableId].push(placedOrder);
  
  // Clear current order
  currentOrders[activeTableId] = {
    items: [],
    subtotal: 0,
    tax: 0,
    serviceCharge: 0,
    total: 0
  };
  
  // Update the order panel
  renderTableOrderItems();
  
  // Update Order Management section if it's active
  if (document.getElementById('order').classList.contains('active')) {
    renderOrderManagement();
  }
  
  showNotification(`Order ${orderId} placed for Table ${activeTableId} - Total: $${order.total.toFixed(2)}`, 'success');
  
  console.log('Order placed:', placedOrder);
}

function cancelTableOrder() {
  if (!activeTableId || !currentOrders[activeTableId]) return;
  
  if (confirm('Are you sure you want to cancel this order?')) {
    currentOrders[activeTableId] = {
      items: [],
      subtotal: 0,
      tax: 0,
      serviceCharge: 0,
      total: 0
    };
    renderTableOrderItems();
    showNotification('Order cancelled', 'info');
  }
}

function viewTableDetails(tableId) {
  const table = tables.find(t => t.id === tableId);
  const order = currentOrders[tableId];
  
  let details = `Table ${tableId} Details:\n`;
  details += `Status: ${capitalize(table.status)}\n`;
  details += `Capacity: ${table.capacity} seats\n`;
  
  if (order && order.items.length > 0) {
    details += `\nCurrent order: ${order.items.length} items ($${order.total.toFixed(2)})`;
  } else {
    details += `\nNo current order`;
  }
  
  alert(details);
}

function editTable(tableId) {
  const table = tables.find(t => t.id === tableId);
  const newStatus = prompt(`Change status for Table ${tableId}:\n1. available\n2. occupied\n3. reserved`, table.status);
  
  if (newStatus && ['available', 'occupied', 'reserved'].includes(newStatus)) {
    table.status = newStatus;
    renderTables(getActiveFilter(), document.getElementById("search").value);
    showNotification(`Table ${tableId} status updated to ${newStatus}`, 'success');
  }
}

function updateOrderHeader() {
  const orderSection = document.getElementById('order');
  const header = orderSection.querySelector('h1');
  if (activeTableId) {
    header.innerHTML = `<i class="fas fa-shopping-cart"></i> Order Management - Table ${activeTableId}`;
  } else {
    header.innerHTML = `<i class="fas fa-shopping-cart"></i> Order Management`;
  }
}

function renderOrderItems() {
  const orderItemsContainer = document.querySelector('.order-items');
  const orderSummaryContainer = document.querySelector('.order-summary');
  
  if (!activeTableId || !currentOrders[activeTableId]) {
    orderItemsContainer.innerHTML = '<h3>No active table selected</h3><p>Click on a table to start taking orders.</p>';
    orderSummaryContainer.innerHTML = '<h3>Order Summary</h3><p>Select a table to view order details.</p>';
    return;
  }
  
  const order = currentOrders[activeTableId];
  
  // Render order items
  if (order.items.length === 0) {
    orderItemsContainer.innerHTML = `
      <h3>Current Orders - Table ${activeTableId}</h3>
      <div style="text-align: center; padding: 40px; color: #6c757d;">
        <i class="fas fa-shopping-cart" style="font-size: 48px; margin-bottom: 20px; opacity: 0.3;"></i>
        <p>No items in order yet</p>
        <p>Go to Menu section to add items</p>
      </div>
    `;
  } else {
    let itemsHtml = `<h3>Current Orders - Table ${activeTableId}</h3>`;
    order.items.forEach((item, index) => {
      itemsHtml += `
        <div class="order-item">
          <div class="item-info">
            <div class="item-name">${item.name}</div>
            <div class="item-price">$${item.price.toFixed(2)}</div>
          </div>
          <div class="quantity-controls">
            <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
            <span class="quantity-display">${item.quantity}</span>
            <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
          </div>
          <div class="remove-item" onclick="removeItem(${index})">
            <i class="fas fa-trash"></i>
          </div>
        </div>
      `;
    });
    orderItemsContainer.innerHTML = itemsHtml;
  }
  
  // Render order summary
  let summaryHtml = `
    <h3>Order Summary - Table ${activeTableId}</h3>
    <div class="total-line">
      <span>Subtotal:</span>
      <span>₹${order.subtotal.toFixed(2)}</span>
    </div>
    <div class="total-line">
      <span>Tax (8.5%):</span>
      <span>$${order.tax.toFixed(2)}</span>
    </div>
    <div class="total-line">
      <span>Service Charge:</span>
      <span>$${order.serviceCharge.toFixed(2)}</span>
    </div>
    <div class="total-line final">
      <span>Total:</span>
      <span>$${order.total.toFixed(2)}</span>
    </div>
    <div style="margin-top: 20px; display: flex; gap: 10px;">
      <button class="pos-button success" style="flex: 1;" onclick="placeOrder()">
        <i class="fas fa-check"></i> Place Order
      </button>
      <button class="pos-button danger" style="flex: 1;" onclick="cancelOrder()">
        <i class="fas fa-times"></i> Cancel
      </button>
    </div>
  `;
  orderSummaryContainer.innerHTML = summaryHtml;
}

function updateQuantity(itemIndex, change) {
  if (!activeTableId || !currentOrders[activeTableId]) return;
  
  const order = currentOrders[activeTableId];
  const item = order.items[itemIndex];
  
  item.quantity += change;
  
  if (item.quantity <= 0) {
    order.items.splice(itemIndex, 1);
  } else {
    item.total = item.price * item.quantity;
  }
  
  calculateOrderTotal();
  renderOrderItems();
}

function removeItem(itemIndex) {
  if (!activeTableId || !currentOrders[activeTableId]) return;
  
  currentOrders[activeTableId].items.splice(itemIndex, 1);
  calculateOrderTotal();
  renderOrderItems();
}

function calculateOrderTotal() {
  if (!activeTableId || !currentOrders[activeTableId]) return;
  
  const order = currentOrders[activeTableId];
  order.subtotal = order.items.reduce((sum, item) => sum + item.total, 0);
  order.tax = order.subtotal * 0.085;
  order.serviceCharge = order.subtotal > 0 ? 2.00 : 0;
  order.total = order.subtotal + order.tax + order.serviceCharge;
}

function placeOrder() {
  if (!activeTableId || !currentOrders[activeTableId] || currentOrders[activeTableId].items.length === 0) {
    showNotification('No items in order to place', 'warning');
    return;
  }
  
  const order = currentOrders[activeTableId];
  showNotification(`Order placed for Table ${activeTableId} - Total: $${order.total.toFixed(2)}`, 'success');
  
  // Here you would typically send the order to the kitchen/backend
  console.log('Order placed:', order);
}

function cancelOrder() {
  if (!activeTableId || !currentOrders[activeTableId]) return;
  
  if (confirm('Are you sure you want to cancel this order?')) {
    currentOrders[activeTableId] = {
      items: [],
      subtotal: 0,
      tax: 0,
      serviceCharge: 0,
      total: 0
    };
    renderOrderItems();
    showNotification('Order cancelled', 'info');
  }
}

function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 8px;
    color: white;
    font-weight: 600;
    z-index: 1000;
    animation: slideIn 0.3s ease;
  `;
  
  // Set background color based on type
  const colors = {
    success: '#28a745',
    error: '#dc3545',
    warning: '#ffc107',
    info: '#17a2b8'
  };
  notification.style.backgroundColor = colors[type] || colors.info;
  
  notification.textContent = message;
  document.body.appendChild(notification);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

function toggleStatus(id) {
  const table = tables.find(t => t.id === id);
  table.status = table.status === "available" ? "occupied" : "available";
  renderTables(getActiveFilter(), document.getElementById("search").value);
}

function getActiveFilter() {
  return document.querySelector(".filter.active").dataset.status;
}

function clearFilters() {
  document.getElementById("search").value = "";
  setActiveFilter("all");
  renderTables();
}

function updateStatus() {
  showNotification("Table statuses have been updated.", 'success');
}

function refreshTables() {
  renderTables(getActiveFilter(), document.getElementById("search").value);
  showNotification("Tables refreshed", 'info');
}

function addTable() {
  const tableNumber = prompt("Enter table number:");
  const capacity = prompt("Enter table capacity:");
  
  if (tableNumber && capacity) {
    const newTable = {
      id: parseInt(tableNumber),
      status: "available",
      capacity: parseInt(capacity)
    };
    
    tables.push(newTable);
    renderTables(getActiveFilter(), document.getElementById("search").value);
    showNotification(`Table ${tableNumber} added successfully`, 'success');
  }
}

function setActiveFilter(status) {
  document.querySelectorAll(".filter").forEach(f => f.classList.remove('active'));
  document.querySelector(`.filter[data-status="${status}"]`).classList.add('active');
}

document.querySelectorAll(".filter").forEach(f => {
  f.addEventListener("click", () => {
    const status = f.dataset.status;
    setActiveFilter(status);
    renderTables(status, document.getElementById("search").value);
  });
});

document.getElementById("search").addEventListener("input", (e) => {
  renderTables(getActiveFilter(), e.target.value);
});

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Initial render
renderTables();

// ✅ Load Menu from Database (PHP)
async function loadMenu() {
  try {
    const res = await fetch("get_menu.php");
    const data = await res.json();

    for (let category in data) {
      const gridId = category.toLowerCase().replace(" ", "-");
      const grid = document.getElementById(gridId);
      if (!grid) continue;

      grid.innerHTML = "";

      data[category].forEach(item => {
        const card = document.createElement("div");
        card.className = "menu-card";
        card.innerHTML = `
          <h3>${item.name}</h3>
          <p class="price">Price: ₹${item.price}</p>
          <button onclick="addToOrder('${item.name}', ${item.price})">Add to Order</button>
        `;
        grid.appendChild(card);
      });
    }
  } catch (err) {
    console.error("Failed to load menu:", err);
  }
}

function addToOrder(name, price) {
  if (!activeTableId) {
    showNotification('Please select a table first by clicking on it', 'warning');
    return;
  }
  
  // Initialize order for this table if not exists
  if (!currentOrders[activeTableId]) {
    currentOrders[activeTableId] = {
      items: [],
      subtotal: 0,
      tax: 0,
      serviceCharge: 0,
      total: 0
    };
  }
  
  const order = currentOrders[activeTableId];
  
  // Check if item already exists in order
  const existingItem = order.items.find(item => item.name === name);
  
  if (existingItem) {
    existingItem.quantity += 1;
    existingItem.total = existingItem.price * existingItem.quantity;
  } else {
    order.items.push({
      name: name,
      price: price,
      quantity: 1,
      total: price
    });
  }
  
  calculateOrderTotal();
  
  // Update the table order panel if it's open
  const orderPanel = document.getElementById('tableOrderPanel');
  if (orderPanel.style.display === 'block') {
    renderTableOrderItems();
  }
  
  showNotification(`Added ${name} to Table ${activeTableId} order`, 'success');
}

// Order Management Functions - Updated for Completed Orders Only
function renderOrderManagement() {
  const ordersList = document.getElementById('ordersList');
  
  // Get all completed orders from all tables
  const completedOrders = [];
  Object.keys(placedOrders).forEach(tableId => {
    placedOrders[tableId].forEach(order => {
      if (order.status === 'completed') {
        completedOrders.push(order);
      }
    });
  });
  
  if (completedOrders.length === 0) {
    ordersList.innerHTML = `
      <div class="empty-orders">
        <i class="fas fa-check-circle"></i>
        <h3>No completed orders found</h3>
        <p>Completed orders will appear here for bill generation</p>
      </div>
    `;
    return;
  }
  
  // Sort orders by completed time (newest first)
  completedOrders.sort((a, b) => new Date(b.completedAt || b.placedAt) - new Date(a.completedAt || a.placedAt));
  
  let ordersHtml = '';
  completedOrders.forEach(order => {
    ordersHtml += `
      <div class="order-card completed">
        <div class="order-header">
          <div class="order-info">
            <h4>${order.orderId} - Table ${order.tableId}</h4>
            <p>Completed: ${order.completedAt || order.placedAt}</p>
          </div>
          <div class="order-status completed">Completed</div>
        </div>
        
        <div class="order-items-list">
          ${order.items.map(item => `
            <div class="order-item-summary">
              <div class="order-item-name">${item.name}</div>
              <div class="order-item-quantity">x${item.quantity}</div>
              <div class="order-item-price">₹${item.total.toFixed(2)}</div>
            </div>
          `).join('')}
        </div>
        
        <div class="order-total">
          <span class="label">Total:</span>
          <span class="amount">₹${order.total.toFixed(2)}</span>
        </div>
        
        <div class="order-actions">
          ${getCompletedOrderActionButtons(order)}
        </div>
      </div>
    `;
  });
  
  ordersList.innerHTML = ordersHtml;
}

function getCompletedOrderActionButtons(order) {
  return `
    <button class="pos-button primary" onclick="generateBill('${order.orderId}')">
      <i class="fas fa-file-pdf"></i> Generate Bill
    </button>
  `;
}

function updateOrderStatus(orderId, newStatus) {
  // Find and update the order
  Object.keys(placedOrders).forEach(tableId => {
    const orderIndex = placedOrders[tableId].findIndex(order => order.orderId === orderId);
    if (orderIndex !== -1) {
      placedOrders[tableId][orderIndex].status = newStatus;
      if (newStatus === 'preparing') {
        placedOrders[tableId][orderIndex].startedAt = new Date().toLocaleString();
      } else if (newStatus === 'ready') {
        placedOrders[tableId][orderIndex].readyAt = new Date().toLocaleString();
      }
    }
  });
  
  renderOrderManagement();
  showNotification(`Order ${orderId} status updated to ${newStatus}`, 'success');
}

function completeOrder(orderId) {
  // Find and update the order
  Object.keys(placedOrders).forEach(tableId => {
    const orderIndex = placedOrders[tableId].findIndex(order => order.orderId === orderId);
    if (orderIndex !== -1) {
      placedOrders[tableId][orderIndex].status = 'completed';
      placedOrders[tableId][orderIndex].completedAt = new Date().toLocaleString();
    }
  });
  
  renderOrderManagement();
  showNotification(`Order ${orderId} completed! Ready for billing.`, 'success');
}

function cancelOrder(orderId) {
  if (confirm('Are you sure you want to cancel this order?')) {
    // Find and remove the order
    Object.keys(placedOrders).forEach(tableId => {
      placedOrders[tableId] = placedOrders[tableId].filter(order => order.orderId !== orderId);
    });
    
    renderOrderManagement();
    showNotification(`Order ${orderId} cancelled`, 'info');
  }
}

// Order management is now focused on completed orders only

// PDF Generation Function
function generateBill(orderId) {
  // Find the order
  let order = null;
  Object.keys(placedOrders).forEach(tableId => {
    const foundOrder = placedOrders[tableId].find(o => o.orderId === orderId);
    if (foundOrder) order = foundOrder;
  });
  
  if (!order) {
    showNotification('Order not found', 'error');
    return;
  }
  
  // Generate PDF content
  const billContent = generateBillContent(order);
  
  // Create and download PDF
  const element = document.createElement('a');
  const file = new Blob([billContent], {type: 'text/html'});
  element.href = URL.createObjectURL(file);
  element.download = `Bill_${order.orderId}_Table_${order.tableId}.html`;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
  
  showNotification(`Bill generated for ${order.orderId}`, 'success');
}

function generateBillContent(order) {
  const currentDate = new Date().toLocaleString();
  
  return `
<!DOCTYPE html>
<html>
<head>
    <title>Restaurant Bill - ${order.orderId}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 20px; }
        .restaurant-name { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
        .bill-info { font-size: 12px; color: #666; }
        .bill-details { margin-bottom: 20px; }
        .bill-line { display: flex; justify-content: space-between; margin-bottom: 8px; }
        .bill-line.total { font-weight: bold; font-size: 16px; border-top: 1px solid #000; padding-top: 8px; margin-top: 10px; }
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .items-table th, .items-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        .items-table th { background-color: #f2f2f2; }
        .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="header">
        <div class="restaurant-name">HighOnn Restaurant</div>
        <div class="bill-info">
            123 Main Street, City<br>
            Phone: (555) 123-4567<br>
            Bill Generated: ${currentDate}
        </div>
    </div>
    
    <div class="bill-details">
        <div class="bill-line">
            <span>Order ID: ${order.orderId}</span>
            <span>Table: ${order.tableId}</span>
        </div>
        <div class="bill-line">
            <span>Placed: ${order.placedAt}</span>
            <span>Status: ${order.status.toUpperCase()}</span>
        </div>
    </div>
    
    <table class="items-table">
        <thead>
            <tr>
                <th>Item</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
            </tr>
        </thead>
        <tbody>
            ${order.items.map(item => `
                <tr>
                    <td>${item.name}</td>
                    <td>${item.quantity}</td>
                    <td>$${item.price.toFixed(2)}</td>
                    <td>$${item.total.toFixed(2)}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>
    
    <div class="bill-details">
        <div class="bill-line">
            <span>Subtotal:</span>
            <span>$${order.subtotal.toFixed(2)}</span>
        </div>
        <div class="bill-line">
            <span>Tax (8.5%):</span>
            <span>$${order.tax.toFixed(2)}</span>
        </div>
        <div class="bill-line">
            <span>Service Charge:</span>
            <span>$${order.serviceCharge.toFixed(2)}</span>
        </div>
        <div class="bill-line total">
            <span>TOTAL:</span>
            <span>$${order.total.toFixed(2)}</span>
        </div>
    </div>
    
    <div class="footer">
        Thank you for dining with us!<br>
        Generated by HighOnn POS System
    </div>
</body>
</html>
  `;
}

function viewOrderDetails(orderId) {
  // Find the order
  let order = null;
  Object.keys(placedOrders).forEach(tableId => {
    const foundOrder = placedOrders[tableId].find(o => o.orderId === orderId);
    if (foundOrder) order = foundOrder;
  });
  
  if (!order) {
    showNotification('Order not found', 'error');
    return;
  }
  
  let details = `Order Details - ${order.orderId}\n`;
  details += `Table: ${order.tableId}\n`;
  details += `Status: ${order.status.toUpperCase()}\n`;
  details += `Placed: ${order.placedAt}\n`;
  if (order.startedAt) details += `Started: ${order.startedAt}\n`;
  if (order.readyAt) details += `Ready: ${order.readyAt}\n`;
  details += `\nItems:\n`;
  order.items.forEach(item => {
    details += `- ${item.name} x${item.quantity} = $${item.total.toFixed(2)}\n`;
  });
  details += `\nTotal: $${order.total.toFixed(2)}`;
  
  alert(details);
}

// Call when page loads
document.addEventListener("DOMContentLoaded", loadMenu);

