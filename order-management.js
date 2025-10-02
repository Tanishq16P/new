// Order Management Functions
// View filter for Orders section: 'active' (preparing/ready) or 'completed'
let orderView = 'active';

function setOrderView(view) {
  orderView = view === 'completed' ? 'completed' : 'active';
  // Toggle active tab styles if present
  const activeTab = document.getElementById('ordersTabActive');
  const completedTab = document.getElementById('ordersTabCompleted');
  if (activeTab && completedTab) {
    if (orderView === 'completed') {
      completedTab.classList.add('active');
      activeTab.classList.remove('active');
    } else {
      activeTab.classList.add('active');
      completedTab.classList.remove('active');
    }
  }
  renderOrderManagement();
}

function renderOrderManagement() {
  const ordersList = document.getElementById('ordersList');
  
  // Collect all orders (completed) from all tables
  const allOrders = [];
  Object.keys(placedOrders).forEach(tableId => {
    placedOrders[tableId].forEach(order => {
      allOrders.push(order);
    });
  });
  
  // Filter by current view
  const visibleOrders = allOrders.filter(o => {
    if (orderView === 'completed') return o.status === 'completed';
    // Active view show any order that is not completed
    return o.status !== 'completed';
  });

  if (visibleOrders.length === 0) {
    ordersList.innerHTML = `
      <div class="empty-orders">
        <i class="fas fa-receipt"></i>
        <h3>${orderView === 'completed' ? 'No Completed orders' : 'No Active orders'}</h3>
        <p>${orderView === 'completed' ? 'Complete orders to view and bill them here' : 'Place an order from Tables to see it here'}</p>
      </div>
    `;
    return;
  }
  
  // Sort by time completedAt
  visibleOrders.sort((a, b) => new Date(b.completedAt || b.placedAt) - new Date(a.completedAt || a.placedAt));
  
  let ordersHtml = '';
  visibleOrders.forEach(order => {
    const isCompleted = order.status === 'completed';
    ordersHtml += `
      <div class="order-card ${order.status}">
        <div class="order-header">
          <div class="order-info">
            <h4>${order.orderId} - Table ${order.tableId}</h4>
            <p>${isCompleted ? 'Completed' : 'Placed'}: ${order.completedAt || order.placedAt}</p>
          </div>
          <div class="order-status ${order.status}">${(order.status || 'placed').toUpperCase()}</div>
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
          ${isCompleted ? getCompletedOrderActionButtons(order) : getActiveOrderActionButtons(order)}
        </div>
      </div>
    `;
  });
  
  ordersList.innerHTML = ordersHtml;
}

function getCompletedOrderActionButtons(order) {
  return `
        <button class=\"pos-button secondary\" onclick=\"editOrder('${order.orderId}')\">
          <i class=\"fas fa-pen\"></i> Edit / Add Items
        </button>
        <button class=\"pos-button primary\" onclick=\"generateBill('${order.orderId}')\">
          <i class=\"fas fa-file-pdf\"></i> Generate Bill
        </button>
        <button class=\"pos-button danger\" onclick=\"deleteOrder('${order.orderId}')\">
          <i class=\"fas fa-trash\"></i> Delete
        </button>
      `;
}

function getActiveOrderActionButtons(order) {
  return `
        <button class="pos-button secondary" onclick="editOrder('${order.orderId}')">
          <i class="fas fa-pen"></i> Edit / Add Items
        </button>
        <button class="pos-button success" onclick="completeOrder('${order.orderId}')">
          <i class="fas fa-check"></i> Complete
        </button>
        <button class="pos-button danger" onclick="cancelOrder('${order.orderId}')">
          <i class="fas fa-times"></i> Cancel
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

function editOrder(orderId) {
  // Find the order
  let order = null;
  let tableId = null;
  Object.keys(placedOrders).forEach(tId => {
    const foundOrder = placedOrders[tId].find(o => o.orderId === orderId);
    if (foundOrder) {
      order = foundOrder;
      tableId = tId;
    }
  });
  
  if (!order) {
    showNotification('Order not found', 'error');
    return;
  }
  
  // Create edit modal
  const editModal = document.createElement('div');
  editModal.className = 'modal-overlay';
  editModal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h3><i class="fas fa-edit"></i> Edit Order ${order.orderId}</h3>
        <button class="close-modal" onclick="closeEditModal()">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <div class="edit-order-form">
          <div class="form-group">
            <label>Table Number:</label>
            <input type="number" id="editTableId" value="${order.tableId}" min="1">
          </div>
          <div class="form-group">
            <label>Order Items:</label>
            <div id="editOrderItems">
              ${order.items.map((item, index) => `
                <div class="edit-item-row">
                  <input type="text" value="${item.name}" onchange="updateOrderItem(${index}, 'name', this.value)">
                  <input type="number" value="${item.quantity}" min="1" onchange="updateOrderItem(${index}, 'quantity', this.value)">
                  <input type="number" value="${item.price}" step="0.01" min="0" onchange="updateOrderItem(${index}, 'price', this.value)">
                  <button class="btn-danger" onclick="removeOrderItem(${index})">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              `).join('')}
            </div>
            <div style="display:flex; gap:10px; margin-top:10px; align-items:center;">
              <button class="pos-button secondary" onclick="addOrderItem()">
                <i class="fas fa-plus"></i> Add Blank Item
              </button>
              <select id="menuPicker" style="flex:1; padding:8px;">
                <option value="">Select menu item...</option>
              </select>
              <button class="pos-button primary" onclick="addItemFromMenu()">
                <i class="fas fa-plus"></i> Add From Menu
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="pos-button secondary" onclick="closeEditModal()">Cancel</button>
        <button class="pos-button primary" onclick="saveOrderChanges('${orderId}')">Save Changes</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(editModal);
  
  // Store current order data for editing
  window.currentEditOrder = JSON.parse(JSON.stringify(order));
  window.currentEditTableId = tableId;

  // Populate the menu picker if menu data is available
  if (window.menuItemsFlat && Array.isArray(window.menuItemsFlat)) {
    const select = document.getElementById('menuPicker');
    if (select) {
      // Group options by category using optgroup
      const byCategory = {};
      window.menuItemsFlat.forEach(it => {
        if (!byCategory[it.category]) byCategory[it.category] = [];
        byCategory[it.category].push(it);
      });
      Object.keys(byCategory).forEach(cat => {
        const og = document.createElement('optgroup');
        og.label = cat;
        byCategory[cat].forEach(it => {
          const opt = document.createElement('option');
          opt.value = it.name;
          opt.textContent = `${it.name} (₹${it.price.toFixed(2)})`;
          og.appendChild(opt);
        });
        select.appendChild(og);
      });
    }
  }
}

function deleteOrder(orderId) {
  if (confirm('Are you sure you want to delete this completed order?')) {
    // Find and remove the order
    Object.keys(placedOrders).forEach(tableId => {
      placedOrders[tableId] = placedOrders[tableId].filter(order => order.orderId !== orderId);
    });
    
      renderOrderManagement();
    showNotification(`Order ${orderId} deleted`, 'info');
  }
}

function closeEditModal() {
  const modal = document.querySelector('.modal-overlay');
  if (modal) {
    modal.remove();
  }
  window.currentEditOrder = null;
  window.currentEditTableId = null;
}

function updateOrderItem(index, field, value) {
  if (window.currentEditOrder && window.currentEditOrder.items[index]) {
    if (field === 'quantity' || field === 'price') {
      window.currentEditOrder.items[index][field] = parseFloat(value) || 0;
    } else {
      window.currentEditOrder.items[index][field] = value;
    }
    
    // Recalculate totals
    window.currentEditOrder.items[index].total = 
      window.currentEditOrder.items[index].quantity * window.currentEditOrder.items[index].price;
    
    // Recalculate order totals
    window.currentEditOrder.subtotal = window.currentEditOrder.items.reduce((sum, item) => sum + item.total, 0);
    window.currentEditOrder.tax = window.currentEditOrder.subtotal * 0.085;
    window.currentEditOrder.serviceCharge = 2.00;
    window.currentEditOrder.total = window.currentEditOrder.subtotal + window.currentEditOrder.tax + window.currentEditOrder.serviceCharge;
  }
}

function removeOrderItem(index) {
  if (window.currentEditOrder && window.currentEditOrder.items.length > 1) {
    window.currentEditOrder.items.splice(index, 1);
    // Re-render the edit form
    const editItemsContainer = document.getElementById('editOrderItems');
    editItemsContainer.innerHTML = window.currentEditOrder.items.map((item, idx) => `
      <div class="edit-item-row">
        <input type="text" value="${item.name}" onchange="updateOrderItem(${idx}, 'name', this.value)">
        <input type="number" value="${item.quantity}" min="1" onchange="updateOrderItem(${idx}, 'quantity', this.value)">
        <input type="number" value="${item.price}" step="0.01" min="0" onchange="updateOrderItem(${idx}, 'price', this.value)">
        <button class="btn-danger" onclick="removeOrderItem(${idx})">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `).join('');
  }
}

function addOrderItem() {
  if (window.currentEditOrder) {
    window.currentEditOrder.items.push({
      name: 'New Item',
      quantity: 1,
      price: 0.00,
      total: 0.00
    });
    
    // Re-render the edit form
    const editItemsContainer = document.getElementById('editOrderItems');
    editItemsContainer.innerHTML = window.currentEditOrder.items.map((item, idx) => `
      <div class="edit-item-row">
        <input type="text" value="${item.name}" onchange="updateOrderItem(${idx}, 'name', this.value)">
        <input type="number" value="${item.quantity}" min="1" onchange="updateOrderItem(${idx}, 'quantity', this.value)">
        <input type="number" value="${item.price}" step="0.01" min="0" onchange="updateOrderItem(${idx}, 'price', this.value)">
        <button class="btn-danger" onclick="removeOrderItem(${idx})">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `).join('');
  }
}

function addItemFromMenu() {
  const select = document.getElementById('menuPicker');
  if (!select || !window.currentEditOrder) return;
  const itemName = select.value;
  if (!itemName) return;
  const price = (window.menuNameToPrice && window.menuNameToPrice[itemName] != null)
    ? Number(window.menuNameToPrice[itemName])
    : 0;
  window.currentEditOrder.items.push({
    name: itemName,
    quantity: 1,
    price: price,
    total: price
  });
  // Re-render the edit form list
  const editItemsContainer = document.getElementById('editOrderItems');
  editItemsContainer.innerHTML = window.currentEditOrder.items.map((item, idx) => `
    <div class="edit-item-row">
      <input type="text" value="${item.name}" onchange="updateOrderItem(${idx}, 'name', this.value)">
      <input type="number" value="${item.quantity}" min="1" onchange="updateOrderItem(${idx}, 'quantity', this.value)">
      <input type="number" value="${item.price}" step="0.01" min="0" onchange="updateOrderItem(${idx}, 'price', this.value)">
      <button class="btn-danger" onclick="removeOrderItem(${idx})">
        <i class="fas fa-trash"></i>
      </button>
    </div>
  `).join('');
  // Update totals
  updateOrderItem(window.currentEditOrder.items.length - 1, 'price', price);
}

function saveOrderChanges(orderId) {
  if (!window.currentEditOrder || !window.currentEditTableId) {
    showNotification('No changes to save', 'error');
    return;
  }
  
  // Update the order in the placedOrders object
  const tableId = window.currentEditOrder.tableId;
  const orderIndex = placedOrders[tableId].findIndex(order => order.orderId === orderId);
  
  if (orderIndex !== -1) {
    // Update the order with new data
    placedOrders[tableId][orderIndex] = { ...window.currentEditOrder };
    
    // If table changed, move order to new table
    if (tableId !== window.currentEditTableId) {
      placedOrders[tableId].push(placedOrders[window.currentEditTableId][orderIndex]);
      placedOrders[window.currentEditTableId].splice(orderIndex, 1);
    }
    
    renderOrderManagement();
    closeEditModal();
    showNotification(`Order ${orderId} updated successfully`, 'success');
  } else {
    showNotification('Order not found', 'error');
  }
}

// Order management is now focused on completed orders only
