/* ═══════════════════════════════════════════════════════════
   planner.js — Study Plan Generator
   Groups tasks by week and renders a full-screen table
   ═══════════════════════════════════════════════════════════ */

async function generatePlan() {
  const content = document.getElementById('plan-content');
  if (!content) return;

  content.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:center;padding:3rem;gap:1rem;flex-direction:column;color:var(--text-muted)">
      <div class="spinner-ring"></div>
      <p>Generating your study plan…</p>
    </div>
  `;

  try {
    const tasks = await apiFetch('/api/tasks');
    if (!tasks || tasks.length === 0) {
      content.innerHTML = `
        <div class="plan-empty">
          <div style="font-size:3rem;margin-bottom:1rem;">📋</div>
          <h3>No pending tasks yet</h3>
          <p style="margin-top:0.5rem;font-size:0.88rem;">Add tasks from the dashboard to generate a plan.</p>
        </div>
      `;
      return;
    }
    content.innerHTML = renderPlanHTML(tasks);
  } catch {
    content.innerHTML = `
      <div class="plan-empty">
        <p>Failed to load tasks. Please try again.</p>
      </div>
    `;
    showToast('Failed to generate plan.', 'error');
  }
}

// ── RENDER PLAN ───────────────────────────────────────────────
function renderPlanHTML(tasks) {
  // Sort by deadline
  const sorted = [...tasks].sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  // Group by week bucket
  const now   = new Date();
  const weeks = {};

  sorted.forEach(task => {
    const dl     = new Date(task.deadline);
    const diff   = Math.ceil((dl - now) / (1000 * 60 * 60 * 24));
    const label  = getWeekLabel(diff);
    if (!weeks[label]) weeks[label] = [];
    weeks[label].push(task);
  });

  // Build HTML
  let html = `<div style="display:flex;flex-direction:column;gap:2rem;">`;

  Object.entries(weeks).forEach(([weekLabel, weekTasks]) => {
    html += `
      <div class="plan-week-group">
        <div class="plan-week-label">📅 ${weekLabel}</div>
        <table class="plan-table">
          <thead>
            <tr>
              <th class="col-week">Week</th>
              <th class="col-task">Task / Subject</th>
              <th class="col-dl">Deadline</th>
              <th class="col-pri">Priority</th>
            </tr>
          </thead>
          <tbody>
            ${weekTasks.map((t, i) => renderPlanRow(t, weekLabel, i)).join('')}
          </tbody>
        </table>
      </div>
    `;
  });

  html += `</div>`;

  // Summary footer
  const overdue = tasks.filter(t => new Date(t.deadline) < now).length;
  html += `
    <div style="padding:1rem;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-md);display:flex;gap:1.5rem;flex-wrap:wrap">
      <span style="font-size:0.82rem;color:var(--text-muted)">📊 <strong>${tasks.length}</strong> tasks planned</span>
      ${overdue ? `<span style="font-size:0.82rem;color:var(--danger)">⚠️ <strong>${overdue}</strong> overdue</span>` : ''}
      <span style="font-size:0.82rem;color:var(--text-muted)">🏆 Top urgency: <strong>${tasks[0]?.ai_score?.toFixed(1) || '—'}</strong></span>
    </div>
  `;

  return html;
}

function renderPlanRow(task, weekLabel, index) {
  const dl          = new Date(task.deadline);
  const isOverdue   = dl < new Date();
  const priClass    = task.priority >= 4 ? 'pri-high' : task.priority >= 3 ? 'pri-medium' : 'pri-low';
  const priLabel    = ['','Low','Low-Med','Medium','High','Critical'][task.priority] || 'Med';
  const formattedDl = dl.toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true
  });

  return `
    <tr ${isOverdue ? 'style="opacity:0.7"' : ''}>
      <td class="col-week">${escHtml(weekLabel)}</td>
      <td class="col-task">
        ${isOverdue ? '⚠️ ' : ''}${escHtml(task.title)}
        ${isOverdue ? '<br><small style="color:var(--danger);font-size:0.7rem">OVERDUE</small>' : ''}
      </td>
      <td class="col-dl">${formattedDl}</td>
      <td class="col-pri">
        <span class="priority-pill ${priClass}">${priLabel}</span>
      </td>
    </tr>
  `;
}

// ── WEEK LABEL ────────────────────────────────────────────────
function getWeekLabel(daysUntil) {
  if (daysUntil < 0)   return 'Overdue';
  if (daysUntil === 0) return 'Today';
  if (daysUntil === 1) return 'Tomorrow';
  if (daysUntil <= 7)  return 'This Week';
  if (daysUntil <= 14) return 'Next Week';
  if (daysUntil <= 21) return 'Week 3';
  if (daysUntil <= 28) return 'Week 4';
  const week = Math.ceil(daysUntil / 7);
  return `Week ${week}`;
}

// ── PRINT ─────────────────────────────────────────────────────
function printPlan() {
  window.print();
}
