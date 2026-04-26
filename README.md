<![CDATA[<div align="center">

# 🧠 TaskMind AI

### Your Intelligent AI-Powered Productivity Assistant

[![Python](https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Flask](https://img.shields.io/badge/Flask-2.3+-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

**TaskMind AI** is a premium, full-stack personal productivity web application that combines AI-driven task prioritization, voice-controlled task entry, and intelligent study plan generation — all wrapped in a stunning glassmorphism UI.

[Features](#-features) · [Demo](#-demo) · [Getting Started](#-getting-started) · [API Reference](#-api-reference) · [Deployment](#-deployment) · [Tech Stack](#-tech-stack)

</div>

---

## ✨ Features

### 🤖 AI-Powered Task Prioritization
- **Smart Urgency Scoring** — Tasks are scored using the formula `(priority × 10) / hours_remaining`, ensuring the most urgent items float to the top automatically.
- **Real-Time AI Insights** — Get intelligent suggestions on which task to focus on next, with detailed reasoning based on priority level and deadline proximity.
- **Contextual Analytics** — View overdue counts, weekly summaries, and top urgency scores at a glance.

### 🎤 Voice Command Support
- **Natural Language Processing** — Speak naturally: *"Add OS assignment tomorrow 10 PM priority 4"*
- **Smart Date Parsing** — Understands relative dates like *today*, *tomorrow*, *next week*, *Friday*, *in 3 days*.
- **Time Recognition** — Parses time expressions like *10 PM*, *3:30 AM*, *10pm*.
- **Priority Extraction** — Detects *"priority 4"* or *"p 3"* from your speech.
- **Auto-Fill Modal** — Parsed commands automatically populate the task creation form for review before submission.

### 📅 Study Plan Generator
- **Weekly Grouping** — Tasks are automatically organized into weekly buckets (Today, Tomorrow, This Week, Next Week, Week 3+).
- **Visual Timeline** — Clean, printable table format sorted by deadline urgency.
- **Overdue Detection** — Overdue tasks are flagged with visual warnings.
- **Print Support** — One-click print for physical copies of your study plan.

### 🔐 User Authentication
- **Secure Signup & Login** — SHA-256 password hashing with session-based authentication.
- **Session Persistence** — Stay logged in across page refreshes.
- **Profile Dashboard** — View your stats (completed tasks, pending tasks, member since date).

### 🎨 Premium UI/UX
- **Glassmorphism Design** — Frosted glass cards with subtle transparency and blur effects.
- **Dark/Light Theme** — Toggle between elegant dark and clean light modes.
- **Micro-Animations** — Smooth transitions, hover effects, and loading states throughout.
- **Mobile-First Responsive** — Optimized for mobile, tablet, and desktop viewports.
- **Toast Notifications** — Contextual feedback for all user actions.
- **Inter Typography** — Clean, modern font from Google Fonts.

---

## 📸 Demo

| Auth Screen | Dashboard | AI Suggestion |
|:-----------:|:---------:|:-------------:|
| Login/Signup with animated brand panel | Task list with stats & quick actions | Smart AI recommendations with insights |

| Voice Input | Study Plan | Profile Panel |
|:-----------:|:----------:|:-------------:|
| NLP-powered voice commands | Weekly grouped task timeline | User stats & productivity tips |

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.9+** installed on your machine
- **pip** (Python package manager)
- A modern web browser (Chrome or Edge recommended for voice features)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Chaithanya150806/taskmind-ai.git
   cd taskmind-ai
   ```

2. **Create a virtual environment** (recommended)
   ```bash
   python -m venv venv

   # Windows
   venv\Scripts\activate

   # macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the application**
   ```bash
   python app.py
   ```

5. **Open in browser**
   ```
   http://localhost:5000
   ```

---

## 📁 Project Structure

```
taskmind-ai/
├── app.py                  # Flask backend — routes, auth, AI logic, DB
├── requirements.txt        # Python dependencies
├── Procfile                # Gunicorn process file (for Render/Heroku)
├── render.yaml             # Render deployment configuration
├── .gitignore              # Git ignore rules
│
├── templates/
│   └── index.html          # Single Page Application (SPA) HTML
│
└── static/
    ├── css/
    │   └── style.css       # Complete design system — themes, animations, layouts
    │
    └── js/
        ├── app.js          # Global state, router, API wrapper, initialization
        ├── auth.js         # Login/Signup form handlers & session management
        ├── tasks.js        # Task CRUD, rendering, completion, deletion
        ├── voice.js        # Web Speech API integration & NLP command parser
        ├── planner.js      # Study plan generator & weekly grouping
        └── ui.js           # UI utilities — toasts, modals, panels, themes
```

---

## 🔌 API Reference

All API endpoints return JSON. Authentication is session-based via cookies.

### Authentication

| Method | Endpoint             | Description                | Auth Required |
|--------|----------------------|----------------------------|:------------:|
| `GET`  | `/api/auth/status`   | Check login status          | No           |
| `POST` | `/api/auth/signup`   | Create a new account        | No           |
| `POST` | `/api/auth/login`    | Login to existing account   | No           |
| `POST` | `/api/auth/logout`   | End current session         | No           |

#### POST `/api/auth/signup`
```json
{
  "username": "john_doe",
  "password": "securepass123",
  "date_of_birth": "2000-01-15"
}
```

#### POST `/api/auth/login`
```json
{
  "username": "john_doe",
  "password": "securepass123"
}
```

---

### Tasks

| Method   | Endpoint                      | Description              | Auth Required |
|----------|-------------------------------|--------------------------|:------------:|
| `GET`    | `/api/tasks`                  | Get all pending tasks     | Yes          |
| `GET`    | `/api/tasks?completed=true`   | Get completed tasks       | Yes          |
| `POST`   | `/api/tasks`                  | Create a new task         | Yes          |
| `PATCH`  | `/api/tasks/:id/complete`     | Mark task as completed    | Yes          |
| `DELETE` | `/api/tasks/:id`              | Delete a task             | Yes          |

#### POST `/api/tasks`
```json
{
  "title": "OS Assignment",
  "deadline": "2026-04-28T23:59",
  "priority": 4
}
```

**Response** includes `ai_score` — the calculated urgency score.

---

### AI Insights

| Method | Endpoint         | Description                     | Auth Required |
|--------|------------------|---------------------------------|:------------:|
| `GET`  | `/api/insights`  | Get AI suggestions & analytics  | Yes          |

**Response:**
```json
{
  "suggestion": "OS Assignment",
  "reasoning": "This task has a priority of 4/5 and is due within 24 hours 🔥. Its AI urgency score is 16.67 — the highest among your pending tasks.",
  "insights": [
    "📋 You have 5 pending tasks",
    "📅 3 tasks due this week",
    "⚠️ 1 task is overdue!",
    "🏆 Top AI urgency score: 16.7"
  ]
}
```

---

### Profile

| Method | Endpoint       | Description          | Auth Required |
|--------|----------------|----------------------|:------------:|
| `GET`  | `/api/profile` | Get user profile     | Yes          |

---

## 🎤 Voice Commands

TaskMind AI uses the **Web Speech API** with a custom NLP parser. Supported command formats:

| Voice Command                                     | Parsed Result                                    |
|---------------------------------------------------|--------------------------------------------------|
| *"Add OS assignment tomorrow 10 PM priority 4"*   | Title: OS Assignment, Deadline: Tomorrow 10 PM, Priority: 4 |
| *"Create math homework Friday 3 PM priority 2"*   | Title: Math Homework, Deadline: Friday 3 PM, Priority: 2 |
| *"Add project review next week priority 5"*       | Title: Project Review, Deadline: +7 days, Priority: 5 |
| *"New gym workout in 3 days"*                     | Title: Gym Workout, Deadline: +3 days, Priority: 3 (default) |

> **Note:** Voice recognition works best in **Google Chrome** or **Microsoft Edge**.

---

## 🌐 Deployment

### Deploy on Render (Recommended)

This project includes a `render.yaml` for one-click deployment:

1. Push your code to GitHub.
2. Go to [render.com](https://render.com) → **New** → **Blueprint**.
3. Connect your GitHub repo.
4. Render will auto-detect the `render.yaml` and deploy.

**Environment variables** (auto-configured):
- `SECRET_KEY` — Auto-generated by Render
- `RENDER` — Set to `true` (enables cloud DB path)

### Deploy on Heroku

```bash
heroku create taskmind-ai
git push heroku main
```

The included `Procfile` configures Gunicorn automatically.

---

## 🛠 Tech Stack

| Layer        | Technology                          |
|:-------------|:------------------------------------|
| **Backend**  | Python 3.9+, Flask 2.3+            |
| **Database** | SQLite (file-based, zero config)    |
| **Server**   | Gunicorn (production WSGI)          |
| **Frontend** | Vanilla HTML5, CSS3, JavaScript ES6+|
| **Typography** | Inter (Google Fonts)              |
| **Voice**    | Web Speech API                      |
| **Design**   | Glassmorphism, CSS Variables, Custom Animations |
| **Hosting**  | Render / Heroku (ready-to-deploy)   |

---

## 🧠 AI Scoring Algorithm

The urgency score formula drives task prioritization:

```
AI Score = (Priority × 10) / Hours Remaining
```

- **Priority** ranges from 1 (Low) to 5 (Critical)
- **Hours Remaining** is clamped to a minimum of 0.25 to prevent division-by-zero
- Higher scores = more urgent tasks
- Tasks are auto-sorted by AI score in descending order

**Examples:**
| Task              | Priority | Hours Left | AI Score |
|-------------------|:--------:|:----------:|:--------:|
| OS Assignment     | 4        | 2.5        | 16.00    |
| Math Homework     | 3        | 48         | 0.63     |
| Project Report    | 5        | 0.25 (overdue) | 200.00 |

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

**Chaithanya K**

- GitHub: [@Chaithanya150806](https://github.com/Chaithanya150806)

---

<div align="center">

**Built with ❤️ and AI**

*TaskMind AI — Think less about what to do next, and just do it.*

</div>
]]>
