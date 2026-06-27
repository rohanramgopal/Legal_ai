<p align="center">
  <img src="https://img.shields.io/badge/⚖️_LexiAI-Legal_Document_Analyzer-1e3a5f?style=for-the-badge&labelColor=0f1f33" alt="LexiAI" />
</p>

<h1 align="center">⚖️ LexiAI — Legal Document Analyzer & Case Summarizer</h1>

<p align="center">
  <strong>AI-Powered Full-Stack Platform for Legal Document Analysis, Clause Detection, Risk Assessment & Case Summarization</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19.1-61dafb?style=flat-square&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Python-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/MongoDB-7.0-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/TailwindCSS-4.0-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind" />
  <img src="https://img.shields.io/badge/Google_Gemini-AI-4285F4?style=flat-square&logo=google&logoColor=white" alt="Gemini" />
  <img src="https://img.shields.io/badge/LangChain-RAG-000000?style=flat-square&logo=chainlink&logoColor=white" alt="LangChain" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/JWT-Auth-000000?style=flat-square&logo=jsonwebtokens&logoColor=white" alt="JWT" />
  <img src="https://img.shields.io/badge/Chart.js-Visuals-FF6384?style=flat-square&logo=chartdotjs&logoColor=white" alt="Chart.js" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="License" />
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#️-architecture">Architecture</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-api-reference">API</a> •
  <a href="#-docker-deployment">Docker</a>
</p>

---

## 📖 About

**LexiAI** is a production-ready, AI-powered web application that allows users to upload legal documents (PDF, DOCX, TXT) such as contracts, agreements, court judgments, and legal notices. The system uses **Google Gemini AI** and **NLP** to automatically:

- 📝 **Extract text** and generate executive & detailed summaries
- 🔍 **Detect 7 clause types** with confidence scoring
- ⚠️ **Assess risks** and flag missing/suspicious clauses
- 🏛️ **Summarize court judgments** with verdict & precedent extraction
- 💬 **Answer questions** about documents using RAG (Retrieval-Augmented Generation)
- 📊 **Visualize analytics** with interactive charts and dashboards

> **Demo Mode**: The app works fully without an API key — intelligent mock analysis responses are generated automatically for testing.

---

## ✨ Features

| Module | Capabilities |
|--------|-------------|
| 🔐 **Authentication** | JWT-based registration & login, role-based access (User/Admin), profile management |
| 📄 **Document Upload** | Drag-and-drop interface, PDF/DOCX/TXT support, 20MB limit, category & tag assignment |
| 🤖 **AI Analysis** | Executive summary, detailed summary, key points, important dates, parties, obligations |
| 🔎 **Clause Detection** | Confidentiality, Payment, Termination, Liability, Arbitration, Non-Compete, Renewal — each with confidence scores |
| ⚠️ **Risk Assessment** | Risk level (Low/Medium/High/Critical), risk score (0-100), missing clauses, suspicious clause alerts |
| 🏛️ **Case Summarization** | Case title, judges, petitioner/respondent, legal issues, verdict, precedent summary |
| 💬 **AI Chat Assistant** | RAG-based Q&A per document, suggested questions, chat history |
| 🔍 **Search & Filter** | Full-text search, filter by category/date/type, paginated results |
| 📊 **Dashboard Analytics** | Chart.js visualizations — clause distribution (pie), risk levels (bar), upload trends, stats cards |
| 🌙 **Dark/Light Mode** | Seamless theme toggle with CSS custom properties |
| 📱 **Responsive Design** | Mobile-first, collapsible sidebar, adaptive layouts |

---

## 🏗️ Architecture

```mermaid
graph TB
    subgraph Client["🖥️ Frontend — React + Vite"]
        UI[React 19 App]
        AUTH_UI[Auth Pages]
        DASH[Dashboard + Charts]
        UPLOAD[Drag & Drop Upload]
        DOC_VIEW[Document Viewer]
        CHAT_UI[AI Chat Interface]
    end

    subgraph API["⚙️ Backend — Node.js + Express"]
        AUTH_API[Auth Controller<br/>JWT + bcrypt]
        DOC_API[Document Controller<br/>Multer Upload]
        ANALYSIS_API[Analysis Controller<br/>AI Orchestration]
        CHAT_API[Chat Controller<br/>History Management]
        MW[Middleware<br/>Auth · Rate Limit · CORS]
    end

    subgraph AI["🧠 AI Microservice — FastAPI + Python"]
        EXTRACT[Text Extractor<br/>PyPDF2 · pdfplumber · python-docx]
        ANALYZER[Document Analyzer<br/>Gemini AI · LangChain]
        CLAUSE[Clause Detector<br/>7 Clause Types]
        CASE[Case Summarizer<br/>Judgment Extraction]
        RAG[RAG Chat Engine<br/>FAISS · Embeddings]
    end

    subgraph Storage["💾 Data Layer"]
        MONGO[(MongoDB<br/>Users · Documents · Analysis)]
        DISK[(File System<br/>Uploaded Documents)]
        VECTOR[(FAISS Vector Store<br/>Document Chunks)]
    end

    UI --> MW --> AUTH_API
    UI --> MW --> DOC_API
    UI --> MW --> ANALYSIS_API
    UI --> MW --> CHAT_API

    DOC_API --> DISK
    DOC_API --> MONGO
    AUTH_API --> MONGO
    ANALYSIS_API --> MONGO
    ANALYSIS_API --> EXTRACT
    ANALYSIS_API --> ANALYZER
    ANALYSIS_API --> CLAUSE
    ANALYSIS_API --> CASE
    CHAT_API --> RAG
    CHAT_API --> MONGO

    ANALYZER --> VECTOR
    RAG --> VECTOR

    style Client fill:#1e3a5f,stroke:#d4a843,color:#fff
    style API fill:#0f1f33,stroke:#3b82f6,color:#fff
    style AI fill:#1a1a2e,stroke:#10b981,color:#fff
    style Storage fill:#0d1117,stroke:#f59e0b,color:#fff
```

### 🔄 Request Flow

```mermaid
sequenceDiagram
    participant U as 👤 User
    participant F as 🖥️ Frontend
    participant B as ⚙️ Backend
    participant AI as 🧠 AI Service
    participant DB as 💾 MongoDB

    U->>F: Upload Document
    F->>B: POST /api/documents/upload
    B->>DB: Save document metadata
    B-->>F: Document ID

    U->>F: Click "Analyze"
    F->>B: POST /api/analysis/analyze/:id
    B->>AI: POST /analyze (file)
    AI->>AI: Extract Text (PDF/DOCX/TXT)
    AI->>AI: Gemini AI Analysis
    AI->>AI: Clause Detection
    AI-->>B: Analysis Results
    B->>DB: Save analysis
    B-->>F: Complete Analysis

    U->>F: Ask Question in Chat
    F->>B: POST /api/chat/:id
    B->>AI: POST /chat (question + text)
    AI->>AI: RAG Retrieval + Gemini
    AI-->>B: Answer + Sources
    B->>DB: Save message
    B-->>F: AI Response
```

### 📦 Database Schema

```mermaid
erDiagram
    USERS ||--o{ DOCUMENTS : uploads
    USERS ||--o{ ANALYSIS : owns
    USERS ||--o{ CHAT_MESSAGES : sends
    DOCUMENTS ||--o| ANALYSIS : has
    DOCUMENTS ||--o{ CHAT_MESSAGES : about

    USERS {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role "user | admin"
        number documentsCount
        datetime createdAt
    }

    DOCUMENTS {
        ObjectId _id PK
        ObjectId userId FK
        string fileName
        string originalName
        string fileType "pdf | docx | txt"
        number fileSize
        string filePath
        string[] tags
        string category "contract | agreement | judgment | notice"
        string status "uploaded | processing | analyzed | failed"
        string extractedText
        ObjectId analysisId FK
    }

    ANALYSIS {
        ObjectId _id PK
        ObjectId documentId FK
        string executiveSummary
        string detailedSummary
        string[] keyPoints
        json[] importantDates
        json[] partiesInvolved
        json[] obligations
        json riskAssessment "level · score · details"
        string[] missingClauses
        json[] suspiciousClauses
        json[] clauses "type · content · confidence"
        json caseInfo "title · judges · verdict"
    }

    CHAT_MESSAGES {
        ObjectId _id PK
        ObjectId documentId FK
        ObjectId userId FK
        string role "user | assistant"
        string content
        json[] sources
    }
```

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| **React 19** | UI framework with hooks |
| **Vite 8** | Build tool & dev server |
| **Tailwind CSS 4** | Utility-first styling |
| **Chart.js** | Dashboard visualizations |
| **React Router 7** | Client-side routing |
| **React Dropzone** | Drag-and-drop uploads |
| **Framer Motion** | Animations |
| **Lucide React** | Icon library |
| **Axios** | HTTP client |

### Backend
| Technology | Purpose |
|-----------|---------|
| **Node.js** | Runtime environment |
| **Express 4** | REST API framework |
| **Mongoose 8** | MongoDB ODM |
| **JWT** | Authentication tokens |
| **Multer** | File upload handling |
| **bcryptjs** | Password hashing |
| **Helmet** | Security headers |
| **express-rate-limit** | API rate limiting |

### AI/NLP Microservice
| Technology | Purpose |
|-----------|---------|
| **FastAPI** | Python async API framework |
| **Google Gemini** | Generative AI (document analysis) |
| **LangChain** | LLM orchestration framework |
| **FAISS** | Vector similarity search |
| **PyPDF2 / pdfplumber** | PDF text extraction |
| **python-docx** | DOCX text extraction |
| **Sentence Transformers** | Text embeddings |

### Infrastructure
| Technology | Purpose |
|-----------|---------|
| **MongoDB 7** | Primary database |
| **Docker Compose** | Multi-service orchestration |
| **Nginx** | Production reverse proxy |

---

## 🚀 Quick Start

### Prerequisites

| Requirement | Version |
|------------|---------|
| Node.js | 18+ |
| Python | 3.10+ |
| MongoDB | Running on `localhost:27017` |
| Gemini API Key | Optional (demo mode works without it) |

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/rohanramgopal/Legal_ai.git
cd Legal_ai
```

### 2️⃣ Configure Environment

```bash
cp .env.example .env
# Edit .env → Add your GEMINI_API_KEY (optional)
```

### 3️⃣ Start Backend

```bash
cd backend
npm install
npm run dev
# ✅ Running on http://localhost:5001
```

### 4️⃣ Start Frontend

```bash
cd frontend
npm install
npm run dev
# ✅ Running on http://localhost:5173
```

### 5️⃣ Start AI Microservice *(optional)*

```bash
cd ai-service
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
# ✅ Running on http://localhost:8000
```

### 6️⃣ Open & Test

1. Navigate to **http://localhost:5173**
2. **Register** a new account
3. **Upload** a document from `sample-documents/`
4. Click **"Analyze with AI"**
5. Explore **Summaries**, **Clauses**, **Risk Assessment**
6. Open **AI Chat** to ask questions about your document

---

## 🐳 Docker Deployment

```bash
# Set API key (optional)
export GEMINI_API_KEY=your_key_here

# Build & start all services
docker compose up --build -d

# Services:
# Frontend  → http://localhost:3000
# Backend   → http://localhost:5000
# AI Service → http://localhost:8000
# MongoDB   → localhost:27017
```

```mermaid
graph LR
    subgraph Docker["🐳 Docker Compose"]
        FE[Frontend<br/>:3000 · Nginx]
        BE[Backend<br/>:5000 · Node.js]
        AI_SVC[AI Service<br/>:8000 · FastAPI]
        DB[MongoDB<br/>:27017]
    end

    FE -->|/api/*| BE
    BE --> DB
    BE --> AI_SVC

    style Docker fill:#2496ED15,stroke:#2496ED
```

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/auth/register` | Register new user | ❌ |
| `POST` | `/api/auth/login` | Login → returns JWT | ❌ |
| `GET` | `/api/auth/profile` | Get current user profile | ✅ |
| `PUT` | `/api/auth/profile` | Update profile | ✅ |

### Documents

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/documents/upload` | Upload PDF/DOCX/TXT | ✅ |
| `GET` | `/api/documents` | List user documents | ✅ |
| `GET` | `/api/documents/search?q=` | Full-text search | ✅ |
| `GET` | `/api/documents/:id` | Get document details | ✅ |
| `DELETE` | `/api/documents/:id` | Delete document | ✅ |

### Analysis

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/analysis/analyze/:id` | Trigger AI analysis | ✅ |
| `GET` | `/api/analysis/:id` | Get analysis results | ✅ |
| `GET` | `/api/analysis/stats` | Dashboard statistics | ✅ |

### AI Chat

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/chat/:id` | Ask question about doc | ✅ |
| `GET` | `/api/chat/:id/history` | Get conversation history | ✅ |

---

## 📁 Project Structure

```
Legal_ai/
├── 🖥️ frontend/                 # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/common/   # Layout, Sidebar, TopBar
│   │   ├── contexts/            # AuthContext, ThemeContext
│   │   ├── pages/               # Login, Register, Dashboard, Upload,
│   │   │                        # Documents, DocumentView, Chat, Profile
│   │   ├── services/            # API client (Axios)
│   │   ├── App.jsx              # Routing & providers
│   │   └── index.css            # Design system & Tailwind
│   ├── Dockerfile
│   └── nginx.conf
│
├── ⚙️ backend/                   # Node.js + Express
│   ├── src/
│   │   ├── config/              # Database connection
│   │   ├── controllers/         # Auth, Documents, Analysis, Chat
│   │   ├── middleware/          # JWT auth, Multer upload, Error handler
│   │   ├── models/              # User, Document, Analysis, ChatMessage
│   │   └── routes/              # API route definitions
│   ├── server.js
│   └── Dockerfile
│
├── 🧠 ai-service/               # Python FastAPI
│   ├── app/
│   │   ├── routers/             # analyze, clauses, chat, case
│   │   ├── services/            # text_extractor, document_analyzer,
│   │   │                        # clause_detector, case_summarizer, rag_engine
│   │   ├── models/schemas.py    # Pydantic models
│   │   └── utils/prompts.py     # LLM prompt templates
│   ├── requirements.txt
│   └── Dockerfile
│
├── 📄 sample-documents/          # Test legal documents
│   ├── sample-contract.txt
│   └── sample-judgment.txt
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🎨 Design System

| Element | Light Mode | Dark Mode |
|---------|-----------|-----------|
| Primary | `#1e3a5f` Navy | `#3b82f6` Blue |
| Accent | `#d4a843` Gold | `#e8c869` Light Gold |
| Background | `#f8f9fc` | `#0c0f1a` |
| Surface | `#ffffff` | `#151829` |
| Cards | Glassmorphism + blur | Glassmorphism + dark blur |

**Typography**: Inter + DM Sans (Google Fonts)  
**Icons**: Lucide React  
**Animations**: CSS keyframes + Framer Motion  

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with ❤️ using <strong>React</strong>, <strong>Node.js</strong>, <strong>FastAPI</strong>, and <strong>Google Gemini AI</strong>
  <br/>
  <sub>⚖️ LexiAI — Making Legal Intelligence Accessible</sub>
</p>
