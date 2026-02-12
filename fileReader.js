// fileReader.js - Pure File-to-Text Extraction Utility
export async function readFile(file) {
    // Validate input
    if (!file) {
        throw new Error('INVALID_FILE_INPUT');
    }
    
    if (!(file instanceof File)) {
        throw new Error('INVALID_FILE_INPUT');
    }

    // Validate file type
    const fileType = getFileType(file);
    
    if (!fileType) {
        throw new Error('UNSUPPORTED_FILE_TYPE');
    }
    
    let result;
    
    try {
        switch (fileType) {
            case 'txt':
                result = await processTextFile(file);
                break;
            case 'pdf':
                result = await processPdfFile(file);
                break;
            case 'docx':
                result = await processDocxFile(file);
                break;
        }
        
        // Validate extraction result
        if (!result || typeof result.text !== 'string') {
            throw new Error('EXTRACTION_FAILED');
        }
        
        // Calculate metrics
        const wordCount = countWords(result.text);
        const charCount = result.text.length;
        
        return {
            text: result.text,
            wordCount: wordCount,
            charCount: charCount,
            pageCount: result.pageCount
        };
        
    } catch (error) {
        // Preserve existing error codes, convert others
        const errorCode = error.message.includes('UNSUPPORTED_FILE_TYPE') ||
                         error.message.includes('PDF_PROCESSING_ERROR') ||
                         error.message.includes('DOCX_PROCESSING_ERROR') ||
                         error.message.includes('TXT_PROCESSING_ERROR') ||
                         error.message.includes('INVALID_FILE_INPUT') ||
                         error.message.includes('EXTRACTION_FAILED')
                         ? error.message 
                         : 'FILE_READ_ERROR';
        
        throw new Error(errorCode);
    }
}

// ==================== FILE TYPE DETECTION ====================
function getFileType(file) {
    const fileName = file.name.toLowerCase();
    
    if (fileName.endsWith('.txt')) {
        return 'txt';
    } else if (fileName.endsWith('.pdf')) {
        return 'pdf';
    } else if (fileName.endsWith('.docx')) {
        return 'docx';
    }
    
    return null;
}

// ==================== TXT FILE PROCESSING ====================
async function processTextFile(file) {
    const text = await file.text();
    
    if (typeof text !== 'string') {
        throw new Error('TXT_PROCESSING_ERROR');
    }
    
    return {
        text: text.trim(),
        pageCount: undefined
    };
}

// ==================== PDF FILE PROCESSING ====================
async function processPdfFile(file) {
    if (typeof pdfjsLib === 'undefined') {
        throw new Error('PDF_PROCESSING_ERROR');
    }
    
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    let fullText = '';
    const pageCount = pdf.numPages;
    
    for (let i = 1; i <= pageCount; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        
        // Preserve paragraph structure
        const pageText = textContent.items
            .map(item => item.str)
            .join('')  // Join items without spaces to preserve original spacing
            .replace(/\s+/g, ' ')  // Normalize whitespace
            .trim();
            
        fullText += pageText + '\n\n';  // Double newline between pages
    }
    
    return {
        text: fullText.trim(),
        pageCount: pageCount
    };
}

// ==================== DOCX FILE PROCESSING ====================
async function processDocxFile(file) {
    if (typeof mammoth === 'undefined') {
        throw new Error('DOCX_PROCESSING_ERROR');
    }
    
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ 
        arrayBuffer: arrayBuffer 
    });
    
    if (!result || typeof result.value !== 'string') {
        throw new Error('DOCX_PROCESSING_ERROR');
    }
    
    return {
        text: result.value.trim(),
        pageCount: undefined
    };
}

// ==================== TEXT PROCESSING UTILITIES ====================
function countWords(text) {
    if (typeof text !== 'string' || text.length === 0) {
        return 0;
    }
    
    // Match words in multiple languages, excluding punctuation
    const words = text.match(/[\p{L}\p{N}]+/gu);
    return words ? words.length : 0;
}