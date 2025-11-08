# Debug API Response Issue

## Problem

Apps Script execution log shows:
- ✅ "Successfully converted Drive URL to data URI"
- ✅ "Final QRCodeURL = data:image/... (108519 chars)"

But frontend console shows:
- ❌ "url: 'https://drive.google.com/file/d/...'"
- ❌ "base64: null"

**This means the data URI is being created but NOT reaching the frontend.**

## Root Causes

1. **Web App not redeployed** - Old code is still running
2. **Config tab pointing to old deployment** - Using wrong URL
3. **Response not being sent correctly** - JSON serialization issue
4. **Caching issue** - Browser/Apps Script cache

## Solution: Add Debugging and Verify

### Step 1: Check Current Deployment URL

1. **In Apps Script**:
   - Click **Deploy → Manage deployments**
   - Find your active deployment
   - Copy the **Web App URL** (should look like: `https://script.google.com/macros/s/.../exec`)

2. **In Google Sheet**:
   - Go to **Config** tab
   - Check **cell C2** (AppsScriptURL)
   - **Compare** with the deployment URL from Step 1
   - **They must match exactly!**

### Step 2: Verify Code is Updated

1. **In Apps Script**:
   - Check if the code has the new logging statements
   - Look for lines like:
     ```javascript
     console.log(`📤 Sending ${branches.length} branches to frontend`);
     ```
   - If these lines are NOT present, the code hasn't been updated

2. **If code is missing**:
   - Copy entire code from `google-apps-script.js`
   - Paste in Apps Script (replace all)
   - Save (Ctrl+S)

### Step 3: Test Direct API Call

1. **Open browser**:
   - Go to: `https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec?action=branches`
   - Replace `YOUR_DEPLOYMENT_ID` with your actual deployment ID

2. **Check response**:
   - You should see JSON with `branches` array
   - Each branch should have `qrCodeURL` as `data:image/...`
   - If you see Google Drive URL, the deployment is using old code

### Step 4: Redeploy Web App (If Needed)

1. **In Apps Script**:
   - Click **Deploy → Manage deployments**
   - Click **edit icon** (✏️) on your deployment
   - Click **Deploy**
   - **IMPORTANT**: Make sure "Who has access" = **"Anyone"**
   - Copy the **NEW** Web App URL

2. **Update Config tab**:
   - Go to **Config** tab in Google Sheet
   - Update **cell C2** with the NEW URL
   - Save

### Step 5: Clear All Caches

1. **Clear browser cache**:
   - Press **Ctrl+Shift+Delete**
   - Select "Cached images and files"
   - Click "Clear data"

2. **Clear Apps Script cache**:
   - In Apps Script, run `getBranches` function again
   - This forces Apps Script to use fresh code

3. **Hard refresh frontend**:
   - Go to `http://localhost:8000`
   - Press **Ctrl+F5**

### Step 6: Check Browser Console

After refreshing, check console for:

1. **API Service logs**:
   ```
   🔍 Raw API response for branches: {...}
   🔍 Response type: object
   🔍 Number of branches: 3
   🔍 Branch 1: {qrCodeURL: 'data:image/... (108519 chars)'}
   ```

2. **Script.js logs**:
   ```
   ✅ Loaded branches: [{...}, {...}, {...}]
   📦 Full API response: {...}
   Branch 1 (Main Branch): QRCodeURL = data:image/... (108519 chars)
   ```

3. **If you still see Google Drive URL**:
   - The API is returning old data
   - Check Config tab URL
   - Redeploy Web App
   - Update Config tab

## Expected Console Output (After Fix)

### In Apps Script Execution Log:
```
📤 Sending 3 branches to frontend
   Branch 1 (Main Branch): QRCodeURL = data:image/... (108519 chars)
   Branch 2 (Tondairpet): QRCodeURL = data:image/... (45000 chars)
   Branch 3 (KashiMedu): QRCodeURL = empty
📤 Response JSON length: 150000 characters
```

### In Browser Console:
```
🔍 Raw API response for branches: {branches: Array(3)}
🔍 Number of branches: 3
🔍 Branch 1: {qrCodeURL: 'data:image/... (108519 chars)'}
✅ Loaded branches: [{...}, {...}, {...}]
Branch 1 (Main Branch): QRCodeURL = data:image/... (108519 chars)
Displaying QR for branch: 1
Active QR: {url: 'data:image/png;base64,...', source: 'branch'}
✅ QR code image loaded successfully
```

## Troubleshooting

### Issue: Still seeing Google Drive URL in browser console

**Check**:
1. Config tab URL matches deployment URL?
2. Web App redeployed after code update?
3. Browser cache cleared?
4. Direct API call shows data URI?

**Fix**:
1. Update Config tab with correct URL
2. Redeploy Web App
3. Clear all caches
4. Test direct API call

### Issue: "Found 0 images" but image exists in sheet

**Possible causes**:
1. Image is not in Column C (QRCodeURL)
2. Image is "Image over cells" not "Image in cell"
3. Image is in a different sheet

**Fix**:
1. Make sure image is in Column C (QRCodeURL column)
2. Re-insert image as "Image in cell"
3. Check which sheet the image is in

### Issue: Response is too large (JSON truncation)

**Symptom**: Data URI is cut off in response

**Fix**:
1. Compress QR code images (reduce file size)
2. Use smaller image resolution
3. The code has a 5MB limit - check file sizes

## Summary

The issue is that **the Web App deployment is not using the updated code**, or **the Config tab is pointing to an old deployment**.

**Action items**:
1. ✅ Verify Config tab URL matches deployment URL
2. ✅ Redeploy Web App with updated code
3. ✅ Update Config tab with new URL
4. ✅ Clear all caches
5. ✅ Test direct API call
6. ✅ Check browser console for data URI

After completing all steps, the frontend should receive data URIs and QR codes should display correctly.

