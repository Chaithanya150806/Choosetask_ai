# 🧠 ChooseTask AI

### 🚀 Your AI-Powered Smart Task Decision Assistant

> **Stop guessing what to do next. Let AI choose for you.**

---

## 🌟 Overview

**ChooseTask AI** is an intelligent productivity platform designed to help users **decide what task to work on next** using AI-driven prioritization, voice interaction, and smart planning.

Instead of just listing tasks, ChooseTask AI **actively analyzes urgency, deadlines, and priority** to guide users toward the most impactful action.

---

## 🔥 What Makes It Unique

* 🧠 **AI decides your next best task**
* ⚡ **Dynamic urgency scoring system**
* 🎤 **Voice-powered task creation (NLP-based)**
* 📅 **Automated study & work planning**
* 🎨 **Modern, responsive UI with premium feel**

---

## ✨ Features

### 🤖 AI Task Prioritization

* Smart urgency calculation based on deadline + priority
* Real-time ranking of tasks
* AI-generated suggestions with reasoning

---

### 🎤 Voice Input (NLP)

* Speak naturally:
  *“Add OS assignment tomorrow 10 PM priority 4”*
* Extracts:

  * 📆 Date
  * ⏰ Time
  * 🔥 Priority
* Auto-fills task form instantly

---

### 📅 Smart Planner

* Groups tasks into:

  * Today
  * Tomorrow
  * This Week
  * Upcoming Weeks
* Clean timeline view
* Printable study/work plan

---

### 🔐 Authentication

* Secure login system
* Password hashing (SHA-256)
* Session management

---

### 🎨 UI/UX

* Glassmorphism design
* Dark / Light theme
* Smooth animations
* Mobile-first responsive

---

## 🧠 AI Core Logic

AI\ Score = \frac{Priority \times 10}{Hours\ Remaining}

### 📌 Meaning

* Higher score → More urgent
* Tasks auto-sorted by importance
* Ensures maximum productivity

---

## 🏗️ Tech Stack

| Layer    | Tech                     |
| -------- | ------------------------ |
| Backend  | Python, Flask            |
| Frontend | HTML, CSS, JS            |
| Database | SQLite                   |
| AI Logic | Custom scoring algorithm |
| Voice    | Web Speech API           |
| Hosting  | Render / Heroku          |

---

## 📁 Project Structure

```id="a9d1"
choosetask-ai/
├── app.py
├── templates/
├── static/
├── requirements.txt
├── render.yaml
└── Procfile
```

---

## 🚀 Getting Started

```bash id="x71k"
git clone https://github.com/Chaithanya150806/choosetask-ai.git
cd choosetask-ai
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

👉 Open: `http://localhost:5000`

---

## 🌐 Deployment

### Render

* Connect GitHub repo
* Auto deploy using `render.yaml`

### Heroku

```bash id="h2k1"
heroku create choosetask-ai
git push heroku main
```

---

## 💡 Use Cases

* 📚 Students managing assignments
* 👨‍💻 Developers handling projects
* 🎯 Productivity-focused users
* 🧠 People who struggle with prioritization

---

## 🔮 Future Scope

* 🤖 LLM integration (GPT-based suggestions)
* 📱 Mobile app
* 📊 Advanced analytics dashboard
* 🔔 Smart reminders
* ☁️ Cloud database

---

## 🤝 Contributing

Feel free to fork, improve, and submit PRs 🚀

---

## 👤 Author

**Chaithanya K**
🔗 https://github.com/Chaithanya150806

---

## 🏆 Hackathon Pitch Line

> “ChooseTask AI removes decision fatigue by intelligently selecting the most important task for you — so you can focus on execution, not confusion.”

---

<div align="center">

✨ Built for real productivity with AI ✨

</div>
