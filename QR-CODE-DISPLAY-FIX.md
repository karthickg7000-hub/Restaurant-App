# QR Code Display Fix - Images in Google Sheets

## Problem
QR code images inserted directly into Google Sheets cells are not displaying in the frontend.

## Root Cause
When images are inserted directly into Google Sheets cells (not as URLs or formulas), `getValues()` returns empty strings. The image data needs to be extracted separately using `getImages()`.

## Solution
Updated `getBranches()` function in Google Apps Script to:
1. **Extract images from cells** using `sheet.getImages()`
2. **Convert images to base64 data URIs** for frontend display
3. **Map images to their row positions** to match with branch data
4. **Fallback to cell value** if it contains a URL
5. **Check for IMAGE() formula** and extract URL from formula

## How It Works

### Image Extraction Process
1. Get all images in the sheet using `sheet.getImages()`
2. For each image, check if it's in column C (QRCodeURL column)
3. Get the image blob and convert to base64
4. Create a data URI: `data:image/png;base64,...`
5. Map the data URI to the row number

### Priority Order
1. **Image in cell** (extracted as data URI) - Highest priority
2. **Cell value** (URL string) - If image extraction fails
3. **IMAGE() formula** (extract URL from formula) - If cell has formula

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
4. Check if QR code image displays in the billing section

## Alternative: Using IMAGE() Formula

If you prefer to use URLs instead of inserting images directly:

1. In Google Sheets, use the **IMAGE() formula**:
   ```
   =IMAGE("https://your-image-url.com/qr-code.png")
   ```

2. The function will automatically extract the URL from the formula

3. This is more efficient than embedding images directly

## Troubleshooting

### Issue: Images still not displaying
- **Check Apps Script logs**: Go to Apps Script > Executions
- **Verify image format**: Supported formats: PNG, JPEG, GIF, WebP
- **Check image size**: Large images may cause issues (recommended: < 500KB)
- **Verify column**: Images must be in column C (QRCodeURL column)

### Issue: Error in Apps Script
- **Check permissions**: Ensure Apps Script has access to the sheet
- **Check image position**: Images must be anchored to the correct cell
- **Check console**: Look for error messages in browser console

### Issue: Slow loading
- **Reduce image size**: Compress images before inserting
- **Use URLs instead**: Use IMAGE() formula with URLs for better performance

## Notes

- **Image extraction**: Works for images inserted directly into cells
- **Data URI format**: Images are converted to `data:image/type;base64,...` format
- **Performance**: Large images may slow down the API response
- **Storage**: Images are embedded in the response (not stored separately)

## Best Practices

1. **Use IMAGE() formula with URLs** for better performance
2. **Compress images** before inserting into sheets
3. **Keep image sizes small** (< 500KB recommended)
4. **Use PNG or JPEG** formats for best compatibility

