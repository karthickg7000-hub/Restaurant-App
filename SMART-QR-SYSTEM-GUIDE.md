# Smart QR System Guide

## Overview
The Smart QR System allows you to:
1. **Load QR codes from Google Sheets by branch** (default behavior)
2. **Set temporary QR overrides** stored locally (per branch)
3. **Change QR** for a specific branch (temporary override)
4. **Reset to default** QR from Google Sheets

## How It Works

### Priority Order
1. **Customer Upload** (highest priority) - When customer uploads a QR code during payment
2. **Temporary Override** - QR code set via "Change QR" button (stored in localStorage)
3. **Branch Default** - QR code from Google Sheets (lowest priority)

### Storage
- **Temporary overrides** are stored in `localStorage` under key `qr_overrides`
- Format: `{ branchId: { url, base64, mimeType, timestamp } }`
- **Branch defaults** are loaded from Google Sheets "Branches" tab

## Features

### 1. Load QR from Sheets by Branch
- When a branch is selected, the system automatically loads the QR code from Google Sheets
- QR code is displayed in the billing section
- Label shows "Branch QR Code"

### 2. Temporary Override (Change QR)
- Click **"Change QR"** button
- Select an image file
- QR code is saved as a temporary override for the current branch
- Override persists until "Reset Default" is clicked
- Label shows "Temporary QR Code" with warning icon

### 3. Reset to Default
- Click **"Reset Default"** button (only visible when temporary override is active)
- Removes the temporary override
- Restores the branch default QR from Google Sheets
- Button is hidden when using branch default

## Usage

### Setting a Temporary QR Override
1. Select a branch
2. Go to billing section (click "Pay Now")
3. Click **"Change QR"** button
4. Select an image file
5. QR code is updated immediately
6. Override is saved in localStorage

### Resetting to Branch Default
1. If a temporary override is active, **"Reset Default"** button is visible
2. Click **"Reset Default"** button
3. Confirm the action
4. QR code resets to branch default from Google Sheets

### Customer Upload (During Payment)
1. Customer can still upload their own QR code during payment
2. Customer upload takes priority over temporary override and branch default
3. Customer upload is used only for that specific transaction

## Technical Details

### Functions

#### `getTemporaryQR(branchId)`
- Retrieves temporary QR override for a branch
- Returns `null` if no override exists

#### `setTemporaryQR(branchId, qrData)`
- Saves temporary QR override for a branch
- Stores in localStorage under `qr_overrides`

#### `clearTemporaryQR(branchId)`
- Removes temporary QR override for a branch
- Restores branch default

#### `getActiveQR(branchId)`
- Returns the active QR code (temporary override or branch default)
- Returns object with `{ url, base64, mimeType, source }`
- `source` can be: `'temporary'`, `'branch'`, or `null`

#### `displayActiveQR()`
- Displays the active QR code in the billing section
- Shows appropriate label and warning if temporary override is active
- Shows/hides "Reset Default" button based on source

### Event Handlers

#### `handleChangeQR()`
- Opens file picker
- Converts image to base64
- Saves as temporary override
- Refreshes display

#### `handleResetQR()`
- Confirms action
- Clears temporary override
- Refreshes display

## UI Elements

### Buttons
- **"Change QR"** - Always visible, allows setting temporary override
- **"Reset Default"** - Only visible when temporary override is active

### Display
- **"Branch QR Code"** - When using branch default
- **"Temporary QR Code"** - When using temporary override (with warning icon)

## Benefits

1. **Flexibility** - Easy to change QR codes without updating Google Sheets
2. **Persistence** - Temporary overrides persist across sessions
3. **Per-Branch** - Each branch can have its own temporary override
4. **Easy Reset** - One-click reset to branch default
5. **Priority System** - Clear priority: Customer Upload > Temporary Override > Branch Default

## Storage Structure

### localStorage: `qr_overrides`
```json
{
  "branchId1": {
    "url": "data:image/jpeg;base64,...",
    "base64": "...",
    "mimeType": "image/jpeg",
    "timestamp": "2024-01-01T00:00:00.000Z"
  },
  "branchId2": {
    "url": "data:image/png;base64,...",
    "base64": "...",
    "mimeType": "image/png",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

## Notes

- Temporary overrides are **local only** (stored in browser localStorage)
- Overrides are **per-branch** (each branch can have its own override)
- Overrides **persist** across browser sessions
- To clear all overrides, clear browser localStorage or use browser dev tools
- Customer uploads during payment are **not saved** as overrides (one-time use)

## Troubleshooting

### Issue: QR code not changing
- Check browser console for errors
- Verify file is a valid image format
- Check localStorage for `qr_overrides` key

### Issue: Reset button not visible
- Only visible when temporary override is active
- Check if temporary override exists for current branch

### Issue: QR code not loading from Sheets
- Check if branch has QR code URL in Google Sheets
- Verify branch is selected
- Check browser console for API errors

