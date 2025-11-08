# CORS Fix - Final Solution

## The Problem
You're seeing a **CORS preflight error**:
```
Response to preflight request doesn't pass access control check: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

This happens because:
1. The browser sends an **OPTIONS request** (preflight) before the POST
2. Google Apps Script doesn't handle OPTIONS requests
3. The browser blocks the POST request

## The Solution

I've changed the `Content-Type` header from `application/json` to `text/plain;charset=utf-8`. This prevents the browser from sending a preflight OPTIONS request, which avoids the CORS issue entirely.

### What Changed:

1. **`api-service.js`**: Changed POST request Content-Type to `text/plain;charset=utf-8`
2. **`google-apps-script.js`**: Already handles JSON parsing from `postData.contents` (works with any Content-Type)

## Next Steps

### 1. Update Google Apps Script

1. Open your Google Sheet
2. Go to **Extensions > Apps Script**
3. Copy the **entire code** from `google-apps-script.js`
4. Paste it in Apps Script editor (replace all)
5. Click **Save** (Ctrl+S)

### 2. Redeploy Web App

1. In Apps Script, click **Deploy > Manage deployments**
2. Click the **edit icon** (pencil) on your deployment
3. Click **Deploy**
4. **IMPORTANT**: Make sure "Who has access" = **"Anyone"**
5. Copy the new Web App URL

### 3. Update Config Tab

1. Open your Google Sheet
2. Go to **Config** tab
3. Update **cell C2** with the new Apps Script URL

### 4. Test

1. Refresh your browser (`http://localhost:8000`)
2. Add items to cart
3. Click **"Pay Now"**
4. Click **"Confirm Payment"**
5. **Check console** - CORS errors should be gone! ✅
6. **Check Google Sheets** - Transaction should appear in "Sales" tab

## Why This Works

- `text/plain` Content-Type doesn't trigger a preflight request
- Google Apps Script still receives the JSON in `postData.contents`
- The JSON is parsed correctly in `doPost`
- No CORS errors!

## Verification

After updating, you should see:
- ✅ No CORS errors in console
- ✅ "Payment confirmed! Transaction saved to Google Sheets." alert
- ✅ Transaction appears in Google Sheets "Sales" tab
- ✅ Print Bill button enabled

If you still see errors, make sure:
1. Apps Script is deployed with "Anyone" access
2. The deployment URL is correct in Config tab
3. You've refreshed the browser page

