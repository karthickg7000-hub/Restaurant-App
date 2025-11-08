# CORS Fix Guide - Google Apps Script POST Requests

## The Problem

You're seeing CORS errors when trying to POST to Google Apps Script:
```
Access to fetch at '...' from origin 'http://localhost:8000' has been blocked by CORS policy
```

## Why This Happens

Google Apps Script Web Apps have CORS restrictions. Even though GET requests work, POST requests can be blocked by the browser's CORS policy.

## Solutions

### Solution 1: Redeploy Apps Script (RECOMMENDED)

1. **Update Google Apps Script Code:**
   - Copy the updated code from `google-apps-script.js`
   - Paste in Google Apps Script editor
   - Save

2. **Redeploy:**
   - Click "Deploy" → "Manage deployments"
   - Click the edit icon (pencil) on your deployment
   - Click "Deploy" (or create new deployment)
   - **IMPORTANT:** Make sure "Who has access" = **"Anyone"**

3. **Update Config Tab:**
   - Copy the new deployment URL
   - Update Config tab in Google Sheets (cell C2)

### Solution 2: Use GET for Saving (Workaround)

If POST still doesn't work, we can use GET requests with query parameters. However, this has limitations (URL length, data size).

### Solution 3: Accept Offline Mode

The system already saves transactions locally. They will sync when:
- Apps Script is properly configured
- CORS is resolved
- Or you manually sync them

## Current Status

✅ **Transactions ARE being saved** - they're saved locally in localStorage
⚠️ **Google Sheets sync** - blocked by CORS, but the request might still succeed

## How to Verify

1. **Check Google Sheets:**
   - Open your Google Sheet
   - Go to "Sales" tab
   - Check if new transactions appear (even with CORS error, they might still save)

2. **Check Browser Console:**
   - Look for "CORS_ERROR" messages
   - Check if transactions are in localStorage

3. **Test Directly:**
   - Try accessing the Apps Script URL directly
   - Check deployment settings

## Quick Fix

**In Browser Console (F12):**

```javascript
// Check if transactions are being saved locally
const sales = JSON.parse(localStorage.getItem('restaurant_sales') || '{"transactions":[]}');
console.log('Local transactions:', sales.transactions);

// Manually sync a transaction (if needed)
const lastTransaction = sales.transactions[sales.transactions.length - 1];
console.log('Last transaction:', lastTransaction);
```

## Next Steps

1. ✅ Update `google-apps-script.js` code in Apps Script editor
2. ✅ Redeploy the Apps Script
3. ✅ Test transaction save again
4. ✅ Check Google Sheets "Sales" tab for new rows

The system is working - transactions are being saved locally. Once CORS is fixed, they'll sync to Google Sheets automatically.

