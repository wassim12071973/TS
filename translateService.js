// ==================== TRANSLATION SERVICE ====================

const API_URL = resolveApiUrl();
const MAX_CHUNK_SIZE = 2500;
const REQUEST_TIMEOUT = 90000;

function resolveApiUrl() {
    if (typeof window === 'undefined') {
        return '/api/translate';
    }

    const { protocol, hostname, port } = window.location;
    const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1';

    // If frontend runs on a static dev server (e.g. :5500), route API calls to the local API server (:3000).
    if (protocol === 'file:' || (isLocalHost && port && port !== '3000')) {
        return `http://${hostname || 'localhost'}:3000/api/translate`;
    }

    return '/api/translate';
}

// ==================== MAIN TRANSLATION ====================

export async function translateText(text, sourceLang, targetLang) {
    if (!text || typeof text !== 'string') {
        throw new Error('INVALID_TEXT_INPUT');
    }

    if (text.length === 0) {
        return '';
    }

    if (sourceLang === targetLang) {
        return text;
    }

    try {
        const chunks = splitTextIntoChunks(text, MAX_CHUNK_SIZE);
        const translatedChunks = [];

        for (let i = 0; i < chunks.length; i++) {
            const translated = await translateChunk(
                chunks[i],
                sourceLang === 'auto' ? null : sourceLang,
                targetLang
            );

            translatedChunks.push(translated ?? '');

            await new Promise(r => setTimeout(r, 300));
        }

        return reconstructText(translatedChunks);

    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error('TRANSLATION_TIMEOUT');
        }
        throw error;
    }
}

// ==================== TRANSLATE SINGLE CHUNK ====================

async function translateChunk(chunk, sourceLang, targetLang) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
        const body = {
            text: chunk,
            target: targetLang
        };

        if (sourceLang) {
            body.source = sourceLang;
        }

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body),
            signal: controller.signal
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            const raw = typeof err?.error === 'string' ? err.error : '';
            throw new Error(raw || `HTTP_ERROR_${response.status}`);
        }

        const data = await response.json();
        return data.translatedText || '';

    } catch (error) {
        if (error.name === 'AbortError') {
            console.warn('Translation request timed out');
            return null;
        }
        throw error;
    } finally {
        clearTimeout(timeoutId);
    }
}

// ==================== TEXT UTILITIES ====================

function splitTextIntoChunks(text, maxSize) {
    const chunks = [];
    let current = '';

    const paragraphs = text.split(/\n\s*\n/);

    for (const p of paragraphs) {
        if ((current + p).length > maxSize) {
            if (current) {
                chunks.push(current.trim());
                current = '';
            }

            if (p.length > maxSize) {
                chunks.push(...splitLongParagraph(p, maxSize));
            } else {
                current = p;
            }
        } else {
            current += (current ? '\n\n' : '') + p;
        }
    }

    if (current) {
        chunks.push(current.trim());
    }

    return chunks;
}

function splitLongParagraph(text, maxSize) {
    const chunks = [];
    let start = 0;

    while (start < text.length) {
        chunks.push(text.slice(start, start + maxSize));
        start += maxSize;
    }

    return chunks;
}

function reconstructText(chunks) {
    return chunks.join('\n\n');
}
