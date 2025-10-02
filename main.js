// Main script.js - Restaurant POS System
// This file imports and coordinates all the separated modules

// Import all modules
// Note: In a real project, you would use ES6 modules or a bundler
// For now, we'll include them as separate script tags in HTML

// Module dependencies:
// - navigation.js: Navigation and tab switching
// - table-management.js: Table system and operations
// - order-management.js: Order handling and status management
// - menu-system.js: Menu loading and item management
// - utilities.js: Helper functions and notifications
// - billing.js: PDF generation and bill management

// Global variables that need to be accessible across modules
// These are defined in table-management.js but referenced in other modules
window.tables = [];
window.currentOrders = {};
window.placedOrders = {};
window.activeTableId = null;
window.orderCounter = 1;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
  console.log('Restaurant POS System initialized');
  console.log('All modules loaded successfully');
  
  // The individual modules will handle their own initialization
  // through their respective DOMContentLoaded event listeners
});

// Export functions that might be needed globally
// (In a real module system, these would be proper exports)
window.navigateTo = window.navigateTo || function() {};
window.showNotification = window.showNotification || function() {};
window.capitalize = window.capitalize || function() {};

