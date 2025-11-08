# Debug QR Code Display Issue

## Quick Debug Steps

### Step 1: Check Browser Console
1. Open your frontend (`http://localhost:8000`)
2. Press **F12** (Developer Tools)
3. Go to **"Console"** tab
4. Select a branch and click **"Pay Now"**
5. Look for these messages:
   - `✅ Loaded branches: [...]`
   - `Branch X (Name): QRCodeURL = ...`
   - `Displaying QR for branch: ...`
   - `Active QR: {...}`
   - `✅ QR code image loaded successfully` OR `❌ QR code image failed to load`

### Step 2: Check Network Tab
1. In Developer Tools, go to **"Network"** tab
2. Select a branch and click **"Pay Now"**
3. Look for image requests
4. Check if the image request:
   - ✅ Returns 200 (success)
   - ❌ Returns 403 (forbidden - file not public)
   - ❌ Returns 404 (not found - wrong URL)
   - ❌ CORS error (cross-origin issue)

### Step 3: Test URL Directly
1. Open `TEST-IMAGE-URL.html` in browser
2. Paste your URL: `https://drive.google.com/uc?export=view&id=1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh`
3. Click **"Test Image"**
4. If image loads ✅ → URL is correct
5. If image doesn't load ❌ → File is not public

## Common Issues

### Issue 1: File Not Public
**Symptom**: Console shows `❌ QR code image failed to load` or Network shows 403

**Fix**:
1. Go to Google Drive
2. Find your QR code image
3. Right-click → **"Share"**
4. Click **"Change to anyone with the link"**
5. Set to **"Viewer"**
6. Click **"Done"**
7. Test again

### Issue 2: URL Not Being Read
**Symptom**: Console shows `QRCodeURL = empty` or `No QR code available`

**Check**:
1. In Google Sheets, Column C (QRCodeURL)
2. Make sure URL is directly in the cell (not in a formula)
3. URL should be: `https://drive.google.com/uc?export=view&id=FILE_ID`
4. No `=IMAGE(...)` formula needed

**Verify**:
- Open browser console
- Run: `apiService.getBranches().then(r => console.log(r))`
- Check if `qrCodeURL` is in the response

### Issue 3: Apps Script Not Updated
**Symptom**: URL is in sheet but not in API response

**Fix**:
1. Update Google Apps Script with latest code
2. Save and redeploy
3. Update Config tab with new deployment URL
4. Refresh frontend

### Issue 4: CORS Error
**Symptom**: Console shows CORS error for image

**Fix**:
- Google Drive images should work without CORS issues
- If CORS error persists, use a different image hosting service (Imgur, etc.)

## Debug Commands

### In Browser Console:

```javascript
// Check branches loaded
console.log('Branches:', branches);

// Check specific branch
const branch = branches.find(b => b.id == '1');
console.log('Main Branch:', branch);
console.log('QRCodeURL:', branch?.qrCodeURL);

// Test API directly
apiService.getBranches().then(result => {
    console.log('API Response:', result);
    result.branches.forEach(b => {
        console.log(`${b.name}: ${b.qrCodeURL || 'NO URL'}`);
    });
});

// Test image URL directly
const img = new Image();
img.onload = () => console.log('✅ Image loads');
img.onerror = () => console.log('❌ Image fails');
img.src = 'https://drive.google.com/uc?export=view&id=1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh';
```

## Expected Console Output

### When Working:
```
✅ Loaded branches: [{id: "1", name: "Main Branch", qrCodeURL: "https://drive.google.com/uc?export=view&id=...", ...}]
Branch 1 (Main Branch): QRCodeURL = https://drive.google.com/uc?export=view&id=...
Displaying QR for branch: 1
Active QR: {url: "https://drive.google.com/uc?export=view&id=...", source: "branch"}
✅ QR code image loaded successfully
```

### When Not Working:
```
✅ Loaded branches: [{id: "1", name: "Main Branch", qrCodeURL: "", ...}]
Branch 1 (Main Branch): QRCodeURL = empty
Displaying QR for branch: 1
Active QR: null
No QR code available for this branch.
```

OR

```
✅ Loaded branches: [{id: "1", name: "Main Branch", qrCodeURL: "https://drive.google.com/uc?export=view&id=...", ...}]
Displaying QR for branch: 1
Active QR: {url: "https://drive.google.com/uc?export=view&id=...", source: "branch"}
❌ QR code image failed to load: https://drive.google.com/uc?export=view&id=...
```

## Step-by-Step Fix

1. **Check Console** - See what's being logged
2. **Test URL** - Use TEST-IMAGE-URL.html
3. **Make File Public** - Most common issue!
4. **Verify URL Format** - Should be direct image URL
5. **Check Apps Script** - Make sure it's updated and deployed
6. **Refresh Frontend** - Clear cache (Ctrl+F5)

## Still Not Working?

Share the console output and I'll help debug further!

