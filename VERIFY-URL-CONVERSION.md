# Verify URL Conversion is Working

## Current Issue

The URL `https://drive.google.com/uc?export=view&id=157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL` is still not loading, even though it's in the correct format.

## Why It's Not Working

Google Drive direct image URLs still have CORS restrictions when loaded directly in the browser. The Apps Script should be converting this URL to a data URI, but the conversion might be failing.

## Verify Conversion is Working

### Step 1: Test Apps Script Conversion

1. **Open Google Sheet** → **Extensions → Apps Script**
2. **Select function** "getBranches" from dropdown
3. **Click Run** (▶️)
4. **Check execution log** - you should see:

**If conversion is working:**
```
🔄 Attempting to convert Drive URL to data URI for branch: Main Branch
   URL: https://drive.google.com/uc?export=view&id=157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL
Extracted file ID: 157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL
✅ File found in Drive: Main Branch QR.jpg
File size: XXXX bytes
✅ Successfully converted Drive URL to data URI
   File size: XXXX bytes
   Data URI length: XXXX characters
   MIME type: image/png
✅ Converted Drive URL to data URI for branch: Main Branch
   Data URI length: XXXX characters
Branch 1 (Main Branch): Final QRCodeURL = data:image/... (XXXX chars)
```

**If conversion is failing:**
```
🔄 Attempting to convert Drive URL to data URI for branch: Main Branch
   URL: https://drive.google.com/uc?export=view&id=157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL
Extracted file ID: 157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL
❌ Error accessing Drive file: [Error message]
   File ID: 157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL
⚠️ Permission error detected!
   Fix 1: Share file as "Anyone with the link" → "Viewer"
   Fix 2: Grant Drive API permissions in Apps Script
⚠️ Data URI conversion returned null or invalid. Converting to direct image URL.
```

### Step 2: Fix Permission Issues

If you see permission errors:

1. **Share file publicly**:
   - Go to Google Drive
   - Find file with ID: `157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL`
   - Right-click → **"Get link"**
   - Set to **"Anyone with the link"** → **"Viewer"**
   - Save

2. **Grant Drive API permissions**:
   - In Apps Script, run `getBranches` function
   - Click **"Review permissions"** when prompted
   - Select your Google account
   - Click **"Advanced"** → **"Go to [Project Name] (unsafe)"**
   - Click **"Allow"**

3. **Test again**:
   - Run `getBranches` function again
   - Check execution log for success messages

### Step 3: Verify Web App Response

1. **Get your Web App URL** from Config tab
2. **Open browser** and go to:
   ```
   https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec?action=branches
   ```
3. **Check the response** - you should see:
   ```json
   {
     "branches": [
       {
         "id": 1,
         "name": "Main Branch",
         "qrCodeURL": "data:image/png;base64,iVBORw0KGgoAAAANS..."
       }
     ]
   }
   ```

**If you see the Google Drive URL instead of data URI:**
- The conversion is not working
- Check Apps Script execution log for errors
- Verify file sharing and permissions

## Recommended Solution: Use Embedded Image

Instead of using a URL, **embed the image directly in the cell**:

### Steps:

1. **Open Google Sheet** → **Branches** tab
2. **Click on cell C2** (QRCodeURL for "Main Branch")
3. **Delete the URL** (select all and delete)
4. **Go to Insert → Image → Image in cell**
5. **Select your QR code image file**
6. **Save**

**Advantages:**
- ✅ No URL needed
- ✅ Apps Script automatically extracts and converts to data URI
- ✅ No CORS issues
- ✅ Most reliable method

## Summary

**To fix the URL issue:**
1. ✅ Verify file is shared publicly
2. ✅ Grant Drive API permissions
3. ✅ Test Apps Script conversion
4. ✅ Redeploy Web App if needed
5. ✅ Update Config tab

**Or use embedded image** (easier and more reliable):
1. ✅ Delete the URL
2. ✅ Insert image directly in cell
3. ✅ Save and test

The embedded image method is recommended because it's simpler and more reliable!

