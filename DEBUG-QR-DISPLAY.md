# Debug QR Code Display Issue

## Problem

QR code image is not showing on the payment page, even though:
- Apps Script is converting URLs to data URIs successfully
- The frontend should be receiving the data URIs

## Added Debugging

I've added extensive debugging to track:
1. What `getActiveQR()` returns
2. What the branch object contains
3. Whether the QR URL is a data URI
4. Image loading success/failure

## Steps to Debug

### Step 1: Open Browser Console

1. Go to `http://localhost:8000`
2. Press **F12** to open Developer Tools
3. Go to **Console** tab
4. Select a branch (e.g., "Tondairpet")
5. Click **"Pay Now"**

### Step 2: Check Console Logs

Look for these debug messages:

```
🔍 getActiveQR called for branchId: 2
🔍 Current branches: [{...}, {...}, {...}]
🔍 Found branch: {id: 2, name: 'Tondairpet', qrCodeURL: '...'}
🔍 Branch has QRCodeURL: data:image/... (45000 chars)
🔍 QRCodeURL type: string
🔍 QRCodeURL is data URI: true
🔍 Displaying QR for branch: 2
🔍 Active QR: {url: 'data:image/...', source: 'branch'}
🔍 QR URL type: string
🔍 QR URL starts with: data:image/png;base64,iVBORw0KGgoAAAANS...
🔍 QR URL is data URI: true
🔍 Setting image src to: data:image/png;base64,iVBORw0KGgoAAAANS...
✅ QR code image loaded successfully
✅ Image dimensions: 200 x 200
```

### Step 3: Identify the Issue

Based on the console logs, check:

#### Issue 1: No Active QR Found
**Console shows:**
```
⚠️ No active QR found for branch: 2
```

**Possible causes:**
- Branch not found in branches array
- Branch has no qrCodeURL property
- Branch ID mismatch

**Fix:**
- Check if branch exists in branches array
- Check if branch.qrCodeURL exists
- Verify branch ID matches

#### Issue 2: QR URL is Empty
**Console shows:**
```
⚠️ Active QR has no URL: {source: 'branch'}
```

**Possible causes:**
- Branch.qrCodeURL is empty or null
- API not returning qrCodeURL

**Fix:**
- Check API response in console
- Verify Apps Script is returning qrCodeURL
- Check Config tab URL

#### Issue 3: QR URL is Not Data URI
**Console shows:**
```
🔍 QR URL is data URI: false
🔍 QR URL starts with: https://drive.google.com/...
```

**Possible causes:**
- Apps Script not converting URL to data URI
- Old deployment still active
- Config tab pointing to old URL

**Fix:**
- Update Apps Script code
- Redeploy Web App
- Update Config tab URL
- Clear browser cache

#### Issue 4: Image Fails to Load
**Console shows:**
```
❌ QR code image failed to load
❌ URL: data:image/png;base64,...
❌ Is data URI: true
```

**Possible causes:**
- Data URI is malformed
- Data URI is too large
- Browser security restrictions

**Fix:**
- Check data URI format (should start with `data:image/...;base64,`)
- Check data URI length (should be reasonable)
- Try different browser

## Expected Console Output (Working)

```
🔍 getActiveQR called for branchId: 2
🔍 Found branch: {id: 2, name: 'Tondairpet', qrCodeURL: 'data:image/...'}
🔍 Branch has QRCodeURL: data:image/png;base64,... (45000 chars)
🔍 QRCodeURL is data URI: true
🔍 Displaying QR for branch: 2
🔍 Active QR: {url: 'data:image/png;base64,...', source: 'branch'}
🔍 QR URL is data URI: true
🔍 Setting image src to: data:image/png;base64,...
✅ QR code image loaded successfully
✅ Image dimensions: 200 x 200
```

## Quick Fixes

### Fix 1: Branch Not Found
```javascript
// Check in console:
console.log('Branches:', branches);
console.log('Selected branch ID:', selectedBranchId);
console.log('Found branch:', branches.find(b => b.id == selectedBranchId));
```

### Fix 2: QR URL Not Data URI
1. Check API response:
   ```javascript
   // In console, check:
   const branch = branches.find(b => b.id == selectedBranchId);
   console.log('Branch QRCodeURL:', branch.qrCodeURL);
   console.log('Is data URI:', branch.qrCodeURL?.startsWith('data:'));
   ```

2. If not data URI:
   - Update Apps Script code
   - Redeploy Web App
   - Update Config tab
   - Clear cache

### Fix 3: Image Not Loading
1. Check data URI format:
   ```javascript
   // In console:
   const activeQR = getActiveQR(selectedBranchId);
   console.log('Data URI format:', activeQR.url.substring(0, 50));
   ```

2. Test data URI directly:
   ```javascript
   // In console:
   const img = new Image();
   img.onload = () => console.log('✅ Image loads');
   img.onerror = () => console.log('❌ Image fails');
   img.src = activeQR.url;
   ```

## Summary

The new debugging will show exactly where the issue is:
- ✅ If `getActiveQR()` returns null → Branch not found or no QR
- ✅ If `activeQR.url` is empty → QR URL not in branch object
- ✅ If URL is not data URI → Apps Script not converting
- ✅ If image fails to load → Data URI format issue

Check the console logs and identify which issue you're seeing!

