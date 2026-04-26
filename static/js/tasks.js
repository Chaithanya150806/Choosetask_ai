/* ═══════════════════════════════════════════════════════════
   tasks.js — Task CRUD, card rendering, AI suggestion, stats
   ═══════════════════════════════════════════════════════════ */

// ── LOAD TASKS ────────────────────────────────────────────────
async function loadTasks() {
  try {
    const tasks = await apiFetch('/api/tasks');
    state.tasks = tasks;
    renderTasks(tasks);
    updateStats(tasks);
  } catch (err) {
    showToast('Failed to load tasks.', 'error');
  }
}

// ── RENDER TASK LIST ──────────────────────────────────────────
function renderTasks(tasks) {
  const list       = document.getElementById('task-list');
  const emptyState = document.getElementById('empty-state');
  if (!list) return;

  if (!tasks || tasks.length === 0) {
    list.innerHTML = '';
    emptyState?.classList.remove('hidden');
    return;
  }
  emptyState?.classList.add('hidden');

  list.innerHTML = tasks.map((task, idx) => renderTaskCard(task, idx === 0)).join('');

  // Stagger animation
  list.querySelectorAll('.task-card').forEach((card, i) => {
    card.style.animationDelay = `${i * 60}ms`;
  });
}

function renderTaskCard(task, isTop) {
  const { text: timeText, level } = timeRemaining(task.deadline);
  const isOverdue = level === 'overdue';
  const isSoon    = level === 'soon';

  // AI Score coloring
  const sc = task.ai_score;
  let scoreCls = 'score-low';
  if (sc >= 10) scoreCls = 'score-high';
  else if (sc >= 3) scoreCls = 'score-medium';

  // Priority info
  const pLabel = ['','Low','Low-Med','Medium','High','Critical'][task.priority] || 'Medium';

  // Top badge
  let topBadge = '';
  if (isTop && !isOverdue) {
    topBadge = `<span class="task-top-badge badge-top">🔥 Top Priority</span>`;
  } else if (isOverdue) {
    topBadge = `<span class="task-top-badge badge-overdue">⚠️ Overdue</span>`;
  }

  return `
    <article class="task-card ${isTop && !isOverdue ? 'top-task' : ''} ${isOverdue ? 'overdue' : ''}"
             role="listitem"
             data-id="${task.id}">
      <div class="task-card-accent"></div>
      <div class="task-card-top">
        <div class="task-title-row">
          ${topBadge}
          <h3 class="task-title">${escHtml(task.title)}</h3>
        </div>
        <span class="ai-score-badge ${scoreCls}" title="AI Urgency Score">
          ${sc.toFixed(1)}
        </span>
      </div>

      <div class="task-meta">
        <span class="task-deadline ${isSoon ? 'soon' : ''} ${isOverdue ? 'overdue-text' : ''}">
          ⏰ ${formatDeadline(task.deadline)} &nbsp;·&nbsp; ${timeText}
        </span>
      </div>

      <div class="task-meta">
        <span class="task-priority-stars" title="Priority: ${pLabel}">
          ${priorityStars(task.priority)}
        </span>
        <span style="font-size:0.74rem;color:var(--text-faint)">${pLabel}</span>
      </div>

      <div class="task-card-footer">
        <button class="btn-delete-task"
                onclick="deleteTask(${task.id})"
                aria-label="Delete task ${escHtml(task.title)}">
          🗑
        </button>
        <button class="btn-complete"
                onclick="completeTask(${task.id})"
                aria-label="Mark complete: ${escHtml(task.title)}">
          ✓ Complete
        </button>
      </div>
    </article>
  `;
}

// ── STATS ─────────────────────────────────────────────────────
function updateStats(tasks) {
  const pending   = tasks.filter(t => !t.completed).length;

  document.getElementById('pending-count').textContent  = pending;
  document.getElementById('score-count').textContent    = tasks.length
    ? tasks[0].ai_score.toFixed(1)
    : '—';

  // Load completed count from profile in background
  apiFetch('/api/profile').then(p => {
    document.getElementById('completed-count').textContent = p.completed_tasks ?? 0;
  }).catch(() => {});
}

// ── ADD TASK MODAL ────────────────────────────────────────────
function openAddTaskModal() {
  // Set default deadline to tomorrow at 23:59
  const dl = new Date();
  dl.setDate(dl.getDate() + 1);
  dl.setHours(23, 59, 0, 0);
  const pad = n => String(n).padStart(2, '0');
  const def = `${dl.getFullYear()}-${pad(dl.getMonth()+1)}-${pad(dl.getDate())}T${pad(dl.getHours())}:${pad(dl.getMinutes())}`;
  document.getElementById('task-deadline').value = def;
  document.getElementById('task-priority').value = 3;
  updatePriorityDisplay(3);
  clearFormError('task-error');
  document.getElementById('task-title').value = '';
  openModal('modal-add-task');
}

function updatePriorityDisplay(val) {
  const labels = ['','Low','Low-Med','Medium','High','Critical'];
  const stars  = document.getElementById('priority-stars');
  if (stars) stars.textContent = priorityStars(parseInt(val));
}

async function handleAddTask(event) {
  event.preventDefault();
  clearFormError('task-error');

  const title    = document.getElementById('task-title').value.trim();
  const deadline = document.getElementById('task-deadline').value;
  const priority = parseInt(document.getElementById('task-priority').value);

  if (!title)    { showFormError('task-error', 'Task name is required.'); return; }
  if (!deadline) { showFormError('task-error', 'Deadline is required.'); return; }

  setBtnLoading('btn-add-task', true);
  try {
    const task = await apiFetch('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({ title, deadline, priority }),
    });
    state.tasks.unshift(task);
    // Re-sort by ai_score
    state.tasks.sort((a, b) => b.ai_score - a.ai_score);
    renderTasks(state.tasks);
    updateStats(state.tasks);
    closeModal('modal-add-task');
    showToast(`"${title}" added! 📋`, 'success');
    document.getElementById('form-add-task').reset();
  } catch (err) {
    showFormError('task-error', err.message || 'Failed to add task.');
  } finally {
    setBtnLoading('btn-add-task', false);
  }
}

// ── COMPLETE TASK ─────────────────────────────────────────────
async function completeTask(id) {
  const card = document.querySelector(`.task-card[data-id="${id}"]`);
  if (card) {
    card.style.opacity = '0.5';
    card.style.pointerEvents = 'none';
  }
  try {
    await apiFetch(`/api/tasks/${id}/complete`, { method: 'PATCH' });
    state.tasks = state.tasks.filter(t => t.id !== id);
    renderTasks(state.tasks);
    updateStats(state.tasks);
    showToast('Task completed! 🎉', 'success');
  } catch (err) {
    if (card) {
      card.style.opacity = '1';
      card.style.pointerEvents = '';
    }
    showToast('Failed to complete task.', 'error');
  }
}

// ── DELETE TASK ───────────────────────────────────────────────
async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  const card = document.querySelector(`.task-card[data-id="${id}"]`);
  if (card) card.style.opacity = '0.4';
  try {
    await apiFetch(`/api/tasks/${id}`, { method: 'DELETE' });
    state.tasks = state.tasks.filter(t => t.id !== id);
    renderTasks(state.tasks);
    updateStats(state.tasks);
    showToast('Task deleted.', 'info');
  } catch {
    if (card) card.style.opacity = '1';
    showToast('Failed to delete task.', 'error');
  }
}

// ── AI SUGGESTION ─────────────────────────────────────────────
async function openAISuggestion() {
  openModal('modal-ai');
  const nameEl      = document.getElementById('ai-task-name');
  const reasonEl    = document.getElementById('ai-reasoning');
  const insightsEl  = document.getElementById('ai-insights');
  const noTasksEl   = document.getElementById('ai-no-tasks');
  const contentEl   = document.getElementById('ai-suggestion-content');

  if (nameEl)     nameEl.textContent    = '⏳ Analyzing…';
  if (reasonEl)   reasonEl.textContent  = '';
  if (insightsEl) insightsEl.innerHTML  = '';

  try {
    const data = await apiFetch('/api/insights');

    if (!data.suggestion) {
      noTasksEl?.classList.remove('hidden');
      contentEl?.classList.add('hidden');
      return;
    }
    noTasksEl?.classList.add('hidden');
    contentEl?.classList.remove('hidden');

    if (nameEl)   nameEl.textContent  = data.suggestion;
    if (reasonEl) reasonEl.textContent = data.reasoning || '';

    if (insightsEl && data.insights?.length) {
      insightsEl.innerHTML = data.insights.map(ins => `
        <div class="ai-insight-item">${escHtml(ins)}</div>
      `).join('');
    }
  } catch {
    if (nameEl) nameEl.textContent = 'Could not fetch suggestion.';
    showToast('AI suggestion failed.', 'error');
  }
}
