# Fix CellImage Object Issue

## Current Issue

The execution log shows:
- ❌ "Found 0 images in the sheet" - Embedded image not detected
- ⚠️ "Cell value is an object, type: object" - Cell contains an object
- ❌ "Final QRCodeURL = CellImage" - Returns "CellImage" instead of data URI

## Root Cause

When Google Sheets has an embedded image in a cell:
1. `getValues()` returns an object (CellImage object), not a string
2. `getImages()` might not detect "Image in cell" images properly
3. The object's `toString()` returns "CellImage", not the actual image data

## Solution

I've updated the code to:
1. ✅ Extract image directly from the cell when cell value is an object
2. ✅ Use `getImages()` to find images in specific cells
3. ✅ Convert embedded images to data URIs properly
4. ✅ Better logging to track image extraction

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

**Expected output:**
```
📸 Found 1 images in the sheet
   Image 1: Row 2, Column 3
   ✅ Processing image at row 2, size: XXXX bytes
   ✅ Stored embedded image for row 2 (XXXX chars)
📸 Image map created with 1 entries
🔍 Branch 1 (Main Branch): Cell value is an object (embedded image detected)
✅ Found embedded image in cell for branch 1 (Main Branch)
   Image size: XXXX bytes
✅ Extracted embedded image as data URI (XXXX chars)
✅ Branch 1 (Main Branch): Final QRCodeURL = data:image/... (XXXX chars)
```

**If you still see "Found 0 images":**
- The image might be "Image over cells" instead of "Image in cell"
- Or the image might be in a different column
- The new code will still try to extract it from the cell object

### Step 3: Verify Image Type in Google Sheets

1. **Open Google Sheet** → **Branches** tab
2. **Click on cell C2** (QRCodeURL for "Main Branch")
3. **Check image type**:
   - If image is **"Image in cell"**: Should work automatically
   - If image is **"Image over cells"**: Delete and re-insert as "Image in cell"

### Step 4: Fix Image if Needed

If the image is "Image over cells":

1. **Click on the image** in cell C2
2. **Delete it** (Delete key)
3. **Click on cell C2** again
4. **Go to Insert → Image → Image in cell**
5. **Select your QR code image**
6. **Save**

### Step 5: Redeploy Web App

1. **In Apps Script**: **Deploy → Manage deployments**
2. **Click edit icon** (✏️) on your deployment
3. **Click Deploy**
4. **Important**: Make sure "Who has access" = **"Anyone"**
5. **Copy the new Web App URL**

### Step 6: Update Config Tab

1. **Open Google Sheet** → **Config** tab
2. **Update cell C2** with the new Web App URL
3. **Save**

### Step 7: Clear Cache and Test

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

## Expected Execution Log (After Fix)

```
📸 Found 1 images in the sheet
   Image 1: Row 2, Column 3
   ✅ Processing image at row 2, size: 81370 bytes
   ✅ Stored embedded image for row 2 (108519 chars)
📸 Image map created with 1 entries
✅ Branch 1 (Main Branch): Using embedded image from cell (row 2)
   Image data URI length: 108519 characters
✅ Branch 1 (Main Branch): Final QRCodeURL = data:image/... (108519 chars)
```

**OR if getImages() doesn't find it:**

```
📸 Found 0 images in the sheet
📸 Image map created with 0 entries
🔍 Branch 1 (Main Branch): Checking cell value, type: object
🔍 Branch 1 (Main Branch): Cell value is an object (embedded image detected)
✅ Found embedded image in cell for branch 1 (Main Branch)
   Image size: 81370 bytes
✅ Extracted embedded image as data URI (108519 chars)
✅ Branch 1 (Main Branch): Final QRCodeURL = data:image/... (108519 chars)
```

## Troubleshooting

### Issue: Still "Found 0 images"

**Check:**
1. Is image "Image in cell" or "Image over cells"?
2. Is image in Column C (QRCodeURL column)?
3. Check Apps Script execution log for extraction messages

**Fix:**
1. Re-insert image as "Image in cell"
2. Make sure it's in Column C
3. The new code will extract it from the cell object even if getImages() doesn't find it

### Issue: Still getting "CellImage" string

**Check:**
1. Apps Script execution log for extraction messages
2. Is the image extraction code running?

**Fix:**
1. Make sure you've updated Apps Script with the latest code
2. Redeploy Web App
3. Update Config tab
4. Clear cache and test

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

✅ **Fixed**: Extract image from cell object when getImages() doesn't find it
✅ **Fixed**: Handle CellImage objects properly
✅ **Added**: Better logging for debugging
✅ **Added**: Fallback extraction from cell object

**Next steps:**
1. Update Apps Script code
2. Test image extraction
3. Redeploy Web App
4. Update Config tab
5. Clear cache and test

The embedded image should now be extracted correctly, even if `getImages()` doesn't find it!

