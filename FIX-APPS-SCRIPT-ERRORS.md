# Fix Apps Script Errors

## Errors Found

1. **"TypeError: Cannot read properties of undefined (reading 'match')"**
   - **Location**: `getImageAsDataURI` function
   - **Cause**: `driveURL` parameter is undefined
   - **Fix**: Added validation to check if `driveURL` exists and is a string

2. **"TypeError: qrCodeURL.includes is not a function"**
   - **Location**: `getBranches` function, line 325
   - **Cause**: `qrCodeURL` is not a string (might be undefined or another type)
   - **Fix**: Added type check: `typeof qrCodeURL === 'string'`

3. **"TypeError: Cannot read properties of undefined (reading 'id')"**
   - **Location**: `saveSale` function, line 552
   - **Cause**: `transactionData` is undefined
   - **Fix**: Added validation to check if `transactionData` exists

## Why No Authentication Prompt?

The authentication prompt doesn't appear because:
- The code is **failing before** it tries to access Google Drive
- Google Apps Script only prompts for permissions when code **successfully** tries to access a service
- Once we fix the errors, the Drive API access will trigger and you'll get the permission prompt

## Fixed Code

All errors have been fixed:
1. ✅ Added validation in `getImageAsDataURI` to check if URL is valid
2. ✅ Added type check in `getBranches` before calling `.includes()`
3. ✅ Added validation in `saveSale` to check if `transactionData` exists

## Next Steps

### Step 1: Update Google Apps Script
1. Open your Google Sheet
2. Go to **Extensions > Apps Script**
3. Copy the entire code from `google-apps-script.js`
4. Paste it in Apps Script editor (replace all)
5. Click **Save** (Ctrl+S)

### Step 2: Test the Function
1. In Apps Script, select function **"getBranches"** from dropdown
2. Click **Run** (play button)
3. **You should now get an authentication prompt!**
4. Click **"Review permissions"**
5. Select your Google account
6. Click **"Advanced"** → **"Go to [Project Name] (unsafe)"**
7. Click **"Allow"** to grant Drive API access

### Step 3: Verify It Works
1. After granting permissions, run `getBranches` again
2. Check the execution log
3. You should see: **"Converted Drive URL to data URI for branch: Main Branch"**
4. No errors should appear

### Step 4: Redeploy Web App
1. In Apps Script, click **Deploy > Manage deployments**
2. Click the **edit icon** (pencil) on your deployment
3. Click **Deploy**
4. **IMPORTANT**: Make sure "Who has access" = **"Anyone"**
5. Copy the new Web App URL

### Step 5: Update Config Tab
1. Open your Google Sheet
2. Go to **Config** tab
3. Update **cell C2** with the new Apps Script URL

### Step 6: Test Frontend
1. Refresh your browser (`http://localhost:8000`)
2. Select a branch
3. Click **"Pay Now"**
4. QR code should display ✅

## Expected Execution Log (After Fix)

### When Running `getBranches`:
```
✅ Execution started
✅ Converted Drive URL to data URI for branch: Main Branch
✅ Execution completed
```

### If Permission Needed:
```
✅ Execution started
⚠️ Authorization required
[Permission prompt appears]
✅ Converted Drive URL to data URI for branch: Main Branch
✅ Execution completed
```

## Troubleshooting

### Issue: Still No Permission Prompt
**Possible reasons**:
1. Code is still failing before Drive access
2. Check execution log for errors
3. Make sure you're running `getBranches` function
4. Try running `getImageAsDataURI` directly with a test URL

### Issue: Permission Denied
**Fix**:
1. Make sure file is shared as "Anyone with the link" → "Viewer"
2. Grant Drive API permissions in Apps Script
3. Check Apps Script execution logs for specific errors

### Issue: Still Getting Errors
**Check**:
1. Execution log for specific error messages
2. Make sure all code is updated
3. Verify URL format in Google Sheets
4. Check if file ID is correct

## Manual Permission Grant (If Needed)

If you still don't get a prompt:

1. In Apps Script, click **"Run"** on `getBranches` function
2. If no prompt, click **"Review permissions"** button (if visible)
3. Or go to **"Triggers"** (left sidebar) → **"Add Trigger"** → This will trigger permission check
4. Or manually test: Create a test function:
   ```javascript
   function testDriveAccess() {
     const file = DriveApp.getFileById('1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh');
     Logger.log(file.getName());
   }
   ```
5. Run this function - it will definitely prompt for permissions

## Summary

✅ **Errors Fixed**: All type errors have been resolved
✅ **Code Updated**: Validation added for all functions
⏳ **Next**: Run `getBranches` function to trigger permission prompt
✅ **After**: Grant permissions and test again

The code should now work correctly and prompt for Drive API permissions when needed!

