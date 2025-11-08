// Admin Panel JavaScript
let ADMIN_PASSWORD = 'admin123'; // Will be loaded from Config
let menuItems = [];
let salesData = { transactions: [] };
let allBranches = [];
let adminViewMode = localStorage.getItem('adminViewMode') || 'grid';
let selectedAdminBranchId = '';

// Initialize admin panel
document.addEventListener('DOMContentLoaded', async () => {
    // ALWAYS show login modal - require password every time
    // Clear any previous authentication to force fresh login
    sessionStorage.removeItem('adminAuthenticated');
    
    const passwordModal = document.getElementById('password-modal');
    const adminPanel = document.getElementById('admin-panel');
    
    // Always show login modal and hide admin panel on page load
    if (passwordModal) passwordModal.classList.remove('hidden');
    if (adminPanel) adminPanel.classList.add('hidden');
    
    // Initialize API service
    await apiService.initialize();
    
    // Load admin password from Config
    await loadAdminPassword();
    
    // Setup password authentication
    setupPasswordAuth();
});

// Load admin password from Config
async function loadAdminPassword() {
    try {
        // Wait for API service to be initialized
        if (!apiService.appsScriptUrl) {
            await apiService.initialize();
        }
        
        // Try to get config from API
        let config;
        try {
            config = await apiService.makeRequest('config');
            console.log('Config loaded from API:', config);
        } catch (e) {
            console.warn('Could not load config from API, trying alternative:', e);
            // Try alternative endpoint
            try {
                config = await apiService.makeRequest('?action=config');
                console.log('Config loaded from alternative endpoint:', config);
            } catch (e2) {
                console.warn('Could not load config from alternative endpoint:', e2);
            }
        }
        
        if (config && config.adminPassword) {
            ADMIN_PASSWORD = config.adminPassword;
            console.log('✅ Admin password loaded from Config:', ADMIN_PASSWORD);
        } else {
            console.warn('⚠️ Admin password not found in config, using default');
        }
    } catch (error) {
        console.warn('Could not load admin password from Config:', error);
    }
}

// Password authentication
function setupPasswordAuth() {
    const passwordModal = document.getElementById('password-modal');
    const loginBtn = document.getElementById('login-btn');
    const passwordInput = document.getElementById('password-input');
    const errorMessage = document.getElementById('error-message');
    const adminPanel = document.getElementById('admin-panel');
    
    // Always ensure modal is visible and panel is hidden (require fresh login)
    if (passwordModal) passwordModal.classList.remove('hidden');
    if (adminPanel) adminPanel.classList.add('hidden');
    
    // Clear password input
    if (passwordInput) passwordInput.value = '';
    
    // Add event listener for login button
    loginBtn.addEventListener('click', async () => {
        const enteredPassword = passwordInput.value.trim();
        
        // Validate: password must not be empty
        if (!enteredPassword) {
            errorMessage.textContent = 'Please enter a password.';
            passwordInput.focus();
            return;
        }
        
        // Validate: ADMIN_PASSWORD must be loaded
        if (!ADMIN_PASSWORD || ADMIN_PASSWORD.trim() === '') {
            errorMessage.textContent = 'Password not configured. Please check Config sheet.';
            passwordInput.focus();
            return;
        }
        
        // Check password match
        if (enteredPassword === ADMIN_PASSWORD.trim()) {
            // Set authentication (but it will be cleared on next page load)
            sessionStorage.setItem('adminAuthenticated', 'true');
            passwordModal.classList.add('hidden');
            adminPanel.classList.remove('hidden');
            errorMessage.textContent = '';
            
            // Load data after successful authentication
            try {
                await loadMenu();
                await loadSalesData();
                await loadBranchesForAdmin();
                setupEventListeners();
                updateAdminViewMode(adminViewMode);
            } catch (error) {
                console.error('Error loading admin data after login:', error);
            }
        } else {
            errorMessage.textContent = 'Incorrect password. Please try again.';
            passwordInput.value = '';
            passwordInput.focus();
        }
    });
    
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            loginBtn.click();
        }
    });
}

// Load menu from Google Sheets or fallback
async function loadMenu() {
    try {
        // Try to load from Google Sheets (all branches)
        // For admin, we show all menu items from all branches
        const allBranches = await apiService.getBranches();
        const branches = allBranches.branches || [];
        
        menuItems = [];
        
        // Load menu for each branch
        for (const branch of branches) {
            try {
                const response = await apiService.getMenu(branch.id);
                const items = response.items || [];
                menuItems.push(...items);
            } catch (error) {
                console.error(`Error loading menu for branch ${branch.id}:`, error);
            }
        }
        
        // Save to localStorage as backup
        localStorage.setItem('admin_menu', JSON.stringify(menuItems));
        renderMenuItems();
    } catch (error) {
        console.error('Error loading menu from API:', error);
        // Fallback to localStorage
        const savedMenu = localStorage.getItem('admin_menu');
        if (savedMenu) {
            menuItems = JSON.parse(savedMenu);
            renderMenuItems();
        } else {
            // Fallback to JSON file
            try {
                const response = await fetch('data/menu.json');
                const data = await response.json();
                menuItems = data.items || data;
                localStorage.setItem('admin_menu', JSON.stringify(menuItems));
                renderMenuItems();
            } catch (e) {
                console.error('Error loading menu:', e);
                menuItems = [];
                alert('Error loading menu. Starting with empty menu.');
            }
        }
    }
}

// Save menu to localStorage
async function saveMenu() {
    // Save to localStorage (primary storage)
    localStorage.setItem('admin_menu', JSON.stringify(menuItems));
    
    // Create downloadable JSON file
    const menuData = { items: menuItems };
    const blob = new Blob([JSON.stringify(menuData, null, 2)], { type: 'application/json' });
    
    // Optional: auto-download the updated menu.json for backup
    // Uncomment if you want automatic download on save
    // const url = URL.createObjectURL(blob);
    // const a = document.createElement('a');
    // a.href = url;
    // a.download = 'menu.json';
    // a.click();
    // URL.revokeObjectURL(url);
}

// Load sales data from localStorage (where transactions are saved)
async function loadSalesData() {
    // Load from localStorage (primary storage)
    const savedSales = localStorage.getItem('restaurant_sales');
    if (savedSales && JSON.parse(savedSales).transactions.length > 0) {
        salesData = JSON.parse(savedSales);
        return;
    }
    
    // Fallback to JSON file (load sample data if localStorage is empty)
    try {
        const response = await fetch('data/sales.json');
        salesData = await response.json();
        // Save to localStorage (sync sample data)
        localStorage.setItem('restaurant_sales', JSON.stringify(salesData));
    } catch (error) {
        // Initialize empty if both fail
        salesData = { transactions: [] };
        localStorage.setItem('restaurant_sales', JSON.stringify(salesData));
    }
}

// Render menu items in admin panel
function renderMenuItems() {
    const menuItemsAdmin = document.getElementById('menu-items-admin');
    menuItemsAdmin.innerHTML = '';
    
    // Apply view mode class
    menuItemsAdmin.className = 'menu-items-admin';
    if (adminViewMode === 'list') {
        menuItemsAdmin.classList.add('list-view');
    }
    
    // Filter by branch if selected
    let filteredItems = menuItems;
    if (selectedAdminBranchId) {
        filteredItems = menuItems.filter(item => item.branchId == selectedAdminBranchId);
    }
    
    if (!filteredItems || filteredItems.length === 0) {
        menuItemsAdmin.innerHTML = '<p style="padding: 20px; text-align: center; color: #999;">No menu items found. Click "Add New Item" to get started.</p>';
        return;
    }
    
    filteredItems.forEach(item => {
        const itemCard = document.createElement('div');
        itemCard.className = 'menu-item-admin';
        
        let priceDisplay = '';
        if (item.hasSizes && item.sizes) {
            priceDisplay = `
                <p>Quarter: ₹${item.sizes.quarter.price}</p>
                <p>Half: ₹${item.sizes.half.price}</p>
                <p>Full: ₹${item.sizes.full.price}</p>
            `;
        } else {
            priceDisplay = `<p>Price: ₹${item.price || 'N/A'}</p>`;
        }
        
        const imageUrl = item.image || `https://via.placeholder.com/300x150?text=${encodeURIComponent(item.name)}`;
        const branchName = allBranches.find(b => b.id == item.branchId)?.name || `Branch ${item.branchId}`;
        
        if (adminViewMode === 'list') {
            itemCard.innerHTML = `
                <img src="${imageUrl}" alt="${item.name}" crossorigin="anonymous" onerror="this.onerror=null; this.src='https://via.placeholder.com/300x150/667eea/ffffff?text=${encodeURIComponent(item.name)}'">
                <div style="flex: 1;">
                    <h3>${item.name}</h3>
                    <p style="color: #667eea; font-size: 0.9em; margin: 5px 0;">${branchName}</p>
                    ${priceDisplay}
                </div>
                <div class="item-actions">
                    <button class="btn btn-primary" onclick="editItem(${item.id}, '${item.branchId}')">Edit</button>
                    <button class="btn btn-danger" onclick="deleteItem(${item.id}, '${item.branchId}')">Delete</button>
                </div>
            `;
        } else {
            itemCard.innerHTML = `
                <img src="${imageUrl}" alt="${item.name}" crossorigin="anonymous" onerror="this.onerror=null; this.src='https://via.placeholder.com/300x150/667eea/ffffff?text=${encodeURIComponent(item.name)}'">
                <h3>${item.name}</h3>
                <p style="color: #667eea; font-size: 0.9em; margin: 5px 0;">${branchName}</p>
                ${priceDisplay}
                <div class="item-actions">
                    <button class="btn btn-primary" onclick="editItem(${item.id}, '${item.branchId}')">Edit</button>
                    <button class="btn btn-danger" onclick="deleteItem(${item.id}, '${item.branchId}')">Delete</button>
                </div>
            `;
        }
        
        menuItemsAdmin.appendChild(itemCard);
    });
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('add-item-btn').addEventListener('click', () => openItemModal());
    document.getElementById('cancel-btn').addEventListener('click', () => closeItemModal());
    document.getElementById('item-form').addEventListener('submit', handleItemSubmit);
    document.getElementById('has-sizes').addEventListener('change', toggleSizeOptions);
    document.getElementById('item-image').addEventListener('change', handleImagePreview);
    document.getElementById('item-image-url').addEventListener('input', handleImageUrlChange);
    document.getElementById('item-image-url').addEventListener('change', handleImageUrlChange);
    document.getElementById('generate-report-btn').addEventListener('click', openSalesReportModal);
    document.getElementById('close-report-modal').addEventListener('click', closeSalesReportModal);
    document.getElementById('generate-report').addEventListener('click', generateSalesReport);
    document.getElementById('view-dashboard').addEventListener('click', openDashboard);
    document.getElementById('close-dashboard').addEventListener('click', closeDashboard);
    document.getElementById('apply-dashboard-filters').addEventListener('click', updateDashboard);
    
    // Admin branch selector
    const adminBranchSelect = document.getElementById('admin-branch-selector');
    if (adminBranchSelect) {
        adminBranchSelect.addEventListener('change', (e) => {
            selectedAdminBranchId = e.target.value;
            renderMenuItems();
        });
    }
    
    // Admin view toggle buttons
    const adminGridBtn = document.getElementById('admin-grid-view-btn');
    const adminListBtn = document.getElementById('admin-list-view-btn');
    if (adminGridBtn) {
        adminGridBtn.addEventListener('click', () => setAdminViewMode('grid'));
    }
    if (adminListBtn) {
        adminListBtn.addEventListener('click', () => setAdminViewMode('list'));
    }
    
    // Refresh branches button
    const refreshBtn = document.getElementById('refresh-branches-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', async () => {
            await refreshBranches();
        });
    }
    document.getElementById('export-excel').addEventListener('click', exportToExcel);
}

// Set admin view mode
function setAdminViewMode(mode) {
    adminViewMode = mode;
    localStorage.setItem('adminViewMode', mode);
    updateAdminViewMode(mode);
    renderMenuItems();
}

// Update admin view mode UI
function updateAdminViewMode(mode) {
    const adminGridBtn = document.getElementById('admin-grid-view-btn');
    const adminListBtn = document.getElementById('admin-list-view-btn');
    
    if (mode === 'list') {
        if (adminGridBtn) adminGridBtn.classList.remove('active');
        if (adminListBtn) adminListBtn.classList.add('active');
    } else {
        if (adminGridBtn) adminGridBtn.classList.add('active');
        if (adminListBtn) adminListBtn.classList.remove('active');
    }
}

// Open Sales Report Modal
async function openSalesReportModal() {
    await loadSalesData();
    document.getElementById('sales-report-modal').classList.remove('hidden');
}

// Close Sales Report Modal
function closeSalesReportModal() {
    document.getElementById('sales-report-modal').classList.add('hidden');
}

// Chart instances
let cumulativeTrendChart = null;
let itemPieChart = null;
let dailySalesChart = null;
let revenueBarChart = null;

// Open dashboard
async function openDashboard() {
    await loadSalesData();
    document.getElementById('dashboard-modal').classList.remove('hidden');
    updateDashboard();
}

// Close dashboard
function closeDashboard() {
    document.getElementById('dashboard-modal').classList.add('hidden');
}

// Update dashboard with filters
function updateDashboard() {
    const fromDate = document.getElementById('dashboard-from-date').value;
    const toDate = document.getElementById('dashboard-to-date').value;
    
    let filteredTransactions = salesData.transactions || [];
    
    if (fromDate) {
        filteredTransactions = filteredTransactions.filter(t => t.date >= fromDate);
    }
    
    if (toDate) {
        filteredTransactions = filteredTransactions.filter(t => t.date <= toDate);
    }
    
    if (filteredTransactions.length === 0) {
        alert('No transactions found for the selected period.');
        return;
    }
    
    updateSummaryCards(filteredTransactions);
    updateCharts(filteredTransactions);
}

// Update summary cards
function updateSummaryCards(transactions) {
    const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
    const totalTransactions = transactions.length;
    const avgOrderValue = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;
    
    // Calculate top item
    const itemBreakdown = {};
    transactions.forEach(transaction => {
        transaction.items.forEach(item => {
            const key = item.name;
            if (!itemBreakdown[key]) {
                itemBreakdown[key] = { quantity: 0, revenue: 0 };
            }
            itemBreakdown[key].quantity += item.quantity;
            itemBreakdown[key].revenue += item.price * item.quantity;
        });
    });
    
    let topItem = '-';
    let maxQuantity = 0;
    Object.entries(itemBreakdown).forEach(([name, data]) => {
        if (data.quantity > maxQuantity) {
            maxQuantity = data.quantity;
            topItem = name;
        }
    });
    
    document.getElementById('total-revenue').textContent = `₹${totalRevenue.toFixed(2)}`;
    document.getElementById('total-transactions').textContent = totalTransactions;
    document.getElementById('avg-order-value').textContent = `₹${avgOrderValue.toFixed(2)}`;
    document.getElementById('top-item').textContent = topItem;
}

// Update all charts
function updateCharts(transactions) {
    updateCumulativeTrendChart(transactions);
    updateItemPieChart(transactions);
    updateDailySalesChart(transactions);
    updateRevenueBarChart(transactions);
}

// Cumulative Trend Chart
function updateCumulativeTrendChart(transactions) {
    const ctx = document.getElementById('cumulative-trend-chart');
    if (!ctx) return;
    
    // Sort transactions by date
    const sortedTransactions = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Group by date and calculate cumulative
    const dateMap = {};
    let cumulativeTotal = 0;
    
    sortedTransactions.forEach(transaction => {
        const date = transaction.date;
        cumulativeTotal += transaction.total;
        if (!dateMap[date]) {
            dateMap[date] = { date, cumulative: 0, daily: 0 };
        }
        dateMap[date].cumulative = cumulativeTotal;
        dateMap[date].daily += transaction.total;
    });
    
    const dates = Object.keys(dateMap).sort();
    const cumulativeData = dates.map(date => dateMap[date].cumulative);
    
    if (cumulativeTrendChart) {
        cumulativeTrendChart.destroy();
    }
    
    cumulativeTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Cumulative Revenue',
                data: cumulativeData,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 6,
                pointHoverRadius: 8,
                pointBackgroundColor: '#667eea',
                pointBorderColor: '#fff',
                pointBorderWidth: 3,
                pointHoverBackgroundColor: '#5568d3',
                pointHoverBorderColor: '#fff',
                pointHoverBorderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 15,
                        font: {
                            size: 12,
                            weight: '600'
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    },
                    borderColor: '#667eea',
                    borderWidth: 2,
                    cornerRadius: 8,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            return 'Revenue: ₹' + context.parsed.y.toLocaleString('en-IN');
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: true,
                        color: 'rgba(0, 0, 0, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        font: {
                            size: 11
                        },
                        maxRotation: 45,
                        minRotation: 45
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        display: true,
                        color: 'rgba(0, 0, 0, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        font: {
                            size: 11
                        },
                        callback: function(value) {
                            return '₹' + value.toLocaleString('en-IN');
                        }
                    }
                }
            }
        }
    });
}

// Item Pie Chart
function updateItemPieChart(transactions) {
    const ctx = document.getElementById('item-pie-chart');
    if (!ctx) return;
    
    const itemBreakdown = {};
    transactions.forEach(transaction => {
        transaction.items.forEach(item => {
            const key = item.name;
            if (!itemBreakdown[key]) {
                itemBreakdown[key] = { quantity: 0, revenue: 0 };
            }
            itemBreakdown[key].quantity += item.quantity;
            itemBreakdown[key].revenue += item.price * item.quantity;
        });
    });
    
    const sortedItems = Object.entries(itemBreakdown)
        .sort((a, b) => b[1].quantity - a[1].quantity)
        .slice(0, 8); // Top 8 items
    
    const labels = sortedItems.map(([name]) => name);
    const quantities = sortedItems.map(([, data]) => data.quantity);
    
    const pastelColors = [
        '#a8e6cf', '#ffd3b6', '#ffaaa5', '#d4a5f5',
        '#b8f2e6', '#ffb3ba', '#e0bbf5', '#ffeaa7'
    ];
    
    if (itemPieChart) {
        itemPieChart.destroy();
    }
    
    // Modern PowerBI-like color palette
    const modernColors = [
        '#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe',
        '#43e97b', '#fa709a', '#fee140', '#30cfd0', '#330867',
        '#a8edea', '#fed6e3', '#ffecd2', '#fcb69f', '#ff9a9e'
    ];
    
    itemPieChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: quantities,
                backgroundColor: modernColors.slice(0, labels.length),
                borderColor: '#fff',
                borderWidth: 3,
                hoverBorderWidth: 4,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '60%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        usePointStyle: true,
                        padding: 12,
                        font: {
                            size: 12,
                            weight: '600'
                        },
                        generateLabels: function(chart) {
                            const data = chart.data;
                            if (data.labels.length && data.datasets.length) {
                                return data.labels.map((label, i) => {
                                    const value = data.datasets[0].data[i];
                                    const total = data.datasets[0].data.reduce((a, b) => a + b, 0);
                                    const percentage = ((value / total) * 100).toFixed(1);
                                    return {
                                        text: `${label} (${percentage}%)`,
                                        fillStyle: data.datasets[0].backgroundColor[i],
                                        hidden: false,
                                        index: i
                                    };
                                });
                            }
                            return [];
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    },
                    borderColor: '#667eea',
                    borderWidth: 2,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} units (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Daily Sales Chart
function updateDailySalesChart(transactions) {
    const ctx = document.getElementById('daily-sales-chart');
    if (!ctx) return;
    
    const dailyBreakdown = {};
    transactions.forEach(transaction => {
        const date = transaction.date;
        if (!dailyBreakdown[date]) {
            dailyBreakdown[date] = 0;
        }
        dailyBreakdown[date] += transaction.total;
    });
    
    const dates = Object.keys(dailyBreakdown).sort();
    const sales = dates.map(date => dailyBreakdown[date]);
    
    if (dailySalesChart) {
        dailySalesChart.destroy();
    }
    
    dailySalesChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: dates,
            datasets: [{
                label: 'Daily Revenue',
                data: sales,
                backgroundColor: 'rgba(102, 126, 234, 0.8)',
                borderColor: '#667eea',
                borderWidth: 2,
                borderRadius: 8,
                borderSkipped: false,
                hoverBackgroundColor: 'rgba(102, 126, 234, 1)',
                hoverBorderColor: '#5568d3',
                hoverBorderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 15,
                        font: {
                            size: 12,
                            weight: '600'
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    },
                    borderColor: '#667eea',
                    borderWidth: 2,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            return 'Revenue: ₹' + context.parsed.y.toLocaleString('en-IN');
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            size: 11
                        },
                        maxRotation: 45,
                        minRotation: 45
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        display: true,
                        color: 'rgba(0, 0, 0, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        font: {
                            size: 11
                        },
                        callback: function(value) {
                            return '₹' + value.toLocaleString('en-IN');
                        }
                    }
                }
            }
        }
    });
}

// Revenue Bar Chart
function updateRevenueBarChart(transactions) {
    const ctx = document.getElementById('revenue-bar-chart');
    if (!ctx) return;
    
    const itemBreakdown = {};
    transactions.forEach(transaction => {
        transaction.items.forEach(item => {
            const key = item.name;
            if (!itemBreakdown[key]) {
                itemBreakdown[key] = { quantity: 0, revenue: 0 };
            }
            itemBreakdown[key].quantity += item.quantity;
            itemBreakdown[key].revenue += item.price * item.quantity;
        });
    });
    
    const sortedItems = Object.entries(itemBreakdown)
        .sort((a, b) => b[1].revenue - a[1].revenue)
        .slice(0, 10); // Top 10 items
    
    const labels = sortedItems.map(([name]) => name);
    const revenues = sortedItems.map(([, data]) => data.revenue);
    
    if (revenueBarChart) {
        revenueBarChart.destroy();
    }
    
    revenueBarChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Revenue (₹)',
                data: revenues,
                backgroundColor: 'rgba(118, 75, 162, 0.8)',
                borderColor: '#764ba2',
                borderWidth: 2,
                borderRadius: 8,
                borderSkipped: false,
                hoverBackgroundColor: 'rgba(118, 75, 162, 1)',
                hoverBorderColor: '#5a3a7a',
                hoverBorderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 15,
                        font: {
                            size: 12,
                            weight: '600'
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    },
                    borderColor: '#764ba2',
                    borderWidth: 2,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            return 'Revenue: ₹' + context.parsed.x.toLocaleString('en-IN');
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    grid: {
                        display: true,
                        color: 'rgba(0, 0, 0, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        font: {
                            size: 11
                        },
                        callback: function(value) {
                            return '₹' + value.toLocaleString('en-IN');
                        }
                    }
                },
                y: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            size: 11
                        }
                    }
                }
            }
        }
    });
}

// Load branches for admin panel
async function loadBranchesForAdmin() {
    const statusDiv = document.getElementById('api-status');
    
    try {
        // Check if Apps Script URL is configured
        if (!apiService.appsScriptUrl) {
            const statusMsg = '⚠️ Apps Script URL not configured. Please set it in the console or Config tab.';
            if (statusDiv) {
                statusDiv.textContent = statusMsg;
                statusDiv.style.display = 'block';
                statusDiv.style.background = '#fff3cd';
                statusDiv.style.color = '#856404';
            }
            console.warn(statusMsg);
            console.log('To set Apps Script URL, run in console:');
            console.log('apiService.setAppsScriptUrl("https://script.google.com/macros/s/YOUR_ID/exec");');
            return addDefaultBranch();
        }
        
        const response = await apiService.getBranches();
        allBranches = response.branches || [];
        
        // Populate branch selector in form
        const branchSelect = document.getElementById('item-branch');
        if (branchSelect) {
            branchSelect.innerHTML = '<option value="">Select Branch...</option>';
            
            if (allBranches.length === 0) {
                const statusMsg = '⚠️ No branches found in Google Sheets. Using default branch.';
                if (statusDiv) {
                    statusDiv.textContent = statusMsg;
                    statusDiv.style.display = 'block';
                    statusDiv.style.background = '#fff3cd';
                    statusDiv.style.color = '#856404';
                }
                console.warn(statusMsg);
                return addDefaultBranch();
            } else {
                allBranches.forEach(branch => {
                    const option = document.createElement('option');
                    option.value = branch.id;
                    option.textContent = branch.name;
                    branchSelect.appendChild(option);
                });
                
                if (statusDiv) {
                    statusDiv.textContent = `✅ Loaded ${allBranches.length} branch(es) from Google Sheets`;
                    statusDiv.style.display = 'block';
                    statusDiv.style.background = '#d4edda';
                    statusDiv.style.color = '#155724';
                    setTimeout(() => {
                        statusDiv.style.display = 'none';
                    }, 3000);
                }
            }
        }
        
        // Populate admin branch selector
        const adminBranchSelect = document.getElementById('admin-branch-selector');
        if (adminBranchSelect) {
            adminBranchSelect.innerHTML = '<option value="">All Branches</option>';
            allBranches.forEach(branch => {
                const option = document.createElement('option');
                option.value = branch.id;
                option.textContent = branch.name;
                adminBranchSelect.appendChild(option);
            });
        }
        
        return allBranches;
    } catch (error) {
        console.error('Error loading branches:', error);
        const statusMsg = `❌ Failed to load branches: ${error.message}. Check Apps Script URL and deployment.`;
        if (statusDiv) {
            statusDiv.textContent = statusMsg;
            statusDiv.style.display = 'block';
            statusDiv.style.background = '#f8d7da';
            statusDiv.style.color = '#721c24';
        }
        return addDefaultBranch();
    }
}

// Add default branch option
function addDefaultBranch() {
    const branchSelect = document.getElementById('item-branch');
    if (branchSelect) {
        branchSelect.innerHTML = '<option value="">Select Branch...</option>';
        const defaultOption = document.createElement('option');
        defaultOption.value = '1';
        defaultOption.textContent = 'Main Branch (Default)';
        branchSelect.appendChild(defaultOption);
    }
    return [];
}

// Refresh branches manually
async function refreshBranches() {
    const refreshBtn = document.getElementById('refresh-branches-btn');
    if (refreshBtn) {
        refreshBtn.disabled = true;
        refreshBtn.textContent = '🔄 Refreshing...';
    }
    
    await loadBranchesForAdmin();
    
    if (refreshBtn) {
        refreshBtn.disabled = false;
        refreshBtn.textContent = '🔄 Refresh Branches';
    }
}

// Open item modal for add/edit
async function openItemModal(item = null) {
    const modal = document.getElementById('item-modal');
    const modalTitle = document.getElementById('modal-title');
    const form = document.getElementById('item-form');
    
    // Load branches
    await loadBranchesForAdmin();
    
    form.reset();
    document.getElementById('image-preview').innerHTML = '';
    document.getElementById('item-image').value = '';
    document.getElementById('item-image-url').value = '';
    
    if (item) {
        modalTitle.textContent = 'Edit Menu Item';
        document.getElementById('item-id').value = item.id;
        document.getElementById('item-branch').value = item.branchId || '';
        document.getElementById('item-name').value = item.name;
        document.getElementById('item-category').value = item.category || '';
        document.getElementById('item-availability').value = item.availability || 'Available';
        document.getElementById('has-sizes').checked = item.hasSizes || false;
        
        if (item.hasSizes) {
            toggleSizeOptions();
            document.getElementById('price-quarter').value = item.sizes.quarter.price || '';
            document.getElementById('price-half').value = item.sizes.half.price || '';
            document.getElementById('price-full').value = item.sizes.full.price || '';
        } else {
            document.getElementById('item-price').value = item.price || '';
        }
        
        // Set image URL if it's a URL
        if (item.image && (item.image.startsWith('http://') || item.image.startsWith('https://'))) {
            document.getElementById('item-image-url').value = item.image;
            document.getElementById('image-preview').innerHTML = `<img src="${item.image}" alt="Preview">`;
        } else if (item.image) {
            document.getElementById('image-preview').innerHTML = `<img src="${item.image}" alt="Preview" onerror="this.src='https://via.placeholder.com/200x150?text=${encodeURIComponent(item.name)}'">`;
        }
    } else {
        modalTitle.textContent = 'Add Menu Item';
        document.getElementById('item-id').value = '';
        document.getElementById('has-sizes').checked = false;
        document.getElementById('item-availability').value = 'Available';
        toggleSizeOptions();
    }
    
    modal.classList.remove('hidden');
}

// Close item modal
function closeItemModal() {
    document.getElementById('item-modal').classList.add('hidden');
}

// Toggle size options
function toggleSizeOptions() {
    const hasSizes = document.getElementById('has-sizes').checked;
    const priceSingle = document.getElementById('price-single');
    const priceSizes = document.getElementById('price-sizes');
    
    if (hasSizes) {
        priceSingle.classList.add('hidden');
        priceSizes.classList.remove('hidden');
    } else {
        priceSingle.classList.remove('hidden');
        priceSizes.classList.add('hidden');
    }
}

// Handle image preview
function handleImagePreview(e) {
    const file = e.target.files[0];
    const imageUrl = document.getElementById('item-image-url').value;
    
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            const preview = document.getElementById('image-preview');
            preview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    } else if (imageUrl) {
        const preview = document.getElementById('image-preview');
        preview.innerHTML = `<img src="${imageUrl}" alt="Preview" onerror="this.style.display='none'">`;
    }
}

// Handle image URL input
function handleImageUrlChange() {
    const imageUrl = document.getElementById('item-image-url').value;
    const fileInput = document.getElementById('item-image');
    
    if (imageUrl && !fileInput.files[0]) {
        const preview = document.getElementById('image-preview');
        preview.innerHTML = `<img src="${imageUrl}" alt="Preview" onerror="this.style.display='none'">`;
    }
}

// Handle item form submit
async function handleItemSubmit(e) {
    e.preventDefault();
    
    const itemId = document.getElementById('item-id').value;
    const branchId = document.getElementById('item-branch').value;
    const itemName = document.getElementById('item-name').value;
    const itemCategory = document.getElementById('item-category').value.trim();
    const itemAvailability = document.getElementById('item-availability').value;
    const itemImage = document.getElementById('item-image').files[0];
    const itemImageUrl = document.getElementById('item-image-url').value.trim();
    const hasSizes = document.getElementById('has-sizes').checked;
    
    // Validate required fields
    if (!branchId) {
        alert('Please select a branch.');
        return;
    }
    
    if (!itemName || itemName.trim() === '') {
        alert('Please enter an item name.');
        return;
    }
    
    // Handle image - prioritize URL, then uploaded file, then placeholder
    let imagePath = '';
    if (itemImageUrl) {
        imagePath = itemImageUrl;
    } else if (itemImage) {
        const reader = new FileReader();
        reader.onload = async (event) => {
            imagePath = event.target.result;
            await saveItem(itemId, branchId, itemName, itemCategory, itemAvailability, imagePath, hasSizes);
        };
        reader.readAsDataURL(itemImage);
        return;
    } else {
        imagePath = `https://source.unsplash.com/400x300/?food,${encodeURIComponent(itemName)}`;
    }
    
    await saveItem(itemId, branchId, itemName, itemCategory, itemAvailability, imagePath, hasSizes);
}

// Save item helper function
async function saveItem(itemId, branchId, itemName, itemCategory, itemAvailability, imagePath, hasSizes) {
    const newItem = {
        id: itemId ? parseInt(itemId) : Date.now(),
        branchId: branchId,
        name: itemName,
        category: itemCategory,
        availability: itemAvailability,
        image: imagePath,
        hasSizes: hasSizes
    };
    
    if (hasSizes) {
        const quarterPrice = parseFloat(document.getElementById('price-quarter').value);
        const halfPrice = parseFloat(document.getElementById('price-half').value);
        const fullPrice = parseFloat(document.getElementById('price-full').value);
        
        if (!quarterPrice || !halfPrice || !fullPrice) {
            alert('Please enter prices for all sizes (Quarter, Half, Full).');
            return;
        }
        
        newItem.sizes = {
            quarter: { price: quarterPrice },
            half: { price: halfPrice },
            full: { price: fullPrice }
        };
    } else {
        const price = parseFloat(document.getElementById('item-price').value);
        if (!price || price <= 0) {
            alert('Please enter a valid price.');
            return;
        }
        newItem.price = price;
    }
    
    // Save to Google Sheets
    try {
        await apiService.saveMenuItem(newItem);
        alert(itemId ? 'Item updated successfully in Google Sheets!' : 'Item added successfully to Google Sheets!');
    } catch (error) {
        console.error('Error saving to Google Sheets:', error);
        // Fallback to localStorage
        if (itemId) {
            const index = menuItems.findIndex(item => item.id === parseInt(itemId));
            if (index !== -1) {
                menuItems[index] = { ...menuItems[index], ...newItem };
            } else {
                alert('Item not found. Cannot update.');
                return;
            }
        } else {
            menuItems.push(newItem);
        }
        await saveMenu();
        alert(itemId ? 'Item updated locally (will sync when online)!' : 'Item added locally (will sync when online)!');
    }
    
    // Reload menu from Google Sheets
    await loadMenu();
    renderMenuItems();
    closeItemModal();
    
    console.log('Menu saved. Refresh main page to see changes.');
}

// Edit item
function editItem(id, branchId) {
    const item = menuItems.find(i => i.id == id && i.branchId == branchId);
    if (item) {
        openItemModal(item);
    }
}

// Delete item
async function deleteItem(id, branchId) {
    if (!confirm('Are you sure you want to delete this item?')) {
        return;
    }
    
    try {
        // Delete from Google Sheets
        await apiService.deleteMenuItem(id, branchId);
        alert('Item deleted successfully from Google Sheets!');
    } catch (error) {
        console.error('Error deleting from Google Sheets:', error);
        // Fallback to localStorage
        menuItems = menuItems.filter(item => !(item.id == id && item.branchId == branchId));
        await saveMenu();
        alert('Item deleted locally (will sync when online)!');
    }
    
    // Reload menu
    await loadMenu();
    renderMenuItems();
}

// Generate sales report
async function generateSalesReport() {
    await loadSalesData();
    
    const fromDate = document.getElementById('report-from-date').value;
    const toDate = document.getElementById('report-to-date').value;
    
    let filteredTransactions = salesData.transactions || [];
    
    if (fromDate) {
        filteredTransactions = filteredTransactions.filter(t => t.date >= fromDate);
    }
    
    if (toDate) {
        filteredTransactions = filteredTransactions.filter(t => t.date <= toDate);
    }
    
    if (filteredTransactions.length === 0) {
        document.getElementById('sales-report').innerHTML = '<p>No transactions found for the selected period.</p>';
        return;
    }
    
    // Calculate totals
    const totalRevenue = filteredTransactions.reduce((sum, t) => sum + t.total, 0);
    const totalTransactions = filteredTransactions.length;
    
    // Item-wise breakdown
    const itemBreakdown = {};
    filteredTransactions.forEach(transaction => {
        transaction.items.forEach(item => {
            const key = item.name;
            if (!itemBreakdown[key]) {
                itemBreakdown[key] = { quantity: 0, revenue: 0 };
            }
            itemBreakdown[key].quantity += item.quantity;
            itemBreakdown[key].revenue += item.price * item.quantity;
        });
    });
    
    // Daily breakdown
    const dailyBreakdown = {};
    filteredTransactions.forEach(transaction => {
        const date = transaction.date;
        if (!dailyBreakdown[date]) {
            dailyBreakdown[date] = { transactions: 0, revenue: 0 };
        }
        dailyBreakdown[date].transactions += 1;
        dailyBreakdown[date].revenue += transaction.total;
    });
    
    // Render report
    let html = `
        <div class="report-summary">
            <h3>📊 Summary</h3>
            <div class="summary-item">
                <span>Total Transactions:</span>
                <span><strong>${totalTransactions}</strong></span>
            </div>
            <div class="summary-item total">
                <span>Total Revenue:</span>
                <span><strong>₹${totalRevenue.toFixed(2)}</strong></span>
            </div>
        </div>
        
        <div class="item-breakdown">
            <h3>🍽️ Item-wise Sales</h3>
            <table class="breakdown-table">
                <thead>
                    <tr>
                        <th>Item Name</th>
                        <th>Quantity</th>
                        <th>Revenue (₹)</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    Object.entries(itemBreakdown).sort((a, b) => b[1].revenue - a[1].revenue).forEach(([name, data]) => {
        html += `
            <tr>
                <td>${name}</td>
                <td>${data.quantity}</td>
                <td>₹${data.revenue.toFixed(2)}</td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
        </div>
        
        <div class="item-breakdown">
            <h3>📅 Daily Breakdown</h3>
            <table class="breakdown-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Transactions</th>
                        <th>Revenue (₹)</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    Object.entries(dailyBreakdown).sort().forEach(([date, data]) => {
        html += `
            <tr>
                <td>${date}</td>
                <td>${data.transactions}</td>
                <td>₹${data.revenue.toFixed(2)}</td>
            </tr>
        `;
    });
    
    html += `
                </tbody>
            </table>
        </div>
    `;
    
    document.getElementById('sales-report').innerHTML = html;
    
    // Store filtered data for export
    window.reportData = {
        transactions: filteredTransactions,
        summary: {
            totalRevenue,
            totalTransactions
        },
        itemBreakdown,
        dailyBreakdown
    };
}

// Handle Excel upload
async function handleExcelUpload() {
    const fileInput = document.getElementById('excel-upload');
    const file = fileInput.files[0];
    const uploadStatus = document.getElementById('upload-status');
    
    if (!file) {
        uploadStatus.className = 'upload-status error';
        uploadStatus.textContent = 'Please select an Excel file first.';
        return;
    }
    
    if (!file.name.match(/\.(xlsx|xls)$/)) {
        uploadStatus.className = 'upload-status error';
        uploadStatus.textContent = 'Please upload a valid Excel file (.xlsx or .xls)';
        return;
    }
    
    try {
        uploadStatus.className = 'upload-status';
        uploadStatus.textContent = 'Processing Excel file...';
        uploadStatus.style.display = 'block';
        
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                
                // Get first sheet
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                
                // Convert to JSON
                const jsonData = XLSX.utils.sheet_to_json(worksheet);
                
                // Parse and convert to transactions format
                const transactions = parseExcelToTransactions(jsonData);
                
                if (transactions.length === 0) {
                    uploadStatus.className = 'upload-status error';
                    uploadStatus.textContent = 'No valid transactions found in the Excel file. Please check the format.';
                    return;
                }
                
                // Load existing data
                await loadSalesData();
                
                // Merge with existing transactions (or replace based on transaction ID)
                const existingIds = new Set((salesData.transactions || []).map(t => t.id));
                const newTransactions = transactions.filter(t => !existingIds.has(t.id));
                const updatedTransactions = transactions.filter(t => existingIds.has(t.id));
                
                // Update existing or add new
                if (updatedTransactions.length > 0) {
                    updatedTransactions.forEach(updated => {
                        const index = salesData.transactions.findIndex(t => t.id === updated.id);
                        if (index !== -1) {
                            salesData.transactions[index] = updated;
                        }
                    });
                }
                
                // Add new transactions
                salesData.transactions.push(...newTransactions);
                
                // Save to localStorage
                localStorage.setItem('restaurant_sales', JSON.stringify(salesData));
                
                uploadStatus.className = 'upload-status success';
                uploadStatus.textContent = `Successfully uploaded ${newTransactions.length} new transactions and updated ${updatedTransactions.length} existing transactions!`;
                
                // Clear file input
                fileInput.value = '';
                
            } catch (error) {
                console.error('Error parsing Excel:', error);
                uploadStatus.className = 'upload-status error';
                uploadStatus.textContent = 'Error parsing Excel file: ' + error.message;
            }
        };
        
        reader.readAsArrayBuffer(file);
        
    } catch (error) {
        console.error('Error uploading Excel:', error);
        uploadStatus.className = 'upload-status error';
        uploadStatus.textContent = 'Error uploading file: ' + error.message;
    }
}

// Parse Excel data to transactions format
function parseExcelToTransactions(jsonData) {
    const transactions = [];
    const transactionMap = new Map();
    
    jsonData.forEach((row, index) => {
        try {
            // Expected columns: Transaction ID, Date, Item Name, Price, Quantity, Size (optional), Total
            const transactionId = row['Transaction ID'] || row['TransactionId'] || row['transaction_id'] || `auto_${Date.now()}_${index}`;
            const date = row['Date'] || row['date'];
            const itemName = row['Item Name'] || row['ItemName'] || row['item_name'];
            const price = parseFloat(row['Price'] || row['price'] || 0);
            const quantity = parseInt(row['Quantity'] || row['quantity'] || 1);
            const size = row['Size'] || row['size'] || null;
            const total = parseFloat(row['Total'] || row['total'] || price * quantity);
            
            if (!date || !itemName || !price || !quantity) {
                console.warn(`Skipping row ${index + 1}: Missing required fields`);
                return;
            }
            
            // Format date
            let formattedDate = date;
            if (date instanceof Date) {
                formattedDate = date.toISOString().split('T')[0];
            } else if (typeof date === 'string') {
                // Try to parse various date formats
                const dateObj = new Date(date);
                if (!isNaN(dateObj.getTime())) {
                    formattedDate = dateObj.toISOString().split('T')[0];
                }
            }
            
            const transId = typeof transactionId === 'number' ? transactionId : parseInt(transactionId) || Date.now() + index;
            
            // Get or create transaction
            if (!transactionMap.has(transId)) {
                transactionMap.set(transId, {
                    id: transId,
                    date: formattedDate,
                    items: [],
                    total: 0,
                    qrCode: `qr_uploaded_${transId}.jpg`,
                    timestamp: new Date(date).toISOString()
                });
            }
            
            const transaction = transactionMap.get(transId);
            
            // Add item to transaction
            transaction.items.push({
                id: null, // Will be matched by name later if needed
                name: itemName,
                price: price,
                quantity: quantity,
                size: size || null
            });
            
            transaction.total += total;
            
        } catch (error) {
            console.error(`Error parsing row ${index + 1}:`, error);
        }
    });
    
    // Convert map to array
    return Array.from(transactionMap.values());
}

// Removed: Clear sales data functionality
// This function has been removed as per requirements
async function clearAllSalesData_removed() {
    if (!confirm('Are you sure you want to clear ALL sales data? This action cannot be undone.')) {
        return;
    }
    
    if (!confirm('This will delete all transaction records. Are you absolutely sure?')) {
        return;
    }
    
    salesData = { transactions: [] };
    localStorage.setItem('restaurant_sales', JSON.stringify(salesData));
    
    const uploadStatus = document.getElementById('upload-status');
    uploadStatus.className = 'upload-status success';
    uploadStatus.textContent = 'All sales data has been cleared.';
    
    // Clear the sales report if it's displayed
    document.getElementById('sales-report').innerHTML = '';
}

// Export to Excel
function exportToExcel() {
    if (!window.reportData || !window.reportData.transactions.length) {
        alert('Please generate a report first.');
        return;
    }
    
    // Check if SheetJS is available
    if (typeof XLSX === 'undefined') {
        alert('Excel export library not loaded. Please check the CDN link.');
        return;
    }
    
    const wb = XLSX.utils.book_new();
    
    // Summary sheet
    const summaryData = [
        ['Sales Report Summary'],
        [''],
        ['Total Transactions', window.reportData.summary.totalTransactions],
        ['Total Revenue', `₹${window.reportData.summary.totalRevenue.toFixed(2)}`],
        [''],
        ['Item-wise Sales'],
        ['Item Name', 'Quantity', 'Revenue (₹)']
    ];
    
    Object.entries(window.reportData.itemBreakdown).forEach(([name, data]) => {
        summaryData.push([name, data.quantity, data.revenue.toFixed(2)]);
    });
    
    summaryData.push(['']);
    summaryData.push(['Daily Breakdown']);
    summaryData.push(['Date', 'Transactions', 'Revenue (₹)']);
    
    Object.entries(window.reportData.dailyBreakdown).forEach(([date, data]) => {
        summaryData.push([date, data.transactions, data.revenue.toFixed(2)]);
    });
    
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');
    
    // Transactions sheet
    const transactionsData = [
        ['Transaction ID', 'Date', 'Item Name', 'Quantity', 'Price', 'Total']
    ];
    
    window.reportData.transactions.forEach(transaction => {
        transaction.items.forEach(item => {
            transactionsData.push([
                transaction.id,
                transaction.date,
                item.name,
                item.quantity,
                item.price,
                (item.price * item.quantity).toFixed(2)
            ]);
        });
    });
    
    const wsTransactions = XLSX.utils.aoa_to_sheet(transactionsData);
    XLSX.utils.book_append_sheet(wb, wsTransactions, 'Transactions');
    
    // Download
    const fileName = `sales_report_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
}

