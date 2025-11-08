# Restaurant POS System - Setup Instructions

## Google Sheets Setup

### 1. Create/Configure Google Sheets

Your Google Sheet ID: `1GM4Nb-88OyJV16UeMwz7r3u1Flo1_UeZ4GDMQ9N-w_c`

**Create the following tabs in your Google Sheet:**

#### Config Tab
| SheetID | SheetURL | AppsScriptURL | LastUpdated |
|---------|----------|---------------|-------------|
| 1GM4Nb-88OyJV16UeMwz7r3u1Flo1_UeZ4GDMQ9N-w_c | https://docs.google.com/spreadsheets/d/1GM4Nb-88OyJV16UeMwz7r3u1Flo1_UeZ4GDMQ9N-w_c/edit | [Will be filled after Apps Script deployment] | [Auto-updated] |

#### Branches Tab
| BranchID | BranchName | QRCodeURL | Status | CreatedDate |
|----------|------------|-----------|--------|-------------|
| 1 | Main Branch | https://example.com/qr1.jpg | Active | 2024-01-01 |

#### Menu Tab
| BranchID | ItemID | ItemName | Price | Category | Availability | ImageURL | HasSizes | SizePrices |
|----------|--------|----------|-------|----------|-------------|----------|----------|------------|
| 1 | 1 | Chicken Biryani | 250 | Main Course | Available | https://... | FALSE | |
| 1 | 2 | Tandoori | 0 | Main Course | Available | https://... | TRUE | {"quarter":{"price":200},"half":{"price":350},"full":{"price":650}} |

#### Sales Tab
| TransactionID | BranchID | BranchName | DateTime | Items | Quantities | TotalAmount | PaymentMode | QRCodeURL | CreatedDate |
|---------------|----------|------------|----------|-------|------------|-------------|-------------|-----------|-------------|
| 1001 | 1 | Main Branch | 2024-01-15T12:30:00Z | [{"name":"Chicken Biryani","price":250}] | [2] | 500 | UPI | https://... | 2024-01-15T12:30:00Z |

## Google Apps Script Setup

### 2. Create Apps Script Project

1. Open your Google Sheet
2. Go to **Extensions > Apps Script**
3. Delete the default code
4. Copy and paste the code from `google-apps-script.js`
5. Save the project (Ctrl+S or Cmd+S)
6. Name it "Restaurant POS API"

### 3. Deploy as Web App

1. Click **Deploy > New Deployment**
2. Click the gear icon ⚙️ next to "Select type"
3. Choose **Web app**
4. Set the following:
   - **Description**: Restaurant POS API v1
   - **Execute as**: Me
   - **Who has access**: Anyone
5. Click **Deploy**
6. **Copy the Web App URL** (looks like: `https://script.google.com/macros/s/.../exec`)
7. Go back to your Google Sheet
8. Open the **Config** tab
9. Paste the Web App URL in the **AppsScriptURL** column (row 2, column 3)

### 4. Update Frontend Configuration

1. Open `api-service.js`
2. The system will automatically read from Config tab
3. Or manually set Apps Script URL in browser console:
   ```javascript
   apiService.setAppsScriptUrl('YOUR_APPS_SCRIPT_URL_HERE');
   ```

## Testing

1. Test Config endpoint: `YOUR_APPS_SCRIPT_URL?action=config`
2. Test Branches: `YOUR_APPS_SCRIPT_URL?action=branches`
3. Test Menu: `YOUR_APPS_SCRIPT_URL?action=menu&branchId=1`
4. Test Sales: `YOUR_APPS_SCRIPT_URL?action=sales&branchId=1`

## Notes

- The Config tab allows the system to be self-configuring
- If you change the Google Sheet URL, just update the Config tab
- All data is stored in Google Sheets - no server needed
- The system works offline with localStorage fallback

