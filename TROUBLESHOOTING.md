# Troubleshooting Guide

## Content Not Loading

If the middle and right panels are not showing any content, follow these debugging steps:

### Step 1: Open Browser Console

1. Open the interface in your browser
2. Press `F12` (or `Cmd+Option+I` on Mac, `Ctrl+Shift+I` on Windows/Linux)
3. Click on the "Console" tab

### Step 2: Load Your CSV File

1. Click "Load CSV File" and select your screening output CSV
2. Watch the console for messages

### Step 3: Check Console Output

You should see messages like:
```
Loaded 4 papers
CSV Headers: ["Key", "Title", "Abstract Note", ...]
First paper sample: {Key: "...", Title: "...", ...}
```

### Common Issues and Fixes

#### Issue 1: "Element with id 'xxx' not found"

**Symptoms:** Error messages in console saying elements can't be found

**Solution:**
- Make sure you're opening `index.html` (not styles.css or script.js)
- Clear your browser cache and refresh
- Try a different browser (Chrome recommended)

#### Issue 2: No console output at all

**Symptoms:** No messages appear when loading CSV

**Solution:**
- Check that the file is actually a CSV file (not Excel .xlsx)
- Make sure the file isn't empty
- Try opening the CSV in a text editor to verify it has content

#### Issue 3: "Loaded 0 papers"

**Symptoms:** Console shows "Loaded 0 papers"

**Solution:**
- The CSV might have encoding issues
- Make sure the first line contains headers
- Check that there are data rows after the header

#### Issue 4: Only left panel loads, middle/right are empty

**Symptoms:** Component analysis shows but paper details don't

**Solution:**
- Check console for errors about missing elements
- Verify the CSV has these required columns:
  - `Title`
  - `Author`
  - `Publication Year`
  - `Publication Title`
  - `Abstract Note`
  - `Decision`
  - `Confidence`
  - `Reasoning`
  - `Screener`

#### Issue 5: CSV columns don't match

**Symptoms:** Console shows "undefined" for many fields

**Solution:**
- The CSV headers must exactly match expected names (case-sensitive)
- Required columns (see list above)
- Optional columns: `Manual Tags`, `Automatic Tags`

### Detailed Debugging

If you want to see exactly what's being loaded, type this in the console:

```javascript
console.log('Number of papers:', papers.length);
console.log('Current paper:', papers[currentIndex]);
console.log('All field names:', Object.keys(papers[0]));
```

This will show:
1. How many papers were loaded
2. The current paper's data
3. All available field names in the CSV

### Testing with Sample Data

To test if the interface works, you can use the existing CSV file:
```bash
double_check_screening_gpt-5_rev_gpt-5-mini_20251020_144704.csv
```

This file is known to have the correct structure.

### Browser Compatibility

**Recommended:** Chrome or Edge (latest version)

**Also works:** Firefox, Safari (latest versions)

**Not supported:** Internet Explorer

### File Format Requirements

Your CSV must:
- Be UTF-8 encoded
- Have headers in the first row
- Use commas as delimiters
- Quote fields that contain commas
- Have at least the minimum required columns

### Still Not Working?

1. Take a screenshot of the console showing any errors
2. Check if `index.html`, `styles.css`, and `script.js` are all in the same folder
3. Try opening `index.html` directly by double-clicking (don't use File > Open in some cases)
4. Make sure JavaScript is enabled in your browser

### Getting More Help

Look at the console output - it will tell you exactly what's going wrong:
- Red errors = something is broken
- Yellow warnings = might work but something is off
- Blue/black messages = normal informational output

The console is your best friend for debugging!
