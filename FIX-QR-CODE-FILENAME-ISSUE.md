# Fix QR Code Filename Issue

## Problem
The QRCodeURL column in Google Sheets contains a **filename** (e.g., "Main Branch QR.jpg") instead of a **Google Drive URL**. The system cannot load images from filenames - it needs either:
1. A Google Drive URL (preferred)
2. An image embedded directly in the cell

## Solution

### Option 1: Use Google Drive URL (Recommended)

1. **Upload QR Code to Google Drive**:
   - Go to [Google Drive](https://drive.google.com)
   - Upload your QR code image file
   - Right-click on the file → **"Get link"**
   - Set sharing to **"Anyone with the link"** → **"Viewer"**
   - Click **"Copy link"**

2. **Update Google Sheet**:
   - Open your Google Sheet
   - Go to **"Branches"** tab
   - Find the row for "Main Branch" (or your branch)
   - In the **QRCodeURL** column (Column C), paste the Google Drive link
   - The link should look like: `https://drive.google.com/file/d/FILE_ID/view?usp=sharing`

3. **Verify**:
   - The cell should now contain a full URL starting with `https://`
   - Save the sheet
   - Refresh your frontend (`http://localhost:8000`)
   - The QR code should now load ✅

### Option 2: Embed Image Directly in Cell

1. **Insert Image**:
   - Open your Google Sheet
   - Go to **"Branches"** tab
   - Find the row for your branch
   - Click on the **QRCodeURL** cell (Column C)
   - Go to **Insert → Image → Image in cell**
   - Select your QR code image file
   - The image will be embedded directly in the cell

2. **Verify**:
   - The image should appear in the cell
   - Save the sheet
   - Refresh your frontend
   - The system will automatically extract the embedded image ✅

## How to Get Google Drive URL

### Method 1: From Google Drive
1. Open [Google Drive](https://drive.google.com)
2. Find your QR code image file
3. Right-click → **"Get link"**
4. Set to **"Anyone with the link"** → **"Viewer"**
5. Copy the link

### Method 2: From Google Sheets (If already uploaded)
1. If the image is already in Google Sheets:
   - Right-click on the image
   - Select **"Get link to image"** (if available)
   - Or download the image and upload to Drive

### Method 3: Direct Image URL Format
If you have the file ID, you can use:
```
https://drive.google.com/uc?export=view&id=FILE_ID
```

## Current Issue

Your Google Sheet currently has:
- **QRCodeURL column**: `Main Branch QR.jpg` ❌ (This is a filename, not a URL)

**What you need**:
- **QRCodeURL column**: `https://drive.google.com/file/d/1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh/view?usp=sharing` ✅

## Quick Fix Steps

1. ✅ **Upload QR code to Google Drive**
2. ✅ **Get shareable link** (Anyone with link → Viewer)
3. ✅ **Copy the link**
4. ✅ **Paste in QRCodeURL column** in Google Sheets
5. ✅ **Save the sheet**
6. ✅ **Refresh frontend** (`http://localhost:8000`)
7. ✅ **Test** - QR code should display

## Verification

After fixing, check:

1. **In Google Sheets**:
   - QRCodeURL column should contain a URL starting with `https://`
   - OR the cell should contain an embedded image

2. **In Browser Console** (F12):
   - Should see: `Branch 1 (Main Branch): QRCodeURL = https://drive.google.com/...`
   - Should see: `✅ QR code image loaded successfully`

3. **In Frontend**:
   - QR code image should display in the payment section
   - No error messages

## Troubleshooting

### Issue: Still showing filename
**Fix**: Make sure you pasted the full URL, not just the filename

### Issue: "Image failed to load" error
**Possible causes**:
1. File is not shared publicly
2. URL format is incorrect
3. File was deleted or moved

**Fix**:
1. Check file sharing settings (Anyone with link → Viewer)
2. Verify URL format (should start with `https://drive.google.com/`)
3. Re-upload file if needed

### Issue: Embedded image not showing
**Fix**:
1. Make sure image is inserted as "Image in cell" (not "Image over cells")
2. Image should be in the QRCodeURL column (Column C)
3. Refresh frontend after saving

## Summary

✅ **Current**: `Main Branch QR.jpg` (filename) ❌
✅ **Needed**: `https://drive.google.com/file/d/...` (URL) ✅

**Action**: Replace the filename with a Google Drive URL or embed the image directly in the cell.

