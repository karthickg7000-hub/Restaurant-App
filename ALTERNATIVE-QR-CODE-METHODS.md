# Alternative Methods to Display QR Codes

## Current Issue

The QR code is showing `[object Object]` which means the `qrCodeURL` is being returned as an object instead of a string from Google Sheets.

## Alternative Methods

### Method 1: Use Google Drive Direct Image URL (Recommended)

**Steps:**
1. Upload QR code image to Google Drive
2. Right-click the file → **"Get link"**
3. Set sharing to **"Anyone with the link"** → **"Viewer"**
4. Copy the link
5. Convert it to direct image URL format:
   - Original: `https://drive.google.com/file/d/FILE_ID/view?usp=sharing`
   - Convert to: `https://drive.google.com/uc?export=view&id=FILE_ID`
6. Paste this converted URL in the **QRCodeURL** column in Google Sheets

**Example:**
- Original: `https://drive.google.com/file/d/157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL/view?usp=sharing`
- Converted: `https://drive.google.com/uc?export=view&id=157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL`

**Advantages:**
- ✅ Works reliably
- ✅ No object conversion issues
- ✅ Apps Script can convert it to data URI automatically

### Method 2: Embed Image Directly in Cell (Best for Embedded Images)

**Steps:**
1. Open Google Sheets
2. Go to **Branches** tab
3. Click on the **QRCodeURL** cell for your branch
4. Go to **Insert → Image → Image in cell**
5. Select your QR code image
6. The image will be embedded directly in the cell

**Advantages:**
- ✅ No URL needed
- ✅ Apps Script automatically extracts and converts to data URI
- ✅ Most reliable method

**Note:** Make sure the image is inserted as **"Image in cell"** (not "Image over cells")

### Method 3: Use Base64 Data URI Directly

**Steps:**
1. Convert your QR code image to base64
2. Create a data URI: `data:image/png;base64,BASE64_STRING`
3. Paste this data URI directly in the **QRCodeURL** column

**How to convert to base64:**
- Use online tools like: https://www.base64-image.de/
- Or use JavaScript: `FileReader.readAsDataURL()`

**Advantages:**
- ✅ No external dependencies
- ✅ Works offline
- ✅ No CORS issues

**Disadvantages:**
- ❌ Very long strings (can be 50,000+ characters)
- ❌ May hit Google Sheets cell size limits

### Method 4: Use IMAGE() Formula

**Steps:**
1. Upload QR code to a publicly accessible URL (Google Drive, Imgur, etc.)
2. In Google Sheets, use the IMAGE() formula:
   ```
   =IMAGE("https://drive.google.com/uc?export=view&id=FILE_ID")
   ```

**Advantages:**
- ✅ Google Sheets displays the image automatically
- ✅ Apps Script can extract the URL from the formula

**Disadvantages:**
- ❌ Requires publicly accessible URL
- ❌ Formula might not work if URL is not accessible

## Current Fix Applied

I've updated the code to:
1. ✅ **Handle objects properly** - Extract URL from object if it has `url` or `dataURI` properties
2. ✅ **Reject invalid objects** - Filter out `[object Object]` strings
3. ✅ **Better type checking** - Check for objects before converting to string

## Recommended Solution

**For your current setup:**

1. **For "Main Branch"** (has URL):
   - Convert the URL to direct image format:
     - Change: `https://drive.google.com/file/d/157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL/view?usp=sharing`
     - To: `https://drive.google.com/uc?export=view&id=157VexJ4NAWcRVYz9d_ey-DDRHEtY90LL`
   - Paste this in the QRCodeURL column

2. **For "Tondairpet" and "KashiMedu"** (have embedded images):
   - The embedded images should work automatically
   - If not working, re-insert them as "Image in cell"
   - Make sure they're in Column C (QRCodeURL column)

## Testing

After updating:
1. Refresh your browser (Ctrl+F5)
2. Check console for:
   ```
   ✅ Loaded branches: [{...}, {...}, {...}]
   Branch 1 (Main Branch): QRCodeURL = https://drive.google.com/uc?export=view&id=...
   Branch 2 (Tondairpet): QRCodeURL = data:image/... (45000 chars)
   ```
3. Select a branch and click "Pay Now"
4. QR code should display correctly

## Summary

✅ **Method 1 (Direct Image URL)**: Best for URLs - Convert Drive URL to direct image format
✅ **Method 2 (Embedded Image)**: Best for embedded images - Insert as "Image in cell"
✅ **Method 3 (Base64 Data URI)**: Works but very long strings
✅ **Method 4 (IMAGE Formula)**: Works but requires public URL

**Recommended**: Use **Method 1** for URLs and **Method 2** for embedded images.

