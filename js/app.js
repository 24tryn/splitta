/**
 * Splitta Dashboard - Main Application Script
 * Handles app functionality, data management, and interactions
 */

// Global app data structure
let appData = {
  groups: [],
  balance: {
    owed: 0.00,
    owe: 0.00
  },
  expenses: [],
  contacts: [],
  inviteHistory: []
};

/**
 * CURRENCY MANAGEMENT SYSTEM
 * Allows users to select their preferred currency
 */

const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', name: 'US Dollar' },
  NGN: { code: 'NGN', symbol: '₦', name: 'Nigerian Naira' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound' }
};

let currentCurrency = 'USD'; // Default currency

/**
 * Initialize currency from localStorage
 */
function initializeCurrency() {
  const saved = localStorage.getItem('splitta_currency');
  if (saved && CURRENCIES[saved]) {
    currentCurrency = saved;
  } else {
    currentCurrency = 'USD';
    localStorage.setItem('splitta_currency', 'USD');
  }
  console.log('✓ Currency initialized:', currentCurrency);
}

/**
 * Set the user's preferred currency
 */
function setCurrency(currencyCode) {
  if (CURRENCIES[currencyCode]) {
    currentCurrency = currencyCode;
    localStorage.setItem('splitta_currency', currencyCode);
    
    // Broadcast currency change to all pages
    const event = new CustomEvent('currencyChanged', {
      detail: { currency: currencyCode, symbol: CURRENCIES[currencyCode].symbol }
    });
    window.dispatchEvent(event);
    
    console.log('✓ Currency changed to:', currencyCode);
    return true;
  }
  return false;
}

/**
 * Get the current currency code
 */
function getCurrentCurrency() {
  return currentCurrency;
}

/**
 * Get currency symbol
 */
function getCurrencySymbol(code = currentCurrency) {
  return CURRENCIES[code]?.symbol || '$';
}

/**
 * Format amount with current currency
 */
function formatCurrency(amount) {
  const symbol = getCurrencySymbol();
  return `${symbol}${parseFloat(amount).toFixed(2)}`;
}

/**
 * Get all available currencies
 */
function getAllCurrencies() {
  return Object.entries(CURRENCIES).map(([code, data]) => ({
    code,
    ...data
  }));
}

/**
 * Convert dollars to cents (integer) to avoid floating-point math
 */
function dollarsToCents(dollars) {
  return Math.round(dollars * 100);
}

/**
 * Convert cents back to dollars (with proper rounding)
 */
function centsToDollars(cents) {
  return Math.round(cents) / 100;
}

/**
 * BALANCE AUDIT LOG
 * Keeps track of all balance changes for debugging
 */
let balanceAuditLog = [];

function logBalanceAudit(event, data) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    event: event,
    data: data
  };
  balanceAuditLog.push(logEntry);
  localStorage.setItem('splitta_balance_audit', JSON.stringify(balanceAuditLog));
  console.log(`📋 Audit: ${event}`, data);
}

/**
 * GET BALANCE AUDIT LOG
 */
function getBalanceAuditLog() {
  const stored = localStorage.getItem('splitta_balance_audit');
  if (stored) {
    balanceAuditLog = JSON.parse(stored);
  }
  return balanceAuditLog;
}

/**
 * CLEAR BALANCE AUDIT LOG
 */
function clearBalanceAuditLog() {
  balanceAuditLog = [];
  localStorage.removeItem('splitta_balance_audit');
}

/**
 * Validate reconciliation: total bill must equal sum of splits
 */
function reconcileExpense(totalAmountCents, splitAmountsCents) {
  const totalSplitCents = splitAmountsCents.reduce((sum, amount) => sum + Math.round(amount), 0);
  const discrepancyCents = Math.abs(totalAmountCents - totalSplitCents);
  
  const reconciliation = {
    isValid: discrepancyCents <= 1, // Allow 1 cent rounding error
    totalAmountCents: totalAmountCents,
    totalSplitCents: totalSplitCents,
    discrepancyCents: discrepancyCents,
    discrepancyDollars: centsToDollars(discrepancyCents)
  };
  
  if (!reconciliation.isValid) {
    console.error('⚠️ RECONCILIATION FAILED!', reconciliation);
    logBalanceAudit('RECONCILIATION_FAILED', {
      expected: totalAmountCents,
      actual: totalSplitCents,
      error: discrepancyCents
    });
  }
  
  return reconciliation;
}

/**
 * SHARED BALANCE CALCULATION FUNCTION (Primary Source of Truth)
 * Calculates balance from expense data using integer arithmetic
 * @param {Array} billItems - Array of expenses to sum
 * @returns {Object} Balance with owed, owing, and net (all in cents)
 */
function calculateGlobalBalance(billItems = null) {
  const items = billItems || appData.expenses;
  
  let totalOwedTomeInCents = 0;
  let totalIOweCents = 0;
  
  items.forEach(expense => {
    const amountCents = dollarsToCents(expense.amount);
    const numSplitWith = Array.isArray(expense.splitWith) ? expense.splitWith.length : 0;
    const totalPeople = numSplitWith + 1; // Include "You"
    
    // Calculate per-person share (in cents)
    const perPersonCents = Math.round(amountCents / totalPeople);
    const yourShareCents = perPersonCents;
    
    // If you paid, you're owed the amount minus your share
    if (expense.paidBy === 'You') {
      const yourOweFromOthersCents = amountCents - yourShareCents;
      totalOwedTomeInCents += yourOweFromOthersCents;
      
      // Reconcile this expense split
      const splitAmountsCents = Array(numSplitWith).fill(perPersonCents);
      splitAmountsCents.push(yourShareCents);
      reconcileExpense(amountCents, splitAmountsCents);
    } else {
      // If someone else paid, you owe them your share
      totalIOweCents += yourShareCents;
    }
  });
  
  const netCents = totalOwedTomeInCents - totalIOweCents;
  
  const result = {
    totalOwedTomeInCents: totalOwedTomeInCents,
    totalIOweCents: totalIOweCents,
    netInCents: netCents,
    // Convert to dollars for display
    totalOwedTome: centsToDollars(totalOwedTomeInCents),
    totalIOwe: centsToDollars(totalIOweCents),
    net: centsToDollars(netCents)
  };
  
  console.log('✓ Global Balance Calculated:', result);
  return result;
}

/**
 * VERIFY ALL BALANCES ARE SYNCED
 * This should be called after any data change
 */
function verifyBalanceSync() {
  const globalBalance = calculateGlobalBalance();
  const dashboardBalance = appData.balance;
  
  const globalNetCents = globalBalance.netInCents;
  const dashboardNetCents = dollarsToCents(dashboardBalance.owed - dashboardBalance.owe);
  
  const isSynced = Math.abs(globalNetCents - dashboardNetCents) <= 1;
  
  const syncReport = {
    isSynced: isSynced,
    globalNetCents: globalNetCents,
    dashboardNetCents: dashboardNetCents,
    diffCents: Math.abs(globalNetCents - dashboardNetCents),
    globalNet: centsToDollars(globalNetCents),
    dashboardNet: centsToDollars(dashboardNetCents)
  };
  
  if (!isSynced) {
    console.error('🔴 BALANCE SYNC FAILED!', syncReport);
    logBalanceAudit('SYNC_FAILED', syncReport);
  } else {
    console.log('✓ Balances are synced:', syncReport);
  }
  
  return syncReport;
}

/**
 * UPDATE DASHBOARD BALANCE (use this to sync)
 * Always recalculates from expenses to ensure accuracy
 */
function updateDashboardBalance() {
  const balance = calculateGlobalBalance();
  appData.balance.owed = balance.totalOwedTome;
  appData.balance.owe = balance.totalIOwe;
  localStorage.setItem("splitta_balance", JSON.stringify(appData.balance));
  loadDashboardData();
  
  // Verify sync after update
  verifyBalanceSync();
  
  return balance;
}

/**
 * BROADCAST BALANCE UPDATE TO ALL PAGES
 * Triggers refresh in dashboard, settlement, and any other open tabs
 */
function broadcastBalanceUpdate() {
  // Create custom event that any page can listen to
  const event = new CustomEvent('balanceUpdated', {
    detail: calculateGlobalBalance()
  });
  window.dispatchEvent(event);
  
  // Also update localStorage
  const syncTimestamp = Date.now();
  localStorage.setItem('splitta_last_balance_update', syncTimestamp);
  
  console.log('📢 Balance update broadcast sent');
}

/**
 * Initialize app data from localStorage
 */
function initAppData() {
  // Load groups from localStorage
  const savedGroups = localStorage.getItem("splitta_groups");
  if (savedGroups) {
    appData.groups = JSON.parse(savedGroups);
  }
  
  // Load expenses from localStorage
  const savedExpenses = localStorage.getItem("splitta_expenses");
  if (savedExpenses) {
    appData.expenses = JSON.parse(savedExpenses);
  }
  
  // Load balance from localStorage
  const savedBalance = localStorage.getItem("splitta_balance");
  if (savedBalance) {
    appData.balance = JSON.parse(savedBalance);
  }
  
  // Load contacts from localStorage
  const savedContacts = localStorage.getItem("splitta_contacts");
  if (savedContacts) {
    appData.contacts = JSON.parse(savedContacts);
  }
  
  // Load invite history from localStorage
  const savedInvites = localStorage.getItem("splitta_invite_history");
  if (savedInvites) {
    appData.inviteHistory = JSON.parse(savedInvites);
  }
  
  // Initialize currency preference
  initializeCurrency();
  
  console.log("App data initialized:", appData);
}

// Initialize app on DOM ready
document.addEventListener("DOMContentLoaded", function () {
  initAppData();
  initializeApp();
  loadDashboardData();
  setupEventListeners();
});

/**
 * Initialize the entire application
 */
function initializeApp() {
  console.log("Initializing Splitta app...");
  setupExpenseButtons();
  setupFormHandlers();
  validateSessionStorage();
}

/**
 * Setup expense-related button interactions
 */
function setupExpenseButtons() {
  const addExpenseButtons = document.querySelectorAll("[href*='add-expense']");
  addExpenseButtons.forEach(btn => {
    btn.addEventListener("click", function(e) {
      console.log("Opening add expense page");
    });
  });
}

/**
 * Setup form handlers for creating groups and expenses
 */
function setupFormHandlers() {
  const forms = document.querySelectorAll("form");
  forms.forEach(form => {
    form.addEventListener("submit", function(e) {
      e.preventDefault();
      handleFormSubmit(form);
    });
  });
}

/**
 * Handle form submissions
 */
function handleFormSubmit(form) {
  const formData = new FormData(form);
  console.log("Form submitted with data:", Object.fromEntries(formData));
  // You can add specific form handling here
}

/**
 * Load and display dashboard data
 */
function loadDashboardData() {
  console.log("Loading dashboard data...");
  
  // ALWAYS calculate fresh from expenses for accuracy
  const balance = calculateGlobalBalance();
  
  // Update balance cards if they exist
  const owedAmount = document.querySelector(".text-primary.text-3xl");
  const oweAmount = document.querySelector(".text-tertiary.text-3xl");
  
  if (owedAmount) {
    owedAmount.textContent = "$" + balance.totalOwedTome.toFixed(2);
  }
  if (oweAmount) {
    oweAmount.textContent = "$" + balance.totalIOwe.toFixed(2);
  }
  
  // Verify sync
  verifyBalanceSync();
  
  console.log("✓ Dashboard data loaded successfully with calculated balance");
}

/**
 * Setup general event listeners
 */
function setupEventListeners() {
  // Search functionality
  const searchIcons = document.querySelectorAll('[aria-label="search"], .material-symbols-outlined');
  searchIcons.forEach(icon => {
    if (icon.textContent.includes("search")) {
      icon.addEventListener("click", openSearchModal);
    }
  });

  // Category buttons on add-expense page
  const categoryButtons = document.querySelectorAll("button[class*='rounded-xl']");
  categoryButtons.forEach(btn => {
    btn.addEventListener("click", function(e) {
      if (this.parentElement.classList.contains("grid")) {
        categoryButtons.forEach(b => b.classList.remove("border-b-2", "border-primary"));
        this.classList.add("border-b-2", "border-primary");
      }
    });
  });

  // Add-friend button
  const addFriendBtn = document.querySelector(".material-symbols-outlined:contains('person_add')");
  if (addFriendBtn) {
    addFriendBtn.addEventListener("click", addFriendToExpense);
  }
}

/**
 * Open search modal
 */
function openSearchModal() {
  console.log("Opening search modal");
  alert("Search functionality coming soon!");
}

/**
 * Add friend to expense split
 */
function addFriendToExpense() {
  console.log("Adding friend to expense");
  const friendName = prompt("Enter friend's name:");
  if (friendName) {
    console.log("Added friend:", friendName);
  }
}

/**
 * Save expense to app data
 */
function saveExpense(expenseData) {
  appData.expenses.push(expenseData);
  localStorage.setItem("splitta_expenses", JSON.stringify(appData.expenses));
  
  // CRITICAL: Update balance and broadcast to all views
  updateDashboardBalance();
  broadcastBalanceUpdate();
  
  logBalanceAudit('EXPENSE_ADDED', {
    expenseId: expenseData.id,
    amount: expenseData.amount,
    newBalance: calculateGlobalBalance()
  });
  
  console.log("✓ Expense saved and broadcast:", expenseData);
}

/**
 * Update balance display (deprecated - use updateDashboardBalance instead)
 * @deprecated Use updateDashboardBalance() to ensure sync
 */
function updateBalance(owed, owe) {
  console.warn('⚠️ updateBalance() is deprecated. Use updateDashboardBalance() instead.');
  appData.balance.owed = owed;
  appData.balance.owe = owe;
  localStorage.setItem("splitta_balance", JSON.stringify(appData.balance));
  
  // Verify and broadcast
  verifyBalanceSync();
  broadcastBalanceUpdate();
  
  loadDashboardData();
}

/**
 * Validate session storage and sync data
 */
function validateSessionStorage() {
  const savedExpenses = localStorage.getItem("splitta_expenses");
  const savedBalance = localStorage.getItem("splitta_balance");
  
  if (savedExpenses) {
    appData.expenses = JSON.parse(savedExpenses);
  }
  if (savedBalance) {
    appData.balance = JSON.parse(savedBalance);
  }
}

/**
 * Create a new group
 */
function createGroup(groupName, members = []) {
  const newGroup = {
    id: Date.now(),
    name: groupName,
    members: members.length > 0 ? members : ["You"],
    totalOwed: 0,
    totalOwe: 0,
    image: "https://via.placeholder.com/56?text=" + groupName.charAt(0).toUpperCase(),
    createdDate: new Date().toISOString()
  };
  appData.groups.push(newGroup);
  saveGroups();
  console.log("Group created:", newGroup);
  return newGroup;
}

/**
 * Save all groups to localStorage
 */
function saveGroups() {
  localStorage.setItem("splitta_groups", JSON.stringify(appData.groups));
  
  // Sync balance after group changes
  updateDashboardBalance();
  broadcastBalanceUpdate();
  
  logBalanceAudit('GROUPS_SAVED', { groupCount: appData.groups.length });
}

/**
 * Add a new expense to a group
 */
function addExpenseToGroup(groupId, amount, description, category, paidBy, splitWith) {
  const expense = {
    id: Date.now(),
    groupId: groupId,
    amount: amount,
    description: description,
    category: category,
    paidBy: paidBy,
    splitWith: splitWith,
    date: new Date().toISOString()
  };
  saveExpense(expense);
  return expense;
}

/**
 * Calculate settlement amounts for a group (deprecated - use calculateGlobalBalance instead)
 * @deprecated Use calculateGlobalBalance() instead
 */
function calculateSettlement(groupId) {
  console.warn('⚠️ calculateSettlement() is deprecated. Use calculateGlobalBalance() instead.');
  
  const groupExpenses = appData.expenses.filter(exp => exp.groupId === groupId);
  const settlements = {};
  
  // Use the new cent-based calculation
  groupExpenses.forEach(expense => {
    const amountCents = dollarsToCents(expense.amount);
    const numSplitWith = Array.isArray(expense.splitWith) ? expense.splitWith.length : 0;
    const perPersonCents = Math.round(amountCents / (numSplitWith + 1));
    
    // Credit paidBy
    if (!settlements[expense.paidBy]) {
      settlements[expense.paidBy] = 0;
    }
    settlements[expense.paidBy] += centsToDollars(amountCents - perPersonCents);
    
    // Debit splitWith
    expense.splitWith.forEach(person => {
      if (!settlements[person]) {
        settlements[person] = 0;
      }
      settlements[person] -= centsToDollars(perPersonCents);
    });
  });
  
  return settlements;
}

/**
 * Get group details
 */
function getGroupDetails(groupId) {
  return appData.groups.find(g => g.id === groupId);
}

/**
 * Get all groups
 */
function getAllGroups() {
  return appData.groups;
}

/**
 * Add or update a contact invite
 */
function addContact(email, name = '') {
  const existingContact = appData.contacts.find(c => c.email.toLowerCase() === email.toLowerCase());
  
  if (existingContact) {
    existingContact.lastInvited = new Date().toISOString();
    existingContact.inviteCount = (existingContact.inviteCount || 0) + 1;
  } else {
    appData.contacts.push({
      id: Date.now(),
      email: email,
      name: name || email.split('@')[0],
      status: 'invited', // invited, joined, declined
      dateAdded: new Date().toISOString(),
      lastInvited: new Date().toISOString(),
      inviteCount: 1
    });
  }
  
  // Add to invite history
  appData.inviteHistory.push({
    id: Date.now(),
    email: email,
    invitedAt: new Date().toISOString(),
    appLink: 'https://24tryn.github.io/splitta/'
  });
  
  saveContacts();
  return appData.contacts;
}

/**
 * Generate shareable invite link
 */
function generateInviteLink(groupId = null) {
  const baseLink = 'https://24tryn.github.io/splitta/';
  const params = new URLSearchParams();
  
  params.append('ref', 'invite');
  params.append('inviteId', Date.now());
  
  if (groupId) {
    params.append('groupId', groupId);
  }
  
  return `${baseLink}?${params.toString()}`;
}

/**
 * Generate QR code data URL
 */
function generateQRCodeDataUrl(text) {
  // Using QR Server API for QR code generation
  const encodedText = encodeURIComponent(text);
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedText}`;
}

/**
 * Save contacts to localStorage
 */
function saveContacts() {
  localStorage.setItem("splitta_contacts", JSON.stringify(appData.contacts));
  localStorage.setItem("splitta_invite_history", JSON.stringify(appData.inviteHistory));
}

/**
 * Get all contacts
 */
function getAllContacts() {
  return appData.contacts;
}

/**
 * Get invite history
 */
function getInviteHistory() {
  return appData.inviteHistory;
}

/**
 * Update contact status
 */
function updateContactStatus(email, status) {
  const contact = appData.contacts.find(c => c.email.toLowerCase() === email.toLowerCase());
  if (contact) {
    contact.status = status;
    saveContacts();
  }
  return contact;
}

/**
 * Delete contact
 */
function deleteContact(contactId) {
  appData.contacts = appData.contacts.filter(c => c.id !== contactId);
  saveContacts();
  return appData.contacts;
}

/**
 * DEBUG: Print comprehensive balance report to console
 */
function printBalanceReport() {
  console.clear();
  console.log('%c=== SPLITTA BALANCE AUDIT REPORT ===', 'font-size: 16px; font-weight: bold; color: #4b3fe2;');
  
  const globalBalance = calculateGlobalBalance();
  const syncReport = verifyBalanceSync();
  const auditLog = getBalanceAuditLog();
  
  console.group('📊 Global Balance (Calculated from Expenses)');
  console.log(`  Owed to you: $${globalBalance.totalOwedTome.toFixed(2)} (${globalBalance.totalOwedTomeInCents} cents)`);
  console.log(`  You owe: $${globalBalance.totalIOwe.toFixed(2)} (${globalBalance.totalIOweCents} cents)`);
  console.log(`  Net: $${globalBalance.net.toFixed(2)} (${globalBalance.netInCents} cents)`);
  console.groupEnd();
  
  console.group('🔄 Sync Report');
  console.log(`  Is Synced: ${syncReport.isSynced ? '✓ YES' : '✗ NO'}`);
  console.log(`  Difference: ${syncReport.diffCents} cents ($${syncReport.diffCents / 100})`);
  console.groupEnd();
  
  console.group('💰 Stored Balance (appData)');
  console.log(`  Owed: $${appData.balance.owed.toFixed(2)}`);
  console.log(`  Owe: $${appData.balance.owe.toFixed(2)}`);
  console.groupEnd();
  
  console.group('📋 Recent Expenses');
  appData.expenses.slice(-5).forEach((exp, idx) => {
    console.log(`  ${idx + 1}. $${exp.amount} - ${exp.description} (Paid by: ${exp.paidBy})`);
  });
  console.groupEnd();
  
  console.group('📜 Audit Log (Last 10 events)');
  auditLog.slice(-10).forEach(entry => {
    console.log(`  [${entry.timestamp}] ${entry.event}`);
    if (entry.data) console.log(`    Data:`, entry.data);
  });
  console.groupEnd();
  
  console.log('%c=== END REPORT ===', 'font-size: 14px; font-weight: bold; color: #4b3fe2;');
}

/**
 * DEBUG: Export balance data to JSON file
 */
function exportBalanceDebugData() {
  const debugData = {
    timestamp: new Date().toISOString(),
    globalBalance: calculateGlobalBalance(),
    syncReport: verifyBalanceSync(),
    expenses: appData.expenses,
    groups: appData.groups,
    auditLog: getBalanceAuditLog(),
    localStorage: {
      balance: JSON.parse(localStorage.getItem('splitta_balance') || '{}'),
      expenses: JSON.parse(localStorage.getItem('splitta_expenses') || '[]').length,
      groups: JSON.parse(localStorage.getItem('splitta_groups') || '[]').length
    }
  };
  
  const dataStr = JSON.stringify(debugData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `splitta-debug-${Date.now()}.json`;
  link.click();
  
  console.log('✓ Debug data exported:', debugData);
  return debugData;
}

/**
 * DEBUG: Force reconciliation of all expenses
 */
function forceReconciliation() {
  console.log('%c🔄 FORCING FULL RECONCILIATION', 'font-size: 14px; font-weight: bold; color: #ff6b6b;');
  
  // Reconcile each expense
  appData.expenses.forEach((expense, idx) => {
    const amountCents = dollarsToCents(expense.amount);
    const numSplitWith = Array.isArray(expense.splitWith) ? expense.splitWith.length : 0;
    const perPersonCents = Math.round(amountCents / (numSplitWith + 1));
    
    const splitAmounts = Array(numSplitWith).fill(perPersonCents);
    if (expense.paidBy === 'You') {
      splitAmounts.push(perPersonCents);
    }
    
    const recon = reconcileExpense(amountCents, splitAmounts);
    if (!recon.isValid) {
      console.warn(`  ✗ Expense ${idx + 1} failed reconciliation:`, recon);
    } else {
      console.log(`  ✓ Expense ${idx + 1} OK`);
    }
  });
  
  // Final sync check
  const syncReport = verifyBalanceSync();
  if (syncReport.isSynced) {
    console.log('%c✓ ALL RECONCILIATIONS PASSED', 'color: #51cf66; font-weight: bold;');
  } else {
    console.log('%c✗ SYNC FAILED - See above for details', 'color: #ff6b6b; font-weight: bold;');
  }
  
  return syncReport;
}

// Export functions for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    appData,
    initializeApp,
    loadDashboardData,
    saveExpense,
    updateBalance,
    createGroup,
    addExpenseToGroup,
    calculateSettlement,
    getGroupDetails,
    getAllGroups
  };
}
