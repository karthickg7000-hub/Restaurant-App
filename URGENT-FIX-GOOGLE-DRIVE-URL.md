# URGENT: Fix Google Drive URL Not Converting

## Current Issue

The frontend is receiving the Google Drive view link directly:
```
url: "https://drive.google.com/file/d/157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL/view?usp=sharing"
base64: null
mimeType: null
```

**This means the Apps Script is NOT converting the URL to a data URI.**

## Root Cause

The Apps Script code has been updated, but:
1. ❌ The code hasn't been copied to Apps Script yet
2. ❌ OR the Web App hasn't been redeployed
3. ❌ OR the Config tab hasn't been updated with the new URL

## Solution: Update and Redeploy Apps Script

### Step 1: Update Apps Script Code

1. **Open Google Sheet**:
   - Go to your Google Sheet: `https://docs.google.com/spreadsheets/d/1GM4Nb-88OyJV16UeMwz7r3u1Flo1_UeZ4GDMQ9N-w_c/edit`
   - Click **Extensions → Apps Script**

2. **Copy Updated Code**:
   - Open `google-apps-script.js` from your local project
   - Select ALL code (Ctrl+A)
   - Copy it (Ctrl+C)

3. **Paste in Apps Script**:
   - In Apps Script editor, select ALL existing code (Ctrl+A)
   - Delete it (Delete key)
   - Paste the new code (Ctrl+V)
   - Click **Save** (Ctrl+S) or click the 💾 save icon

### Step 2: Test the Function

1. **Select Function**:
   - In Apps Script, click the function dropdown (top right)
   - Select **"getBranches"**

2. **Run Function**:
   - Click **Run** (▶️ play button)
   - **IMPORTANT**: If you see "Authorization required", click **"Review permissions"** and grant Drive API access

3. **Check Execution Log**:
   - Look at the bottom of the screen (Execution log)
   - You should see:
     ```
     🔄 Attempting to convert Drive URL to data URI for branch: Main Branch
        URL: https://drive.google.com/file/d/157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL/view?usp=sharing
     Extracted file ID: 157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL
     Successfully converted Drive URL to data URI. Size: XXXX bytes
     ✅ Converted Drive URL to data URI for branch: Main Branch
        Data URI length: XXXX characters
     Branch 1 (Main Branch): Final QRCodeURL = data:image/... (XXXX chars)
     ```

4. **If You See Errors**:
   - Check if Drive API permissions are granted
   - Check if the file is shared as "Anyone with the link" → "Viewer"
   - Check the error message in the execution log

### Step 3: Redeploy Web App

1. **Go to Deploy**:
   - In Apps Script, click **Deploy → Manage deployments**

2. **Edit Deployment**:
   - Find your existing deployment
   - Click the **edit icon** (pencil ✏️) next to it

3. **Deploy**:
   - Click **Deploy** button
   - **IMPORTANT**: Make sure "Who has access" = **"Anyone"**
   - Click **Deploy** again

4. **Copy New URL**:
   - After deployment, you'll see a new Web App URL
   - Copy this URL (it should look like: `https://script.google.com/macros/s/.../exec`)

### Step 4: Update Config Tab

1. **Open Google Sheet**:
   - Go back to your Google Sheet

2. **Go to Config Tab**:
   - Click on the **"Config"** tab at the bottom

3. **Update Apps Script URL**:
   - Find cell **C2** (AppsScriptURL column)
   - Paste the new Web App URL you copied in Step 3
   - Press **Enter** to save

### Step 5: Clear Cache and Test

1. **Clear Browser Cache**:
   - Press **Ctrl+Shift+Delete**
   - Select "Cached images and files"
   - Click "Clear data"

2. **Refresh Frontend**:
   - Go to `http://localhost:8000`
   - Press **Ctrl+F5** (hard refresh)

3. **Open Browser Console**:
   - Press **F12**
   - Go to **Console** tab

4. **Test**:
   - Select a branch (e.g., "Main Branch")
   - Click **"Pay Now"**
   - Check console output

5. **Expected Console Output**:
   ```
   ✅ Loaded branches: [{...}, {...}, {...}]
   Branch 1 (Main Branch): QRCodeURL = data:image/png;base64,iVBORw0KGgoAAAANS... (50000 chars)
   Displaying QR for branch: 1
   Active QR: {url: 'data:image/png;base64,...', source: 'branch'}
   ✅ QR code image loaded successfully
   ```

6. **Expected Result**:
   - ✅ QR code image should display in the payment section
   - ✅ No error messages
   - ✅ Image should load successfully

## Troubleshooting

### Issue: Still seeing Google Drive URL in console

**Check**:
1. Did you update Apps Script code? (Step 1)
2. Did you redeploy the Web App? (Step 3)
3. Did you update Config tab? (Step 4)
4. Did you clear browser cache? (Step 5)

**Fix**:
- Go through all steps again
- Make sure you're using the NEW Web App URL in Config tab
- Check Apps Script execution log for errors

### Issue: "Authorization required" in Apps Script

**Fix**:
1. Click **"Review permissions"**
2. Select your Google account
3. Click **"Advanced"** → **"Go to [Project Name] (unsafe)"**
4. Click **"Allow"** to grant Drive API access
5. Run `getBranches` function again

### Issue: "Error converting Drive URL to data URI"

**Possible causes**:
1. File is not shared publicly
2. Drive API permissions not granted
3. File ID extraction failed

**Fix**:
1. Make sure file is shared as "Anyone with the link" → "Viewer"
2. Grant Drive API permissions in Apps Script
3. Check execution log for specific error message

### Issue: Data URI too large

**Symptom**: Conversion fails or response is truncated

**Fix**:
1. Compress the QR code image (reduce file size)
2. Use a smaller image resolution
3. The code will automatically fall back to direct image URL if file > 5MB

## Quick Checklist

- [ ] Updated Apps Script code (Step 1)
- [ ] Tested `getBranches` function (Step 2)
- [ ] Redeployed Web App (Step 3)
- [ ] Updated Config tab with new URL (Step 4)
- [ ] Cleared browser cache (Step 5)
- [ ] Tested frontend - QR code displays ✅

## Summary

The issue is that **Apps Script hasn't been updated/redeployed yet**. Follow all 5 steps above to fix it.

**After completing all steps**, the frontend should receive:
- ✅ `url: "data:image/png;base64,..."` (data URI)
- ✅ QR code image displays successfully
- ✅ No errors in console

