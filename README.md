# 🔧 BenchmarkTool - Product Comparison & Analysis Platform

> AI-powered competitive analysis tool for industrial control systems and HVAC equipment

## 📋 Overview

BenchmarkTool is a full-stack application that:

- Extracts product data from PDF datasheets
- Normalizes and compares technical specifications
- Provides AI-powered competitive analysis
- Visualizes differences in intuitive interfaces

## 🏗️ Architecture

```
BenchmarkTool/
├── server/          # Backend (Node.js + Express + OpenAI)
├── web/            # Frontend (React + Vite)
├── start.bat       # Windows startup script
├── start.ps1       # PowerShell startup script
└── INTEGRATION_GUIDE.md  # Detailed integration docs
```

## 🚀 Quick Start

### Option 1: Use Startup Scripts (Easiest)

**Windows Command Prompt:**

```bash
start.bat
```

**PowerShell:**

```powershell
.\start.ps1
```

This will open two terminal windows:

- Backend server on http://localhost:4000
- Frontend dev server on http://localhost:5173

### Option 2: Manual Start

**Terminal 1 - Backend:**

```bash
cd server
npm install
node server.js
```

**Terminal 2 - Frontend:**

```bash
cd web
npm install
npm run dev
```

## 🎯 Features

### 📊 Table View

- Side-by-side product comparisons
- Feature-by-feature breakdown
- Highlighted differences
- JSON data inspection

### ✨ Advantages View (AI-Powered)

- Competitive analysis by GPT-4o
- Identifies where Example excels
- Finds improvement opportunities
- Visual comparison cards with impact ratings

### 📄 PDF Processing

- Upload multiple PDF datasheets
- Automatic text extraction
- Multi-language support (extracts English)
- Handles large files with compression

## 🔌 API Endpoints

### File Operations

- `POST /api/files/upload` - Upload and process PDFs
- `GET /api/pipeline/loadJsonData` - Load existing comparison data

### Analysis Pipeline

- `POST /api/pipeline/extract` - Extract product data
- `POST /api/pipeline/normalize` - Normalize JSON structure
- `POST /api/pipeline/compare` - Compare products
- `POST /api/pipeline/runFullComparison` - Full pipeline execution

### AI Features

- `GET /api/pipeline/aiAnalysis` - AI competitive analysis

## 📦 Tech Stack

### Backend

- **Runtime:** Node.js
- **Framework:** Express.js
- **AI:** OpenAI GPT-4o
- **PDF Processing:** pdf-parse, pdf-lib, pdfjs-dist
- **File Upload:** Multer

### Frontend

- **Framework:** React 19
- **Build Tool:** Vite
- **Styling:** CSS Modules
- **Tables:** TanStack Table
- **Animations:** Framer Motion

## ⚙️ Configuration

### Backend Environment

Create `server/.env`:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

### Frontend Configuration

API URL is set to `http://localhost:4000` by default.

To change, update in:

- `web/src/App.jsx`
- `web/src/components/PdfUpload.jsx`

## 📖 Documentation

- **[INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md)** - Full integration documentation
- **[server/README.md](./server/README.md)** - Backend architecture details
- **[server/REFACTORING_SUMMARY.md](./server/REFACTORING_SUMMARY.md)** - Code refactoring notes
- **[AI_ANALYSIS_GUIDE.md](./AI_ANALYSIS_GUIDE.md)** - AI analysis documentation

## 🔄 Workflow

### 1. Upload PDF Files

1. Open frontend in browser
2. Upload Example PDF (baseline)
3. Upload competitor PDFs
4. Backend extracts and saves data

### 2. View Comparison

1. Click "Load Comparison Data"
2. Backend normalizes and compares all files
3. View results in Table View

### 3. AI Analysis

1. Switch to "Advantages View"
2. AI analyzes competitive positioning
3. View strengths and improvement areas

## 📂 Data Storage

All processed data is stored in `server/uploads/`:

```
uploads/
├── Example.json                      # Raw baseline data
├── baseline.normalized.json          # Normalized baseline
├── competitor_carel.json             # Raw competitor data
├── competitor_carel.normalized.json  # Normalized competitor
├── diff_baseline-competitor_carel.json  # Comparison results
└── ai_analysis.json                  # AI analysis results
```

## 🐛 Troubleshooting

### Backend won't start

- Check Node.js is installed: `node --version`
- Verify OpenAI API key in `.env`
- Check port 4000 is not in use

### Frontend won't connect

- Ensure backend is running on port 4000
- Check CORS is enabled (already configured)
- Verify fetch URLs are correct

### No data showing

- Upload PDF files first
- Click "Load Comparison Data"
- Check `server/uploads/` directory has files

### AI Analysis fails

- Verify `OPENAI_API_KEY` in `.env`
- Check API key has sufficient credits
- Ensure baseline and competitor files exist

## 🛠️ Development

### Backend Hot Reload

```bash
cd server
npm install -g nodemon
nodemon server.js
```

### Frontend Hot Reload

```bash
cd web
npm run dev
# Automatically enabled by Vite
```

### Build for Production

```bash
cd web
npm run build
# Output: web/dist/
```

## 📝 Project Status

✅ **Completed:**

- Backend API refactored and modularized
- PDF upload and processing
- Data normalization pipeline
- Product comparison logic
- AI-powered analysis endpoint
- Frontend integration
- Table view
- Advanced AI analysis view

⏳ **Future Enhancements:**

- Export to Excel/PDF
- Historical comparison tracking
- Multi-user support
- Saved analysis templates

## 👥 Contributing

This is a private project. For questions or issues, contact the development team.

## 📄 License

Proprietary - All rights reserved

---
