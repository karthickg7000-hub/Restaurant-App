# How to Get Image URL from Google Sheets

## Overview
There are several ways to get image URLs for QR codes in Google Sheets. This guide explains all methods.

## Method 1: Extract Images and Convert to Data URI (Current Implementation)
**Status**: ✅ Already implemented

### How it works:
- Images inserted directly into cells are extracted
- Converted to base64 data URI format
- Format: `data:image/png;base64,...`

### Pros:
- ✅ Works immediately
- ✅ No external dependencies
- ✅ Images are embedded in the response

### Cons:
- ❌ Large images increase response size
- ❌ Data URIs are not true URLs

### Usage:
Already working! Just update and redeploy the Apps Script.

---

## Method 2: Upload to Google Drive and Get URL (Recommended)
**Status**: Code ready, needs to be enabled

### How it works:
1. Extract image from Google Sheets cell
2. Upload to Google Drive folder
3. Make it publicly accessible
4. Get shareable URL

### Setup Steps:

#### Step 1: Enable Drive API
1. In Apps Script editor, click **Extensions > Apps Script API**
2. Enable **Drive API**

#### Step 2: Enable the Function
In `google-apps-script.js`, find the `getBranches()` function and uncomment these lines:

```javascript
// Uncomment these 3 lines:
const driveURL = uploadImageToDriveAndGetURL(blob, branchData[0], branchData[1] || '');
imageMap[row] = driveURL || dataURI; // Use Drive URL if available, fallback to data URI
```

#### Step 3: Deploy
1. Save the script
2. Redeploy the Web App
3. Images will be automatically uploaded to Drive and URLs will be returned

### Pros:
- ✅ True URLs (can be used anywhere)
- ✅ Better performance (images loaded separately)
- ✅ Can be cached by browser
- ✅ Works with IMAGE() formula

### Cons:
- ❌ Requires Drive API access
- ❌ Images stored in Drive (takes up space)
- ❌ First run may be slower (upload time)

### Drive Folder:
- Folder name: `Restaurant_QR_Codes`
- Location: Your Google Drive root
- Access: Public (anyone with link can view)

---

## Method 3: Use IMAGE() Formula with External URL
**Status**: ✅ Already supported

### How it works:
1. Host your QR code image on a public URL (e.g., Imgur, Google Drive, your server)
2. Use IMAGE() formula in Google Sheets:
   ```
   =IMAGE("https://your-image-url.com/qr-code.png")
   ```

### Setup Steps:

#### Option A: Use Imgur (Free)
1. Go to [imgur.com](https://imgur.com)
2. Upload your QR code image
3. Copy the direct image URL (right-click image > "Copy image address")
4. In Google Sheets, use: `=IMAGE("https://i.imgur.com/your-image-id.png")`

#### Option B: Use Google Drive
1. Upload image to Google Drive
2. Right-click image > "Get link" > "Anyone with the link"
3. Copy the file ID from the URL
4. Use direct image URL: `=IMAGE("https://drive.google.com/uc?export=view&id=FILE_ID")`

#### Option C: Use Your Own Server
1. Upload image to your web server
2. Use: `=IMAGE("https://yourdomain.com/images/qr-code.png")`

### Pros:
- ✅ True URLs
- ✅ Best performance
- ✅ Can be cached
- ✅ Easy to update (just change URL)

### Cons:
- ❌ Requires external hosting
- ❌ Need to manage image URLs separately

---

## Method 4: Manual Extraction and Upload

### Step 1: Extract Image from Google Sheets
1. Right-click the image in Google Sheets
2. Click "Save image as..." or "Copy image"
3. Save the image file

### Step 2: Upload to Image Hosting Service

#### Option A: Imgur
1. Go to [imgur.com](https://imgur.com)
2. Click "New post"
3. Upload your image
4. Right-click image > "Copy image address"
5. Copy the URL (e.g., `https://i.imgur.com/abc123.png`)

#### Option B: Google Drive
1. Upload image to Google Drive
2. Right-click > "Get link" > "Anyone with the link"
3. Copy the file ID from URL
4. Use: `https://drive.google.com/uc?export=view&id=FILE_ID`

#### Option C: Other Services
- **ImgBB**: [imgbb.com](https://imgbb.com)
- **Cloudinary**: [cloudinary.com](https://cloudinary.com)
- **Your own server**: Upload via FTP/SSH

### Step 3: Use URL in Google Sheets
1. In the QRCodeURL column, paste the URL directly
2. Or use IMAGE() formula: `=IMAGE("YOUR_URL")`

---

## Quick Comparison

| Method | Setup Time | Performance | URL Type | Best For |
|--------|-----------|-------------|----------|----------|
| Data URI | ✅ Instant | ⚠️ Slower (large) | Data URI | Quick testing |
| Drive Upload | ⚠️ Medium | ✅ Fast | True URL | Production use |
| IMAGE() Formula | ✅ Easy | ✅ Fastest | True URL | Best practice |
| Manual Upload | ⚠️ Manual | ✅ Fast | True URL | One-time setup |

---

## Recommended Approach

### For Development/Testing:
- Use **Method 1** (Data URI) - Already working!

### For Production:
- Use **Method 3** (IMAGE() formula with URL) - Best performance
- Or enable **Method 2** (Drive upload) - Automatic

---

## How to Enable Drive Upload (Method 2)

1. **Open Apps Script**:
   - Go to your Google Sheet
   - Extensions > Apps Script

2. **Enable Drive API**:
   - Extensions > Apps Script API
   - Enable it

3. **Update Code**:
   - Find `getBranches()` function
   - Uncomment the Drive upload lines (see Method 2 above)

4. **Deploy**:
   - Save script
   - Deploy > Manage deployments > Edit > Deploy

5. **Test**:
   - Refresh your frontend
   - Check if images load from Drive URLs

---

## Troubleshooting

### Issue: Images not displaying
- **Check URL format**: Must be direct image URL (ends with .png, .jpg, etc.)
- **Check permissions**: Image must be publicly accessible
- **Check console**: Look for CORS or 404 errors

### Issue: Drive upload fails
- **Check permissions**: Apps Script needs Drive API access
- **Check folder**: `Restaurant_QR_Codes` folder will be created automatically
- **Check logs**: Go to Apps Script > Executions to see errors

### Issue: IMAGE() formula not working
- **Check URL**: Must be a direct image URL (not a page URL)
- **Check format**: Use `=IMAGE("URL")` with quotes
- **Check access**: Image must be publicly accessible

---

## Example URLs

### Valid Image URLs:
```
https://i.imgur.com/abc123.png
https://drive.google.com/uc?export=view&id=FILE_ID
https://yourdomain.com/images/qr.png
```

### Invalid URLs:
```
https://imgur.com/a/abc123 (page URL, not image)
https://drive.google.com/file/d/FILE_ID/view (page URL, not image)
```

---

## Next Steps

1. **Choose a method** based on your needs
2. **Update Google Apps Script** if using Method 2
3. **Redeploy** the Web App
4. **Test** in your frontend
5. **Verify** images display correctly

For quick setup, **Method 3 (IMAGE() formula)** is recommended!

