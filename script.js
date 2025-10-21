// Global state
let papers = [];
let currentIndex = 0;
let currentFileHandle = null;
let workingFileName = '';
let isContinueMode = false;
let hasManualColumn = false;

// Helper function to safely set text content
function safeSetText(id, text) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = text;
    } else {
        console.error(`Element with id '${id}' not found`);
    }
}

// Helper function to safely set HTML
function safeSetHTML(id, html) {
    const element = document.getElementById(id);
    if (element) {
        element.innerHTML = html;
    } else {
        console.error(`Element with id '${id}' not found`);
    }
}

// DOM Elements - will be initialized after page loads
let loadFileBtn;
let fileNameDisplay;
let prevBtn;
let nextBtn;
let currentPaperSpan;
let totalPapersSpan;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing interface...');

    // Get DOM elements
    loadFileBtn = document.getElementById('loadFileBtn');
    fileNameDisplay = document.getElementById('fileName');
    prevBtn = document.getElementById('prevBtn');
    nextBtn = document.getElementById('nextBtn');
    currentPaperSpan = document.getElementById('currentPaper');
    totalPapersSpan = document.getElementById('totalPapers');

    // Verify all elements exist
    if (!loadFileBtn || !fileNameDisplay || !prevBtn || !nextBtn || !currentPaperSpan || !totalPapersSpan) {
        console.error('Some required elements are missing!');
        return;
    }

    console.log('All elements found, setting up event listeners...');

    // Event Listeners
    loadFileBtn.addEventListener('click', handleFileSelect);
    prevBtn.addEventListener('click', () => navigatePaper(-1));
    nextBtn.addEventListener('click', () => navigatePaper(1));

    // Decision buttons
    const includeBtn = document.querySelector('.include-btn');
    const unsureBtn = document.querySelector('.unsure-btn');
    const excludeBtn = document.querySelector('.exclude-btn');

    if (includeBtn) includeBtn.addEventListener('click', () => recordDecision('Include'));
    if (unsureBtn) unsureBtn.addEventListener('click', () => recordDecision('Uncertain'));
    if (excludeBtn) excludeBtn.addEventListener('click', () => recordDecision('Exclude'));

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') navigatePaper(-1);
        if (e.key === 'ArrowRight') navigatePaper(1);
    });

    console.log('Interface ready! Please load a CSV file.');
});

// File handling with File System Access API
async function handleFileSelect() {
    console.log('=== Load File clicked ===');

    try {
        // Check if File System Access API is supported
        if (!window.showOpenFilePicker) {
            alert('Your browser does not support this feature.\n\nPlease use Chrome or Edge (latest version).');
            console.error('❌ File System Access API not supported');
            return;
        }

        console.log('Opening file picker...');

        // Show file picker
        const options = {
            types: [{
                description: 'CSV Files',
                accept: { 'text/csv': ['.csv'] }
            }],
            multiple: false
        };

        const [fileHandle] = await window.showOpenFilePicker(options);
        const file = await fileHandle.getFile();

        console.log(`✓ File selected: ${file.name}`);
        fileNameDisplay.textContent = file.name;

        // Check if this is a continue mode file
        isContinueMode = file.name.includes('manual_screening_');

        if (isContinueMode) {
            console.log('✓ Continue mode detected (file has "manual_screening_" in name)');
            console.log('✓ Will use this file handle for auto-save');
            // Store the file handle - we already have read/write permission!
            currentFileHandle = fileHandle;
            workingFileName = file.name;
        } else {
            console.log('New file mode - will create working copy');
        }

        // Read and parse the file
        await readCSVFile(file, file.name);

    } catch (err) {
        if (err.name === 'AbortError') {
            console.log('⚠️ File selection cancelled by user');
            return;
        }
        console.error('❌ Error selecting file:', err);
        alert('Error loading file. Please try again.');
    }
}

async function readCSVFile(file, fileName) {
    const reader = new FileReader();
    reader.onload = async (e) => {
        const text = e.target.result;
        await parseCSV(text, fileName);
    };
    reader.readAsText(file);
}

async function parseCSV(text, fileName) {
    const lines = text.split('\n');
    const headers = parseCSVLine(lines[0]);

    // Check if Manual_Decision column exists
    hasManualColumn = headers.includes('Manual_Decision');

    // Determine if this is continue mode
    isContinueMode = hasManualColumn && fileName.includes('manual_screening_');

    console.log(`Manual_Decision column exists: ${hasManualColumn}`);
    console.log(`Continue mode: ${isContinueMode}`);

    // If no Manual_Decision column, add it
    if (!hasManualColumn) {
        headers.push('Manual_Decision');
        console.log('Added Manual_Decision column');
    }

    papers = [];
    for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim()) {
            const values = parseCSVLine(lines[i]);
            const paper = {};
            headers.forEach((header, index) => {
                paper[header.trim()] = values[index] || '';
            });
            // If Manual_Decision column was just added, initialize as empty
            if (!hasManualColumn) {
                paper['Manual_Decision'] = '';
            }
            papers.push(paper);
        }
    }

    console.log(`Loaded ${papers.length} papers`);
    console.log('CSV Headers:', headers);
    if (papers.length > 0) {
        console.log('First paper sample:', papers[0]);
    }

    totalPapersSpan.textContent = papers.length;

    // Prepare working file
    if (!isContinueMode) {
        // Create new working copy
        await createWorkingCopy(fileName);
    } else {
        console.log('✅ Continue mode: Using existing file for auto-save');
        console.log(`✅ File handle already set: ${currentFileHandle.name}`);
        // No need to call requestFileHandle - we already have it from handleFileSelect!
    }

    if (papers.length > 0) {
        currentIndex = 0;
        displayPaper(currentIndex);
        updateNavigationButtons();
    }
}

// CSV parser that handles quoted fields with commas
function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        const nextChar = line[i + 1];

        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(current);
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current);

    return result.map(field => field.trim().replace(/^"|"$/g, ''));
}

// Create working copy with timestamp using File System Access API
async function createWorkingCopy(originalFileName) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const baseName = originalFileName.replace('.csv', '');
    workingFileName = `manual_screening_${baseName}_${timestamp}.csv`;

    console.log('=== createWorkingCopy called ===');
    console.log(`Creating working file: ${workingFileName}`);
    console.log('Checking browser support...');

    try {
        // Check if File System Access API is supported
        if (!window.showSaveFilePicker) {
            console.error('❌ File System Access API NOT supported in this browser');
            alert('Your browser does not support auto-save. Please use Chrome or Edge.\n\nFalling back to download mode.');
            await downloadWorkingCopy();
            return;
        }

        console.log('✓ File System Access API is supported');
        console.log('Opening "Save As" dialog...');

        // Ask user where to save the file
        const options = {
            suggestedName: workingFileName,
            types: [{
                description: 'CSV Files',
                accept: { 'text/csv': ['.csv'] }
            }]
        };

        currentFileHandle = await window.showSaveFilePicker(options);
        console.log('✓ User selected file location');
        console.log(`File handle obtained: ${currentFileHandle.name}`);
        console.log('currentFileHandle is now set:', currentFileHandle);

        // Write initial content
        console.log('Writing initial content to file...');
        await saveToFile();

        console.log('✅ Working file created successfully!');
        console.log('✅ Auto-save enabled - changes will be saved to this file');

    } catch (err) {
        if (err.name === 'AbortError') {
            console.log('⚠️ File save cancelled by user');
            alert('You must save the working file to continue. Please load the CSV again.');
            return;
        }
        console.error('❌ Error creating working file:', err);
        alert('Error creating file. Falling back to download mode.');
        await downloadWorkingCopy();
    }
}

// Request file handle for continue mode (allows auto-save)
async function requestFileHandle() {
    try {
        if (!window.showOpenFilePicker) {
            console.log('File System Access API not supported, using download mode');
            return;
        }

        console.log('Continue mode: Please select the working file to continue...');

        const options = {
            types: [{
                description: 'CSV Files',
                accept: { 'text/csv': ['.csv'] }
            }],
            multiple: false
        };

        const [fileHandle] = await window.showOpenFilePicker(options);

        // Request write permission
        if ((await fileHandle.queryPermission({ mode: 'readwrite' })) !== 'granted') {
            await fileHandle.requestPermission({ mode: 'readwrite' });
        }

        currentFileHandle = fileHandle;
        workingFileName = fileHandle.name;

        console.log(`✓ Continue mode: Will save to ${workingFileName}`);
        console.log('✓ Auto-save enabled');

    } catch (err) {
        if (err.name === 'AbortError') {
            console.log('File selection cancelled - changes will be downloaded instead');
        } else {
            console.error('Error getting file handle:', err);
        }
    }
}

// Save to file using File System Access API
async function saveToFile() {
    console.log('=== saveToFile called ===');
    console.log('currentFileHandle:', currentFileHandle);
    console.log('File System Access API supported:', !!window.showSaveFilePicker);

    if (!currentFileHandle) {
        console.error('❌ No file handle - falling back to download mode');
        console.log('This means the file will be downloaded to your Downloads folder');
        await downloadWorkingCopy();
        return;
    }

    try {
        console.log('Attempting to write to file...');
        const writable = await currentFileHandle.createWritable();
        const csv = generateCSV();
        await writable.write(csv);
        await writable.close();

        console.log(`✅ SUCCESS: Saved to: ${currentFileHandle.name}`);
        console.log('File was overwritten (not downloaded)');

    } catch (err) {
        console.error('❌ Error saving file:', err);
        console.error('Error details:', err.message);
        alert('Error saving file. Please check file permissions.\n\nFalling back to download mode.');
        await downloadWorkingCopy();
    }
}

// Fallback: Download CSV file (used if File System Access API not supported)
async function downloadWorkingCopy() {
    console.log('=== downloadWorkingCopy called (FALLBACK MODE) ===');
    console.log('⚠️ WARNING: This will download to your Downloads folder');
    console.log('⚠️ Multiple files will accumulate - this is NOT overwriting mode');

    const csv = generateCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', workingFileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    console.log(`⬇️ Downloaded to Downloads folder: ${workingFileName}`);
    console.log('=== End download ===');
}

// Generate CSV from current papers array
function generateCSV() {
    if (papers.length === 0) return '';

    // Get all headers from first paper
    const headers = Object.keys(papers[0]);

    // Build CSV
    let csv = headers.map(h => `"${h}"`).join(',') + '\n';

    papers.forEach(paper => {
        const row = headers.map(header => {
            const value = paper[header] || '';
            // Escape quotes and wrap in quotes if contains comma or quote
            const escaped = value.replace(/"/g, '""');
            return `"${escaped}"`;
        });
        csv += row.join(',') + '\n';
    });

    return csv;
}

// Record manual decision
async function recordDecision(decision) {
    if (papers.length === 0 || currentIndex < 0) return;

    // Update paper data
    papers[currentIndex]['Manual_Decision'] = decision;

    console.log(`Recorded decision: ${decision} for paper ${currentIndex + 1}`);

    // Update button states
    updateDecisionButtons(decision);

    // Auto-save to file
    await saveToFile();
}

// Update decision button visual states
function updateDecisionButtons(selectedDecision) {
    const includeBtn = document.querySelector('.include-btn');
    const unsureBtn = document.querySelector('.unsure-btn');
    const excludeBtn = document.querySelector('.exclude-btn');

    // Reset all buttons
    [includeBtn, unsureBtn, excludeBtn].forEach(btn => {
        if (btn) {
            btn.classList.remove('selected', 'inactive');
        }
    });

    // Set selected and inactive states
    if (selectedDecision === 'Include' && includeBtn) {
        includeBtn.classList.add('selected');
        if (unsureBtn) unsureBtn.classList.add('inactive');
        if (excludeBtn) excludeBtn.classList.add('inactive');
    } else if (selectedDecision === 'Uncertain' && unsureBtn) {
        unsureBtn.classList.add('selected');
        if (includeBtn) includeBtn.classList.add('inactive');
        if (excludeBtn) excludeBtn.classList.add('inactive');
    } else if (selectedDecision === 'Exclude' && excludeBtn) {
        excludeBtn.classList.add('selected');
        if (includeBtn) includeBtn.classList.add('inactive');
        if (unsureBtn) unsureBtn.classList.add('inactive');
    }
}

// Navigation
function navigatePaper(direction) {
    const newIndex = currentIndex + direction;
    if (newIndex >= 0 && newIndex < papers.length) {
        currentIndex = newIndex;
        displayPaper(currentIndex);
        updateNavigationButtons();

        // Update decision buttons to show existing decision if any
        const existingDecision = papers[currentIndex]['Manual_Decision'] || '';
        if (existingDecision) {
            updateDecisionButtons(existingDecision);
        } else {
            // Clear button states if no decision yet
            updateDecisionButtons('');
        }
    }
}

function updateNavigationButtons() {
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === papers.length - 1;
}

// Display paper details
function displayPaper(index) {
    const paper = papers[index];
    console.log(`Displaying paper ${index + 1}:`, paper);

    // Update current paper number
    currentPaperSpan.textContent = index + 1;

    // Left Panel - Component Analysis
    displayComponent('programming', paper['Has_Programming'] || '');
    displayComponent('cognitive', paper['Has_Cognitive'] || '');
    displayComponent('accessibility', paper['Has_Accessibility_Gamification'] || '');

    // Middle Panel - Paper Details
    safeSetText('paperYear', paper['Publication Year'] || 'N/A');

    // Determine publisher from Publication Title or other fields
    const pubTitle = (paper['Publication Title'] || '').toLowerCase();
    const doi = paper['DOI'] || '';
    let publisher = 'Unknown';
    if (pubTitle.includes('acm') || doi.startsWith('10.1145')) {
        publisher = 'ACM';
    } else if (pubTitle.includes('ieee') || doi.startsWith('10.1109')) {
        publisher = 'IEEE';
    }
    safeSetText('paperPublisher', publisher);

    safeSetText('paperAuthors', truncateText(paper['Author'] || 'N/A', 100));
    safeSetText('paperTitle', paper['Title'] || 'No title');

    // Tags (note: Automatic Tags may not exist in all CSV files)
    const manualTags = paper['Manual Tags'] || '';
    const automaticTags = paper['Automatic Tags'] || ''; // May not exist in double_check CSV
    displayTags(manualTags, automaticTags);

    safeSetText('paperAbstract', paper['Abstract Note'] || 'No abstract available');

    // Right Panel - Screening Results
    safeSetText('modelName', paper['Screener'] || 'N/A');

    // Decision
    const decision = paper['Decision'] || 'N/A';
    const decisionElement = document.getElementById('decision');
    if (decisionElement) {
        decisionElement.textContent = decision;
        decisionElement.className = 'decision-badge';
        const decisionLower = decision.toLowerCase();
        if (decisionLower.includes('include') || decisionLower === 'y' || decisionLower === 'i') {
            decisionElement.classList.add('include');
        } else if (decisionLower.includes('exclude') || decisionLower === 'n' || decisionLower === 'e') {
            decisionElement.classList.add('exclude');
        } else {
            decisionElement.classList.add('uncertain');
        }
    }

    // Confidence
    const confidence = parseFloat(paper['Confidence']) || 0;
    displayConfidence('confidence', confidence);

    // Reasoning
    safeSetText('reasoning', paper['Reasoning'] || 'No reasoning provided');

    // Reviewer Opinion
    const reviewerOpinion = paper['Reviewer_Opinion'] || 'N/A';
    const reviewerOpinionElement = document.getElementById('reviewerOpinion');
    if (reviewerOpinionElement) {
        reviewerOpinionElement.textContent = reviewerOpinion;
        reviewerOpinionElement.className = 'reviewer-opinion';
        const opinionLower = reviewerOpinion.toLowerCase();
        if (opinionLower === 'agree') {
            reviewerOpinionElement.classList.add('agree');
        } else if (opinionLower === 'disagree') {
            reviewerOpinionElement.classList.add('disagree');
        }
    }

    // Reviewer Confidence
    const reviewerConfidence = parseFloat(paper['Confidence_Level_Review']) || 0;
    displayConfidence('reviewerConfidence', reviewerConfidence);

    // Reason for Disagree
    safeSetText('reasonForDisagree', paper['Reason_for_Disagree'] || 'N/A');

    // Update decision buttons based on existing manual decision
    const manualDecision = paper['Manual_Decision'] || '';
    if (manualDecision) {
        updateDecisionButtons(manualDecision);
    } else {
        updateDecisionButtons('');
    }
}

function displayComponent(componentType, value) {
    const statusId = `${componentType}Status`;
    const explanationId = `${componentType}Explanation`;

    const statusElement = document.getElementById(statusId);
    const explanationElement = document.getElementById(explanationId);

    if (!statusElement || !explanationElement) {
        console.error(`Could not find elements for ${componentType}`);
        return;
    }

    // Parse the value (format: "YES - explanation" or "NO - explanation")
    let status = 'N/A';
    let explanation = '';

    const upperValue = String(value).toUpperCase();

    if (upperValue.startsWith('YES')) {
        status = 'YES';
        const dashIndex = value.indexOf('-');
        if (dashIndex > -1) {
            explanation = value.substring(dashIndex + 1).trim();
        }
        statusElement.className = 'component-status yes';
    } else if (upperValue.startsWith('NO')) {
        status = 'NO';
        const dashIndex = value.indexOf('-');
        if (dashIndex > -1) {
            explanation = value.substring(dashIndex + 1).trim();
        }
        statusElement.className = 'component-status no';
    } else {
        explanation = value;
        statusElement.className = 'component-status';
    }

    statusElement.textContent = status;
    explanationElement.textContent = explanation || 'No explanation provided';
}

function displayTags(manualTags, automaticTags) {
    const tagsContainer = document.getElementById('paperTags');
    tagsContainer.innerHTML = '';

    const allTags = [];

    // Parse manual tags
    if (manualTags) {
        const manual = manualTags.split(';').map(t => t.trim()).filter(t => t);
        allTags.push(...manual);
    }

    // Parse automatic tags
    if (automaticTags) {
        const automatic = automaticTags.split(';').map(t => t.trim()).filter(t => t);
        allTags.push(...automatic);
    }

    // Remove duplicates
    const uniqueTags = [...new Set(allTags)];

    if (uniqueTags.length === 0) {
        tagsContainer.innerHTML = '<span style="color: #7f8c8d;">No tags available</span>';
        return;
    }

    uniqueTags.forEach(tag => {
        const tagElement = document.createElement('span');
        tagElement.className = 'tag';
        tagElement.textContent = tag;
        tagsContainer.appendChild(tagElement);
    });
}

function displayConfidence(type, value) {
    const barId = `${type}Bar`;
    const valueId = `${type}Value`;

    const barElement = document.getElementById(barId);
    const valueElement = document.getElementById(valueId);

    if (!barElement || !valueElement) {
        console.error(`Could not find confidence elements for ${type}`);
        return;
    }

    // Ensure value is a valid number
    const numValue = parseFloat(value) || 0;

    barElement.style.width = `${numValue}%`;
    valueElement.textContent = `${numValue}%`;

    // Color coding based on wireframe specifications
    // Green: >=90, Yellow: >=80, Orange: >=70, Red: <70
    barElement.className = 'confidence-bar';
    if (numValue >= 90) {
        barElement.classList.add('high');
    } else if (numValue >= 80) {
        barElement.classList.add('medium-high');
    } else if (numValue >= 70) {
        barElement.classList.add('medium');
    } else {
        barElement.classList.add('low');
    }
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}
