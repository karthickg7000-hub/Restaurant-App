# How to Grant Drive API Permissions

## Why No Authentication Prompt?

The authentication prompt doesn't appear because:
- The code is **failing before** it tries to access Google Drive
- Google Apps Script only prompts for permissions when code **successfully** tries to access a service
- Once we fix the errors, the Drive API access will trigger and you'll get the permission prompt

## Errors Found

1. ✅ **Fixed**: `TypeError: Cannot read properties of undefined (reading 'match')`
   - **Cause**: `driveURL` was undefined
   - **Fix**: Added validation check

2. ✅ **Fixed**: `TypeError: qrCodeURL.includes is not a function`
   - **Cause**: `qrCodeURL` was not a string
   - **Fix**: Added type check: `typeof qrCodeURL === 'string'`

3. ✅ **Fixed**: `TypeError: Cannot read properties of undefined (reading 'id')`
   - **Cause**: `transactionData` was undefined
   - **Fix**: Added validation check

## How to Grant Permissions

### Method 1: Run Function Directly (Recommended)

1. **Open Apps Script**:
   - Go to your Google Sheet
   - Extensions > Apps Script

2. **Select Function**:
   - In the function dropdown (top right), select **"getBranches"**

3. **Run Function**:
   - Click **Run** (play button ▶️)
   - **You should now get an authentication prompt!**

4. **Grant Permissions**:
   - Click **"Review permissions"**
   - Select your Google account
   - Click **"Advanced"** → **"Go to [Project Name] (unsafe)"**
   - Click **"Allow"** to grant Drive API access

5. **Verify**:
   - Check execution log
   - Should see: "Converted Drive URL to data URI for branch: Main Branch"
   - No errors should appear

### Method 2: Create Test Function

If Method 1 doesn't work, create a test function:

1. **Add This Function** in Apps Script:
   ```javascript
   function testDriveAccess() {
     try {
       const fileId = '1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh';
       const file = DriveApp.getFileById(fileId);
       Logger.log('File name: ' + file.getName());
       Logger.log('File size: ' + file.getSize());
       return 'Success! Drive API access granted.';
     } catch (e) {
       Logger.log('Error: ' + e.toString());
       return 'Error: ' + e.toString();
     }
   }
   ```

2. **Run Test Function**:
   - Select **"testDriveAccess"** from dropdown
   - Click **Run**
   - **This will definitely prompt for permissions!**

3. **Grant Permissions**:
   - Follow the same steps as Method 1

4. **Delete Test Function**:
   - After granting permissions, you can delete this test function

### Method 3: Deploy and Test

1. **Deploy Web App**:
   - Deploy > Manage deployments > Edit > Deploy
   - Make sure "Who has access" = "Anyone"

2. **Test from Frontend**:
   - Open your frontend (`http://localhost:8000`)
   - Select a branch
   - Click "Pay Now"
   - The first time it tries to access Drive, it will prompt for permissions

## Expected Behavior

### Before Fix:
```
❌ Execution started
❌ Error: TypeError: Cannot read properties of undefined (reading 'match')
❌ Execution completed
```

### After Fix (Before Permissions):
```
✅ Execution started
⚠️ Authorization required
[Permission prompt appears]
```

### After Fix (After Permissions):
```
✅ Execution started
✅ Converted Drive URL to data URI for branch: Main Branch
✅ Execution completed
```

## Troubleshooting

### Issue: Still No Permission Prompt
**Possible reasons**:
1. Code is still failing before Drive access
2. Check execution log for errors
3. Make sure you're running `getBranches` function
4. Try Method 2 (test function) - it will definitely prompt

### Issue: Permission Denied After Granting
**Fix**:
1. Make sure file is shared as "Anyone with the link" → "Viewer"
2. Check Apps Script execution logs for specific errors
3. Try running test function again

### Issue: Still Getting Errors
**Check**:
1. Execution log for specific error messages
2. Make sure all code is updated
3. Verify URL format in Google Sheets
4. Check if file ID is correct

## Quick Test

Run this in Apps Script to test Drive access:

```javascript
function testDrive() {
  const fileId = '1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh';
  const file = DriveApp.getFileById(fileId);
  Logger.log('Success! File: ' + file.getName());
}
```

This will **definitely** prompt for permissions!

## Summary

1. ✅ **Update code** with fixes
2. ✅ **Run `getBranches` function** to trigger permission prompt
3. ✅ **Grant permissions** when prompted
4. ✅ **Test again** - should work now!

The code is now fixed and should prompt for Drive API permissions when you run `getBranches`!

