# Screening Web Interface

A web-based interface for manually reviewing systematic literature review screening results.

**Live Demo**: [https://hans-djalali.github.io/ADHD-Manual-Screening/](https://hans-djalali.github.io/ADHD-Manual-Screening/)

**⚠️ Required Browser**: Chrome or Edge (latest version) - Uses File System Access API

## Overview

This interface allows you to review papers from the screening process in a clean, organized layout with all relevant information displayed simultaneously.

## Features

- **Three-panel layout** for efficient review:
  - **Left Panel**: Component analysis (Programming, Cognitive, Accessibility/Gamification)
  - **Middle Panel**: Paper details (Title, Authors, Tags, Abstract)
  - **Right Panel**: Screening results (Model, Decision, Confidence, Reasoning)

- **Auto-save functionality**:
  - Saves to one file after each decision (no multiple downloads)
  - Creates working copy with timestamp on first load
  - Uses File System Access API for real file saving
  - Preserves original CSV file
  - Continue mode detects previous work

- **Visual decision tracking**:
  - Selected button highlighted (darker color + border)
  - Unselected buttons grayed out
  - Previously made decisions shown when navigating

- **Color-coded confidence meters**:
  - Green: ≥ 90%
  - Yellow: 80-89%
  - Orange: 70-79%
  - Red: < 70%

- **Keyboard navigation**: Use arrow keys (← →) to navigate between papers

- **Manual_Decision column**: Automatically added to track your screening decisions

## How to Use

### 1. Open the Interface

Simply open `index.html` in your web browser:

```bash
# From the Screening Web Interface directory
open index.html
```

Or double-click the `index.html` file.

### 2. Load a CSV File

#### First Time (New Work)
1. Click the "Load CSV File" button
2. Select a CSV file from the `screening_double_check.py` output
3. **A "Save As" dialog will appear** suggesting the name:
   `manual_screening_[original-name]_[timestamp].csv`
4. **Choose where to save this file** (recommended: same folder as interface)
5. Click "Save" - the working file will be created
6. The interface will load all papers and display the first one

**Important:** You must save the working file. If you cancel, you'll need to reload the CSV.

#### Continuing Previous Work
1. Click the "Load CSV File" button
2. Select your `manual_screening_*.csv` file
3. **That's it!** The interface automatically detects you're continuing previous work
4. Your previous decisions will be shown with selected buttons highlighted
5. Continue from where you left off - saves to the same file

**No second dialog needed!** When the filename contains "manual_screening_", the interface knows you're continuing and uses that file for auto-save.

### 3. Make Your Decisions

**Important: Auto-save is enabled!**

- Click **Include (Y/I)**, **Unsure (U)**, or **Exclude (N/E)** for each paper
- When you click a button:
  - Your decision is recorded in the `Manual_Decision` column
  - The selected button becomes **highlighted** (darker + border)
  - Other buttons become **grayed out** (but still clickable)
  - **The working file is automatically saved** (overwrites the same file)
  - You'll see "✓ Saved to: [filename]" in the browser console
- **You can change your decision** by clicking a different button - it will save the new choice
- Continue reviewing papers - each decision automatically saves to the same file
- **No multiple files** - just one working file that gets updated

### 4. Navigate Through Papers

- Click "Previous" or "Next" buttons to navigate
- Use keyboard arrow keys (← →) for faster navigation
- Current paper number is shown at the top (e.g., "1 / 751")
- Previously made decisions will show visually when you return to a paper

### 5. Review Each Paper

The interface displays:

#### Left Panel (Component Analysis)
- Programming: YES/NO with detailed explanation
- Cognitive Impairment: YES/NO with conditions listed
- Accessibility/Gamification: YES/NO with elements identified

#### Middle Panel (Paper Details)
- Paper number, year, publisher, authors
- Full title
- All tags (manual and automatic)
- Complete abstract

#### Right Panel (Screening Results)
- Screening model used (e.g., gpt-5, gpt-5-mini)
- Decision (Include/Exclude/Uncertain)
- Confidence level with visual meter
- Reasoning from the screening model
- Reviewer opinion (Agree/Disagree)
- Reviewer confidence level
- Reason for disagreement (if any)

## Important Notes

### Auto-Save Behavior

**Each decision overwrites the same working file - no multiple downloads!**

- When you first load a CSV, you choose where to save the working file
- Every decision button click saves to that same file
- Check the browser console to see "✓ Saved to: [filename]" confirmations
- The file is updated in real-time (no need to manually save)

### Continue Your Work

To resume screening where you left off:

1. Click "Load CSV File"
2. Select your `manual_screening_*.csv` file
3. Your previous decisions will be shown (buttons highlighted)
4. Navigate to where you stopped
5. Continue making decisions - saves to the same file automatically

**That's it!** No second dialog, no extra steps.

### Best Practices

1. **Browser**: **Must use Chrome or Edge** (File System Access API required)
2. **Save location**: Save the working file in the "Screening Web Interface" folder or your project folder
3. **Backup**: Periodically make a backup copy of your working file
4. **One file**: You should only have ONE working file (not multiple downloads)
5. **Console**: Keep the browser console open (F12) to see save confirmations

### Troubleshooting

**If you see files in your Downloads folder:**
- Your browser might not support the File System Access API
- Switch to Chrome or Edge (latest version)
- The interface will fall back to download mode in unsupported browsers

## Compatible CSV Files

This interface works with CSV files generated by:
- `screening_double_check.py`
- `screening_double_check_pilot.py`
- `openai_screening.py`
- `openai_screening_pilot.py`

### Required CSV Columns

The interface expects the following columns:
- `Title`
- `Author`
- `Publication Year`
- `Publication Title`
- `Abstract Note`
- `Manual Tags`
- `Automatic Tags`
- `Has_Programming`
- `Has_Cognitive`
- `Has_Accessibility_Gamification`
- `Decision`
- `Confidence`
- `Reasoning`
- `Screener` (model name)
- `Reviewer_Opinion`
- `Confidence_Level_Review`
- `Reason_for_Disagree`

**Output Column:**
- `Manual_Decision` - Added automatically, contains: Include, Uncertain, or Exclude

## Tips

1. **Full Screen**: Use full screen mode (F11) for maximum screen real estate
2. **Zoom**: Adjust browser zoom (Ctrl/Cmd + or -) for comfortable reading
3. **Focus on Disagreements**: Look for papers where `Reviewer_Opinion` is "Disagree"
4. **Low Confidence**: Pay special attention to papers with confidence < 70%

## Browser Compatibility

Works best in modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari

## Future Enhancements

Potential additions:
- Export decisions to CSV
- Filter by decision type
- Search/filter functionality
- Bookmark/flag papers for review
- Progress tracking
- Statistics dashboard

---

**Created for**: SLR-Blockly-ADHD Project
**Last Updated**: October 2024
