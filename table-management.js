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
            <div class="order-item-price">₹${item.price.toFixed(2)} each</div>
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
  document.getElementById('orderSubtotal').textContent = '₹0.00';
  document.getElementById('orderTax').textContent = '₹0.00';
  document.getElementById('orderServiceCharge').textContent = '₹0.00';
  document.getElementById('orderTotal').textContent = '₹0.00';
    return;
  }
  
  const order = currentOrders[activeTableId];
  document.getElementById('orderSubtotal').textContent = `₹${order.subtotal.toFixed(2)}`;
  document.getElementById('orderTax').textContent = `₹${order.tax.toFixed(2)}`;
  document.getElementById('orderServiceCharge').textContent = `₹${order.serviceCharge.toFixed(2)}`;
  document.getElementById('orderTotal').textContent = `₹${order.total.toFixed(2)}`;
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
  
  showNotification(`Order ${orderId} placed for Table ${activeTableId} - Total: ₹${order.total.toFixed(2)}`, 'success');
  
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
    details += `\nCurrent order: ${order.items.length} items (₹${order.total.toFixed(2)})`;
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
            <div class="item-price">₹${item.price.toFixed(2)}</div>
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
      <span>₹${order.tax.toFixed(2)}</span>
    </div>
    <div class="total-line">
      <span>Service Charge:</span>
      <span>₹${order.serviceCharge.toFixed(2)}</span>
    </div>
    <div class="total-line final">
      <span>Total:</span>
      <span>₹${order.total.toFixed(2)}</span>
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
  showNotification(`Order placed for Table ${activeTableId} - Total: ₹${order.total.toFixed(2)}`, 'success');
  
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

function toggleStatus(id) {
  const table = tables.find(t => t.id === id);
  table.status = table.status === "available" ? "occupied" : "available";
  renderTables(getActiveFilter(), document.getElementById("search").value);
}

function getActiveFilter() {
  return document.querySelector(".filter.active").dataset.status;
}

// function clearFilters() {
//   document.getElementById("search").value = "";
//   setActiveFilter("all");
//   renderTables();
// }

// function updateStatus() {
//   showNotification("Table statuses have been updated.", 'success');
// }

// function refreshTables() {
//   renderTables(getActiveFilter(), document.getElementById("search").value);
//   showNotification("Tables refreshed", 'info');
// }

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
