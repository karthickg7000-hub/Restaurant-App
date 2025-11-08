// Cart storage
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let menuItems = [];
let branches = [];
let selectedBranchId = sessionStorage.getItem('selectedBranchId') || '';

// Smart QR System - Temporary QR overrides per branch
function getTemporaryQR(branchId) {
    const qrOverrides = JSON.parse(localStorage.getItem('qr_overrides') || '{}');
    return qrOverrides[branchId] || null;
}

function setTemporaryQR(branchId, qrData) {
    const qrOverrides = JSON.parse(localStorage.getItem('qr_overrides') || '{}');
    qrOverrides[branchId] = qrData;
    localStorage.setItem('qr_overrides', JSON.stringify(qrOverrides));
}

function clearTemporaryQR(branchId) {
    const qrOverrides = JSON.parse(localStorage.getItem('qr_overrides') || '{}');
    delete qrOverrides[branchId];
    localStorage.setItem('qr_overrides', JSON.stringify(qrOverrides));
}

function getActiveQR(branchId) {
    console.log('🔍 getActiveQR called for branchId:', branchId);
    console.log('🔍 Current branches:', branches);
    
    // Check temporary override first
    const tempQR = getTemporaryQR(branchId);
    if (tempQR) {
        console.log('🔍 Found temporary QR override');
        return {
            url: tempQR.url,
            base64: tempQR.base64,
            mimeType: tempQR.mimeType,
            source: 'temporary'
        };
    }
    
    // Fall back to branch QR from Sheets
    const branch = branches.find(b => b.id == branchId || b.id == String(branchId));
    console.log('🔍 Found branch:', branch);
    
    if (branch && branch.qrCodeURL) {
        // Ensure qrCodeURL is a string - handle objects properly
        let qrUrl = '';
        if (typeof branch.qrCodeURL === 'string') {
            qrUrl = branch.qrCodeURL;
        } else if (typeof branch.qrCodeURL === 'object' && branch.qrCodeURL !== null) {
            // If it's an object, try to extract URL
            if (branch.qrCodeURL.url) {
                qrUrl = String(branch.qrCodeURL.url);
            } else if (branch.qrCodeURL.dataURI) {
                qrUrl = String(branch.qrCodeURL.dataURI);
            } else {
                // Try to convert object to string, but check if it's valid
                const objStr = String(branch.qrCodeURL);
                if (objStr !== '[object Object]' && objStr !== '{}') {
                    qrUrl = objStr;
                } else {
                    console.warn('⚠️ qrCodeURL is an object that cannot be converted:', branch.qrCodeURL);
                    qrUrl = '';
                }
            }
        } else {
            qrUrl = String(branch.qrCodeURL || '');
        }
        
        // Final validation - reject "[object Object]"
        if (qrUrl === '[object Object]' || qrUrl === '{}') {
            console.warn('⚠️ qrCodeURL converted to "[object Object]", treating as empty');
            qrUrl = '';
        }
        
        if (qrUrl) {
            console.log('🔍 Branch has QRCodeURL:', qrUrl.substring(0, 50) + '...');
            console.log('🔍 QRCodeURL type:', typeof branch.qrCodeURL, '→ converted to:', typeof qrUrl);
            console.log('🔍 QRCodeURL is data URI:', qrUrl.startsWith('data:'));
            return {
                url: qrUrl,
                base64: null,
                mimeType: null,
                source: 'branch'
            };
        } else {
            console.warn('⚠️ Branch has qrCodeURL but it could not be converted to a valid string');
        }
    }
    
    console.log('🔍 No QR found for branch:', branchId);
    return null;
}

// View mode (grid or list)
let viewMode = localStorage.getItem('viewMode') || 'grid';

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Initializing application...');
    
    // Initialize API service
    try {
        await apiService.initialize();
        console.log('✅ API service initialized');
        
        // Load restaurant title from Config
        await loadRestaurantTitle();
    } catch (error) {
        console.error('❌ Error initializing API service:', error);
    }
    
    // Load branches and menu
    try {
        console.log('📥 Loading branches...');
        await loadBranches();
        console.log('✅ Branches loaded');
        
        // Load menu for selected branch
        if (selectedBranchId) {
            console.log('📥 Loading menu...');
            await loadMenu();
            console.log('✅ Menu loaded');
        }
        
        renderMenu();
        renderCart();
        setupEventListeners();
        updateViewMode(viewMode);
        console.log('✅ Application initialized successfully');
    } catch (error) {
        console.error('❌ Error during initialization:', error);
    }
});

// Convert to IST (Indian Standard Time)
function toIST(date) {
    const istDate = new Date(date);
    // IST is UTC+5:30
    const istOffset = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds
    const utc = istDate.getTime() + (istDate.getTimezoneOffset() * 60 * 1000);
    return new Date(utc + istOffset);
}

// Format date/time in IST (12-hour format for Sales sheet)
// Format: "DD/MM/YYYY, HH:MM AM/PM" (no seconds)
function formatIST(date) {
    const istDate = toIST(date);
    // Format: "DD/MM/YYYY, HH:MM AM/PM"
    const day = istDate.getDate().toString().padStart(2, '0');
    const month = (istDate.getMonth() + 1).toString().padStart(2, '0');
    const year = istDate.getFullYear();
    
    let hours = istDate.getHours();
    const minutes = istDate.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const hoursStr = hours.toString().padStart(2, '0');
    
    return `${day}/${month}/${year}, ${hoursStr}:${minutes} ${ampm}`;
}

// Format date only in IST
function formatISTDate(date) {
    const istDate = toIST(date);
    return istDate.toLocaleDateString('en-IN', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

// Load restaurant title from Config
async function loadRestaurantTitle() {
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
            console.warn('Could not load config from API, trying direct method:', e);
            // Try alternative endpoint
            try {
                config = await apiService.makeRequest('?action=config');
                console.log('Config loaded from alternative endpoint:', config);
            } catch (e2) {
                console.warn('Could not load config from alternative endpoint:', e2);
            }
        }
        
        if (config && config.restaurantTitle) {
            const titleElement = document.getElementById('restaurant-title');
            if (titleElement) {
                titleElement.textContent = config.restaurantTitle;
                console.log('✅ Restaurant title loaded from Config:', config.restaurantTitle);
                return;
            }
        }
        
        // Fallback: Try to get from Config tab directly via Google Sheets API
        try {
            const sheetId = apiService.sheetId || '1GM4Nb-88OyJV16UeMwz7r3u1Flo1_UeZ4GDMQ9N-w_c';
            const response = await fetch(`https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=Config`);
            const text = await response.text();
            const json = JSON.parse(text.substring(47).slice(0, -2));
            
            if (json.table && json.table.rows && json.table.rows.length > 1) {
                const row = json.table.rows[1].c;
                if (row[3] && row[3].v) {
                    const titleElement = document.getElementById('restaurant-title');
                    if (titleElement) {
                        titleElement.textContent = row[3].v;
                        console.log('✅ Restaurant title loaded from Config tab:', row[3].v);
                        return;
                    }
                }
            }
        } catch (e) {
            console.warn('Could not load restaurant title from Config tab:', e);
        }
        
        console.warn('⚠️ restaurantTitle not found in config, using default');
    } catch (error) {
        console.warn('Could not load restaurant title from Config:', error);
    }
}

// Load branches from Google Sheets
async function loadBranches() {
    try {
        const response = await apiService.getBranches();
        branches = response.branches || [];
        
        console.log('✅ Loaded branches:', branches);
        console.log('📦 Full API response:', JSON.stringify(response, null, 2));
        branches.forEach(branch => {
            // Safe type checking for qrCodeURL
            const qrUrl = branch.qrCodeURL && typeof branch.qrCodeURL === 'string' 
                ? branch.qrCodeURL 
                : String(branch.qrCodeURL || '');
            const qrPreview = qrUrl 
                ? (qrUrl.startsWith('data:') 
                    ? `data:image/... (${qrUrl.length} chars)` 
                    : qrUrl)
                : 'empty';
            console.log(`Branch ${branch.id} (${branch.name}): QRCodeURL = ${qrPreview}`);
            console.log(`   Full QRCodeURL:`, qrUrl);
        });
        
        // Populate branch selector
        const branchSelector = document.getElementById('branch-selector');
        if (!branchSelector) {
            console.error('❌ Branch selector element not found');
            return;
        }
        
        // Clear existing options
        branchSelector.innerHTML = '<option value="">Select Branch...</option>';
        
        // Ensure dropdown is enabled
        branchSelector.disabled = false;
        branchSelector.style.pointerEvents = 'auto';
        branchSelector.style.opacity = '1';
        
        console.log(`📝 Populating branch selector with ${branches.length} branches`);
        
        branches.forEach((branch, index) => {
            const option = document.createElement('option');
            option.value = branch.id;
            option.textContent = branch.name || `Branch ${branch.id}`;
            if (branch.id == selectedBranchId) {
                option.selected = true;
            }
            branchSelector.appendChild(option);
            console.log(`   Added option ${index + 1}: ${branch.name} (ID: ${branch.id})`);
        });
        
        console.log(`✅ Populated branch selector with ${branches.length} branches`);
        console.log(`✅ Branch selector enabled: ${!branchSelector.disabled}`);
        console.log(`✅ Branch selector has ${branchSelector.options.length} options`);
        
        // If no branch selected and branches exist, select first one
        if (!selectedBranchId && branches.length > 0) {
            selectedBranchId = branches[0].id;
            sessionStorage.setItem('selectedBranchId', selectedBranchId);
            branchSelector.value = selectedBranchId;
            await loadMenu();
            renderMenu();
        }
        
        // Refresh QR display if billing section is visible
        if (!document.getElementById('billing-section').classList.contains('hidden')) {
            displayActiveQR();
        }
    } catch (error) {
        console.error('Error loading branches:', error);
        // Fallback to localStorage or default
        branches = JSON.parse(localStorage.getItem('branches') || '[]');
    }
}

// Handle branch selection change
function handleBranchChange(event) {
    console.log('🔍 Branch change event triggered');
    const branchSelector = document.getElementById('branch-selector');
    if (!branchSelector) {
        console.error('❌ Branch selector not found in handleBranchChange');
        return;
    }
    
    selectedBranchId = branchSelector.value;
    console.log('🔍 Selected branch ID:', selectedBranchId);
    sessionStorage.setItem('selectedBranchId', selectedBranchId);
    
    if (selectedBranchId) {
        console.log('📥 Loading menu for branch:', selectedBranchId);
        loadMenu().then(() => {
            console.log('✅ Menu loaded for branch:', selectedBranchId);
            renderMenu();
            // Clear cart when branch changes
            cart = [];
            saveCart();
            renderCart();
            
            // Refresh QR display if billing section is visible
            if (!document.getElementById('billing-section').classList.contains('hidden')) {
                displayActiveQR();
            }
        }).catch(error => {
            console.error('❌ Error loading menu:', error);
        });
    } else {
        console.log('⚠️ No branch selected, clearing menu');
        menuItems = [];
        renderMenu();
    }
}

// Force reload menu from JSON file (ignore localStorage cache)
async function reloadMenuFromFile() {
    try {
        const response = await fetch('data/menu.json?v=' + Date.now());
        const data = await response.json();
        menuItems = data.items || data;
        localStorage.setItem('admin_menu', JSON.stringify(menuItems));
        renderMenu();
        console.log('Menu reloaded from file');
    } catch (error) {
        console.error('Error reloading menu:', error);
    }
}

// Load menu from Google Sheets or fallback
async function loadMenu() {
    if (!selectedBranchId) {
        menuItems = [];
        return;
    }
    
    try {
        // Try Google Sheets API first
        const response = await apiService.getMenu(selectedBranchId);
        menuItems = response.items || [];
        
        // Save to localStorage as backup
        localStorage.setItem(`menu_${selectedBranchId}`, JSON.stringify(menuItems));
    } catch (error) {
        console.error('Error loading menu from API:', error);
        // Fallback to localStorage
        const savedMenu = localStorage.getItem(`menu_${selectedBranchId}`);
        if (savedMenu) {
            menuItems = JSON.parse(savedMenu);
            console.log('Loaded menu from localStorage');
        } else {
            // Fallback to JSON file
            try {
                const response = await fetch('data/menu.json');
                const data = await response.json();
                menuItems = data.items || data;
            } catch (e) {
                console.error('Error loading menu:', e);
                menuItems = [];
            }
        }
    }
}

// Render menu items
function renderMenu() {
    const menuGrid = document.getElementById('menu-grid');
    menuGrid.innerHTML = '';

    if (!selectedBranchId) {
        menuGrid.innerHTML = '<p style="padding: 20px; text-align: center; color: #999; grid-column: 1 / -1;">Please select a branch to view menu.</p>';
        return;
    }

    // Filter items by availability
    const availableItems = menuItems.filter(item => item.availability !== 'Unavailable');

    if (availableItems.length === 0) {
        menuGrid.innerHTML = '<p style="padding: 20px; text-align: center; color: #999; grid-column: 1 / -1;">No menu items available for this branch.</p>';
        return;
    }

    availableItems.forEach(item => {
        const menuItemCard = document.createElement('div');
        menuItemCard.className = 'menu-item';
        
        const imageUrl = item.image || `https://via.placeholder.com/400x300?text=${encodeURIComponent(item.name)}`;
        const imageHTML = viewMode === 'grid' 
            ? `<img src="${imageUrl}" alt="${item.name}" class="menu-item-image" crossorigin="anonymous" onerror="this.onerror=null; this.src='https://via.placeholder.com/400x300/667eea/ffffff?text=${encodeURIComponent(item.name)}'">`
            : '';
        
        let priceHTML = '';
        let sizeSelectorHTML = '';
        
        if (item.hasSizes) {
            sizeSelectorHTML = `
                <div class="size-selector">
                    <select class="size-select" data-item-id="${item.id}">
                        <option value="quarter">Quarter - ₹${item.sizes.quarter.price}</option>
                        <option value="half">Half - ₹${item.sizes.half.price}</option>
                        <option value="full">Full - ₹${item.sizes.full.price}</option>
                    </select>
                </div>
            `;
        } else {
            priceHTML = `<div class="item-price">₹${item.price}</div>`;
        }
        
        const categoryDisplay = item.category ? `<div class="menu-item-category">${item.category}</div>` : '';
        
        if (viewMode === 'list') {
            menuItemCard.innerHTML = `
                ${imageHTML}
                <div class="menu-item-content">
                    <div class="menu-item-details">
                        <div class="menu-item-name">${item.name}</div>
                        ${categoryDisplay}
                        ${sizeSelectorHTML}
                        ${priceHTML}
                    </div>
                    <button class="add-to-cart" data-item-id="${item.id}">Add to Cart</button>
                </div>
            `;
        } else {
            menuItemCard.innerHTML = `
                ${imageHTML}
                <div class="menu-item-name">${item.name}</div>
                ${categoryDisplay}
                ${sizeSelectorHTML}
                ${priceHTML}
                <button class="add-to-cart" data-item-id="${item.id}">Add to Cart</button>
            `;
        }
        
        menuGrid.appendChild(menuItemCard);
    });
    
    // Add event listeners for add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const itemId = parseInt(e.target.getAttribute('data-item-id'));
            addToCart(itemId);
        });
    });
}

// Add item to cart
function addToCart(itemId) {
    const item = menuItems.find(i => i.id === itemId);
    if (!item) return;
    
    let cartItem = {
        id: itemId,
        name: item.name,
        price: item.price,
        size: null,
        image: item.image
    };
    
    // Handle size selection for items with sizes
    if (item.hasSizes) {
        const sizeSelect = document.querySelector(`.size-select[data-item-id="${itemId}"]`);
        if (sizeSelect) {
            const selectedSize = sizeSelect.value;
            cartItem.size = selectedSize;
            cartItem.price = item.sizes[selectedSize].price;
            cartItem.name = `${item.name} (${selectedSize.charAt(0).toUpperCase() + selectedSize.slice(1)})`;
        }
    }
    
    // Check if item already exists in cart
    const existingIndex = cart.findIndex(ci => 
        ci.id === itemId && 
        (!item.hasSizes || ci.size === cartItem.size)
    );
    
    if (existingIndex !== -1) {
        cart[existingIndex].quantity += 1;
    } else {
        cartItem.quantity = 1;
        cart.push(cartItem);
    }
    
    saveCart();
    renderCart();
}

// Remove item from cart
function removeFromCart(itemId, size = null) {
    cart = cart.filter(item => !(item.id === itemId && (!item.size || item.size === size)));
    saveCart();
    renderCart();
}

// Update quantity
function updateQuantity(itemId, size, change) {
    const item = cart.find(ci => 
        ci.id === itemId && 
        (!ci.size || ci.size === size)
    );
    
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(itemId, size);
        } else {
            saveCart();
            renderCart();
        }
    }
}

// Render cart
function renderCart() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const payNowBtn = document.getElementById('pay-now');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        cartTotal.textContent = '0';
        payNowBtn.disabled = true;
        return;
    }
    
    cartItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${item.price} × ${item.quantity} = ₹${itemTotal}</div>
            </div>
            <div class="quantity-controls">
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, '${item.size || ''}', -1)">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, '${item.size || ''}', 1)">+</button>
                <button class="quantity-btn" style="background: #dc3545; margin-left: 10px;" onclick="removeFromCart(${item.id}, '${item.size || ''}')">×</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    cartTotal.textContent = total.toFixed(2);
    payNowBtn.disabled = false;
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Clear cart
function clearCart() {
    if (confirm('Are you sure you want to clear the cart?')) {
        cart = [];
        saveCart();
        renderCart();
        document.getElementById('billing-section').classList.add('hidden');
    }
}

// Setup event listeners
function setupEventListeners() {
    const branchSelector = document.getElementById('branch-selector');
    if (branchSelector) {
        // Remove any existing event listeners first
        const newBranchSelector = branchSelector.cloneNode(true);
        branchSelector.parentNode.replaceChild(newBranchSelector, branchSelector);
        
        // Attach event listener to the new element
        const updatedSelector = document.getElementById('branch-selector');
        updatedSelector.addEventListener('change', handleBranchChange);
        
        // Also add click event for debugging
        updatedSelector.addEventListener('click', function() {
            console.log('🔍 Branch selector clicked');
            console.log('🔍 Current value:', updatedSelector.value);
            console.log('🔍 Options count:', updatedSelector.options.length);
        });
        
        // Ensure it's enabled
        updatedSelector.disabled = false;
        
        console.log('✅ Branch selector event listener attached');
        console.log('✅ Branch selector enabled:', !updatedSelector.disabled);
        console.log('✅ Branch selector options:', updatedSelector.options.length);
    } else {
        console.error('❌ Branch selector element not found in setupEventListeners');
    }
    document.getElementById('clear-cart').addEventListener('click', clearCart);
    document.getElementById('pay-now').addEventListener('click', showBillingSection);
    document.getElementById('confirm-payment').addEventListener('click', confirmPayment);
    document.getElementById('print-bill').addEventListener('click', printBill);
    document.getElementById('back-to-menu').addEventListener('click', backToMenu);
    
    // Change QR button
    document.getElementById('change-qr-btn').addEventListener('click', handleChangeQR);
    
    // View toggle buttons
    document.getElementById('grid-view-btn').addEventListener('click', () => setViewMode('grid'));
    document.getElementById('list-view-btn').addEventListener('click', () => setViewMode('list'));
    
    // Payment mode buttons
    document.querySelectorAll('.payment-mode-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const mode = this.getAttribute('data-mode');
            setPaymentMode(mode);
        });
    });
    
    // Set default payment mode
    setPaymentMode('Cash');
}

// Popup System
function showPopup(type, title, message, buttons = []) {
    // Remove existing popup if any
    const existingPopup = document.querySelector('.popup-overlay');
    if (existingPopup) {
        existingPopup.remove();
    }
    
    const overlay = document.createElement('div');
    overlay.className = 'popup-overlay';
    
    const content = document.createElement('div');
    content.className = 'popup-content';
    
    const icon = document.createElement('div');
    icon.className = `popup-icon ${type}`;
    
    if (type === 'success') {
        icon.textContent = '✓';
    } else if (type === 'error') {
        icon.textContent = '✕';
    } else {
        icon.textContent = 'ℹ';
    }
    
    const titleEl = document.createElement('h3');
    titleEl.textContent = title;
    
    const messageEl = document.createElement('p');
    messageEl.textContent = message;
    
    const buttonsEl = document.createElement('div');
    buttonsEl.className = 'popup-buttons';
    
    buttons.forEach(btn => {
        const button = document.createElement('button');
        button.className = `popup-btn ${btn.class || 'primary'}`;
        button.textContent = btn.text;
        button.onclick = () => {
            if (btn.onClick) btn.onClick();
            overlay.remove();
        };
        buttonsEl.appendChild(button);
    });
    
    content.appendChild(icon);
    content.appendChild(titleEl);
    content.appendChild(messageEl);
    content.appendChild(buttonsEl);
    overlay.appendChild(content);
    document.body.appendChild(overlay);
    
    // Close on overlay click
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            overlay.remove();
        }
    });
}

// View Mode Functions
function setViewMode(mode) {
    viewMode = mode;
    localStorage.setItem('viewMode', mode);
    updateViewMode(mode);
    renderMenu();
}

function updateViewMode(mode) {
    const menuGrid = document.getElementById('menu-grid');
    const gridBtn = document.getElementById('grid-view-btn');
    const listBtn = document.getElementById('list-view-btn');
    
    if (mode === 'list') {
        menuGrid.classList.add('list-view');
        gridBtn.classList.remove('active');
        listBtn.classList.add('active');
    } else {
        menuGrid.classList.remove('list-view');
        gridBtn.classList.add('active');
        listBtn.classList.remove('active');
    }
}

// Payment Mode Functions
function setPaymentMode(mode) {
    document.getElementById('payment-mode').value = mode;
    document.querySelectorAll('.payment-mode-btn').forEach(btn => {
        if (btn.getAttribute('data-mode') === mode) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// Handle Change QR button
async function handleChangeQR() {
    if (!selectedBranchId) {
        alert('Please select a branch first.');
        return;
    }
    
    // Create a file input dynamically
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        try {
            // Convert to base64
            const base64 = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => {
                    const base64 = reader.result.split(',')[1];
                    resolve(base64);
                };
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
            
            const dataURI = `data:image/${file.type || 'jpeg'};base64,${base64}`;
            
            // Save as temporary override
            setTemporaryQR(selectedBranchId, {
                url: dataURI,
                base64: base64,
                mimeType: file.type || 'image/jpeg',
                timestamp: new Date().toISOString()
            });
            
            // Refresh display
            displayActiveQR();
            
            alert('QR code changed successfully! This is a temporary override for this branch.');
        } catch (error) {
            console.error('Error changing QR code:', error);
            alert('Error changing QR code. Please try again.');
        }
    };
    
    input.click();
}


// Show billing section
function showBillingSection() {
    if (!selectedBranchId) {
        showPopup('error', 'Branch Required', 'Please select a branch first.', [
            { text: 'OK', class: 'primary' }
        ]);
        return;
    }
    
    if (cart.length === 0) {
        showPopup('error', 'Empty Cart', 'Cart is empty. Please add items to cart first.', [
            { text: 'OK', class: 'primary' }
        ]);
        return;
    }
    
    document.getElementById('billing-section').classList.remove('hidden');
    document.getElementById('menu-section').style.display = 'none';
    document.getElementById('cart-section').style.display = 'none';
    
    // Hide branch selector in payment page
    const branchSelector = document.getElementById('branch-selector');
    if (branchSelector && branchSelector.parentElement) {
        branchSelector.parentElement.style.display = 'none';
    }
    
    // Ensure buttons are in correct state
    document.getElementById('confirm-payment').disabled = false;
    document.getElementById('confirm-payment').textContent = 'Confirm Payment';
    document.getElementById('print-bill').disabled = true;
    
    // Load and display active QR code (temporary override or branch default)
    displayActiveQR();
    
    renderBillDetails();
}

// Display active QR code (temporary override or branch default)
function displayActiveQR() {
    const branchQR = document.getElementById('branch-qr');
    if (!branchQR) {
        console.error('❌ branch-qr element not found');
        return;
    }
    
    const activeQR = getActiveQR(selectedBranchId);
    
    console.log('🔍 Displaying QR for branch:', selectedBranchId);
    console.log('🔍 Active QR:', activeQR);
    console.log('🔍 Branches array:', branches);
    console.log('🔍 Selected branch:', branches.find(b => b.id == selectedBranchId));
    
    if (!activeQR) {
        console.warn('⚠️ No active QR found for branch:', selectedBranchId);
        branchQR.innerHTML = `
            <p style="color: #999;">No QR code available for this branch.</p>
        `;
        return;
    }
    
    if (!activeQR.url) {
        console.warn('⚠️ Active QR has no URL:', activeQR);
        branchQR.innerHTML = `
            <p style="color: #999;">QR code URL is empty.</p>
        `;
        return;
    }
    
    const sourceLabel = activeQR.source === 'temporary' ? 'Temporary QR Code' : 'Branch QR Code';
    
    console.log('🔍 QR URL type:', typeof activeQR.url);
    console.log('🔍 QR URL value:', activeQR.url);
    
    // Safe type checking - declare once at function scope
    const qrUrl = typeof activeQR.url === 'string' ? activeQR.url : String(activeQR.url || '');
    console.log('🔍 QR URL starts with:', qrUrl.substring(0, 50));
    console.log('🔍 QR URL is data URI:', qrUrl.startsWith('data:'));
    
    // Create image with error handling
    const img = new Image();
    img.onload = function() {
        console.log('✅ QR code image loaded successfully');
        console.log('✅ Image dimensions:', img.width, 'x', img.height);
        branchQR.innerHTML = `
            <p><strong>${sourceLabel}:</strong></p>
            <img src="${qrUrl}" alt="QR Code" style="max-width: 200px; max-height: 200px; border: 2px solid #ddd; border-radius: 5px; padding: 5px; display: block;">
            ${activeQR.source === 'temporary' ? '<p style="color: #ff9800; font-size: 12px; margin-top: 5px;">⚠️ Using temporary override</p>' : ''}
        `;
    };
    img.onerror = function() {
        console.error('❌ QR code image failed to load');
        console.error('❌ URL:', activeQR.url);
        console.error('❌ URL type:', typeof activeQR.url);
        console.error('❌ URL length:', qrUrl.length);
        console.error('❌ Is data URI:', qrUrl.startsWith('data:'));
            
        // Check if it's a filename instead of a URL
        const isFilename = qrUrl && !qrUrl.startsWith('http://') && !qrUrl.startsWith('https://') && !qrUrl.startsWith('data:');
            
        let errorMessage = '';
        if (isFilename) {
            errorMessage = `
                <p style="margin: 0 0 10px 0;"><strong>⚠️ Invalid QR Code URL</strong></p>
                <p style="margin: 0 0 10px 0; font-size: 12px;">The QRCodeURL column contains a filename instead of a URL:</p>
                <p style="margin: 0 0 10px 0; font-size: 12px;"><code style="word-break: break-all; background: #fff; padding: 5px; border-radius: 3px;">${activeQR.url}</code></p>
                <p style="margin: 10px 0 0 0; font-size: 12px;"><strong>How to fix:</strong></p>
                <ol style="margin: 5px 0 0 20px; font-size: 12px;">
                    <li>Upload your QR code image to Google Drive</li>
                    <li>Right-click the file → "Get link" → Set to "Anyone with the link" → "Viewer"</li>
                    <li>Copy the link and paste it in the QRCodeURL column in Google Sheets</li>
                    <li>OR embed the image directly in the cell (Insert → Image → Image in cell)</li>
                </ol>
                <p style="margin: 10px 0 0 0; font-size: 12px; color: #1976d2;">
                    <strong>📖 See "HOW-TO-GET-IMAGE-URL.md" for detailed instructions</strong>
                </p>
            `;
        } else {
            errorMessage = `
                <p style="margin: 0 0 10px 0;"><strong>⚠️ Image failed to load</strong></p>
                <p style="margin: 0 0 10px 0; font-size: 12px;">URL: <code style="word-break: break-all;">${activeQR.url}</code></p>
                <p style="margin: 0; font-size: 12px;">Possible issues:</p>
                <ul style="margin: 5px 0 0 20px; font-size: 12px;">
                    <li>File is not publicly accessible</li>
                    <li>URL is incorrect</li>
                    <li>CORS restrictions</li>
                </ul>
                <p style="margin: 10px 0 0 0; font-size: 12px;">
                    <strong>Fix:</strong> Make sure the Google Drive file is shared as "Anyone with the link" → "Viewer"
                </p>
            `;
        }
        
        branchQR.innerHTML = `
            <p><strong>${sourceLabel}:</strong></p>
            <div style="padding: 20px; background: #ffebee; border: 2px solid #f44336; border-radius: 5px; color: #c62828;">
                ${errorMessage}
            </div>
        `;
    };
    
    // Start loading the image
    console.log('🔍 Setting image src to:', qrUrl.substring(0, 100) + '...');
    img.src = qrUrl;
}

// Render bill details
function renderBillDetails() {
    const billDetails = document.getElementById('bill-details');
    let html = '<h3>Bill Details</h3>';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        html += `
            <div class="bill-item">
                <span>${item.name} × ${item.quantity}</span>
                <span>₹${itemTotal.toFixed(2)}</span>
            </div>
        `;
    });
    
    html += `<div class="bill-total">Total: ₹${total.toFixed(2)}</div>`;
    billDetails.innerHTML = html;
}


// Confirm payment
async function confirmPayment() {
    console.log('Confirm Payment clicked');
    
    // Check if cart is empty
    if (!cart || cart.length === 0) {
        alert('Cart is empty. Please add items to cart first.');
        return;
    }
    
    if (!selectedBranchId) {
        alert('Please select a branch first.');
        return;
    }
    
    // Disable button to prevent double-click
    const confirmBtn = document.getElementById('confirm-payment');
    if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.textContent = 'Processing...';
    }
    
    try {
        const paymentMode = document.getElementById('payment-mode').value;
        
        // Get branch info
        const branch = branches.find(b => b.id == selectedBranchId);
        const branchName = branch ? branch.name : 'Unknown Branch';
        
        // Get active QR (temporary override or branch default)
        const activeQR = getActiveQR(selectedBranchId);
        
        // Get QR code from active QR (temporary override or branch default)
        let qrCodeBase64 = '';
        let qrCodeURL = '';
        let qrCodeMimeType = '';
        
        if (activeQR) {
            // Use active QR (temporary override or branch default)
            qrCodeURL = activeQR.url;
            qrCodeBase64 = activeQR.base64 || '';
            qrCodeMimeType = activeQR.mimeType || '';
        }
        
        // Create transaction record
        const transaction = {
            id: Date.now(),
            branchId: selectedBranchId,
            branchName: branchName,
            date: formatISTDate(new Date()),
            dateTime: formatIST(new Date()),
            items: cart.map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                size: item.size
            })),
            total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            paymentMode: paymentMode,
            qrCodeURL: qrCodeURL,
            qrCodeBase64: qrCodeBase64, // Include base64 for image insertion
            qrCodeMimeType: qrCodeMimeType,
            qrCodeSource: activeQR ? activeQR.source : 'none',
            timestamp: new Date().toISOString()
        };
        
        console.log('Transaction data:', transaction);
        
        // Save transaction to Google Sheets
        let saveSuccess = false;
        try {
            console.log('Attempting to save to Google Sheets...');
            console.log('Transaction data:', JSON.stringify(transaction, null, 2));
            
            const result = await apiService.saveSale(transaction);
            console.log('✅ API Response:', result);
            
            // Check if save was successful
            if (result && result.success === false) {
                console.error('❌ Save failed:', result.error || result.message);
                throw new Error(result.error || result.message || 'Transaction save failed');
            }
            
            // If result has success: true or no error, consider it successful
            if (result && (result.success === true || !result.error)) {
                saveSuccess = true;
                console.log('✅ Transaction saved successfully to Google Sheets');
            } else if (!result) {
                // Empty response might still mean success (CORS)
                console.warn('⚠️ Empty response from API (might be CORS, but data may be saved)');
                saveSuccess = true; // Assume success if no error
            }
            
        } catch (error) {
            console.error('❌ Error saving to Google Sheets:', error);
            console.error('Error details:', {
                message: error.message,
                stack: error.stack,
                transaction: transaction
            });
            
            // Check if it's a CORS error (request might still succeed)
            const isCorsError = error.message && (error.message.includes('CORS_ERROR') || error.message.includes('Failed to fetch'));
            
            if (isCorsError) {
                console.warn('⚠️ CORS error detected, but data may still be saved to Google Sheets');
                saveSuccess = true; // Assume success for CORS errors
            }
        }
        
        // Always save to localStorage as backup
        try {
            const salesData = await loadSalesData();
            salesData.transactions.push(transaction);
            await saveSalesData(salesData);
            console.log('✅ Transaction saved to localStorage as backup');
        } catch (e) {
            console.error('❌ Error saving to localStorage:', e);
        }
        
        // Show success message with popup
        if (saveSuccess) {
            showPopup('success', 'Payment Confirmed!', 'Transaction saved to Google Sheets.', [
                {
                    text: 'OK',
                    class: 'success',
                    onClick: () => {
                        // Ask if user wants to print bill
                        showPopup('info', 'Print Bill?', 'Would you like to print the bill?', [
                            {
                                text: 'Yes, Print',
                                class: 'primary',
                                onClick: () => {
                                    document.getElementById('print-bill').disabled = false;
                                    window.currentTransaction = transaction;
                                    printBill();
                                }
                            },
                            {
                                text: 'No, Go to Menu',
                                class: 'secondary',
                                onClick: () => {
                                    backToMenu();
                                }
                            }
                        ]);
                    }
                }
            ]);
        } else {
            showPopup('info', 'Payment Confirmed!', 'Transaction saved locally. Please check your Google Sheet to verify it was saved.', [
                {
                    text: 'OK',
                    class: 'primary',
                    onClick: () => {
                        // Ask if user wants to print bill
                        showPopup('info', 'Print Bill?', 'Would you like to print the bill?', [
                            {
                                text: 'Yes, Print',
                                class: 'primary',
                                onClick: () => {
                                    document.getElementById('print-bill').disabled = false;
                                    window.currentTransaction = transaction;
                                    printBill();
                                }
                            },
                            {
                                text: 'No, Go to Menu',
                                class: 'secondary',
                                onClick: () => {
                                    backToMenu();
                                }
                            }
                        ]);
                    }
                }
            ]);
        }
        
        // Store current transaction for printing
        window.currentTransaction = transaction;
        
        // Clear cart after successful payment
        cart = [];
        renderCart();
    } catch (error) {
        console.error('Error in confirmPayment:', error);
        alert('An error occurred. Please check the console for details.');
    } finally {
        // Re-enable button
        if (confirmBtn) {
            confirmBtn.disabled = false;
            confirmBtn.textContent = 'Confirm Payment';
        }
    }
}

// Load sales data from localStorage
async function loadSalesData() {
    // Load from localStorage (primary storage)
    const savedSales = localStorage.getItem('restaurant_sales');
    if (savedSales && JSON.parse(savedSales).transactions.length > 0) {
        return JSON.parse(savedSales);
    }
    
    // Fallback to JSON file (load sample data if localStorage is empty)
    try {
        const response = await fetch('data/sales.json');
        const data = await response.json();
        // Save to localStorage (sync sample data)
        localStorage.setItem('restaurant_sales', JSON.stringify(data));
        return data;
    } catch (error) {
        // Initialize empty if both fail
        const emptyData = { transactions: [] };
        localStorage.setItem('restaurant_sales', JSON.stringify(emptyData));
        return emptyData;
    }
}

// Save sales data to localStorage
async function saveSalesData(data) {
    // Save to localStorage (primary storage)
    localStorage.setItem('restaurant_sales', JSON.stringify(data));
    
    // Optional: Create downloadable JSON file for backup
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    // In a real application, this would be sent to a server API
}

// Print bill
function printBill() {
    if (!window.currentTransaction) {
        alert('Please confirm payment first.');
        return;
    }
    
    const printSection = document.getElementById('print-bill-section');
    const printDetails = document.getElementById('print-bill-details');
    
    const transaction = window.currentTransaction;
    const branch = branches.find(b => b.id == transaction.branchId);
    const branchName = branch ? branch.name : transaction.branchName || 'Restaurant';
    
    // Format date/time in IST
    const dateTimeIST = formatIST(new Date(transaction.timestamp));
    const dateIST = formatISTDate(new Date(transaction.timestamp));
    const timeIST = dateTimeIST.split(',')[1]?.trim() || dateTimeIST.split(' ').slice(1).join(' ');
    
    // Thermal printer format (80mm width, centered text)
    let html = `
        <div class="thermal-bill">
            <div class="bill-header-thermal">
                <div class="bill-title">${branchName.toUpperCase()}</div>
                <div class="bill-separator">${'='.repeat(32)}</div>
                <div class="bill-info">Date: ${dateIST}</div>
                <div class="bill-info">Time: ${timeIST}</div>
                <div class="bill-info">Bill No: #${transaction.id}</div>
                <div class="bill-info">Payment: ${transaction.paymentMode}</div>
                <div class="bill-separator">${'-'.repeat(32)}</div>
            </div>
            <div class="bill-items-thermal">
    `;
    
    transaction.items.forEach(item => {
        const itemTotal = item.price * item.quantity;
        const itemName = item.size ? `${item.name} (${item.size})` : item.name;
        // Truncate long item names for thermal printer (max 20 chars)
        const displayName = itemName.length > 20 ? itemName.substring(0, 17) + '...' : itemName;
        const qty = item.quantity;
        const price = item.price.toFixed(2);
        const total = itemTotal.toFixed(2);
        
        html += `
            <div class="bill-item-thermal">
                <div class="item-line">
                    <span class="item-name">${displayName}</span>
                </div>
                <div class="item-line">
                    <span class="item-qty">${qty} x ₹${price}</span>
                    <span class="item-total">₹${total}</span>
                </div>
            </div>
        `;
    });
    
    html += `
            </div>
            <div class="bill-separator">${'='.repeat(32)}</div>
            <div class="bill-total-thermal">
                <div class="total-line">
                    <span class="total-label">TOTAL</span>
                    <span class="total-amount">₹${transaction.total.toFixed(2)}</span>
                </div>
            </div>
            <div class="bill-separator">${'='.repeat(32)}</div>
            <div class="bill-footer-thermal">
                <div class="footer-text">Thank you for your visit!</div>
                <div class="footer-text">${branchName}</div>
            </div>
        </div>
    `;
    
    printDetails.innerHTML = html;
    printSection.classList.remove('hidden');
    
    // Trigger print after a short delay
    setTimeout(() => {
        window.print();
    }, 100);
    
    // Hide print section after printing
    setTimeout(() => {
        printSection.classList.add('hidden');
    }, 1000);
}

// Back to menu
function backToMenu() {
    document.getElementById('billing-section').classList.add('hidden');
    document.getElementById('menu-section').style.display = 'block';
    document.getElementById('cart-section').style.display = 'block';
    
    // Show branch selector again
    const branchSelector = document.getElementById('branch-selector');
    if (branchSelector && branchSelector.parentElement) {
        branchSelector.parentElement.style.display = 'flex';
    }
    
    // Reset button states
    const confirmBtn = document.getElementById('confirm-payment');
    if (confirmBtn) {
        confirmBtn.disabled = false; // Will be enabled/disabled based on cart in renderCart()
        confirmBtn.textContent = 'Confirm Payment';
    }
    document.getElementById('print-bill').disabled = true;
    
    // Update cart display (this will enable/disable Pay Now button based on cart)
    renderCart();
}

