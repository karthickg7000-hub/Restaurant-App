# Fix Branch Selector Not Working

## Problem

The branch selector dropdown is not working - users cannot select a branch.

## Possible Causes

1. **Branches not loading** - Empty array, no options to select
2. **Event listener not attached** - Change event not firing
3. **Dropdown disabled** - CSS or JavaScript disabling the dropdown
4. **JavaScript errors** - Errors preventing the dropdown from working
5. **Timing issue** - Event listener attached before element exists

## Fixes Applied

### 1. Enhanced Debugging

Added extensive logging to track:
- When branches are loaded
- When options are added
- When event listener is attached
- When change event fires

### 2. Event Listener Fix

- Clone and replace the element to remove old listeners
- Attach fresh event listener
- Add click event for debugging
- Ensure dropdown is enabled

### 3. Dropdown State Management

- Explicitly enable the dropdown
- Set pointer-events and opacity
- Check if dropdown is disabled

## Testing Steps

### Step 1: Open Browser Console

1. Go to `http://localhost:8000`
2. Press **F12** to open Developer Tools
3. Go to **Console** tab

### Step 2: Check Console Logs

Look for these messages:

```
✅ Loaded branches: [{...}, {...}, {...}]
📝 Populating branch selector with 3 branches
   Added option 1: Main Branch (ID: 1)
   Added option 2: Tondairpet (ID: 2)
   Added option 3: KashiMedu (ID: 3)
✅ Populated branch selector with 3 branches
✅ Branch selector enabled: true
✅ Branch selector has 4 options
✅ Branch selector event listener attached
✅ Branch selector enabled: true
✅ Branch selector options: 4
```

### Step 3: Test Dropdown

1. **Click on the dropdown**
   - Check console for: `🔍 Branch selector clicked`
   - Check console for: `🔍 Current value: ...`
   - Check console for: `🔍 Options count: 4`

2. **Select a branch**
   - Check console for: `🔍 Branch change event triggered`
   - Check console for: `🔍 Selected branch ID: 2`
   - Check console for: `📥 Loading menu for branch: 2`
   - Check console for: `✅ Menu loaded for branch: 2`

### Step 4: Verify Dropdown State

In browser console, run:
```javascript
const selector = document.getElementById('branch-selector');
console.log('Disabled:', selector.disabled);
console.log('Options:', selector.options.length);
console.log('Value:', selector.value);
```

**Expected output:**
```
Disabled: false
Options: 4
Value: "" (or selected branch ID)
```

## Troubleshooting

### Issue: "Branch selector element not found"

**Check:**
1. Is the element in HTML? (Check Elements tab)
2. Is the script loading? (Check Sources tab)
3. Is there a JavaScript error? (Check Console)

**Fix:**
1. Verify `branch-selector` exists in `index.html`
2. Check if `script.js` is loaded
3. Look for errors in console

### Issue: "Populated branch selector with 0 branches"

**Check:**
1. Are branches loading from API?
2. Check console for API errors
3. Check Network tab for API calls

**Fix:**
1. Check API response in console
2. Verify Apps Script is deployed
3. Check Config tab URL

### Issue: Dropdown is disabled

**Check:**
1. Run: `document.getElementById('branch-selector').disabled`
2. Check CSS for `pointer-events: none`
3. Check for JavaScript disabling it

**Fix:**
1. The code now explicitly enables the dropdown
2. Check for other code disabling it
3. Remove any CSS that disables it

### Issue: Event listener not firing

**Check:**
1. Is event listener attached? (Check console logs)
2. Is dropdown clickable? (Check CSS)
3. Are there JavaScript errors?

**Fix:**
1. The code now clones and replaces the element
2. Attaches fresh event listener
3. Adds click event for debugging

## Expected Behavior

After fix:
1. ✅ Dropdown shows all branches
2. ✅ Dropdown is clickable
3. ✅ Selecting a branch loads the menu
4. ✅ Console shows all debug messages
5. ✅ No JavaScript errors

## Summary

✅ **Fixed**: Event listener attachment
✅ **Fixed**: Dropdown state management
✅ **Added**: Extensive debugging
✅ **Added**: Click event for debugging

The branch selector should now work properly. Check the console logs to see what's happening at each step!

