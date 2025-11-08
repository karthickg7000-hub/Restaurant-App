# Google Drive URL Fix for QR Codes

## Problem
QR codes are not displaying when using Google Drive URLs in the IMAGE() formula.

## Root Cause
Google Drive "view" links (like `https://drive.google.com/file/d/FILE_ID/view`) are not direct image URLs. They need to be converted to direct image URLs for the frontend to display them.

## Solution
Updated `getBranches()` function to automatically convert Google Drive view links to direct image URLs.

## URL Conversion

### Before (View Link):
```
https://drive.google.com/file/d/1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh/view
```

### After (Direct Image URL):
```
https://drive.google.com/uc?export=view&id=1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh
```

## How It Works

1. **Extract URL** from IMAGE() formula or cell value
2. **Check if it's a Google Drive URL**
3. **Extract File ID** from view link
4. **Convert to direct image URL** format
5. **Return converted URL** to frontend

## Next Steps

### Step 1: Update Google Apps Script
1. Open your Google Sheet
2. Go to **Extensions > Apps Script**
3. Copy the entire code from `google-apps-script.js`
4. Paste it in Apps Script editor (replace all)
5. Click **Save** (Ctrl+S)

### Step 2: Redeploy Web App
1. In Apps Script, click **Deploy > Manage deployments**
2. Click the **edit icon** (pencil) on your deployment
3. Click **Deploy**
4. **IMPORTANT**: Make sure "Who has access" = **"Anyone"**
5. Copy the new Web App URL

### Step 3: Update Config Tab
1. Open your Google Sheet
2. Go to **Config** tab
3. Update **cell C2** with the new Apps Script URL

### Step 4: Test
1. Refresh your browser (`http://localhost:8000`)
2. Select a branch
3. Click **"Pay Now"**
4. Check if QR code image displays

## Alternative: Use Direct Image URL in Formula

Instead of using view links, you can directly use the converted URL in your formula:

### In Google Sheets:
```
=IMAGE("https://drive.google.com/uc?export=view&id=1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh")
```

### How to Get Direct Image URL:

1. **Get File ID from View Link**:
   - View link: `https://drive.google.com/file/d/FILE_ID/view`
   - File ID is the part between `/d/` and `/view`

2. **Create Direct Image URL**:
   - Format: `https://drive.google.com/uc?export=view&id=FILE_ID`
   - Replace `FILE_ID` with your actual file ID

3. **Use in Formula**:
   ```
   =IMAGE("https://drive.google.com/uc?export=view&id=YOUR_FILE_ID")
   ```

## Important: Make File Public

For the image to display, the Google Drive file must be publicly accessible:

1. **In Google Drive**:
   - Right-click the image file
   - Click **"Share"**
   - Set to **"Anyone with the link"** → **"Viewer"**
   - Click **"Done"**

2. **Verify**:
   - The file should be accessible without login
   - Direct image URL should work in browser

## Troubleshooting

### Issue: Image still not displaying
- **Check file permissions**: File must be "Anyone with the link"
- **Check URL format**: Should be `https://drive.google.com/uc?export=view&id=FILE_ID`
- **Check file ID**: Extract correct file ID from view link
- **Test in browser**: Open the direct image URL directly in browser

### Issue: CORS errors
- **Check file sharing**: Must be publicly accessible
- **Check Apps Script deployment**: Must be deployed with "Anyone" access

### Issue: Formula not working
- **Check formula syntax**: Must be `=IMAGE("URL")` with quotes
- **Check URL**: Must be a direct image URL, not a page URL
- **Check file format**: Supported: PNG, JPEG, GIF, WebP

## Example

### Your Current Formula:
```
=IMAGE("https://drive.google.com/file/d/1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh/view")
```

### After Fix (Automatic):
The system will automatically convert it to:
```
https://drive.google.com/uc?export=view&id=1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh
```

### Or Use Direct URL in Formula:
```
=IMAGE("https://drive.google.com/uc?export=view&id=1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh")
```

## Notes

- ✅ **Automatic conversion**: The system now automatically converts view links
- ✅ **Works with both formats**: View links and direct links both work
- ✅ **No manual changes needed**: Your existing formulas will work
- ⚠️ **File must be public**: Google Drive file must be shared publicly

After updating and redeploying, your QR codes should display correctly!

