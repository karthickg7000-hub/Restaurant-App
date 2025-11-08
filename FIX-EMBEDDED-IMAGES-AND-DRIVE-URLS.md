# Fix Embedded Images and Google Drive URLs

## Issues Fixed

1. **Embedded images showing blank**: Images embedded directly in cells weren't being extracted properly
2. **Google Drive view links not working**: View links like `https://drive.google.com/file/d/FILE_ID/view?usp=sharing` weren't being converted correctly

## Changes Made

### 1. Priority System for QR Code Sources

The code now checks sources in this order (highest priority first):

1. **Embedded images** (directly in cell) - Highest priority
2. **IMAGE() formula** (if cell has formula)
3. **Cell value URL** (if cell contains a URL)

### 2. Better Embedded Image Extraction

- Added detailed logging to track image extraction
- Fixed image mapping to ensure images are correctly associated with rows
- Images are converted to base64 data URIs for reliable display

### 3. Improved Google Drive URL Conversion

- Enhanced URL pattern matching to handle multiple formats:
  - Direct image URLs: `https://drive.google.com/uc?export=view&id=FILE_ID`
  - View links: `https://drive.google.com/file/d/FILE_ID/view?usp=sharing`
  - Shortened links: `https://drive.google.com/file/d/FILE_ID/view`
- Better error handling and logging
- Automatic conversion to direct image URLs if data URI conversion fails

## How to Use

### Option 1: Embed Image Directly in Cell (Recommended)

1. **In Google Sheets**:
   - Go to **Branches** tab
   - Click on the **QRCodeURL** cell for your branch
   - Go to **Insert → Image → Image in cell**
   - Select your QR code image
   - The image will be embedded directly in the cell

2. **Verify**:
   - The image should appear in the cell
   - Save the sheet
   - Refresh your frontend
   - The QR code should display automatically ✅

### Option 2: Use Google Drive URL

1. **Upload to Google Drive**:
   - Upload your QR code image to Google Drive
   - Right-click → **"Get link"**
   - Set to **"Anyone with the link"** → **"Viewer"**
   - Copy the link

2. **Paste in Google Sheet**:
   - Go to **Branches** tab
   - In **QRCodeURL** column, paste the Google Drive link
   - The system will automatically convert it to a data URI

3. **Supported URL Formats**:
   - ✅ `https://drive.google.com/file/d/FILE_ID/view?usp=sharing`
   - ✅ `https://drive.google.com/file/d/FILE_ID/view`
   - ✅ `https://drive.google.com/uc?export=view&id=FILE_ID`

## Testing

### Check Apps Script Execution Log

After running `getBranches`, you should see:

```
📸 Found X images in the sheet
   Image 1: Row 3, Column 3
   ✅ Processing image at row 3, size: XXXX bytes
   ✅ Stored embedded image for row 3 (XXXX chars)
📸 Image map created with X entries
✅ Branch 2 (Tondairpet): Using embedded image from cell (row 3)
```

### Check Browser Console

After refreshing frontend, you should see:

```
✅ Loaded branches: [{...}, {...}, {...}]
Branch 1 (Main Branch): QRCodeURL = data:image/png;base64,... (XXXX chars)
Branch 2 (Tondairpet): QRCodeURL = data:image/png;base64,... (XXXX chars)
✅ QR code image loaded successfully
```

## Troubleshooting

### Issue: Embedded image still showing blank

**Check**:
1. Make sure image is inserted as **"Image in cell"** (not "Image over cells")
2. Image should be in **Column C (QRCodeURL)**
3. Check Apps Script execution log for image extraction messages

**Fix**:
1. Delete the image
2. Re-insert as "Image in cell"
3. Save and refresh

### Issue: Google Drive URL still showing error

**Check**:
1. File is shared as **"Anyone with the link"** → **"Viewer"**
2. URL format is correct
3. Check Apps Script execution log for conversion messages

**Fix**:
1. Try using the direct image URL format: `https://drive.google.com/uc?export=view&id=FILE_ID`
2. Or embed the image directly in the cell instead

### Issue: Both methods not working

**Check**:
1. Apps Script execution log for errors
2. Browser console for error messages
3. Make sure you've updated and redeployed Apps Script

**Fix**:
1. Update Google Apps Script with the latest code
2. Redeploy the Web App
3. Update Config tab with new URL
4. Clear browser cache and refresh

## Summary

✅ **Embedded images**: Now properly extracted and converted to data URIs
✅ **Google Drive URLs**: Enhanced pattern matching for multiple URL formats
✅ **Priority system**: Embedded images take highest priority
✅ **Better logging**: Detailed logs for debugging

The system now supports both methods:
- **Embedded images** (recommended - most reliable)
- **Google Drive URLs** (also works - automatically converted)

