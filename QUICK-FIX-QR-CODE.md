# Quick Fix for QR Code Display

## Current Issue

The Google Drive URL `https://drive.google.com/uc?export=view&id=157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL` is still not loading, even though it's in the correct format.

## Root Cause

The Apps Script should be converting this URL to a data URI, but either:
1. The conversion is failing (permission error, file not accessible)
2. The Web App hasn't been redeployed with the latest code
3. The Config tab is pointing to an old deployment

## Quick Fix: Use Embedded Image (Easiest Solution)

Instead of using a URL, embed the image directly in the cell:

### Steps:

1. **Open Google Sheet**:
   - Go to your Google Sheet
   - Click on **Branches** tab

2. **For "Main Branch"**:
   - Click on cell **C2** (QRCodeURL column)
   - **Delete the URL** (select all and delete)
   - Go to **Insert → Image → Image in cell**
   - Select your QR code image file
   - The image will be embedded directly in the cell

3. **Save and Test**:
   - Save the sheet
   - Refresh your frontend (`http://localhost:8000`)
   - Select "Main Branch"
   - Click "Pay Now"
   - QR code should display automatically ✅

### Why This Works:

- ✅ No URL needed
- ✅ Apps Script automatically extracts embedded images
- ✅ Converts to data URI automatically
- ✅ No CORS issues
- ✅ Most reliable method

## Alternative: Fix URL Conversion

If you want to keep using the URL, ensure:

### Step 1: Verify File Sharing

1. **Go to Google Drive**: https://drive.google.com
2. **Find file with ID**: `157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL`
3. **Right-click** → **"Get link"**
4. **Verify**: Should be **"Anyone with the link"** → **"Viewer"**
5. **If not**, change it and save

### Step 2: Grant Drive API Permissions

1. **Open Google Sheet** → **Extensions → Apps Script**
2. **Select function** "getBranches" from dropdown
3. **Click Run** (▶️)
4. **If prompted**, click **"Review permissions"**
5. **Select your Google account**
6. **Click "Advanced"** → **"Go to [Project Name] (unsafe)"**
7. **Click "Allow"** to grant Drive API access

### Step 3: Test Conversion

1. **Run `getBranches` function** in Apps Script
2. **Check execution log** - you should see:
   ```
   🔄 Attempting to convert Drive URL to data URI for branch: Main Branch
   Extracted file ID: 157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL
   Successfully converted Drive URL to data URI. Size: XXXX bytes
   ✅ Converted Drive URL to data URI for branch: Main Branch
   ```

### Step 4: Redeploy Web App

1. **In Apps Script**: **Deploy → Manage deployments**
2. **Click edit icon** (✏️) on your deployment
3. **Click Deploy**
4. **Important**: Make sure "Who has access" = **"Anyone"**
5. **Copy the new Web App URL**

### Step 5: Update Config Tab

1. **Open Google Sheet** → **Config** tab
2. **Update cell C2** with the new Web App URL
3. **Save**

### Step 6: Test Frontend

1. **Clear browser cache**: Ctrl+Shift+Delete
2. **Refresh browser**: Go to `http://localhost:8000` → Press Ctrl+F5
3. **Open console**: Press F12
4. **Select branch**: "Main Branch"
5. **Click "Pay Now"**
6. **Check console** - should see:
   ```
   Branch 1 (Main Branch): QRCodeURL = data:image/... (XXXX chars)
   ✅ QR code image loaded successfully
   ```

## Recommended Solution

**Use embedded images** - it's the easiest and most reliable method:

1. ✅ No URL conversion needed
2. ✅ No CORS issues
3. ✅ Works automatically
4. ✅ Most reliable

Just embed the image directly in the cell using **Insert → Image → Image in cell**.

## Summary

**Easiest fix**: Embed image directly in cell (no URL needed)
**If using URL**: Verify file sharing + grant Drive API permissions + redeploy

The embedded image method is recommended because it's simpler and more reliable!

