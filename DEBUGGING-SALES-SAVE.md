# Debugging Sales Save Issue

## Problem
After clicking "Confirm Payment", the transaction is not being saved to the Google Sheets "Sales" tab.

## Changes Made

### 1. Enhanced Error Handling in Google Apps Script
- Added try-catch in `saveSale` function
- Added detailed error messages
- Added validation for items array
- Added response with error details

### 2. Improved Action Detection
- Now checks `e.parameter.action` (from URL query)
- Also checks `postData.action` (from JSON body)
- Better fallback logic

### 3. Enhanced Logging
- Added console logs in `api-service.js` to track data being sent
- Added console logs in `script.js` to track transaction data
- Added error details in responses

### 4. Better Transaction Handling
- Validates items array before processing
- Ensures total is a number
- Clears cart after successful payment

## How to Debug

### Step 1: Check Browser Console
1. Open browser console (F12)
2. Click "Confirm Payment"
3. Look for these messages:
   - "Attempting to save to Google Sheets..."
   - "Transaction data: {...}"
   - "Sending transaction to Google Sheets: {...}"
   - "✅ Saved to Google Sheets: {...}" OR error messages

### Step 2: Check Google Apps Script Logs
1. Open Google Apps Script editor
2. Go to **Executions** (left sidebar)
3. Look for recent executions
4. Check for errors or logs

### Step 3: Test Directly
Run this in browser console:
```javascript
// Test transaction save
const testTransaction = {
  action: 'sales',
  id: Date.now(),
  branchId: '1',
  branchName: 'Test Branch',
  dateTime: new Date().toISOString(),
  items: [{ id: 1, name: 'Test Item', price: 100, quantity: 1 }],
  total: 100,
  paymentMode: 'Cash',
  qrCodeURL: ''
};

apiService.saveSale(testTransaction).then(result => {
  console.log('✅ SUCCESS:', result);
}).catch(error => {
  console.error('❌ ERROR:', error);
});
```

### Step 4: Check Google Sheet
1. Open your Google Sheet
2. Go to "Sales" tab
3. Check if new rows are being added
4. Check the last row number

## Common Issues

### Issue 1: CORS Error
**Symptom**: Console shows CORS error
**Solution**: 
- Make sure Apps Script is deployed with "Anyone" access
- Check if you updated the Apps Script code
- Redeploy the Web App

### Issue 2: Invalid Endpoint Error
**Symptom**: Console shows "Invalid endpoint"
**Solution**:
- Check if `action: 'sales'` is in the data
- Check Apps Script logs for what was received

### Issue 3: Items Not Parsing
**Symptom**: Transaction saved but items are empty
**Solution**:
- Check if items array is valid JSON
- Check console logs for items structure

### Issue 4: No Response
**Symptom**: Request hangs or times out
**Solution**:
- Check Apps Script URL in Config tab
- Check if Apps Script is deployed
- Check network tab in browser console

## Next Steps

1. **Update Google Apps Script** with the new code
2. **Redeploy** the Web App
3. **Test** the payment flow
4. **Check** browser console for errors
5. **Check** Google Sheets for new rows
6. **Check** Apps Script execution logs

If still not working, share:
- Browser console errors
- Apps Script execution logs
- Network tab screenshot
- Google Sheet "Sales" tab screenshot

