# AI-Assisted Multi-Subject Online Learning Platform

[![Live Demo](https://img.shields.io/badge/Live_Demo-Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://learning-support-web.onrender.com/)
[![Vue.js](https://img.shields.io/badge/Frontend-Vue.js_3-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white)](https://vuejs.org/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js_%26_Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB_Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Google Gemini](https://img.shields.io/badge/AI-Google_Gemini_API-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

A full-stack interactive web coding and self-paced IT learning platform that combines structured modular tutorials, zero-setup browser code sandboxing, persistent learning analytics, and Socratic AI mentorship powered by **Google Gemini**.

> **Academic Context:** Final Year Undergraduate Project — BSc (Hons) Computing & Mathematical Sciences, University of Greenwich (Alliance with FPT Education) | **Author:** Vo Tuan Anh (`001405964`)

---

## Live Deployment

* **Web Application:** [https://learning-support-web.onrender.com/](https://learning-support-web.onrender.com/)
* **Repository:** [https://github.com/VoTuanAnh2509/learning-support-platform](https://github.com/VoTuanAnh2509/learning-support-platform)

---

## Problem Statement & Pedagogical Design

Existing online programming platforms typically force learners into a trade-off:
* **Stateless Sandboxes (e.g., W3Schools):** Offer instant browser execution without local IDE setup, but lack persistent progress tracking or diagnostic debugging hints.
* **Rule-Based Interactive Platforms (e.g., Codecademy):** Track progression, but rely on rigid regex/AST assertions that can reject valid alternative code.
* **Video-Centric MOOCs (e.g., Coursera):** Provide rich conceptual lectures, but require frequent context-switching to external local IDEs (increasing split-attention cognitive load).
* **Unconstrained LLMs (e.g., raw ChatGPT):** Often dump complete copy-paste solutions rather than scaffolding independent problem-solving.

This platform integrates all four capabilities into a unified **Three-Zone Learning Workspace** grounded in **Cognitive Load Theory**, **Vygotsky's Zone of Proximal Development (ZPD)**, and **Feedback Intervention Theory**.

---

## Key Features

### Learner Workspace
* **Three-Zone Interactive Workspace (`LearnCourseView.vue`):** Co-locates a collapsible syllabus sidebar, tabbed lesson panels (Theory, Video Lecture, Practice Quiz), and a contextual AI chat widget to minimize split-attention load.
* **Opaque-Origin Live Code Sandbox (`LessonTheoryTab.vue`):** Split-pane HTML/CSS/JavaScript editor wired to an isolated `<iframe :srcdoc="..." sandbox="allow-scripts">` (omitting `allow-same-origin` to block DOM and `sessionStorage` access).
* **Quiz-Gated Progression (`useCourseLearning.js`):** Multiple-choice formative assessments with instant scoring, idempotent completion logging, and an aggregated Final Course Review.
* **Four Context-Aware Gemini AI Modules (`aiController.js`):**
  1. **Contextual Lesson Chatbot:** Answers conceptual questions anchored to the active lesson.
  2. **Socratic Sandbox Code Review:** Analyzes user-written code and delivers gentle debugging hints and best-practice tips without spoiling the full solution.
  3. **Weekly Study Reflections:** Synthesizes recent quiz and completion telemetry into strengths, growth areas, and next steps.
  4. **Personalized Course Recommendations:** Suggests next courses grounded in published MongoDB curricula and detected weak areas.
* **Analytics & Portability (`ProfileView.vue`):** Interactive `Chart.js` study-time visualizations, lesson bookmarks, preset avatars, JSON data export, and course progress resets.

### Instructor & Administrator Console
* **Rich-Text Curriculum Authoring (`AdminCourses.vue` & `LessonEditorModal.vue`):** Embedded **Quill WYSIWYG** editor enabling instructors to create and organize courses, modules, lessons, code examples, and quizzes without editing raw HTML or database records.
* **Three-Tier RBAC Governance (`AdminUsers.vue`):** Role hierarchy (`Learner` $\rightarrow$ `Instructor` $\rightarrow$ `Administrator`) with live database role re-verification, role-targeted announcements, and cascading multi-collection account deletion.
* **Runtime System Controls & Telemetry (`AdminAnalytics.vue` & `AdminSettings.vue`):** 7-day MongoDB aggregation charts for learning events and Gemini API interactions, plus live switches for registration, maintenance mode, AI availability, and active Gemini model selection without redeploying.

---

## System Architecture

```text
┌───────────────────────────┐      HTTPS / REST + JWT      ┌──────────────────────────────┐
│   Tier 1: Presentation    │ ◄──────────────────────────► │   Tier 2: Application & API  │
│   Vue.js 3 SPA (Vite)     │     (sessionStorage token)   │   Node.js & Express Server   │
│  • Vue Router RBAC Guards │                              │  • 6 Domain Controllers      │
│  • Opaque iframe Sandbox  │                              │  • Live DB RBAC & IDOR Guard │
│  • Chart.js & QuillEditor │                              │  • Passport OAuth & bcrypt   │
└───────────────────────────┘                              └──────────────┬───────────────┘
                                                                          │
                                                    ┌─────────────────────┴─────────────────────┐
                                                    ▼                                           ▼
                                    ┌───────────────────────────────┐           ┌───────────────────────────────┐
                                    │     Tier 3: Persistence       │           │   Tier 4: External AI & Auth  │
                                    │   MongoDB Atlas (Mongoose)    │           │  • Google Gemini API          │
                                    │  • Embedded: Course → Lesson  │           │    (4-Model Failover Chain)   │
                                    │  • Referenced: User, Progress,│           │  • OAuth 2.0 (Google/FB/Git)  │
                                    │    Submissions & AI Logs      │           │  • Nodemailer Password Reset  │
                                    └───────────────────────────────┘           └───────────────────────────────┘
```

### Security Highlights
* **Opaque-Origin Sandboxing:** User-authored scripts run inside `<iframe sandbox="allow-scripts">` without `allow-same-origin`, preventing XSS access to parent DOM elements or `sessionStorage` tokens.
* **Defense-in-Depth RBAC:** Frontend `beforeEnter` route guards pair with backend middleware (`authMiddleware.js`) that re-queries MongoDB (`User.findById`) on every protected request so revoked privileges take effect immediately.
* **IDOR & Mass-Assignment Protection:** Enforces object-level ownership (`requireOwnAccount`) and an explicit 8-field allowlist on profile updates.
* **Cryptographic Password Recovery:** Generates 32-byte random reset tokens, stores only SHA-256 digests in MongoDB with a 15-minute expiration, and rolls back state if email dispatch fails.
* **Resilient AI Failover:** Automatically cycles across `gemini-3.5-flash`, `gemini-2.5-flash`, `gemini-2.5-flash-lite`, and `gemini-2.0-flash` on `429`/`503` errors with deterministic JSON fallbacks.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Vue.js 3 (Composition API), Vite, Vue Router, Axios, Chart.js (`vue-chartjs`), QuillEditor, Marked, SweetAlert2 |
| **Backend** | Node.js, Express.js, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Passport.js (Google, Facebook, GitHub OAuth 2.0), Nodemailer |
| **Database** | MongoDB Atlas, Mongoose ODM (Hybrid Embedded + Referenced Schema) |
| **AI & Cloud** | Google Generative AI SDK (`@google/generative-ai`), Render (Static Site + Web Service) |

---

## Project Structure

```text
learning-support-platform/
├── Back-end/
│   ├── config/
│   │   └── passport.js                 # OAuth 2.0 strategies (Google, Facebook, GitHub)
│   ├── controllers/
│   │   ├── aiController.js             # Gemini prompt orchestration, 4-model failover & auditing
│   │   ├── authController.js           # Registration, login, JWT issuance & SHA-256 password reset
│   │   ├── courseController.js         # Course, module, lesson, quiz & example CRUD
│   │   ├── learningController.js       # Idempotent progress tracking, bookmarks & quiz grading
│   │   ├── notificationController.js   # Role-filtered notifications & 7-day admin aggregations
│   │   ├── projectController.js        # Domain controller barrel exports
│   │   └── userController.js           # Allowlisted profile updates, data export & cascading deletes
│   ├── middlewares/
│   │   └── authMiddleware.js           # JWT verification, live DB RBAC & IDOR ownership guards
│   ├── models/
│   │   └── projectModels.js            # 7 Mongoose schemas (Hybrid embedded/referenced design)
│   ├── routes/
│   │   ├── authRoutes.js               # Authentication & OAuth callback routes
│   │   └── projectsRoutes.js           # Courses, learning progress, AI & admin API routes
│   ├── seedData/                       # Initial HTML & CSS curriculum seed JSON files
│   └── utils/
│       └── helpers.js                  # Shared validation, normalization & sanitization helpers
├── Front-end/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/                  # AdminDashboard, AdminCourses, LessonEditorModal, AdminUsers, AdminAnalytics, AdminSettings
│   │   │   ├── learn/                  # LearnSidebar, LessonTheoryTab, LessonVideoTab, LessonQuizTab, AiChatWidget
│   │   │   └── profile/                # ProfileOverview, ProfileCoursesSection, ProfileInsights, ProfileSettings
│   │   ├── composables/
│   │   │   └── useCourseLearning.js    # Centralized reactive learning state & quiz-gated navigation
│   │   ├── router/
│   │   │   └── index.js                # Public, Learner & Staff routes with sessionStorage guards
│   │   ├── services/
│   │   │   └── api.js                  # Normalized Axios instance with Bearer token interceptor
│   │   ├── utils/
│   │   │   ├── avatarPresets.js        # Lightweight preset avatar catalog
│   │   │   └── emailValidator.js       # Dictionary + Levenshtein distance domain typo detector
│   │   └── views/                      # HomeView, CoursesView, LearnCourseView, ProfileView, AdminView, Auth views
│   └── vite.config.js
├── server.js                           # Express entry point & MongoDB connection
└── package.json
```

---

## Local Setup & Installation

### Prerequisites
* **Node.js** (`v18+` recommended)
* **MongoDB Atlas** cluster URI (or local MongoDB instance)
* **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)

### 1. Clone the Repository
```bash
git clone https://github.com/VoTuanAnh2509/learning-support-platform.git
cd learning-support-platform
```

### 2. Configure Backend Environment Variables
Create a `.env` file in the root directory (alongside `server.js`):

```env
PORT=3000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/learning-support
JWT_SECRET=your_strong_jwt_secret_key
GEMINI_API_KEY=your_google_gemini_api_key
FRONTEND_URL=http://localhost:5173

# Optional: Email service for 15-minute password recovery links
EMAIL_USER=your_gmail_address@gmail.com
EMAIL_PASS=your_gmail_app_password

# Optional: OAuth 2.0 Providers
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_app_secret
```

### 3. Install Dependencies & Run Backend
```bash
npm install
npm start
```
The Express REST API server will start on `http://localhost:3000`.

### 4. Configure & Run Frontend
Open a second terminal window:
```bash
cd Front-end
npm install
```
*(Optional)* Create `Front-end/.env` if connecting to a custom API URL (defaults to `http://localhost:3000/api`):
```env
VITE_API_URL=http://localhost:3000/api
```
Start the Vite development server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Known Limitations & Future Roadmap

* **Client-Side Sandbox Scope:** Currently executes web technologies (`HTML`, `CSS`, `JavaScript`) in-browser. *Planned:* Isolated server-side execution containers (Docker / self-hosted Judge0) for Python, Java, C++, and SQL.
* **HTML Sanitization:** AI-generated Markdown is rendered via `marked` and `v-html`. *Planned:* Integrate `DOMPurify` prior to rendering and migrate session tokens to `HttpOnly` Secure cookies.
* **Rate Limiting & Testing:** *Planned:* Add per-user sliding-window rate limiting on AI endpoints and an automated Jest + Playwright CI/CD test suite.

---

## License

This project was developed for academic evaluation at the **University of Greenwich** (Alliance with FPT Education). All third-party open-source dependencies remain under their respective licenses.