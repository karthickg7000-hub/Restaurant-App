# Deployment Steps - Restaurant POS System

## ✅ What You've Already Done:
1. ✅ Created Google Sheets with Config, Menu, Sales, Branches tabs
2. ✅ Added Apps Script code to the editor
3. ✅ Added AppsScriptURL to Config tab

## 🚀 Next Steps:

### Step 1: Deploy Google Apps Script

1. **In Google Apps Script Editor:**
   - Click the **"Deploy"** button (top right)
   - Select **"New deployment"**
   - Click the gear icon ⚙️ next to "Select type"
   - Choose **"Web app"**

2. **Deployment Settings:**
   - **Description:** Restaurant POS API v1
   - **Execute as:** Me (your email)
   - **Who has access:** Anyone (important for public access)
   - Click **"Deploy"**

3. **Copy the Web App URL:**
   - After deployment, you'll see a Web App URL
   - It should look like: `https://script.google.com/macros/s/AKfycbx.../exec`
   - **IMPORTANT:** Make sure the URL ends with `/exec`
   - Copy this URL

### Step 2: Update Config Tab

1. **Go back to your Google Sheet**
2. **Open the "Config" tab**
3. **Update cell C2 (AppsScriptURL)** with the full deployment URL you just copied
   - Make sure it ends with `/exec`
   - Example: `https://script.google.com/macros/s/AKfycbxOyVW3boDBkhPw60/exec`

### Step 3: Authorize the Apps Script

1. **First time running:**
   - When you test the API, Google will ask for authorization
   - Click **"Review Permissions"**
   - Select your Google account
   - Click **"Advanced"** → **"Go to [Project Name] (unsafe)"**
   - Click **"Allow"**

### Step 4: Test the API

1. **Open your browser console** (F12)
2. **Test the Config endpoint:**
   ```
   https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec?action=config
   ```
   Replace `YOUR_SCRIPT_ID` with your actual script ID

3. **Test Branches:**
   ```
   https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec?action=branches
   ```

4. **Test Menu:**
   ```
   https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec?action=menu&branchId=1
   ```

### Step 5: Configure Frontend

1. **Option A: Automatic (Recommended)**
   - The frontend will automatically read from Config tab
   - Just make sure the AppsScriptURL in Config tab is correct

2. **Option B: Manual Setup**
   - Open browser console on your website
   - Run this command:
   ```javascript
   apiService.setAppsScriptUrl('YOUR_FULL_APPS_SCRIPT_URL_HERE');
   ```
   - Example:
   ```javascript
   apiService.setAppsScriptUrl('https://script.google.com/macros/s/AKfycbxOyVW3boDBkhPw60/exec');
   ```

### Step 6: Test the Full System

1. **Open `index.html` in your browser**
2. **Check browser console** for any errors
3. **Select a branch** from the dropdown
4. **Verify menu loads** from Google Sheets
5. **Add items to cart** and test billing
6. **Complete a transaction** and verify it saves to Sales tab

## 🔧 Troubleshooting

### Issue: "Apps Script URL not configured"
**Solution:** 
- Make sure the AppsScriptURL in Config tab is complete (ends with `/exec`)
- Or manually set it: `apiService.setAppsScriptUrl('YOUR_URL')`

### Issue: "CORS error" or "Access denied"
**Solution:**
- Make sure "Who has access" is set to **"Anyone"** in deployment settings
- Redeploy the Apps Script

### Issue: "Authorization required"
**Solution:**
- Click the authorization link when prompted
- Grant necessary permissions

### Issue: "Menu not loading"
**Solution:**
- Check browser console for errors
- Verify Apps Script URL is correct
- Test the API endpoint directly in browser
- Check that Menu tab has data with correct BranchID

## 📝 Quick Reference

**Your Sheet ID:** `1GM4Nb-88OyJV16UeMwz7r3u1Flo1_UeZ4GDMQ9N-w_c`

**Config Tab Structure:**
- A1: SheetID
- B1: SheetURL  
- C1: AppsScriptURL ← **Update this with deployment URL**
- D1: LastUpdated

**Test URLs (replace YOUR_SCRIPT_ID):**
- Config: `https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec?action=config`
- Branches: `https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec?action=branches`
- Menu: `https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec?action=menu&branchId=1`

## ✅ Checklist

- [ ] Apps Script deployed as Web App
- [ ] Deployment URL copied
- [ ] Config tab updated with full URL (ending in `/exec`)
- [ ] Apps Script authorized
- [ ] API endpoints tested in browser
- [ ] Frontend loads branches
- [ ] Frontend loads menu
- [ ] Transaction saves to Sales tab
- [ ] Print bill works

