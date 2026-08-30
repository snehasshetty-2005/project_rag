# PROJECT SPECIFICATION: CAMPUSCONNECT AI

## 1. PROJECT NAME

**CampusConnect AI – RAG-Based College Information Chatbot**

---

# 2. PROJECT OBJECTIVE

Build a complete full-stack web application called **CampusConnect AI**.

The application is an AI-powered college information chatbot that answers student questions using information retrieved from official college documents.

The chatbot must use **Retrieval-Augmented Generation (RAG)**.

This must NOT be a simple chatbot that directly sends questions to an LLM.

The system must follow this flow:

**College Documents → Text Extraction → Text Chunking → Embeddings → Vector Database → Similarity Search → Relevant Context → LLM → Final Answer with Sources**

The chatbot must answer questions based only on uploaded college documents.

If relevant information is not available, the chatbot must clearly say:

> "I could not find relevant information about this in the available college documents."

The chatbot must never invent college information.

---

# 3. TARGET USERS

There are two types of users:

## Student

Students can:

* Create an account
* Login
* Ask questions about the college
* View AI-generated answers
* View document sources
* View confidence level
* View previous conversations
* Start a new conversation
* Give feedback on answers

## Admin

Admin can:

* Login to the admin dashboard
* Upload college documents
* View uploaded documents
* Delete documents
* Reprocess documents
* View document processing status
* View chatbot analytics
* View unanswered questions
* View student feedback

---

# 4. TECHNOLOGY STACK

Use the following technology stack.

## Frontend

* React
* Vite
* JavaScript
* Tailwind CSS
* React Router
* Axios

## Backend

* Python
* FastAPI
* Uvicorn

## Database

* MongoDB Atlas

## Vector Database

* ChromaDB

## Authentication

* JWT Authentication
* Password hashing

## RAG and AI

Use:

* Sentence Transformers for embeddings
* ChromaDB for vector search
* OpenAI-compatible LLM API for answer generation

Keep the LLM provider configurable using environment variables.

## PDF Processing

Use Python libraries for:

* PDF text extraction
* Page number tracking
* Text chunking

---

# 5. IMPORTANT DEVELOPMENT RULES

Build the application as a complete working project.

Do not create only a UI.

Every frontend feature must be connected to the backend.

Every button must have real functionality.

Implement proper:

* Loading states
* Error messages
* Input validation
* Authentication
* Protected routes
* Database storage
* API error handling

Use environment variables for:

* Database URI
* JWT secret
* LLM API key

Never hardcode API keys.

Never commit `.env` files.

Create a `.env.example` file instead.

---

# 6. PROJECT FOLDER STRUCTURE

Create the following project structure:

```text
campusconnect-ai/
│
├── frontend/
│   │
│   ├── public/
│   │   └── logo.svg
│   │
│   ├── src/
│   │   │
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   ├── LoadingSpinner.jsx
│   │   │   │   ├── ErrorMessage.jsx
│   │   │   │   └── ProtectedRoute.jsx
│   │   │   │
│   │   │   ├── chat/
│   │   │   │   ├── ChatMessage.jsx
│   │   │   │   ├── ChatInput.jsx
│   │   │   │   ├── ChatSidebar.jsx
│   │   │   │   ├── SourceCard.jsx
│   │   │   │   ├── SuggestedQuestions.jsx
│   │   │   │   ├── ConfidenceBadge.jsx
│   │   │   │   └── FeedbackButtons.jsx
│   │   │   │
│   │   │   └── admin/
│   │   │       ├── DocumentUpload.jsx
│   │   │       ├── DocumentTable.jsx
│   │   │       ├── AnalyticsCard.jsx
│   │   │       └── UnansweredQuestions.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Chat.jsx
│   │   │   ├── ChatHistory.jsx
│   │   │   │
│   │   │   └── admin/
│   │   │       ├── AdminLogin.jsx
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── Documents.jsx
│   │   │       └── Analytics.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── chatService.js
│   │   │   ├── documentService.js
│   │   │   └── analyticsService.js
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── .env.example
│
├── backend/
│   │
│   ├── app/
│   │   │
│   │   ├── main.py
│   │   │
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── chat.py
│   │   │   ├── documents.py
│   │   │   ├── analytics.py
│   │   │   └── feedback.py
│   │   │
│   │   ├── services/
│   │   │   ├── rag_service.py
│   │   │   ├── embedding_service.py
│   │   │   ├── document_service.py
│   │   │   ├── llm_service.py
│   │   │   └── analytics_service.py
│   │   │
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── document.py
│   │   │   ├── chat.py
│   │   │   ├── message.py
│   │   │   ├── feedback.py
│   │   │   └── unanswered_question.py
│   │   │
│   │   ├── database/
│   │   │   ├── mongodb.py
│   │   │   └── vector_db.py
│   │   │
│   │   ├── utils/
│   │   │   ├── pdf_processor.py
│   │   │   ├── text_chunker.py
│   │   │   └── security.py
│   │   │
│   │   └── config.py
│   │
│   ├── requirements.txt
│   └── .env.example
│
├── README.md
├── .gitignore
└── docker-compose.yml (optional)
```

Keep the code modular. Do not put the entire application logic into one file.

---

# 7. DATABASE DESIGN

Use MongoDB.

Create the following collections.

## USERS COLLECTION

```text
users
```

Fields:

```json
{
  "_id": "",
  "name": "",
  "email": "",
  "password_hash": "",
  "role": "student",
  "created_at": "",
  "last_login": ""
}
```

Roles:

```text
student
admin
```

---

## DOCUMENTS COLLECTION

```json
{
  "_id": "",
  "title": "",
  "filename": "",
  "department": "",
  "category": "",
  "uploaded_by": "",
  "uploaded_at": "",
  "total_pages": 0,
  "total_chunks": 0,
  "status": "processing",
  "file_path": ""
}
```

Document status values:

```text
processing
processed
failed
```

---

## CHATS COLLECTION

```json
{
  "_id": "",
  "user_id": "",
  "title": "",
  "created_at": "",
  "updated_at": ""
}
```

---

## MESSAGES COLLECTION

```json
{
  "_id": "",
  "chat_id": "",
  "user_id": "",
  "role": "user",
  "content": "",
  "sources": [],
  "confidence": "",
  "created_at": ""
}
```

Role values:

```text
user
assistant
```

---

## FEEDBACK COLLECTION

```json
{
  "_id": "",
  "message_id": "",
  "user_id": "",
  "rating": "helpful",
  "comment": "",
  "created_at": ""
}
```

Rating values:

```text
helpful
not_helpful
```

---

## UNANSWERED QUESTIONS COLLECTION

```json
{
  "_id": "",
  "question": "",
  "user_id": "",
  "chat_id": "",
  "reason": "",
  "created_at": "",
  "status": "open"
}
```

Status values:

```text
open
reviewed
resolved
```

---

# 8. VECTOR DATABASE DESIGN

Use ChromaDB.

Each stored chunk must include metadata.

Example:

```json
{
  "id": "documentId_page_1_chunk_2",
  "document": "extracted text chunk",
  "metadata": {
    "document_id": "",
    "document_name": "",
    "page_number": 1,
    "department": "",
    "category": ""
  }
}
```

Do not store only the embedding.

Always preserve metadata because it will be required to display sources.

---

# 9. COMPLETE DOCUMENT PROCESSING PIPELINE

When the admin uploads a PDF:

### Step 1

Validate the uploaded file.

Allow:

```text
PDF
```

Initially support PDF properly before adding other document formats.

### Step 2

Save document metadata in MongoDB.

Status:

```text
processing
```

### Step 3

Extract text page by page.

Preserve the page number.

### Step 4

Clean the extracted text.

Remove unnecessary spaces and empty sections.

### Step 5

Split the document into chunks.

Use chunk size and chunk overlap that can be configured.

Example default:

```text
Chunk Size: 800 characters
Chunk Overlap: 150 characters
```

### Step 6

Generate embeddings for every chunk.

### Step 7

Store chunks and embeddings in ChromaDB.

### Step 8

Store metadata including:

* Document name
* Document ID
* Page number
* Department
* Category

### Step 9

Update MongoDB document status:

```text
processed
```

### Step 10

If an error occurs:

```text
failed
```

Store an appropriate error message.

---

# 10. COMPLETE RAG PIPELINE

When a student asks a question:

```text
Student Question
       ↓
Validate Question
       ↓
Generate Question Embedding
       ↓
Search ChromaDB
       ↓
Retrieve Top Relevant Chunks
       ↓
Check Similarity/Relevance
       ↓
High Enough Relevance?
       │
       ├── NO
       │      ↓
       │   Unknown Answer
       │      ↓
       │ Store Unanswered Question
       │
       └── YES
              ↓
       Prepare Relevant Context
              ↓
       Send Context + Question to LLM
              ↓
       Generate Answer
              ↓
       Return Answer + Sources
              ↓
       Store Chat History
```

Retrieve the top 5 relevant chunks by default.

Make this configurable.

---

# 11. HALLUCINATION PREVENTION

This is extremely important.

The LLM system prompt must follow these rules:

1. Answer only from the retrieved context.
2. Do not use outside knowledge for college-specific information.
3. Do not invent facts.
4. If the answer is not present in the context, clearly say that information is not available.
5. Keep answers simple and student-friendly.
6. Mention sources used.

Example system instruction:

```text
You are CampusConnect AI, a college information assistant.

Answer the user's question only using the provided context from official college documents.

Do not make assumptions or invent information.

If the provided context does not contain enough information to answer the question, respond clearly that the information is not available in the current college knowledge base.

Give a concise and helpful answer.
```

---

# 12. CONFIDENCE SYSTEM

Create a confidence system based on retrieval relevance.

Display:

```text
High
Medium
Low
```

Example:

```text
High: Strongly relevant document chunks found
Medium: Some relevant information found
Low: Weak or insufficient information found
```

If relevance is below a configurable threshold:

* Do not generate an unsupported answer.
* Return the unknown information response.
* Store the question in unanswered questions.

Do not show fake confidence percentages unless they are based on an actual calculation.

---

# 13. FRONTEND DESIGN REQUIREMENTS

The design should be modern, clean, professional, and suitable for a college AI application.

Use:

* Responsive design
* Clean spacing
* Rounded cards
* Simple icons
* Accessible typography
* Mobile responsiveness

Do not create an overly complicated design.

---

# 14. HOME PAGE

The home page should contain:

## Navigation

* Logo
* Home
* Features
* Login
* Get Started

## Hero Section

Heading:

> Your AI-Powered College Information Assistant

Subheading:

> Ask questions and get answers directly from official college documents.

Button:

> Start Asking Questions

## Features Section

Display:

* AI-Powered Answers
* Verified Document Sources
* Smart Semantic Search
* Conversation History
* Secure Knowledge Base

---

# 15. LOGIN PAGE

Fields:

* Email
* Password

Buttons:

* Login
* Create Account

Show validation errors.

Show loading state during login.

---

# 16. SIGNUP PAGE

Fields:

* Name
* Email
* Password
* Confirm Password

Validate:

* Valid email
* Minimum password length
* Password confirmation

After successful signup:

Redirect to the chatbot.

---

# 17. STUDENT CHAT PAGE

This is the main page.

Layout:

```text
----------------------------------------------------
| Sidebar              | Main Chat Area             |
|                      |                            |
| + New Chat           | CampusConnect AI           |
|                      |                            |
| Chat 1               | User Question              |
| Chat 2               |                            |
| Chat 3               | AI Answer                  |
|                      |                            |
|                      | Sources                    |
|                      | Confidence                 |
|                      | 👍 👎                      |
|                      |                            |
|                      | Input Box                  |
----------------------------------------------------
```

---

# 18. CHAT FEATURES

The student can:

* Ask questions
* Press Enter to send
* Click Send button
* Start a new chat
* View old chats
* Open previous conversations
* Delete a conversation

During answer generation:

Show:

```text
Searching college documents...
```

Then:

```text
Generating answer...
```

---

# 19. SOURCE DISPLAY

Below every AI answer, display source cards.

Example:

```text
📄 Academic Calendar 2026

Page: 4

Department: Administration
```

The source display must come from the actual retrieved metadata.

Do not generate fake source information.

---

# 20. SUGGESTED QUESTIONS

When there is no active conversation, show suggested questions.

Examples:

* What courses are available?
* What are the library timings?
* How can I apply for a scholarship?
* What are the hostel facilities?
* When are the semester examinations?
* What placement opportunities are available?

When the user clicks a question, automatically send it to the chatbot.

---

# 21. FEEDBACK FEATURE

Below every AI response:

```text
👍 Helpful

👎 Not Helpful
```

When the user clicks:

* Save feedback to MongoDB.
* Prevent duplicate feedback for the same answer.
* Optionally allow a short comment for negative feedback.

---

# 22. UNIQUE FEATURE: SMART UNANSWERED QUESTION SYSTEM

This is one of the important advanced features.

If the chatbot cannot find relevant information:

1. Return an honest unknown-answer response.
2. Save the question in MongoDB.
3. Mark it as:

```text
open
```

Admin can view all unanswered questions.

Example:

```text
Unanswered Questions

Question:
What are the college bus timings?

Asked On:
10 August 2026

Status:
Open
```

This feature allows the college administrator to identify missing information.

After uploading relevant documents, future students may receive answers.

This makes the system feel like an evolving college knowledge base.

---

# 23. ADMIN DASHBOARD

Create an admin dashboard.

Display cards:

```text
Total Users

Total Documents

Processed Documents

Total Questions Asked

Unanswered Questions

Helpful Answer Percentage
```

Below the cards, show:

* Recently uploaded documents
* Most frequently asked questions
* Low-confidence searches
* Recent unanswered questions
* Recent negative feedback

---

# 24. DOCUMENT MANAGEMENT PAGE

Admin can:

* Upload PDF
* Enter document title
* Select department
* Select category
* View upload progress
* View processing status
* Delete documents
* Reprocess documents

Document table columns:

```text
Document Name
Department
Category
Upload Date
Chunks
Status
Actions
```

Actions:

```text
View
Reprocess
Delete
```

---

# 25. DEPARTMENT-WISE KNOWLEDGE BASE

When uploading a document, allow the admin to assign a department.

Example departments:

```text
Administration
Computer Science
Mechanical
Civil
Electronics
Library
Hostel
Placement Cell
Examination Cell
General
```

When searching documents, optionally filter based on department.

However, if no department filter is selected, search across all available documents.

---

# 26. DOCUMENT CATEGORIES

Support categories such as:

```text
Admissions
Academics
Examinations
Fees
Scholarships
Hostel
Library
Placements
Events
Policies
General
```

---

# 27. ADMIN ANALYTICS PAGE

Display:

## Overview

* Total questions
* Answered questions
* Unanswered questions
* Total documents

## Popular Questions

Show frequently asked questions.

## Unanswered Questions

Show questions that require more knowledge.

## Feedback

Show:

* Helpful responses
* Not helpful responses

## Knowledge Gap Analysis

This is an advanced feature.

Identify common unanswered topics.

Example:

```text
Transport Information
15 unanswered questions

Sports Facilities
8 unanswered questions

Hostel Rules
5 unanswered questions
```

This helps the admin understand which documents need to be added.

---

# 28. BACKEND API DESIGN

## Authentication APIs

```text
POST /api/auth/register
POST /api/auth/login
GET /api/auth/me
```

---

## Chat APIs

```text
POST /api/chat
POST /api/chat/new
GET /api/chat
GET /api/chat/{chat_id}
DELETE /api/chat/{chat_id}
```

---

## Document APIs

```text
POST /api/documents/upload
GET /api/documents
GET /api/documents/{document_id}
DELETE /api/documents/{document_id}
POST /api/documents/{document_id}/reprocess
```

---

## Feedback APIs

```text
POST /api/feedback
GET /api/feedback
```

---

## Analytics APIs

```text
GET /api/analytics/overview
GET /api/analytics/popular-questions
GET /api/analytics/unanswered-questions
GET /api/analytics/feedback
GET /api/analytics/knowledge-gaps
```

---

# 29. API RESPONSE FORMAT

Use consistent API responses.

Success:

```json
{
  "success": true,
  "message": "Request successful",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "An error occurred",
  "detail": ""
}
```

---

# 30. CHAT API RESPONSE

The chat API should return:

```json
{
  "success": true,
  "data": {
    "answer": "The library is open from ...",
    "confidence": "high",
    "sources": [
      {
        "document_id": "",
        "document_name": "Library Rules.pdf",
        "page_number": 2,
        "department": "Library"
      }
    ],
    "chat_id": ""
  }
}
```

---

# 31. SECURITY REQUIREMENTS

Implement:

* Password hashing
* JWT authentication
* Protected backend routes
* Admin authorization
* Input validation
* File type validation
* File size validation
* Environment variables
* CORS configuration

Never expose:

* API keys
* Database passwords
* JWT secrets

---

# 32. ERROR HANDLING

Handle:

* Invalid login
* Duplicate email
* Invalid token
* Expired token
* Invalid file
* Empty PDF
* PDF processing error
* Vector database error
* Database connection error
* LLM API failure
* Network error

Always show user-friendly error messages.

---

# 33. LOADING STATES

Implement loading states for:

* Login
* Signup
* Document upload
* Document processing
* Chat answer generation
* Data fetching

Do not leave the user without feedback while processing.

---

# 34. DEVELOPMENT ORDER

Build the project in this exact order.

## PHASE 1: SETUP

Create:

* Frontend
* Backend
* Folder structure
* Git repository
* Environment variable configuration

Do not implement advanced features yet.

---

## PHASE 2: AUTHENTICATION

Implement:

* Student registration
* Login
* JWT authentication
* Protected frontend routes
* Admin role support

Test authentication completely.

---

## PHASE 3: DATABASE

Connect MongoDB.

Implement collections:

* Users
* Documents
* Chats
* Messages
* Feedback
* Unanswered Questions

Test database operations.

---

## PHASE 4: ADMIN DOCUMENT MANAGEMENT

Implement:

* PDF upload
* Document listing
* Document deletion

Initially ensure basic CRUD works.

---

## PHASE 5: DOCUMENT PROCESSING

Implement:

```text
PDF
↓
Extract Text
↓
Page Tracking
↓
Chunk Text
↓
Generate Embeddings
↓
Store in ChromaDB
```

Test with a small PDF first.

---

## PHASE 6: RAG PIPELINE

Implement:

```text
Question
↓
Embedding
↓
ChromaDB Search
↓
Retrieve Relevant Chunks
↓
LLM
↓
Answer
```

Test that the answer is based on uploaded documents.

---

## PHASE 7: SOURCE CITATIONS

Add:

* Document name
* Page number
* Department

Verify sources are correct.

---

## PHASE 8: CHAT HISTORY

Implement:

* New chat
* Save messages
* Retrieve conversations
* Delete conversations

---

## PHASE 9: CONFIDENCE AND UNKNOWN QUESTIONS

Implement:

* Relevance threshold
* High/Medium/Low confidence
* Unknown question handling
* Store unanswered questions

---

## PHASE 10: FEEDBACK

Implement:

* Helpful
* Not Helpful
* Optional feedback comment

---

## PHASE 11: ANALYTICS

Implement:

* Dashboard
* Popular questions
* Unanswered questions
* Knowledge gap analysis
* Feedback statistics

---

## PHASE 12: UI IMPROVEMENT

Improve:

* Mobile responsiveness
* Loading states
* Error messages
* Empty states
* Overall UI

---

# 35. BONUS FEATURES

Implement these only after the core system works.

Priority order:

## Bonus 1

Department-wise knowledge base.

## Bonus 2

Confidence levels.

## Bonus 3

Smart unanswered question dashboard.

## Bonus 4

Knowledge gap analytics.

## Bonus 5

Suggested questions.

## Bonus 6

Multilingual support.

## Bonus 7

Voice input.

Do not implement bonus features if they break the core RAG functionality.

---

# 36. TESTING REQUIREMENTS

Test the following scenarios.

## Authentication

* Valid signup
* Duplicate email
* Valid login
* Invalid password
* Protected route access

## Documents

* Valid PDF
* Invalid file
* Empty PDF
* Large PDF
* Delete document
* Reprocess document

## Chatbot

Test questions that exist in documents.

Example:

> What are the library timings?

The chatbot should provide an answer with a source.

Test questions not available in documents.

Example:

> What is the weather tomorrow?

The chatbot should say that information is not available in the college knowledge base.

Do not allow hallucinated answers.

---

# 37. README REQUIREMENTS

Create a complete README containing:

```text
Project Name

Problem Statement

Project Objective

Features

Technology Stack

System Architecture

RAG Pipeline

Installation Instructions

Environment Variables

API Documentation

Folder Structure

Screenshots

Deployment Links
```

---

# 38. DEPLOYMENT

Prepare the project for deployment.

Recommended setup:

```text
GitHub
│
├── Frontend → Vercel
│
└── Backend → Render
                    │
                    ├── MongoDB Atlas
                    │
                    └── Vector Database Storage
```

Ensure environment variables can be configured during deployment.

---

# 39. FINAL PROJECT QUALITY REQUIREMENTS

The final application must:

* Be fully functional
* Have a working frontend
* Have a working backend
* Use a real database
* Have authentication
* Have document upload
* Have a working RAG pipeline
* Use vector similarity search
* Generate answers using retrieved context
* Display real document sources
* Handle unknown questions correctly
* Store chat history
* Have admin functionality
* Be responsive
* Be deployable
* Have clean code
* Have a complete README

---

# 40. MOST IMPORTANT PROJECT RULE

The main purpose of this application is to demonstrate a real RAG system.

The following must work correctly:

```text
Upload College PDF
        ↓
Extract Information
        ↓
Create Text Chunks
        ↓
Generate Embeddings
        ↓
Store in Vector Database
        ↓
Student Asks Question
        ↓
Search Relevant Document Chunks
        ↓
Send Retrieved Context to LLM
        ↓
Generate Answer Based Only on Context
        ↓
Show Answer + Real Sources
```

Do not replace this process with a direct LLM chatbot.

The RAG pipeline is the core functionality of the project.
