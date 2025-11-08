# Local Testing Guide - Restaurant POS System

## 🚀 Quick Start

### Step 1: Start the Local Server

**Option A: Using Batch File (Windows)**
1. Double-click `start-server.bat`
2. A terminal window will open
3. Wait for the message: "Server will be available at..."

**Option B: Using PowerShell (Windows)**
1. Right-click `start-server.ps1`
2. Select "Run with PowerShell"
3. If you get an execution policy error, run this first:
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

**Option C: Manual Command**
Open terminal/command prompt in your project folder and run:
```bash
npx --yes http-server -p 8000
```

### Step 2: Access the Application

Once the server is running, open your browser and go to:

- **Main Restaurant Page:** http://localhost:8000/index.html
- **Admin Panel:** http://localhost:8000/admin.html
- **Sales Report:** http://localhost:8000/sales-report.html

## ✅ Testing Checklist

### 1. Test Google Sheets Connection

**Before testing, make sure:**
- [ ] Google Apps Script is deployed as Web App
- [ ] Apps Script URL is in Config tab (ends with `/exec`)
- [ ] Apps Script is authorized (you've clicked "Allow" when prompted)

**Test Steps:**
1. Open browser console (F12)
2. Go to http://localhost:8000/index.html
3. Check console for errors
4. You should see branches loading

**If you see CORS errors:**
- Make sure you're accessing via `http://localhost:8000` (NOT `file://`)
- Check that Apps Script deployment has "Anyone" access

### 2. Test Branch Selection

1. Open http://localhost:8000/index.html
2. Click the "Select Branch..." dropdown
3. You should see "Main Branch" (or branches from your Google Sheet)
4. Select a branch
5. Menu items should load automatically

**Expected Result:**
- Branch dropdown shows branches from Google Sheets
- Menu items appear after selecting a branch
- No console errors

### 3. Test Menu Display

1. Select a branch
2. Menu items should display with:
   - Item images
   - Item names
   - Prices
   - "Add to Cart" buttons

**Expected Result:**
- Menu items from Google Sheets Menu tab are displayed
- Images load correctly
- Prices show correctly

### 4. Test Cart Functionality

1. Click "Add to Cart" on any menu item
2. Item should appear in the cart on the right
3. Test quantity controls:
   - Click `+` to increase quantity
   - Click `-` to decrease quantity
   - Click `×` to remove item
4. Total should update automatically

**Expected Result:**
- Items add to cart correctly
- Quantity controls work
- Total updates in real-time
- Cart persists (refresh page, cart should remain)

### 5. Test Billing & Payment

1. Add items to cart
2. Click "Pay Now"
3. You should see:
   - Payment mode selector (Cash/UPI/Card)
   - Branch QR code (if configured)
   - Option to upload QR code
   - Bill details
4. Select payment mode
5. Click "Confirm Payment"
6. Transaction should save to Google Sheets Sales tab
7. "Print Bill" button should become enabled

**Expected Result:**
- Payment page displays correctly
- Transaction saves to Google Sheets
- Print bill works
- Cart clears after payment

### 6. Test Admin Panel

1. Go to http://localhost:8000/admin.html
2. Enter password: `admin123`
3. Test menu management:
   - Click "Add New Item"
   - Fill in form (Branch, Name, Price, etc.)
   - Click "Save"
   - Item should appear in the list
   - Item should save to Google Sheets Menu tab
4. Test editing:
   - Click "Edit" on any item
   - Modify details
   - Click "Save"
   - Changes should reflect in Google Sheets
5. Test deleting:
   - Click "Delete" on an item
   - Confirm deletion
   - Item should be removed from Google Sheets

**Expected Result:**
- Admin panel loads correctly
- CRUD operations work
- Changes sync to Google Sheets
- Menu updates reflect on main page

### 7. Test Sales Report

1. Go to http://localhost:8000/sales-report.html
2. Enter password: `admin123`
3. Test dashboard:
   - Click "View Dashboard"
   - Charts should display
   - Summary cards should show data
4. Test sales report:
   - Click "Monthly Sales Report"
   - Select date range
   - Click "Generate Report"
   - Report should display with data from Google Sheets

**Expected Result:**
- Dashboard displays correctly
- Charts render properly
- Sales data loads from Google Sheets
- Reports generate correctly

## 🔧 Troubleshooting

### Issue: "apiService is not defined"
**Solution:** Make sure `api-service.js` is loaded before `script.js` in `index.html`

### Issue: CORS errors
**Solution:** 
- Make sure you're using `http://localhost:8000` (NOT `file://`)
- Check Apps Script deployment has "Anyone" access
- Verify Apps Script URL ends with `/exec`

### Issue: "Apps Script URL not configured"
**Solution:**
1. Open browser console
2. Run: `apiService.setAppsScriptUrl('YOUR_APPS_SCRIPT_URL')`
3. Or update Config tab in Google Sheets

### Issue: Menu not loading
**Solution:**
1. Check browser console for errors
2. Verify Menu tab in Google Sheets has data
3. Verify BranchID in Menu tab matches BranchID in Branches tab
4. Test API directly: `https://script.google.com/macros/s/YOUR_ID/exec?action=menu&branchId=1`

### Issue: Transactions not saving
**Solution:**
1. Check browser console for errors
2. Verify Apps Script is authorized
3. Check Sales tab in Google Sheets for new rows
4. Verify Apps Script URL is correct

### Issue: Images not loading
**Solution:**
1. Check ImageURL in Google Sheets Menu tab
2. Verify URLs are valid and accessible
3. Check browser console for image loading errors
4. Some image hosts may block hotlinking

## 📝 Testing URLs

**Local Server:**
- Main: http://localhost:8000/index.html
- Admin: http://localhost:8000/admin.html
- Sales Report: http://localhost:8000/sales-report.html

**Test API Endpoints (replace YOUR_SCRIPT_ID):**
- Config: `https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec?action=config`
- Branches: `https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec?action=branches`
- Menu: `https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec?action=menu&branchId=1`
- Sales: `https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec?action=sales&branchId=1`

## 🎯 Quick Test Commands

**In Browser Console (F12):**

```javascript
// Check if API service is loaded
console.log(apiService);

// Set Apps Script URL manually
apiService.setAppsScriptUrl('https://script.google.com/macros/s/YOUR_ID/exec');

// Test fetching branches
apiService.getBranches().then(console.log);

// Test fetching menu
apiService.getMenu(1).then(console.log);

// Check current config
console.log(apiService.sheetId, apiService.appsScriptUrl);
```

## ✅ Success Indicators

When everything is working correctly, you should see:
- ✅ No CORS errors in console
- ✅ Branches load from Google Sheets
- ✅ Menu items display correctly
- ✅ Cart functionality works
- ✅ Transactions save to Google Sheets
- ✅ Admin panel CRUD operations work
- ✅ Sales reports display data

## 🚨 Common Issues

1. **Server not starting:** Make sure Node.js is installed
2. **Port 8000 in use:** Change port in `start-server.bat` to 8001 or another port
3. **Apps Script not responding:** Check deployment settings and authorization
4. **Data not syncing:** Verify Apps Script URL is correct in Config tab

## 📞 Need Help?

If you encounter issues:
1. Check browser console (F12) for error messages
2. Verify Google Sheets structure matches the expected format
3. Test API endpoints directly in browser
4. Check Apps Script execution logs in Google Apps Script editor

