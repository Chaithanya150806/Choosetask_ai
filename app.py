"""
TaskMind AI — Flask Backend
Handles auth, tasks, AI scoring, insights, and profile.
"""

from flask import Flask, request, jsonify, session, render_template
import sqlite3
import hashlib
import os
import datetime
from functools import wraps

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'taskmind_ultra_secure_key_2024_xX9kP2')
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'

# Use /tmp on cloud platforms (Render), local dir otherwise
_base = '/tmp' if os.environ.get('RENDER') else os.path.dirname(__file__)
DB_PATH = os.path.join(_base, 'taskmind.db')

# ─────────────────────────────────────────
# DATABASE
# ─────────────────────────────────────────

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                username     TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                date_of_birth TEXT NOT NULL,
                created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        conn.execute('''
            CREATE TABLE IF NOT EXISTS tasks (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id    INTEGER NOT NULL,
                title      TEXT NOT NULL,
                deadline   DATETIME NOT NULL,
                priority   INTEGER NOT NULL,
                ai_score   REAL DEFAULT 0,
                completed  INTEGER DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        conn.commit()


# ─────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode('utf-8')).hexdigest()


def calculate_ai_score(priority: int, deadline: str) -> float:
    """Higher score = more urgent. Formula: (priority * 10) / hours_remaining."""
    try:
        now = datetime.datetime.now()
        dl = datetime.datetime.fromisoformat(deadline.replace('Z', ''))
        hours_remaining = max((dl - now).total_seconds() / 3600, 0.25)
        return round((priority * 10) / hours_remaining, 2)
    except Exception:
        return 0.0


def is_due_this_week(deadline_str: str) -> bool:
    try:
        now = datetime.datetime.now()
        dl = datetime.datetime.fromisoformat(deadline_str.replace('Z', ''))
        diff = (dl - now).total_seconds() / 3600
        return 0 <= diff <= 168  # 7 days
    except Exception:
        return False


def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Unauthorized — please log in'}), 401
        return f(*args, **kwargs)
    return decorated


# ─────────────────────────────────────────
# ROUTES — SERVE SPA
# ─────────────────────────────────────────

@app.route('/')
def index():
    return render_template('index.html')


# ─────────────────────────────────────────
# ROUTES — AUTH
# ─────────────────────────────────────────

@app.route('/api/auth/status', methods=['GET'])
def auth_status():
    if 'user_id' in session:
        return jsonify({'logged_in': True, 'username': session.get('username', '')})
    return jsonify({'logged_in': False}), 200


@app.route('/api/auth/signup', methods=['POST'])
def signup():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    password = data.get('password', '')
    dob = data.get('date_of_birth', '')

    if not username or not password or not dob:
        return jsonify({'error': 'All fields are required'}), 400
    if len(username) < 3:
        return jsonify({'error': 'Username must be at least 3 characters'}), 400
    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400

    try:
        with get_db() as conn:
            conn.execute(
                'INSERT INTO users (username, password_hash, date_of_birth) VALUES (?, ?, ?)',
                (username, hash_password(password), dob)
            )
            conn.commit()
            user = conn.execute(
                'SELECT id FROM users WHERE username = ?', (username,)
            ).fetchone()
            session.clear()
            session['user_id'] = user['id']
            session['username'] = username
        return jsonify({'success': True, 'username': username}), 201
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Username already taken — try another'}), 409


@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    password = data.get('password', '')

    if not username or not password:
        return jsonify({'error': 'Username and password are required'}), 400

    with get_db() as conn:
        user = conn.execute(
            'SELECT * FROM users WHERE username = ? AND password_hash = ?',
            (username, hash_password(password))
        ).fetchone()

    if not user:
        return jsonify({'error': 'Invalid username or password'}), 401

    session.clear()
    session['user_id'] = user['id']
    session['username'] = user['username']
    return jsonify({'success': True, 'username': user['username']})


@app.route('/api/auth/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'success': True})


# ─────────────────────────────────────────
# ROUTES — TASKS
# ─────────────────────────────────────────

@app.route('/api/tasks', methods=['GET'])
@require_auth
def get_tasks():
    show_completed = request.args.get('completed', 'false').lower() == 'true'
    with get_db() as conn:
        tasks = conn.execute(
            '''SELECT * FROM tasks
               WHERE user_id = ? AND completed = ?
               ORDER BY ai_score DESC, created_at DESC''',
            (session['user_id'], 1 if show_completed else 0)
        ).fetchall()
    return jsonify([dict(t) for t in tasks])


@app.route('/api/tasks', methods=['POST'])
@require_auth
def create_task():
    data = request.get_json() or {}
    title = data.get('title', '').strip()
    deadline = data.get('deadline', '')
    priority = int(data.get('priority', 3))

    if not title:
        return jsonify({'error': 'Task name is required'}), 400
    if not deadline:
        return jsonify({'error': 'Deadline is required'}), 400
    if not (1 <= priority <= 5):
        return jsonify({'error': 'Priority must be between 1 and 5'}), 400

    ai_score = calculate_ai_score(priority, deadline)

    with get_db() as conn:
        cursor = conn.execute(
            'INSERT INTO tasks (user_id, title, deadline, priority, ai_score) VALUES (?, ?, ?, ?, ?)',
            (session['user_id'], title, deadline, priority, ai_score)
        )
        conn.commit()
        task = conn.execute('SELECT * FROM tasks WHERE id = ?', (cursor.lastrowid,)).fetchone()
    return jsonify(dict(task)), 201


@app.route('/api/tasks/<int:task_id>/complete', methods=['PATCH'])
@require_auth
def complete_task(task_id):
    with get_db() as conn:
        task = conn.execute(
            'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
            (task_id, session['user_id'])
        ).fetchone()
        if not task:
            return jsonify({'error': 'Task not found'}), 404
        conn.execute('UPDATE tasks SET completed = 1 WHERE id = ?', (task_id,))
        conn.commit()
    return jsonify({'success': True})


@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
@require_auth
def delete_task(task_id):
    with get_db() as conn:
        task = conn.execute(
            'SELECT id FROM tasks WHERE id = ? AND user_id = ?',
            (task_id, session['user_id'])
        ).fetchone()
        if not task:
            return jsonify({'error': 'Task not found'}), 404
        conn.execute('DELETE FROM tasks WHERE id = ?', (task_id,))
        conn.commit()
    return jsonify({'success': True})


# ─────────────────────────────────────────
# ROUTES — PROFILE
# ─────────────────────────────────────────

@app.route('/api/profile', methods=['GET'])
@require_auth
def get_profile():
    with get_db() as conn:
        user = conn.execute('SELECT * FROM users WHERE id = ?', (session['user_id'],)).fetchone()
        completed = conn.execute(
            'SELECT COUNT(*) as c FROM tasks WHERE user_id = ? AND completed = 1',
            (session['user_id'],)
        ).fetchone()['c']
        pending = conn.execute(
            'SELECT COUNT(*) as c FROM tasks WHERE user_id = ? AND completed = 0',
            (session['user_id'],)
        ).fetchone()['c']

    return jsonify({
        'username': user['username'],
        'date_of_birth': user['date_of_birth'],
        'member_since': user['created_at'][:10],
        'completed_tasks': completed,
        'pending_tasks': pending
    })


# ─────────────────────────────────────────
# ROUTES — AI INSIGHTS
# ─────────────────────────────────────────

@app.route('/api/insights', methods=['GET'])
@require_auth
def get_insights():
    with get_db() as conn:
        tasks = conn.execute(
            'SELECT * FROM tasks WHERE user_id = ? AND completed = 0 ORDER BY ai_score DESC',
            (session['user_id'],)
        ).fetchall()
    tasks = [dict(t) for t in tasks]

    if not tasks:
        return jsonify({
            'suggestion': None,
            'reasoning': None,
            'insights': ["🎉 You're all caught up! Add some tasks to get started."]
        })

    top = tasks[0]
    now = datetime.datetime.now()

    try:
        dl = datetime.datetime.fromisoformat(top['deadline'].replace('Z', ''))
        hours_left = (dl - now).total_seconds() / 3600
        if hours_left < 0:
            urgency = "overdue ⚠️"
        elif hours_left < 24:
            urgency = "due within 24 hours 🔥"
        elif hours_left < 72:
            urgency = "due within 3 days ⏰"
        else:
            days_left = int(hours_left // 24)
            urgency = f"due in {days_left} days 📅"

        reasoning = (
            f"This task has a priority of {top['priority']}/5 and is {urgency}. "
            f"Its AI urgency score is {top['ai_score']:.1f} — the highest among your pending tasks."
        )
    except Exception:
        reasoning = f"This task has the highest AI urgency score: {top['ai_score']:.1f}."

    due_this_week = sum(1 for t in tasks if is_due_this_week(t['deadline']))
    overdue = sum(1 for t in tasks if _is_overdue(t['deadline']))

    insights = [
        f"📋 You have {len(tasks)} pending task{'s' if len(tasks) != 1 else ''}",
        f"📅 {due_this_week} task{'s' if due_this_week != 1 else ''} due this week",
    ]
    if overdue:
        insights.append(f"⚠️ {overdue} task{'s are' if overdue != 1 else ' is'} overdue!")
    insights.append(f"🏆 Top AI urgency score: {top['ai_score']:.1f}")

    return jsonify({
        'suggestion': top['title'],
        'reasoning': reasoning,
        'insights': insights
    })


def _is_overdue(deadline_str: str) -> bool:
    try:
        dl = datetime.datetime.fromisoformat(deadline_str.replace('Z', ''))
        return dl < datetime.datetime.now()
    except Exception:
        return False


# ─────────────────────────────────────────
# ENTRY POINT
# ─────────────────────────────────────────

# Initialize DB at import time (supports Gunicorn + direct run)
init_db()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = not os.environ.get('RENDER')
    print(f'\nTaskMind AI is running at http://localhost:{port}\n')
    app.run(debug=debug, host='0.0.0.0', port=port)
