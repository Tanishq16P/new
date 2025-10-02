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

