// Load Menu from Database 
async function loadMenu() {
  try {
    const res = await fetch("get_menu.php");
    const data = await res.json();

    window.menuData = data;
    window.menuItemsFlat = [];
    window.menuNameToPrice = {};

    // Build flat list and name-to-price map with de-duplication per category+name
    const seenFlatKeys = new Set();
    Object.keys(data).forEach(category => {
      data[category].forEach(item => {
        const normalizedName = String(item.name || "").trim();
        const key = `${category}||${normalizedName.toLowerCase()}`;
        if (seenFlatKeys.has(key)) return;
        seenFlatKeys.add(key);
        window.menuItemsFlat.push({ category, name: normalizedName, price: Number(item.price) });
        // Store the latest price by name (case-insensitive). If same name in multiple categories,
        // last one wins which is acceptable for quick pickers.
        window.menuNameToPrice[normalizedName] = Number(item.price);
      });
    });

    for (let category in data) {
      const gridId = category.toLowerCase().replace(" ", "-");
      const grid = document.getElementById(gridId);
      if (!grid) continue;
      grid.innerHTML = "";

      // De-duplicate items by name within this category (case-insensitive)
      const seenNames = new Set();
      data[category].forEach(item => {
        const normalizedName = String(item.name || "").trim();
        const nameKey = normalizedName.toLowerCase();
        if (seenNames.has(nameKey)) return;
        seenNames.add(nameKey);
        const card = document.createElement("div");
        card.className = "menu-card";
        card.innerHTML = `
          <h3>${normalizedName}</h3>
          <p class="price">₹${item.price}</p>
          <button onclick="addToOrder('${normalizedName.replace(/'/g, "\\'")}', ${item.price})">Add</button>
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
    showNotification('Please select a table first', 'warning');
    return;
  }
  if (!currentOrders[activeTableId]) {
    currentOrders[activeTableId] = { items: [], subtotal: 0, tax: 0, serviceCharge: 0, total: 0 };
  }
  const order = currentOrders[activeTableId];
  const existing = order.items.find(i => i.name === name);
  if (existing) {
    existing.quantity++;
    existing.total = existing.price * existing.quantity;
  } else {
    order.items.push({ name, price, quantity: 1, total: price });
  }
  calculateOrderTotal();
  renderTableOrderItems();
  showNotification(`Added ${name} to Table ${activeTableId}`, 'success');
}

// Auto-refresh menu every 5s
document.addEventListener("DOMContentLoaded", () => {
  loadMenu();
  setInterval(loadMenu, 5000);
});
