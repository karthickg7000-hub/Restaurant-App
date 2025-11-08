// Sales Report JavaScript
let ADMIN_PASSWORD = 'admin123'; // Will be loaded from Config
let salesData = { transactions: [] };

// Initialize sales report page
document.addEventListener('DOMContentLoaded', async () => {
    // ALWAYS show login modal - require password every time
    // Clear any previous authentication to force fresh login
    sessionStorage.removeItem('adminAuthenticated');
    
    const passwordModal = document.getElementById('password-modal');
    const salesReportPanel = document.getElementById('sales-report-panel');
    
    // Always show login modal and hide panel on page load
    if (passwordModal) passwordModal.classList.remove('hidden');
    if (salesReportPanel) salesReportPanel.classList.add('hidden');
    
    // Initialize API service
    await apiService.initialize();
    
    // Load admin password from Config
    await loadAdminPassword();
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
    const salesReportPanel = document.getElementById('sales-report-panel');
    
    // Always ensure modal is visible and panel is hidden (require fresh login)
    if (passwordModal) passwordModal.classList.remove('hidden');
    if (salesReportPanel) salesReportPanel.classList.add('hidden');
    
    // Clear password input
    if (passwordInput) passwordInput.value = '';
    
    loginBtn.addEventListener('click', () => {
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
            salesReportPanel.classList.remove('hidden');
            errorMessage.textContent = '';
            
            // Load data after successful authentication
            loadSalesData();
            setupEventListeners();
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

// Load sales data from localStorage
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

// Setup event listeners
function setupEventListeners() {
    document.getElementById('generate-report-btn').addEventListener('click', openSalesReportModal);
    document.getElementById('close-report-modal').addEventListener('click', closeSalesReportModal);
    document.getElementById('generate-report').addEventListener('click', generateSalesReport);
    document.getElementById('view-dashboard').addEventListener('click', openDashboard);
    document.getElementById('close-dashboard').addEventListener('click', closeDashboard);
    document.getElementById('apply-dashboard-filters').addEventListener('click', updateDashboard);
    document.getElementById('export-excel').addEventListener('click', exportToExcel);
}

// Chart instances
let cumulativeTrendChart = null;
let itemPieChart = null;
let dailySalesChart = null;
let revenueBarChart = null;

// Open Sales Report Modal
async function openSalesReportModal() {
    await loadSalesData();
    document.getElementById('sales-report-modal').classList.remove('hidden');
}

// Close Sales Report Modal
function closeSalesReportModal() {
    document.getElementById('sales-report-modal').classList.add('hidden');
}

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
    
    const sortedTransactions = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    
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
        .slice(0, 8);
    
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
        .slice(0, 10);
    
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
    
    const totalRevenue = filteredTransactions.reduce((sum, t) => sum + t.total, 0);
    const totalTransactions = filteredTransactions.length;
    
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
    
    const dailyBreakdown = {};
    filteredTransactions.forEach(transaction => {
        const date = transaction.date;
        if (!dailyBreakdown[date]) {
            dailyBreakdown[date] = { transactions: 0, revenue: 0 };
        }
        dailyBreakdown[date].transactions += 1;
        dailyBreakdown[date].revenue += transaction.total;
    });
    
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
                
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet);
                
                const transactions = parseExcelToTransactions(jsonData);
                
                if (transactions.length === 0) {
                    uploadStatus.className = 'upload-status error';
                    uploadStatus.textContent = 'No valid transactions found in the Excel file. Please check the format.';
                    return;
                }
                
                await loadSalesData();
                
                const existingIds = new Set((salesData.transactions || []).map(t => t.id));
                const newTransactions = transactions.filter(t => !existingIds.has(t.id));
                const updatedTransactions = transactions.filter(t => existingIds.has(t.id));
                
                if (updatedTransactions.length > 0) {
                    updatedTransactions.forEach(updated => {
                        const index = salesData.transactions.findIndex(t => t.id === updated.id);
                        if (index !== -1) {
                            salesData.transactions[index] = updated;
                        }
                    });
                }
                
                salesData.transactions.push(...newTransactions);
                localStorage.setItem('restaurant_sales', JSON.stringify(salesData));
                
                uploadStatus.className = 'upload-status success';
                uploadStatus.textContent = `Successfully uploaded ${newTransactions.length} new transactions and updated ${updatedTransactions.length} existing transactions!`;
                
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
            
            let formattedDate = date;
            if (date instanceof Date) {
                formattedDate = date.toISOString().split('T')[0];
            } else if (typeof date === 'string') {
                const dateObj = new Date(date);
                if (!isNaN(dateObj.getTime())) {
                    formattedDate = dateObj.toISOString().split('T')[0];
                }
            }
            
            const transId = typeof transactionId === 'number' ? transactionId : parseInt(transactionId) || Date.now() + index;
            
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
            
            transaction.items.push({
                id: null,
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
    
    return Array.from(transactionMap.values());
}

// Clear all sales data
async function clearAllSalesData() {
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
    
    document.getElementById('sales-report').innerHTML = '';
}

// Export to Excel
function exportToExcel() {
    if (!window.reportData || !window.reportData.transactions.length) {
        alert('Please generate a report first.');
        return;
    }
    
    if (typeof XLSX === 'undefined') {
        alert('Excel export library not loaded. Please check the CDN link.');
        return;
    }
    
    const wb = XLSX.utils.book_new();
    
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
    
    const fileName = `sales_report_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
}

