# Step-by-Step Testing Guide

## 🔍 Step 1: Verify Apps Script Deployment

### 1.1 Check if Apps Script is Deployed

1. **Open Google Apps Script:**
   - Go to: https://script.google.com
   - Find your project "Restaurant POS API"
   - Click on it

2. **Check Deployment:**
   - Click **"Deploy"** button (top right)
   - Click **"Manage deployments"**
   - You should see at least one deployment
   - If no deployment exists, go to Step 1.2

### 1.2 Deploy Apps Script (if not deployed)

1. In Google Apps Script editor:
   - Click **"Deploy"** → **"New deployment"**
   - Click the gear icon ⚙️ → Select **"Web app"**
   - Set:
     - **Description:** Restaurant POS API v1
     - **Execute as:** Me
     - **Who has access:** **Anyone** (IMPORTANT!)
   - Click **"Deploy"**
   - **Copy the Web App URL** (it should end with `/exec`)

2. **Update Config Tab:**
   - Go to your Google Sheet
   - Open **"Config"** tab
   - Update cell **C2** (AppsScriptURL) with the deployment URL
   - Make sure it ends with `/exec`

## 🧪 Step 2: Test Apps Script Directly in Browser

### 2.1 Test Config Endpoint

Open this URL in your browser (replace with your actual Apps Script URL):
```
https://script.google.com/macros/s/AKfycbxOyVW3boDBkhPw6QnnyL1x7x1w4bOglUG4VplpURJINogKLlEAquu2LoOfo1uLlz9h/exec?action=config
```

**Expected Result:**
You should see JSON like:
```json
{
  "sheetId": "1GM4Nb-88OyJV16UeMwz7r3u1Flo1_UeZ4GDMQ9N-w_c",
  "sheetURL": "https://docs.google.com/spreadsheets/d/...",
  "appsScriptURL": "https://script.google.com/macros/s/..."
}
```

**If you see an error:**
- Apps Script is not deployed correctly
- Go back to Step 1.2

### 2.2 Test Branches Endpoint

Open this URL in your browser:
```
https://script.google.com/macros/s/AKfycbxOyVW3boDBkhPw6QnnyL1x7x1w4bOglUG4VplpURJINogKLlEAquu2LoOfo1uLlz9h/exec?action=branches
```

**Expected Result:**
You should see JSON like:
```json
{
  "branches": [
    {
      "id": 1,
      "name": "Main Branch",
      "qrCodeURL": "https://example.com/qr1.jpg",
      "status": "Active",
      "createdDate": "2024-01-01"
    },
    {
      "id": 2,
      "name": "Tondairpet",
      "qrCodeURL": "https://example.com/gr12.jpg",
      "status": "Active",
      "createdDate": "2024-01-02"
    }
  ]
}
```

**If you see an error:**
- Check your Google Sheets "Branches" tab
- Make sure headers are correct: BranchID, BranchName, QRCodeURL, Status, CreatedDate
- Make sure you have at least one branch row

### 2.3 Test Menu Endpoint

Open this URL in your browser:
```
https://script.google.com/macros/s/AKfycbxOyVW3boDBkhPw6QnnyL1x7x1w4bOglUG4VplpURJINogKLlEAquu2LoOfo1uLlz9h/exec?action=menu&branchId=1
```

**Expected Result:**
You should see JSON with menu items for branch 1.

## 🔧 Step 3: Fix Local Testing

### 3.1 Clear Browser Cache

1. Open browser console (F12)
2. Go to **Application** tab
3. Click **Clear storage** → **Clear site data**
4. Or manually clear:
   - `localStorage.clear()`
   - `sessionStorage.clear()`

### 3.2 Set Apps Script URL Manually

1. Open admin panel: http://localhost:8000/admin.html
2. Open browser console (F12)
3. Run this command:
```javascript
apiService.setAppsScriptUrl('https://script.google.com/macros/s/AKfycbxOyVW3boDBkhPw6QnnyL1x7x1w4bOglUG4VplpURJINogKLlEAquu2LoOfo1uLlz9h/exec');
```

4. Verify it's set:
```javascript
console.log(apiService.appsScriptUrl);
```

You should see your Apps Script URL.

### 3.3 Test API Connection

In the browser console, run:
```javascript
apiService.getBranches().then(console.log).catch(console.error);
```

**Expected Result:**
You should see an object with `branches` array.

**If you see "Failed to fetch":**
- Check if Apps Script is deployed (Step 1)
- Check if "Who has access" is set to "Anyone"
- Try the URL directly in browser (Step 2)

## 🎯 Step 4: Test in Admin Panel

### 4.1 Refresh the Page

1. Refresh admin panel: http://localhost:8000/admin.html
2. Open browser console (F12)
3. Check for errors

### 4.2 Click "Refresh Branches"

1. Click the **"🔄 Refresh Branches"** button
2. Check the status message above the menu items
3. You should see: "✅ Loaded 2 branch(es) from Google Sheets"

### 4.3 Test "Add New Item"

1. Click **"Add New Item"**
2. The Branch dropdown should show:
   - "Main Branch"
   - "Tondairpet"
3. Select a branch
4. Fill in the form
5. Click "Save"

## 🐛 Troubleshooting

### Issue: "Failed to fetch" in browser console

**Possible Causes:**
1. Apps Script not deployed
2. "Who has access" not set to "Anyone"
3. CORS issue (but should work from localhost)
4. Apps Script URL incorrect

**Solutions:**
1. Verify Apps Script is deployed (Step 1)
2. Check deployment settings: "Who has access" = "Anyone"
3. Test URL directly in browser (Step 2)
4. Make sure URL ends with `/exec`

### Issue: "No branches found"

**Possible Causes:**
1. Branches tab is empty
2. Headers are incorrect
3. BranchID is not a number

**Solutions:**
1. Check Google Sheets "Branches" tab
2. Verify headers: BranchID, BranchName, QRCodeURL, Status, CreatedDate
3. Make sure BranchID is a number (1, 2, etc.)

### Issue: Apps Script URL not loading

**Solution:**
1. Clear browser cache (Step 3.1)
2. Set URL manually (Step 3.2)
3. Refresh page

## ✅ Success Checklist

- [ ] Apps Script is deployed
- [ ] "Who has access" is set to "Anyone"
- [ ] Config endpoint works in browser (Step 2.1)
- [ ] Branches endpoint works in browser (Step 2.2)
- [ ] Apps Script URL is set in console (Step 3.2)
- [ ] `apiService.getBranches()` works in console (Step 3.3)
- [ ] "Refresh Branches" button shows success message
- [ ] Branch dropdown shows all branches
- [ ] Can add new menu items

## 📝 Quick Test Commands

**In Browser Console (F12):**

```javascript
// 1. Check if API service is loaded
console.log(apiService);

// 2. Set Apps Script URL
apiService.setAppsScriptUrl('https://script.google.com/macros/s/AKfycbxOyVW3boDBkhPw6QnnyL1x7x1w4bOglUG4VplpURJINogKLlEAquu2LoOfo1uLlz9h/exec');

// 3. Test branches
apiService.getBranches().then(data => {
    console.log('✅ Branches loaded:', data);
}).catch(error => {
    console.error('❌ Error:', error);
});

// 4. Check current config
console.log('Sheet ID:', apiService.sheetId);
console.log('Apps Script URL:', apiService.appsScriptUrl);
```

## 🚨 Common Mistakes

1. **Apps Script URL doesn't end with `/exec`**
   - Fix: Make sure URL ends with `/exec`

2. **"Who has access" is not "Anyone"**
   - Fix: Redeploy with "Anyone" access

3. **Using old Apps Script URL**
   - Fix: Use the URL from Config tab or latest deployment

4. **Branches tab has wrong headers**
   - Fix: Headers must be exactly: BranchID, BranchName, QRCodeURL, Status, CreatedDate

5. **Not clearing browser cache**
   - Fix: Clear localStorage and sessionStorage

