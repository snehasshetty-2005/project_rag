# CampusConnect AI – RAG-Based College Information Chatbot

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61DAFB.svg?style=flat&logo=react)](https://reactjs.org)
[![ChromaDB](https://img.shields.io/badge/VectorDB-ChromaDB-blueviolet.svg?style=flat)](https://www.trychroma.com)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248.svg?style=flat&logo=mongodb)](https://www.mongodb.com)
[![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC.svg?style=flat&logo=tailwind-css)](https://tailwindcss.com)

> **CampusConnect AI** is a full-stack, enterprise-grade **Retrieval-Augmented Generation (RAG)** college information platform that answers student inquiries strictly using verified facts retrieved from official college documents.

---

## 📌 Problem Statement

College students frequently struggle to find accurate, up-to-date information buried inside lengthy PDF circulars, academic handbooks, examination schedules, hostel guidelines, and placement brochures. 

Public, generic AI chatbots (like standard ChatGPT) hallucinate dates, rules, eligibility criteria, and fee structures because they lack university-specific ground truth. 

**CampusConnect AI** eliminates hallucinations by grounding every answer in official college documents with **real page numbers, department tags, confidence scores, and source citation cards**.

---

## 🎯 Project Objectives

1. **Zero Hallucinations:** Answers are strictly synthesized from retrieved context chunks. If information is not in the documents, the system honestly states:
   > *"I could not find relevant information about this in the available college documents."*
2. **Transparent Source Citations:** Every response displays the document title, exact page number, and department.
3. **Evolving Knowledge Base:** Student inquiries that fail semantic relevance are automatically routed to an **Admin Unanswered Questions Queue** and **Knowledge Gap Analysis Engine** so college staff can upload the missing documents.
4. **Role-Based Access Control:** Separate protected workspaces for Students (Chat, History, Feedback) and Administrators (PDF Upload & Reprocess, Analytics, Gap Analysis).

---

## 🚀 System Architecture & Flow

```
                               ┌────────────────────────────────────────┐
                               │        Official College PDFs           │
                               │  (Academic Handbook, Hostel Rules,...) │
                               └──────────────────┬─────────────────────┘
                                                  │
                                                  ▼
                               ┌────────────────────────────────────────┐
                               │  PDF Processing & Text Extraction      │
                               │  • Page Number Tracking & Cleaning     │
                               └──────────────────┬─────────────────────┘
                                                  │
                                                  ▼
                               ┌────────────────────────────────────────┐
                               │  Recursive Text Chunking               │
                               │  • 800-char chunks with 150 overlap    │
                               └──────────────────┬─────────────────────┘
                                                  │
                                                  ▼
                               ┌────────────────────────────────────────┐
                               │  Vector Embedding Generation           │
                               │  • Sentence-Transformers / MiniLM-L6   │
                               └──────────────────┬─────────────────────┘
                                                  │
                                                  ▼
                               ┌────────────────────────────────────────┐
                               │  ChromaDB Vector Store                 │
                               │  • Metadata: doc_id, page, department  │
                               └──────────────────┬─────────────────────┘
                                                  │
   ┌──────────────────────┐                       │
   │  Student Question    │                       │
   │  "Hostel Curfew?"    ├───────────────┐       │
   └──────────────────────┘               ▼       ▼
                               ┌────────────────────────────────────────┐
                               │  Semantic Similarity Search            │
                               │  • Cosine / L2 distance query          │
                               │  • Optional Department Filter          │
                               └──────────────────┬─────────────────────┘
                                                  │
                                                  ▼
                               ┌────────────────────────────────────────┐
                               │  Confidence & Relevance Evaluation     │
                               └───────┬────────────────────────┬───────┘
                                       │                        │
                    Similarity < 0.45  │                        │  Similarity >= 0.45
                                       ▼                        ▼
               ┌───────────────────────────────┐    ┌──────────────────────────┐
               │ Return Honest Unknown Answer  │    │ Prepare Context & Query  │
               │ Log to Unanswered Questions   │    └────────────┬─────────────┘
               └───────────────────────────────┘                 │
                                                                 ▼
                                                    ┌──────────────────────────┐
                                                    │ LLM Response Generator   │
                                                    │ • Anti-Hallucination     │
                                                    │   System Prompt          │
                                                    └────────────┬─────────────┘
                                                                 │
                                                                 ▼
                                                    ┌──────────────────────────┐
                                                    │ Verified Answer          │
                                                    │ + Source Cards           │
                                                    │ + High Confidence Badge  │
                                                    └──────────────────────────┘
```

---

## 💻 Technology Stack

| Layer | Technologies Used |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React |
| **Backend** | Python 3.12, FastAPI, Uvicorn, Pydantic v2, HTTPX, ReportLab |
| **Vector Database** | ChromaDB (Persistent Disk Storage) |
| **Relational / Doc DB** | MongoDB Atlas / Local MongoDB with Motor (Async Driver) |
| **Embeddings & NLP** | Sentence-Transformers (`all-MiniLM-L6-v2`), PyPDF |
| **Authentication** | JWT (JSON Web Tokens), BCrypt Password Hashing |
| **Containerization** | Docker, Docker Compose, Nginx |

---

## 📂 Project Structure

```text
campusconnect-ai/
├── frontend/
│   ├── public/
│   │   └── logo.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   ├── LoadingSpinner.jsx
│   │   │   │   ├── ErrorMessage.jsx
│   │   │   │   └── ProtectedRoute.jsx
│   │   │   ├── chat/
│   │   │   │   ├── ChatMessage.jsx
│   │   │   │   ├── ChatInput.jsx
│   │   │   │   ├── ChatSidebar.jsx
│   │   │   │   ├── SourceCard.jsx
│   │   │   │   ├── SuggestedQuestions.jsx
│   │   │   │   ├── ConfidenceBadge.jsx
│   │   │   │   └── FeedbackButtons.jsx
│   │   │   └── admin/
│   │   │       ├── DocumentUpload.jsx
│   │   │       ├── DocumentTable.jsx
│   │   │       ├── AnalyticsCard.jsx
│   │   │       └── UnansweredQuestions.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Chat.jsx
│   │   │   ├── ChatHistory.jsx
│   │   │   └── admin/
│   │   │       ├── AdminLogin.jsx
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── Documents.jsx
│   │   │       └── Analytics.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── chatService.js
│   │   │   ├── documentService.js
│   │   │   └── analyticsService.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── .env.example
│
├── backend/
│   ├── app/
│   │   ├── database/
│   │   │   ├── mongodb.py
│   │   │   └── vector_db.py
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── document.py
│   │   │   ├── chat.py
│   │   │   ├── message.py
│   │   │   ├── feedback.py
│   │   │   └── unanswered_question.py
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── chat.py
│   │   │   ├── documents.py
│   │   │   ├── analytics.py
│   │   │   └── feedback.py
│   │   ├── services/
│   │   │   ├── rag_service.py
│   │   │   ├── embedding_service.py
│   │   │   ├── document_service.py
│   │   │   ├── llm_service.py
│   │   │   └── analytics_service.py
│   │   ├── utils/
│   │   │   ├── pdf_processor.py
│   │   │   ├── text_chunker.py
│   │   │   └── security.py
│   │   ├── config.py
│   │   └── main.py
│   ├── sample_docs/
│   ├── generate_sample_docs.py
│   ├── seed_data.py
│   ├── requirements.txt
│   └── .env.example
│
├── README.md
├── .gitignore
└── docker-compose.yml
```

---

## 🛠️ Step-by-Step Local Installation Guide

### Prerequisites
- **Python 3.10+** (Tested on Python 3.12)
- **Node.js 18+** & **npm**
- **MongoDB** (Local instance or free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster)

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/yourusername/campusconnect-ai.git
cd campusconnect-ai
```

---

### Step 2: Set Up Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create and activate a Python virtual environment:
   ```bash
   # On Windows:
   python -m venv venv
   .\venv\Scripts\activate

   # On macOS / Linux:
   python3 -m venv venv
   source venv/bin/activate
   ```

3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Configure environment variables:
   ```bash
   # Copy example env
   copy .env.example .env     # On Windows
   # or: cp .env.example .env  # On Linux/macOS
   ```
   Edit `.env` to set your MongoDB connection string (or leave default `mongodb://localhost:27017`) and optional OpenAI-compatible LLM key:
   ```ini
   MONGODB_URI=mongodb://localhost:27017
   DATABASE_NAME=campusconnect_db
   JWT_SECRET=super-secret-jwt-key-for-campusconnect-ai-2026

   # LLM Provider (openai, groq, openrouter, ollama)
   LLM_PROVIDER=openai
   LLM_API_KEY=your_openai_api_key_here
   LLM_MODEL=gpt-4o-mini
   ```
   *(Note: If no LLM API key is provided, the backend operates in smart local synthesis fallback mode so you can test RAG retrieval offline).*

5. Generate Sample College PDFs & Seed the Database:
   ```bash
   python seed_data.py
   ```
   *This automatically generates 4 official university handbooks (Academic Regulations, Hostel Guidelines, Scholarships Policy, Placement Cell Brochure), indexes them into ChromaDB, and creates default accounts.*

6. Start the FastAPI backend server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   API Docs will be live at: **http://localhost:8000/docs**

---

### Step 3: Set Up Frontend

1. In a new terminal, navigate to `frontend`:
   ```bash
   cd frontend
   ```

2. Install Node dependencies:
   ```bash
   npm install
   ```

3. Configure frontend environment (optional):
   ```bash
   copy .env.example .env
   ```

4. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Open your browser at: **http://localhost:5173**

---

## 🔑 Default Test Accounts (Created via `seed_data.py`)

| Role | Email | Password | Permissions |
|---|---|---|---|
| **Administrator** | `admin@campusconnect.edu` | `Admin@12345` | PDF Upload, Reprocessing, Unanswered Questions, Analytics |
| **Demo Student** | `student@campusconnect.edu` | `Student@12345` | Chat Assistant, History, Feedback |

*(You can also click the quick **"Demo Student"** or **"Demo Admin"** autofill buttons on the login screen).*

---

## 🧪 Testing the RAG System

### 1. Test In-Knowledge Questions (Supported by Documents)
Ask the chatbot:
- *"What are the library timings and book borrowing rules?"*
  - **Expected:** Returns Monday-Friday 8am-10pm, 4 books for 14 days, with **Source: Academic Regulations & Calendar 2026 (Page 3)** and **High Confidence**.
- *"What are the curfew timings for boys and girls hostels?"*
  - **Expected:** Returns 9:30 PM on weekdays, 10:30 PM on weekends, with **Source: Hostel Rules & Campus Facilities (Page 1)**.
- *"How can I apply for a merit scholarship and what is the fee waiver for CGPA above 9.5?"*
  - **Expected:** Returns Category A 100% waiver, deadline September 15, with **Source: Scholarships Policy (Page 1 & 2)**.
- *"What was the highest international package in campus placements?"*
  - **Expected:** Returns ₹54.0 LPA with **Source: Training & Placement Cell Handbook (Page 1)**.

### 2. Test Out-of-Knowledge Questions (Zero Hallucinations)
Ask the chatbot:
- *"What are the college bus routes and morning pickup timings?"*
  - **Expected:** *"I could not find relevant information about this in the available college documents."*
  - Automatically logged to the **Admin Unanswered Questions Queue** under the topic **"Transportation & Parking"**.

---

## 📡 API Reference

### 🔐 Authentication
- `POST /api/auth/register` - Create student or admin account
- `POST /api/auth/login` - Authenticate user & return JWT token
- `GET /api/auth/me` - Fetch authenticated user profile

### 💬 Chat & RAG
- `POST /api/chat` - Submit question, query ChromaDB, synthesize answer & sources
- `POST /api/chat/new` - Initialize a new conversation thread
- `GET /api/chat` - List all past chat sessions for user
- `GET /api/chat/{chat_id}` - Retrieve message history
- `DELETE /api/chat/{chat_id}` - Delete chat session

### 📄 Documents (Admin Only)
- `POST /api/documents/upload` - Upload PDF with department & category
- `GET /api/documents` - List all indexed documents & chunk counts
- `POST /api/documents/{id}/reprocess` - Re-extract text & re-embed into ChromaDB
- `DELETE /api/documents/{id}` - Delete document & vector embeddings

### 📊 Analytics & Feedback
- `GET /api/analytics/overview` - KPI metrics (Users, Docs, Questions, Satisfaction)
- `GET /api/analytics/knowledge-gaps` - Clustered missing topics
- `GET /api/analytics/unanswered-questions` - Queue of unanswered inquiries
- `PATCH /api/analytics/unanswered-questions/{id}` - Update status (`open` -> `reviewed` -> `resolved`)
- `POST /api/feedback` - Submit helpful/not helpful rating & comment

---

## 🐳 Running with Docker Compose

To launch the full stack (MongoDB, FastAPI Backend, React Frontend) in one command:

```bash
docker-compose up --build
```
- Frontend: **http://localhost:3000**
- Backend: **http://localhost:8000**

---

## 🛡️ License

This project is licensed under the MIT License.
