# QR Code Image Storage in Google Sheets

## Overview
The system now stores QR code images directly in Google Sheets cells. When a user uploads a QR code image, it's converted to base64 and inserted as an image in the sheet.

## How It Works

### 1. Frontend (script.js)
- When user uploads a QR code image, it's converted to base64
- Base64 data is sent along with the transaction to Google Apps Script
- The image data includes:
  - `qrCodeURL`: Data URI or URL
  - `qrCodeBase64`: Base64 string (without data URI prefix)
  - `qrCodeMimeType`: Image MIME type (e.g., 'image/jpeg', 'image/png')

### 2. Google Apps Script (google-apps-script.js)
- Receives the base64 image data
- Converts base64 to a Blob
- Inserts the image directly into the cell using `insertImage()`
- Resizes the image to fit (100x100 pixels)
- Falls back to storing URL if image insertion fails

## Sheet Structure

The "Sales" tab has these columns:
1. TransactionID
2. BranchID
3. BranchName
4. DateTime
5. Items
6. Quantities
7. TotalAmount
8. PaymentMode
9. **QRCodeURL** (where the image is inserted)
10. CreatedDate

## Image Storage Methods

### Method 1: Direct Image Insertion (Preferred)
- Uses `sheet.insertImage()` to insert the image blob directly
- Image appears in the cell
- Best for uploaded images

### Method 2: IMAGE Formula (For URLs)
- Uses `=IMAGE("URL")` formula for external URLs
- Works for branch QR codes from URLs
- Requires the URL to be publicly accessible

### Method 3: Data URI (Fallback)
- Stores the full data URI string in the cell
- Can be used with IMAGE formula: `=IMAGE("data:image/...;base64,...")`
- Less efficient but works as fallback

## Setup Instructions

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
2. Add items to cart
3. Click **"Pay Now"**
4. Upload a QR code image (optional)
5. Click **"Confirm Payment"**
6. Check your Google Sheet **"Sales"** tab
7. The QR code image should appear in the **QRCodeURL** column

## Troubleshooting

### Issue 1: Image Not Appearing
**Symptom**: Transaction saved but no image in cell
**Solutions**:
- Check Apps Script execution logs for errors
- Verify base64 data is being sent (check console logs)
- Check if image size is too large (max ~10MB for Google Sheets)
- Try uploading a smaller image

### Issue 2: Image Too Large
**Symptom**: Image insertion fails or times out
**Solutions**:
- Reduce image size before upload
- Compress the image
- Use a smaller resolution (e.g., 200x200 pixels)

### Issue 3: Formula Not Working
**Symptom**: IMAGE formula shows error
**Solutions**:
- Ensure URL is publicly accessible
- Check if URL requires authentication
- Use direct image insertion instead

### Issue 4: Base64 Conversion Fails
**Symptom**: Error converting image to base64
**Solutions**:
- Check browser console for errors
- Verify file is a valid image format
- Try a different image format (JPEG, PNG)

## Image Size Limits

- **Google Sheets**: Maximum image size is ~10MB
- **Recommended**: Keep images under 500KB for best performance
- **Dimensions**: 100x100 to 200x200 pixels is ideal

## Supported Image Formats

- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- WebP (.webp)

## Notes

- Images are stored directly in the sheet, not as external files
- Large images may slow down the sheet
- Images are automatically resized to 100x100 pixels
- Branch QR codes from URLs use IMAGE formula
- Uploaded QR codes use direct image insertion

## Future Enhancements

Possible improvements:
1. Upload images to Google Drive and store Drive URLs
2. Automatic image compression before upload
3. Image preview in the sheet
4. Batch image processing
5. Image optimization based on file size

