# Server Architecture

## Overview

The server has been refactored for better maintainability and separation of concerns.

## File Structure

```
server/
├── server.js              # Main Express server (new, clean version)
├── index2.js              # Legacy server (can be removed)
├── prompts.js             # AI prompts for extraction, normalization, and comparison
├── services/
│   └── openai-service.js  # OpenAI API interactions
├── utils/
│   ├── pdf-utils.js       # PDF processing utilities
│   └── file-utils.js      # File system helper functions
└── uploads/               # Uploaded files and processed JSON
```

## Module Responsibilities

### `server.js` (Main Application)

- Express server setup and configuration
- API route definitions
- Request/response handling
- Error handling

**Routes:**

- `POST /api/files/upload` - Upload and extract PDF files
- `POST /api/pipeline/extract` - Extract product data from text
- `POST /api/pipeline/normalize` - Normalize raw JSON
- `POST /api/pipeline/compare` - Compare baseline with competitors
- `POST /api/persist/baseline` - Save baseline normalized data
- `POST /api/pipeline/runFullComparison` - Full pipeline execution
- `GET /api/pipeline/aiAnalysis` - AI-powered competitive analysis
- `GET /api/pipeline/loadJsonData` - Load existing comparison data for frontend

### `services/openai-service.js`

OpenAI API integration and business logic.

**Functions:**

- `chunkText(text, maxChars)` - Splits large text into manageable chunks
- `extractProductData(text, useChunking)` - Extracts product data using AI
- `normalizeProductData(rawJson)` - Normalizes product JSON structure
- `compareProducts(baseline, competitors)` - Compares product datasets
- `performCompetitiveAnalysis(baselineData, competitorsData)` - AI-powered competitive analysis

### `utils/pdf-utils.js`

PDF processing and text extraction utilities.

**Functions:**

- `findEnglishText(fullText)` - Extracts English-only sections from multilingual text
- `removeImagePages(inputPath, outputPath, minChars)` - Removes pages with minimal text
- `compressPDF(input, output)` - Compresses PDF files

### `utils/file-utils.js`

File system operations and JSON handling.

**Functions:**

- `getCompetitorFiles(uploadDir)` - Lists competitor JSON files
- `getBaselineFiles(uploadDir)` - Lists baseline JSON files
- `getNormalizedCompetitorFiles(uploadDir)` - Lists normalized competitor files
- `readJsonFile(filePath)` - Reads and parses JSON
- `writeJsonFile(filePath, data)` - Writes formatted JSON
- `getDiffFileName(nameA, nameB)` - Generates diff filenames
- `loadCompetitorsData(uploadDir)` - Loads all competitor normalized files with data

### `prompts.js`

AI prompt templates for different operations:

- `PROMPT_EXTRACT` - Product data extraction from PDFs
- `PROMPT_NORMALIZE` - Data normalization
- `PROMPT_COMPARE` - Product comparison

## Running the Server

### Using the new clean version:

```bash
node server.js
```

### Using the legacy version (if needed):

```bash
node index2.js
```

The server runs on `http://localhost:4000`

## Migration Notes

- The new `server.js` is a complete refactored version with all functionality from `index2.js`
- All utility functions are now in separate, testable modules
- The code is more maintainable with clear separation of concerns
- `index2.js` can be removed once migration is confirmed working

## Environment Variables

Required in `.env`:

```
OPENAI_API_KEY=your_api_key_here
```

## Dependencies

- `express` - Web server framework
- `multer` - File upload handling
- `openai` - OpenAI API client
- `pdf-parse` - PDF text extraction
- `pdf-lib` - PDF manipulation
- `pdfjs-dist` - PDF.js for advanced processing
- `cors` - CORS middleware
- `dotenv` - Environment variable management
