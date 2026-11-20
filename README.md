# SMART LOST & FOUND PLATFORM
## Autonomous AI Vision & Geospatial Recovery System

[![Python](https://img.shields.io/badge/Python-3.14-blue.svg)](https://python.org)
[![Django](https://img.shields.io/badge/Django-6.1-green.svg)](https://djangoproject.com)
[![DRF](https://img.shields.io/badge/DRF-SimpleJWT-red.svg)](https://www.django-rest-framework.org)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev)
[![AI](https://img.shields.io/badge/AI-OpenAI%20CLIP-purple.svg)](https://openai.com)
[![MySQL](https://img.shields.io/badge/Database-MySQL%208.4-orange.svg)](https://mysql.com)

A production-quality web platform designed to reunite lost belongings with their rightful owners using **OpenAI CLIP neural visual similarity embeddings** and **Haversine geospatial radius filtering**. Built for universities, colleges, corporate parks, transit hubs, and airports.

---

## Key Features & Capabilities

### 1. OpenAI CLIP Neural Similarity Engine
- Generates 512-dimensional vector embeddings directly from uploaded photos.
- Computes cosine similarity between image vectors, detecting identical items across angles, lighting, and environments.
- Caches embeddings in binary database fields for high-performance zero-recompute querying.
- Multi-factor explainable match formula:
  - **Image Cosine Similarity:** 60%
  - **Category Classification:** 15%
  - **Color Match:** 10%
  - **Semantic Description:** 10%
  - **Haversine Distance Proximity:** 5%

### 2. Location-Based Search & Interactive Leaflet Maps
- Mathematical great-circle distance algorithm calculates exact proximity in kilometers.
- Interactive OpenStreetMap integration with custom markers (Red = Lost, Green = Found).
- Dynamic radius slider (5 to 50 km) and HTML5 GPS geo-location discovery.

### 3. Confidential Ownership Verification System
- Protects private identifying data (serial numbers, internal bag contents, lock screen hints) from public exposure.
- Claimant submits encrypted proof details and invoice/pre-loss photographs.
- Multi-stage claim status lifecycle (`pending` -> `under_review` -> `approved` / `rejected`).
- Approving a claim automatically updates both items to `resolved`.

### 4. Enterprise JWT Authentication & RBAC
- JWT access and refresh tokens with automatic token rotation and blacklist protection.
- PBKDF2 password hashing.
- Role-based authorization (`user` vs `admin`).

### 5. Administrator Control Center
- Aggregated metrics dashboard (Users, Reports, Claims, AI Matches).
- Dispute resolution interface and sensitive proof examination.
- User management and privilege administration.

### 6. Modern SaaS Design System
- Light and Dark mode toggle with persistent preferences.
- Color palette: Primary `#173B65`, Secondary `#2563EB`, Accent `#14B8A6`, Background `#F5F7FB`, Surface `#FFFFFF`, Text `#172033`.
- 16 fully functional React pages with loading skeletons and responsive layouts.

---

## Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, React Router v6, Axios, Lucide React, Leaflet, React-Leaflet, Vite |
| **Backend** | Python 3.14, Django 6.1, Django REST Framework, SimpleJWT, WhiteNoise |
| **AI / Machine Learning** | OpenAI CLIP (`openai/clip-vit-base-patch32`), PyTorch, Transformers, NumPy, SciPy |
| **Database** | MySQL 8.4 Relational Database with utf8mb4 encoding |
| **Geospatial** | Haversine Formula, OpenStreetMap, Leaflet JS |

---

## Installation & Setup Guide

### Prerequisites
- Python 3.10+ (Python 3.14 recommended)
- Node.js 18+ (Node 24 recommended)
- MySQL Server 8.0+

### 1. Database Configuration
Ensure MySQL is running and create the database:
```sql
CREATE DATABASE lost_and_found CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend Setup
1. Open a terminal in `backend/`:
   ```bash
   cd backend
   pip install -r ../requirements.txt
   ```
2. Configure `.env` in the root directory (see `.env.example`).
3. Run migrations:
   ```bash
   python manage.py migrate
   ```
4. Start the Django API server:
   ```bash
   python manage.py runserver 8000
   ```
   Backend will be accessible at: `http://127.0.0.1:8000/`

### 3. Frontend Setup
1. Open a separate terminal in `frontend/`:
   ```bash
   cd frontend
   npm install
   ```
2. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   Frontend will be accessible at: `http://localhost:3000/` (or `http://localhost:5173/`)

---

## Demo Credentials

- **Administrator:**
  - Email: `admin@lostfound.com`
  - Password: `AdminPassword123!`
  - Portal Access: `http://localhost:3000/admin`

---

## Running the Automated Test Suite

Run the 9-stage end-to-end integration test runner:
```bash
cd backend
python tests_lostfound.py
```
This tests user registration, JWT generation, lost/found reporting, Haversine geospatial radius search, AI CLIP embeddings, in-app notifications, ownership claims, and admin resolution.

---

## Documentation Index

- [PROJECT_STATUS.md](file:///c:/website/PROJECT_STATUS.md) - System architecture and module completion status.
- [API_DOCUMENTATION.md](file:///c:/website/API_DOCUMENTATION.md) - REST API endpoint specification.
- [DATABASE_ERD.md](file:///c:/website/DATABASE_ERD.md) - MySQL Entity-Relationship schema diagram.
- [TESTING.md](file:///c:/website/TESTING.md) - Test suite details and test cases.
