# CORS Issue Solution

## Problem
When loading the HTML file directly from the file system (`file://`), Google Apps Script Web Apps block the requests due to CORS (Cross-Origin Resource Sharing) policy.

## Solutions

### Solution 1: Use a Local Server (RECOMMENDED)

**Option A: Using Node.js http-server (Already set up)**
1. Open terminal in your project folder
2. Run: `npx --yes http-server -p 8000 -o`
3. The page will open at `http://localhost:8000/index.html`
4. This solves the CORS issue!

**Option B: Using Python**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

**Option C: Using PHP**
```bash
php -S localhost:8000
```

### Solution 2: Deploy to GitHub Pages or Netlify (FREE)

1. **GitHub Pages:**
   - Push your code to GitHub
   - Go to Settings > Pages
   - Select your branch and folder
   - Your site will be at `https://yourusername.github.io/repo-name/`

2. **Netlify:**
   - Go to https://netlify.com
   - Drag and drop your project folder
   - Get a free URL instantly

### Solution 3: Update Google Apps Script CORS Headers

The Apps Script code needs to return proper CORS headers. However, Google Apps Script Web Apps should handle this automatically when deployed correctly.

**Make sure:**
- Deployment is set to "Anyone" (not "Anyone with Google account")
- The Web App URL ends with `/exec`
- You've authorized the script when prompted

### Solution 4: Use JSONP (Workaround)

This is a workaround but not recommended for production. The current code tries to handle CORS, but the best solution is to use a local server.

## Quick Fix for Now

**Run this command in your project folder:**
```bash
npx --yes http-server -p 8000 -o
```

Then access your site at: `http://localhost:8000/index.html`

This will solve the CORS issue immediately!

