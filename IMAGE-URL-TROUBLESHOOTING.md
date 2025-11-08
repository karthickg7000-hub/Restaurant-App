# Image URL Troubleshooting Guide

## Quick Test

1. **Open `TEST-IMAGE-URL.html`** in your browser
2. **Paste your image URL** in the input field
3. **Click "Test Image"** to see if it loads

## Common Issues and Solutions

### Issue 1: Image Not Showing in Google Sheets
**Symptom**: Broken image icon in Google Sheets

**Solution**:
1. The IMAGE() formula in Google Sheets might not work with all URLs
2. **Don't worry** - The Apps Script will extract the URL from the formula
3. The image will still work in the frontend even if it doesn't show in Sheets

### Issue 2: Image Not Showing in Frontend
**Symptom**: QR code placeholder or broken image in frontend

**Possible Causes**:

#### A. File Not Publicly Accessible
**Most Common Issue!**

**Fix**:
1. Go to Google Drive
2. Find your QR code image file
3. Right-click → **"Share"**
4. Click **"Change to anyone with the link"**
5. Set permission to **"Viewer"**
6. Click **"Done"**
7. Test the URL again

**Verify**:
- Open the URL directly in a new browser tab (incognito mode)
- If it loads, it's public
- If it asks for permission, it's not public

#### B. Incorrect File ID
**Check**:
- File ID in URL: `1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh`
- Make sure it matches the actual file ID from Google Drive

**How to get correct File ID**:
1. Open file in Google Drive
2. Click "Share" → "Copy link"
3. Extract ID from: `https://drive.google.com/file/d/FILE_ID/view`
4. Use: `https://drive.google.com/uc?export=view&id=FILE_ID`

#### C. File Deleted or Moved
**Check**:
- File still exists in Google Drive
- File hasn't been moved to trash
- File hasn't been renamed (doesn't affect ID)

### Issue 3: Formula Not Extracting URL
**Symptom**: URL is correct but not being extracted

**Check Formula Format**:
```
✅ Correct: =IMAGE("https://drive.google.com/uc?export=view&id=FILE_ID")
✅ Correct: =IMAGE('https://drive.google.com/uc?export=view&id=FILE_ID')
❌ Wrong: =IMAGE(https://drive.google.com/uc?export=view&id=FILE_ID)
```

**Fix**:
- Make sure URL is in quotes
- Use double quotes `"` or single quotes `'`

## Step-by-Step Fix

### Step 1: Verify File is Public
1. Open Google Drive
2. Find your QR code image
3. Right-click → "Share"
4. Set to "Anyone with the link" → "Viewer"
5. Click "Done"

### Step 2: Get Direct Image URL
1. Copy the share link from Google Drive
2. Extract file ID from: `https://drive.google.com/file/d/FILE_ID/view`
3. Create direct URL: `https://drive.google.com/uc?export=view&id=FILE_ID`

### Step 3: Test URL
1. Open `TEST-IMAGE-URL.html` in browser
2. Paste the direct URL
3. Click "Test Image"
4. If image loads ✅, proceed to Step 4
5. If image doesn't load ❌, go back to Step 1

### Step 4: Update Google Sheets
1. In Google Sheets, Column C (QRCodeURL)
2. Use formula: `=IMAGE("https://drive.google.com/uc?export=view&id=YOUR_FILE_ID")`
3. Replace `YOUR_FILE_ID` with actual file ID

### Step 5: Update Apps Script
1. Copy code from `google-apps-script.js`
2. Paste in Apps Script editor
3. Save and redeploy

### Step 6: Test Frontend
1. Refresh browser (`http://localhost:8000`)
2. Select branch
3. Click "Pay Now"
4. Check if QR code displays

## Alternative: Use Direct URL (No Formula)

Instead of using IMAGE() formula, you can paste the URL directly:

1. In Google Sheets, Column C (QRCodeURL)
2. **Remove the formula**
3. **Paste the direct URL directly**: `https://drive.google.com/uc?export=view&id=YOUR_FILE_ID`
4. The system will use this URL directly

**Pros**:
- ✅ Simpler
- ✅ No formula parsing needed
- ✅ Works immediately

**Cons**:
- ❌ Image won't show in Google Sheets (but will work in frontend)

## Testing Checklist

- [ ] File is publicly accessible ("Anyone with the link")
- [ ] File ID is correct
- [ ] Direct URL works in browser (test in incognito)
- [ ] Formula format is correct: `=IMAGE("URL")`
- [ ] Apps Script is updated and redeployed
- [ ] Config tab has correct Apps Script URL
- [ ] Browser cache is cleared (Ctrl+F5)

## Debug Steps

### 1. Test URL Directly
Open this URL in browser (replace with your file ID):
```
https://drive.google.com/uc?export=view&id=1J7chKoDv_YKq0BShLY_L6b3F6PmW0cfh
```

If it loads → URL is correct
If it doesn't → File is not public or ID is wrong

### 2. Check Browser Console
1. Open frontend (`http://localhost:8000`)
2. Press F12 (Developer Tools)
3. Go to "Console" tab
4. Look for errors related to images
5. Check "Network" tab for failed image requests

### 3. Check Apps Script Logs
1. Open Apps Script editor
2. Go to "Executions" (left sidebar)
3. Check recent executions
4. Look for errors or logs

### 4. Test API Response
1. Open browser console (F12)
2. Run this:
```javascript
apiService.getBranches().then(result => {
    console.log('Branches:', result);
    result.branches.forEach(branch => {
        console.log(branch.name + ':', branch.qrCodeURL);
    });
});
```
3. Check if `qrCodeURL` is correct

## Still Not Working?

If none of the above works:

1. **Use a different image hosting service**:
   - Imgur: https://imgur.com
   - ImgBB: https://imgbb.com
   - Upload image, get direct URL, use in formula

2. **Use data URI method**:
   - Extract image from cell (already implemented)
   - System will convert to base64 data URI
   - Works automatically

3. **Check file format**:
   - Supported: PNG, JPEG, GIF, WebP
   - File size: Keep under 500KB for best performance

## Quick Reference

### Correct URL Format:
```
https://drive.google.com/uc?export=view&id=FILE_ID
```

### Formula Format:
```
=IMAGE("https://drive.google.com/uc?export=view&id=FILE_ID")
```

### File Sharing:
- Must be: "Anyone with the link" → "Viewer"
- Not: "Restricted" or "Specific people"

