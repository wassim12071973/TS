// workspace.js - State-Driven Workspace Controller with Real File Integration
import { readFile } from './fileReader.js';
import { translateText } from './translateService.js';

// ==================== STATE DEFINITIONS ====================
const STATE = {
    IDLE: 'IDLE',
    FILE_SELECTED: 'FILE_SELECTED',
    VALIDATING: 'VALIDATING',
    READY: 'READY',
    TRANSLATING: 'TRANSLATING',
    PREVIEW_READY: 'PREVIEW_READY',
    DONE: 'DONE',
    ERROR: 'ERROR'
};

// ==================== LANGUAGE DATA ====================
const LANGUAGE_DATA = {
    auto: { name: 'Auto Detect', flag: '🌐' },
    en: { name: 'English', flag: '🇺🇸' },
    ar: { name: 'Arabic', flag: '🇸🇦' },
    fr: { name: 'French', flag: '🇫🇷' },
    es: { name: 'Spanish', flag: '🇪🇸' },
    de: { name: 'German', flag: '🇩🇪' },
    it: { name: 'Italian', flag: '🇮🇹' },
    pt: { name: 'Portuguese', flag: '🇵🇹' },
    ru: { name: 'Russian', flag: '🇷🇺' },
    zh: { name: 'Chinese', flag: '🇨🇳' },
    ja: { name: 'Japanese', flag: '🇯🇵' },
    ko: { name: 'Korean', flag: '🇰🇷' }
};

// ==================== APPLICATION STATE ====================
let currentState = STATE.IDLE;
let selectedFile = null;
let sourceLanguage = 'auto';
let targetLanguage = 'es';
let currentPage = 1;
let totalPages = 1;
let extractedText = '';
let translatedText = '';
let wordCount = 0;
let charCount = 0;
let pageCount = 0;

// ==================== DROPDOWN STATE ====================
let activeDropdown = null;

// ==================== DOM ELEMENTS ====================
const body = document.body;
const fileInput = document.getElementById('fileInput');
const uploadZone = document.getElementById('uploadZone');
const browseButton = document.querySelector('.btn-upload');
const uploadZoneContent = document.querySelector('.upload-zone-content');
const uploadError = document.getElementById('uploadError');
const uploadProgressInfo = document.getElementById('uploadProgressInfo');
const translationProgressEl = document.getElementById('translationProgress');
const uploadActive = document.querySelector('.upload-active');
const previewEmpty = document.querySelector('.preview-empty');
const documentPreview = document.querySelector('.document-preview');
const loadingSkeleton = document.querySelector('.loading-skeleton');
const previewContent = document.getElementById('previewContent');
const previewStatus = document.getElementById('previewStatus');
const pageControls = document.querySelectorAll('.control-btn');
const currentPageEl = document.querySelector('.current-page');
const totalPagesEl = document.querySelector('.total-pages');
const languageSwap = document.querySelector('.language-swap');
const startTranslationBtn = document.querySelector('.status-actions .btn-primary');
const downloadButton = document.getElementById('downloadButton');
const downloadOptions = document.getElementById('downloadOptions');
const formatOptions = document.querySelectorAll('.format-option');
const statusSteps = document.querySelectorAll('.status-step');
const statusMessage = document.querySelector('.status-message');
const statusActive = document.querySelector('.status-active');
const errorToast = document.getElementById('errorToast');
const processingToast = document.getElementById('processingToast');
const dragDropOverlay = document.getElementById('dragDropOverlay');
const retryButton = document.getElementById('retryUpload');
const replaceButton = document.querySelector('.btn-replace');
const translatedResultPanel = document.getElementById('translatedResultPanel');
const translatedResultText = document.getElementById('translatedResultText');
const translatedResultMeta = document.getElementById('translatedResultMeta');
const copyTranslatedTextBtn = document.getElementById('copyTranslatedTextBtn');
const resultDownloadButtons = document.querySelectorAll('.translated-result-actions [data-format]');
const howItWorksBtn = document.getElementById('howItWorksBtnWorkspace');
const howItWorksModal = document.getElementById('howItWorksModal');
const howItWorksCloseBtn = document.getElementById('howItWorksCloseBtn');

// Language selection elements
const sourceSelectDisplay = document.querySelector('.language-selector:first-child .select-display');
const targetSelectDisplay = document.querySelector('.language-selector:last-child .select-display');
const sourceLanguageSelect = document.getElementById('sourceLanguageSelect');
const targetLanguageSelect = document.getElementById('targetLanguageSelect');
const sourceLanguageName = document.querySelector('.language-selector:first-child .language-name');
const targetLanguageName = document.querySelector('.language-selector:last-child .language-name');

// ==================== DROPDOWN SYSTEM ====================
function openLanguageDropdown(anchorEl, selectEl, labelEl, type) {
    // Close any existing dropdown
    closeActiveDropdown();
    
    // Create dropdown container
    const dropdown = document.createElement('div');
    dropdown.className = 'language-dropdown';
    dropdown.setAttribute('role', 'listbox');
    dropdown.setAttribute('aria-label', `${type} language selection`);
    
   // ==================== FINAL DROPDOWN POSITIONING (SMART FIXED) ====================

function updateDropdownPosition() {
    if (!activeDropdown) return;

    const rect = activeDropdown.anchorEl.getBoundingClientRect();

    activeDropdown.element.style.top = `${rect.bottom + 6}px`;
    activeDropdown.element.style.left = `${rect.left}px`;
    activeDropdown.element.style.width = `${rect.width}px`;
}

// 🔹 Initial position
const rect = anchorEl.getBoundingClientRect();

dropdown.style.position = 'fixed';
dropdown.style.top = `${rect.bottom + 6}px`;
dropdown.style.left = `${rect.left}px`;
dropdown.style.width = `${rect.width}px`;

dropdown.style.zIndex = '9999';
dropdown.style.backgroundColor = 'var(--card-bg)';
dropdown.style.border = '1px solid var(--border-color)';
dropdown.style.borderRadius = '8px';
dropdown.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
dropdown.style.maxHeight = '300px';
dropdown.style.overflowY = 'auto';

// ⛔ أخرجه من أي عنصر مقصوص
document.body.appendChild(dropdown);

// ✅ Register active dropdown
activeDropdown = {
    element: dropdown,
    anchorEl
};

// 🔁 Keep dropdown attached to anchor on scroll & resize
window.addEventListener('scroll', updateDropdownPosition, true);
window.addEventListener('resize', updateDropdownPosition);



    // Populate with options from hidden select
    Array.from(selectEl.options).forEach(option => {
        const langCode = option.value;
        const langData = LANGUAGE_DATA[langCode];
        if (!langData) return;
        
        const optionEl = document.createElement('div');
        optionEl.className = 'language-option';
        optionEl.setAttribute('role', 'option');
        optionEl.setAttribute('data-value', langCode);
        optionEl.setAttribute('tabindex', '0');
        
        // Style the option
        optionEl.style.display = 'flex';
        optionEl.style.alignItems = 'center';
        optionEl.style.padding = '10px 16px';
        optionEl.style.cursor = 'pointer';
        optionEl.style.transition = 'background-color 0.2s';
        optionEl.style.borderBottom = '1px solid var(--border-light)';
        
        // Highlight current selection
        const isSelected = selectEl.value === langCode;
        optionEl.innerHTML = `
            <span style="font-size: 1.2em; margin-right: 12px; width: 24px;">${langData.flag}</span>
            <span style="flex: 1; color: var(--text-primary); font-weight: 500;">${langData.name}</span>
            ${isSelected ? '<i class="fas fa-check" style="color: var(--primary-color); margin-left: 8px;"></i>' : ''}
        `;
        
        // Hover effects
        optionEl.addEventListener('mouseenter', () => {
            optionEl.style.backgroundColor = 'var(--hover-bg)';
        });
        
        optionEl.addEventListener('mouseleave', () => {
            optionEl.style.backgroundColor = '';
        });
        
        // Selection handler
        optionEl.addEventListener('click', (e) => {
            e.stopPropagation();
            selectLanguage(langCode, selectEl, labelEl, type);
            closeActiveDropdown();
        });
        
        optionEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectLanguage(langCode, selectEl, labelEl, type);
                closeActiveDropdown();
            }
        });
        
        dropdown.appendChild(optionEl);
    });
    
    
    // Add active state to anchor
    anchorEl.classList.add('active');
    
    // Prevent clicks inside dropdown from closing it
    dropdown.addEventListener('click', (e) => {
        e.stopPropagation();
    });
}

function selectLanguage(langCode, selectEl, labelEl, type) {
    const langData = LANGUAGE_DATA[langCode];
    if (!langData) return;
    
    // Update hidden select value
    selectEl.value = langCode;
    
    // Update visible label
    if (labelEl) {
        const flag = labelEl.parentElement.querySelector('.language-flag');
        if (flag) flag.textContent = langData.flag;
        labelEl.textContent = langData.name;
    }
    
    // Update internal state
    if (type === 'source') {
        sourceLanguage = langCode;
    } else {
        targetLanguage = langCode;
    }
    
    // Dispatch change event
    selectEl.dispatchEvent(new Event('change', { bubbles: true }));
    
    // Update preview if needed
    if (currentState === STATE.PREVIEW_READY) {
        showDocumentPreview();
    }
}

function closeActiveDropdown() {
    if (!activeDropdown) return;
    
    activeDropdown.element.remove();
    activeDropdown.anchorEl.classList.remove('active');
    activeDropdown = null;
}

function handleLanguageSwap() {
    // Don't swap if source is auto-detect
    if (sourceLanguage === 'auto') {
        console.warn('Cannot swap when source language is set to Auto Detect');
        return;
    }
    
    // Get current values
    const sourceValue = sourceLanguageSelect.value;
    const targetValue = targetLanguageSelect.value;
    
    // Swap values in hidden selects
    sourceLanguageSelect.value = targetValue;
    targetLanguageSelect.value = sourceValue;
    
    // Update internal state
    sourceLanguage = targetValue;
    targetLanguage = sourceValue;
    
    // Update UI labels
    const sourceLangData = LANGUAGE_DATA[targetValue];
    const targetLangData = LANGUAGE_DATA[sourceValue];
    
    if (sourceLangData) {
        const sourceFlag = sourceSelectDisplay?.querySelector('.language-flag');
        if (sourceFlag) sourceFlag.textContent = sourceLangData.flag;
        if (sourceLanguageName) sourceLanguageName.textContent = sourceLangData.name;
    }
    
    if (targetLangData) {
        const targetFlag = targetSelectDisplay?.querySelector('.language-flag');
        if (targetFlag) targetFlag.textContent = targetLangData.flag;
        if (targetLanguageName) targetLanguageName.textContent = targetLangData.name;
    }
    
    // Dispatch change events
    sourceLanguageSelect.dispatchEvent(new Event('change', { bubbles: true }));
    targetLanguageSelect.dispatchEvent(new Event('change', { bubbles: true }));
    
    // Update preview if needed
    if (currentState === STATE.PREVIEW_READY) {
        showDocumentPreview();
    }
}

function bindTranslationSettings() {
    // Bind click handlers to both language selectors
    if (sourceSelectDisplay) {
        sourceSelectDisplay.addEventListener('click', (e) => {
            e.stopPropagation();
            openLanguageDropdown(sourceSelectDisplay, sourceLanguageSelect, sourceLanguageName, 'source');
        });
    }
    
    if (targetSelectDisplay) {
        targetSelectDisplay.addEventListener('click', (e) => {
            e.stopPropagation();
            openLanguageDropdown(targetSelectDisplay, targetLanguageSelect, targetLanguageName, 'target');
        });
    }
    
    // Setup swap button
    if (languageSwap) {
        languageSwap.addEventListener('click', handleLanguageSwap);
    }
    
    // Setup click-outside behavior
    document.addEventListener('click', closeActiveDropdown);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && activeDropdown) {
            closeActiveDropdown();
        }
    });
}

// ==================== STATE MANAGEMENT ====================
function transitionTo(newState, data = {}) {
    console.log(`Transition: ${currentState} -> ${newState}`);
    
    exitState(currentState);
    currentState = newState;
    enterState(newState, data);
    updateUIForState();
}

function exitState(state) {
    switch(state) {
        case STATE.VALIDATING:
            clearValidationProgress();
            break;
    }
}

function enterState(state, data) {
    switch(state) {
        case STATE.FILE_SELECTED:
            selectedFile = data.file;
            transitionTo(STATE.VALIDATING);
            break;
            
        case STATE.VALIDATING:
            startValidation();
            break;
            
  case STATE.READY:
    break;

case STATE.TRANSLATING:
    // Stay in TRANSLATING until translation finishes
    break;


            
        case STATE.PREVIEW_READY:
            renderTranslatedResultPanel();
            showElement(translatedResultPanel);
            showDocumentPreview();
            break;
            
        case STATE.DONE:
            prepareDownload();
            break;
            
        case STATE.ERROR:
            handleError(data.error);
            break;
    }
}

function updateUIForState() {
    resetUIState();
    
    switch(currentState) {
        case STATE.IDLE:
            showElement(uploadZoneContent);
            hideElement(uploadActive);
            showElement(previewEmpty);
            hideElement(documentPreview);
            hideElement(loadingSkeleton);
            updateStatusStep(0);
            disableButton(startTranslationBtn);
            disableButton(downloadButton);
            hideElement(downloadOptions);
            hideElement(uploadError);
            break;
            
        case STATE.FILE_SELECTED:
            hideElement(uploadZoneContent);
            showElement(uploadActive);
            updateFileInfo();
            updateStatusStep(0);
            disableButton(startTranslationBtn);
            break;
            
        case STATE.VALIDATING:
            showElement(uploadProgressInfo);
            showElement(loadingSkeleton);
            hideElement(previewEmpty);
            updateStatusStep(0);
            disableButton(startTranslationBtn);
            break;
            
        case STATE.READY:
    hideElement(uploadProgressInfo);
    hideElement(loadingSkeleton);
    hideElement(previewEmpty);
    showElement(documentPreview);

    showDocumentPreview(); // 👈 هنا بالضبط (المكان الصحيح)

    updateStatusStep(1);
    enableButton(startTranslationBtn);
    break;

            
        case STATE.TRANSLATING:
            hideElement(uploadProgressInfo);
            hideElement(loadingSkeleton);
            hideElement(previewEmpty);
            showElement(documentPreview);
            updateStatusStep(1);
            disableButton(startTranslationBtn);
            break;
            
        case STATE.PREVIEW_READY:
            hideElement(uploadProgressInfo);
            hideElement(loadingSkeleton);
            hideElement(previewEmpty);
            showElement(documentPreview);
            showElement(previewStatus);
            renderTranslatedResultPanel();
            showElement(translatedResultPanel);
            updateStatusStep(2);
            enableButton(downloadButton);
            break;
            
        case STATE.DONE:
            renderTranslatedResultPanel();
            showElement(translatedResultPanel);
            updateStatusStep(2);
            break;
            
       case STATE.ERROR:
    showElement(uploadError);
    hideElement(uploadProgressInfo);
    hideElement(translationProgressEl);

    enableButton(startTranslationBtn); // 👈 إعادة تفعيل زر الترجمة

    updateStatusStep(0, 'error');
    break;

    }
}

// ==================== FILE HANDLING ====================
function setupFileHandling() {
    fileInput.addEventListener('change', handleFileInputChange);
    
    if (browseButton) {
        browseButton.addEventListener('click', () => {
            if (currentState === STATE.IDLE || currentState === STATE.ERROR) {
                fileInput.click();
            }
        });
    }
    
    if (replaceButton) {
        replaceButton.addEventListener('click', resetToIdle);
    }
    
    if (retryButton) {
        retryButton.addEventListener('click', resetToIdle);
    }
    
    setupDragAndDrop();
}

function handleFileInputChange(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    transitionTo(STATE.FILE_SELECTED, { file });
}

function setupDragAndDrop() {
    let dragCounter = 0;
    
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        showElement(dragDropOverlay);
    });
    
    uploadZone.addEventListener('dragenter', (e) => {
        e.preventDefault();
        dragCounter++;
        showElement(dragDropOverlay);
    });
    
    uploadZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dragCounter--;
        if (dragCounter === 0) {
            hideElement(dragDropOverlay);
        }
    });
    
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dragCounter = 0;
        hideElement(dragDropOverlay);
        
        if (e.dataTransfer.files.length > 0 && 
            (currentState === STATE.IDLE || currentState === STATE.ERROR)) {
            const file = e.dataTransfer.files[0];
            fileInput.files = e.dataTransfer.files;
            transitionTo(STATE.FILE_SELECTED, { file });
        }
    });
}

// ==================== VALIDATION ====================
async function startValidation() {
    if (!selectedFile) {
        transitionTo(STATE.ERROR, { error: 'No file selected' });
        return;
    }
    
    const isValid = validateFile(selectedFile);
    
    if (!isValid) {
        transitionTo(STATE.ERROR, { 
            error: 'Invalid file. Please upload PDF, DOCX or TXT under 10MB.' 
        });
        return;
    }
    
    try {
        const result = await readFile(selectedFile);
        
        extractedText = result.text;
        wordCount = result.wordCount;
        charCount = result.charCount;
        pageCount = result.pageCount || 1;
        totalPages = pageCount;
        
        transitionTo(STATE.READY);
        
    } catch (error) {
        let errorMessage = 'File processing failed';
        
        switch(error.message) {
            case 'INVALID_FILE_INPUT':
                errorMessage = 'Invalid file input. Please select a valid file.';
                break;
            case 'UNSUPPORTED_FILE_TYPE':
                errorMessage = 'Unsupported file type. Please upload PDF, DOCX or TXT files only.';
                break;
            case 'PDF_PROCESSING_ERROR':
                errorMessage = 'Failed to process PDF file. The file may be corrupted or password protected.';
                break;
            case 'DOCX_PROCESSING_ERROR':
                errorMessage = 'Failed to process Word document. The file may be corrupted.';
                break;
            case 'EXTRACTION_FAILED':
                errorMessage = 'Failed to extract text from file. The file may be empty or corrupted.';
                break;
            case 'FILE_READ_ERROR':
                errorMessage = 'Error reading file. Please try again.';
                break;
        }
        
        transitionTo(STATE.ERROR, { error: errorMessage });
    }
}

function validateFile(file) {
    const allowedTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain'
    ];
    
    const typeValid = allowedTypes.includes(file.type) || 
                     file.name.match(/\.(pdf|docx|txt)$/i);
    
    const sizeValid = file.size <= 10 * 1024 * 1024;
    
    return typeValid && sizeValid;
}

function clearValidationProgress() {
    const progressFill = document.querySelector('.upload-active .progress-fill');
    if (progressFill) progressFill.style.width = '0%';
}

// ==================== PREVIEW ====================
function showDocumentPreview() {
    if (!previewContent || !selectedFile) return;
    
    const fileSizeMB = (selectedFile.size / (1024 * 1024)).toFixed(2);
    const fileType = getFileTypeDisplay(selectedFile);
    
    const contentToPreview = extractedText;
    const previewText = formatPreviewText(contentToPreview);
    const sectionTitle = 'Extracted Content Preview';
    
    // Get language names for display
    const sourceLangData = LANGUAGE_DATA[sourceLanguage];
    const targetLangData = LANGUAGE_DATA[targetLanguage];
    const sourceLangName = sourceLangData ? sourceLangData.name : 'Auto Detect';
    const targetLangName = targetLangData ? targetLangData.name : 'Spanish';
    
    previewContent.innerHTML = `
        <div class="page-header">
            <div class="page-title">${selectedFile.name}</div>
            <div class="page-subtitle">
                ${fileType} Document • ${fileSizeMB} MB • ${wordCount.toLocaleString()} words
            </div>
        </div>
        <div class="page-body">
            <div class="page-section">
                <h3 class="section-title">${sectionTitle}</h3>
                <div class="extracted-text-preview">
                    ${previewText}
                </div>
                <div class="document-stats">
                    <div class="stat-item">
                        <span class="stat-label">Source:</span>
                        <span class="stat-value">${sourceLangName}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Target:</span>
                        <span class="stat-value">${targetLangName}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Pages:</span>
                        <span class="stat-value">${pageCount}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Words:</span>
                        <span class="stat-value">${wordCount.toLocaleString()}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Characters:</span>
                        <span class="stat-value">${charCount.toLocaleString()}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    updatePageInfo(currentPage, totalPages);
    updateCharacterCount(contentToPreview.length || 0);
}

function formatPreviewText(text) {
    if (!text) return '<p class="no-text">No text content extracted.</p>';
    
    const lines = text.split('\n');
    const previewLines = lines.slice(0, 20);
    
    let formatted = '';
    previewLines.forEach(line => {
        const safeLine = escapeHtml(line);
        formatted += `<p class="text-line">${safeLine.length ? safeLine : '&nbsp;'}</p>`;
    });
    
    if (lines.length > 20) {
        formatted += `<p class="text-more">... and ${lines.length - 20} more lines</p>`;
    }
    
    return formatted;
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getFileTypeDisplay(file) {
    const name = file.name.toLowerCase();
    if (name.endsWith('.pdf')) return 'PDF';
    if (name.endsWith('.docx')) return 'Word';
    if (name.endsWith('.txt')) return 'Text';
    return 'Document';
}

function setupTranslationHandling() {
    if (!startTranslationBtn) return;

    startTranslationBtn.addEventListener('click', async () => {
        if (currentState !== STATE.READY) return;

        transitionTo(STATE.TRANSLATING);

        try {
            translatedText = await translateText(
                extractedText,
                sourceLanguage,
                targetLanguage
            );

            transitionTo(STATE.PREVIEW_READY);

        } catch (error) {
            transitionTo(STATE.ERROR, { error: error.message });
        }
    });
}

function setupTranslatedResultActions() {
    if (copyTranslatedTextBtn) {
        copyTranslatedTextBtn.addEventListener('click', async () => {
            await copyTranslatedTextToClipboard();
        });
    }

    if (resultDownloadButtons.length) {
        resultDownloadButtons.forEach((button) => {
            button.addEventListener('click', () => {
                const format = button.dataset.format;
                if (!format) return;
                downloadTranslatedText(format);
            });
        });
    }
}

function setupHowItWorksModal() {
    if (!howItWorksBtn || !howItWorksModal) return;

    howItWorksBtn.addEventListener('click', openHowItWorksModal);

    if (howItWorksCloseBtn) {
        howItWorksCloseBtn.addEventListener('click', closeHowItWorksModal);
    }

    howItWorksModal.addEventListener('click', (event) => {
        if (event.target === howItWorksModal) {
            closeHowItWorksModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !howItWorksModal.classList.contains('hidden')) {
            closeHowItWorksModal();
        }
    });
}

function openHowItWorksModal() {
    if (!howItWorksModal) return;
    showElement(howItWorksModal);
    body.style.overflow = 'hidden';
}

function closeHowItWorksModal() {
    if (!howItWorksModal) return;
    hideElement(howItWorksModal);
    body.style.overflow = '';
}

function renderTranslatedResultPanel() {
    if (!translatedResultText || !translatedResultMeta) return;

    translatedResultText.value = translatedText || '';
    translatedResultMeta.textContent = `${(translatedText || '').length.toLocaleString()} characters`;
}

async function copyTranslatedTextToClipboard() {
    if (!translatedText) return;

    try {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(translatedText);
            return;
        }
    } catch (error) {
        console.warn('Clipboard API failed, using fallback copy method.', error);
    }

    if (!translatedResultText) return;
    translatedResultText.focus();
    translatedResultText.select();
    document.execCommand('copy');
}

function downloadTranslatedText(format) {
    if (!translatedText) return;

    const lowerFormat = String(format).toLowerCase();
    let mimeType = 'text/plain;charset=utf-8';
    let content = translatedText;

    if (lowerFormat === 'json') {
        mimeType = 'application/json;charset=utf-8';
        content = JSON.stringify({
            sourceLanguage,
            targetLanguage,
            translatedText
        }, null, 2);
    } else if (lowerFormat === 'html') {
        mimeType = 'text/html;charset=utf-8';
        content = `<!doctype html><html><head><meta charset="utf-8"><title>Translated Text</title></head><body><pre>${escapeHtml(translatedText)}</pre></body></html>`;
    } else if (lowerFormat === 'md') {
        mimeType = 'text/markdown;charset=utf-8';
    }

    const sourceName = selectedFile?.name ? selectedFile.name.replace(/\.[^/.]+$/, '') : 'document';
    const filename = `${sourceName}_translated_${targetLanguage}.${lowerFormat}`;
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}


// ==================== DOWNLOAD ====================
function setupDownloadHandling() {
    if (downloadButton) {
        downloadButton.addEventListener('click', () => {
            if (currentState === STATE.PREVIEW_READY) {
                transitionTo(STATE.DONE);
            } else if (currentState === STATE.DONE) {
                toggleElement(downloadOptions);
            }
        });
    }
    
    if (formatOptions) {
        formatOptions.forEach(option => {
            option.addEventListener('click', (e) => {
                const format = e.currentTarget.dataset.format;
                handleDownload(format);
                hideElement(downloadOptions);
            });
        });
    }
}

function prepareDownload() {
    enableButton(downloadButton);
}

function handleDownload(format) {
    console.log(`Download format selected: ${format}`);
    console.log(`Translation from ${LANGUAGE_DATA[sourceLanguage]?.name} to ${LANGUAGE_DATA[targetLanguage]?.name}`);
}

// ==================== ERROR HANDLING ====================
function handleError(errorMessage) {
    const errorTitle = document.getElementById('errorTitle');
    const errorMsg = document.getElementById('errorMessage');
    
    if (errorTitle) errorTitle.textContent = 'Upload Failed';
    if (errorMsg) errorMsg.textContent = errorMessage;
    
    fileInput.value = '';
}

// ==================== UI HELPER FUNCTIONS ====================
function showElement(element) {
    if (element) element.classList.remove('hidden');
}

function hideElement(element) {
    if (element) element.classList.add('hidden');
}

function toggleElement(element) {
    if (element) element.classList.toggle('hidden');
}

function enableButton(button) {
    if (button) {
        button.disabled = false;
        button.classList.remove('disabled');
    }
}

function disableButton(button) {
    if (button) {
        button.disabled = true;
        button.classList.add('disabled');
    }
}

function updateFileInfo() {
    if (!selectedFile) return;
    
    const fileNameEl = document.querySelector('.upload-active .file-name');
    const fileSizeEl = document.querySelector('.upload-active .file-size');
    
    if (fileNameEl) fileNameEl.textContent = selectedFile.name;
    if (fileSizeEl) {
        const sizeMB = (selectedFile.size / (1024 * 1024)).toFixed(1);
        fileSizeEl.textContent = `${sizeMB} MB`;
    }
}

function updatePageInfo(current, total) {
    if (currentPageEl) currentPageEl.textContent = `Page ${current}`;
    if (totalPagesEl) totalPagesEl.textContent = total;
}

function updateCharacterCount(count) {
    const charCountEl = document.getElementById('characterCount');
    if (charCountEl) charCountEl.textContent = `${count.toLocaleString()} characters`;
}

function updateStatusStep(stepIndex, status = 'active') {
    statusSteps.forEach((step, index) => {
        step.classList.remove('active', 'error');
        if (index < stepIndex) {
            step.classList.add('active');
        } else if (index === stepIndex && status === 'error') {
            step.classList.add('error');
        } else if (index === stepIndex) {
            step.classList.add('active');
        }
    });
}

function resetUIState() {
    hideElement(uploadError);
    hideElement(uploadProgressInfo);
    hideElement(translationProgressEl);
    hideElement(documentPreview);
    hideElement(loadingSkeleton);
    hideElement(previewStatus);
    hideElement(downloadOptions);
    hideElement(statusActive);
    hideElement(dragDropOverlay);
    hideElement(translatedResultPanel);
    
    showElement(uploadZoneContent);
    showElement(previewEmpty);
    showElement(statusMessage);
    
    disableButton(downloadButton);
    
    updatePageInfo(1, 1);
}

function resetToIdle() {
    fileInput.value = '';
    selectedFile = null;
    extractedText = '';
    translatedText = '';
    wordCount = 0;
    charCount = 0;
    pageCount = 0;
    totalPages = 1;
    currentPage = 1;
    
    transitionTo(STATE.IDLE);
}

// ==================== PAGE CONTROLS ====================
function setupPageControls() {
    if (!pageControls.length) return;
    
    pageControls[0].addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            updatePageInfo(currentPage, totalPages);
        }
    });
    
    pageControls[1].addEventListener('click', () => {
        if (currentPage < totalPages) {
            currentPage++;
            updatePageInfo(currentPage, totalPages);
        }
    });
}

// ==================== THEME OBSERVER ====================
function setupThemeObserver() {
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.attributeName === 'data-theme') {
                console.log(`Theme changed to: ${body.getAttribute('data-theme')}`);
            }
        });
    });
    
    observer.observe(body, { attributes: true });
}

// ==================== INITIALIZATION ====================
function init() {
    console.log('Initializing Workspace Controller...');
    
    currentState = STATE.IDLE;
    
    setupThemeObserver();
    setupFileHandling();
    bindTranslationSettings(); // Initialize language dropdown system
    setupTranslationHandling();
    setupTranslatedResultActions();
    setupHowItWorksModal();
    setupDownloadHandling();
    setupPageControls();

    const shouldOpenHowModal = new URLSearchParams(window.location.search).get('how') === '1';
    if (shouldOpenHowModal) {
        openHowItWorksModal();
    }
    
    updateUIForState();
    
    hideElement(errorToast);
    hideElement(processingToast);
    
    console.log('Workspace Controller initialized in IDLE state');
}

// Initialize immediately (module is deferred)
init();

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    closeActiveDropdown();
});
