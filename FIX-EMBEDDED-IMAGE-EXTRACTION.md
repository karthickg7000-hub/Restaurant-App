# Fix Embedded Image Extraction

## Current Issue

The frontend shows `[object Object]` for the QR code, which means the embedded image in Google Sheets is not being extracted correctly.

## Root Cause

When an image is embedded in a Google Sheets cell, Apps Script's `getImages()` should extract it and convert it to a data URI. However, the data might be coming as an object instead of a string.

## Solution: Enhanced Image Extraction

I've updated the code to:
1. ✅ Better handle embedded images
2. ✅ Ensure data URIs are always strings
3. ✅ Better logging to track image extraction
4. ✅ Handle object types properly

## Steps to Fix

### Step 1: Update Google Apps Script

1. **Open Google Sheet** → **Extensions → Apps Script**
2. **Copy entire code** from `google-apps-script.js` (Ctrl+A, Ctrl+C)
3. **In Apps Script**, select all existing code (Ctrl+A) and delete it
4. **Paste the new code** (Ctrl+V)
5. **Save** (Ctrl+S)

### Step 2: Test Image Extraction

1. **In Apps Script**, select function **"getBranches"** from dropdown
2. **Click Run** (▶️)
3. **Check execution log** - you should see:

**For embedded images:**
```
📸 Found 1 images in the sheet
   Image 1: Row 2, Column 3
   ✅ Processing image at row 2, size: XXXX bytes
   ✅ Stored embedded image for row 2 (XXXX chars)
📸 Image map created with 1 entries
✅ Branch 1 (Main Branch): Using embedded image from cell (row 2)
   Image data URI length: XXXX characters
✅ Branch 1 (Main Branch): Final QRCodeURL = data:image/... (XXXX chars)
```

**If you see errors:**
- Check if image is in Column C (QRCodeURL column)
- Check if image is "Image in cell" (not "Image over cells")
- Check execution log for specific errors

### Step 3: Redeploy Web App

1. **In Apps Script**: **Deploy → Manage deployments**
2. **Click edit icon** (✏️) on your deployment
3. **Click Deploy**
4. **Important**: Make sure "Who has access" = **"Anyone"**
5. **Copy the new Web App URL**

### Step 4: Update Config Tab

1. **Open Google Sheet** → **Config** tab
2. **Update cell C2** with the new Web App URL
3. **Save**

### Step 5: Clear Cache and Test

1. **Clear browser cache**: Ctrl+Shift+Delete → Clear cached images and files
2. **Refresh browser**: Go to `http://localhost:8000` → Press Ctrl+F5
3. **Open console**: Press F12 → Console tab
4. **Select branch**: "Main Branch"
5. **Click "Pay Now"**
6. **Check console** - should see:
   ```
   ✅ Loaded branches: [{...}, {...}, {...}]
   Branch 1 (Main Branch): QRCodeURL = data:image/... (XXXX chars)
   ✅ QR code image loaded successfully
   ```

## Verify Embedded Image Setup

### Check Image in Google Sheets

1. **Open Google Sheet** → **Branches** tab
2. **Check cell C2** (QRCodeURL for "Main Branch")
3. **Verify**:
   - ✅ Image is visible in the cell
   - ✅ Image is "Image in cell" (not "Image over cells")
   - ✅ Image is in Column C (QRCodeURL column)

### If Image is Not Visible

1. **Click on cell C2**
2. **Delete any existing content**
3. **Go to Insert → Image → Image in cell**
4. **Select your QR code image**
5. **Save**

### If Image is "Image over cells"

1. **Delete the image**
2. **Re-insert as "Image in cell"**
3. **Make sure it's in Column C**
4. **Save**

## Expected Results

After fixing:

### In Apps Script Execution Log:
```
📸 Found 1 images in the sheet
   Image 1: Row 2, Column 3
   ✅ Processing image at row 2, size: 81370 bytes
   ✅ Stored embedded image for row 2 (108519 chars)
✅ Branch 1 (Main Branch): Using embedded image from cell (row 2)
   Image data URI length: 108519 characters
Branch 1 (Main Branch): Final QRCodeURL = data:image/... (108519 chars)
```

### In Browser Console:
```
✅ Loaded branches: [{...}, {...}, {...}]
Branch 1 (Main Branch): QRCodeURL = data:image/... (108519 chars)
Displaying QR for branch: 1
Active QR: {url: 'data:image/png;base64,...', source: 'branch'}
✅ QR code image loaded successfully
```

### In Frontend:
- ✅ QR code image displays correctly
- ✅ No error messages
- ✅ Image loads successfully

## Troubleshooting

### Issue: Still seeing "[object Object]"

**Check:**
1. Apps Script execution log for image extraction messages
2. Is image in Column C?
3. Is image "Image in cell"?

**Fix:**
1. Re-insert image as "Image in cell"
2. Make sure it's in Column C
3. Update and redeploy Apps Script
4. Clear cache and refresh

### Issue: "Found 0 images in the sheet"

**Possible causes:**
1. Image is not in Column C
2. Image is "Image over cells" not "Image in cell"
3. Image is in a different sheet

**Fix:**
1. Check which column the image is in
2. Move image to Column C (QRCodeURL column)
3. Re-insert as "Image in cell"
4. Save and test again

### Issue: Image extraction fails

**Check:**
1. Apps Script execution log for errors
2. File size (should be < 5MB)
3. Image format (should be PNG, JPG, etc.)

**Fix:**
1. Compress image if too large
2. Use PNG or JPG format
3. Check execution log for specific errors

## Summary

✅ **Fixed**: Enhanced embedded image extraction
✅ **Fixed**: Better object handling
✅ **Added**: Better logging for debugging
✅ **Added**: Type validation for data URIs

**Next steps:**
1. Update Apps Script code
2. Test image extraction
3. Redeploy Web App
4. Update Config tab
5. Clear cache and test

The embedded image should now be extracted correctly and displayed in the frontend!

