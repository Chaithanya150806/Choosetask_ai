/* ═══════════════════════════════════════════════════════════
   voice.js — Web Speech API + NLP command parser
   ═══════════════════════════════════════════════════════════ */

let _recognition = null;
let _isListening = false;

// ── SETUP RECOGNITION ─────────────────────────────────────────
function initSpeechRecognition() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) return null;

  const rec = new SpeechRec();
  rec.lang = 'en-US';
  rec.continuous = false;
  rec.interimResults = false;
  rec.maxAlternatives = 3;

  rec.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map(r => r[0].transcript)
      .join(' ')
      .trim();
    updateVoiceStatus(`Heard: "${transcript}"`);
    processVoiceCommand(transcript);
  };

  rec.onerror = (event) => {
    const msgs = {
      'no-speech':        'No speech detected. Try again.',
      'aborted':          'Listening stopped.',
      'not-allowed':      'Microphone access denied. Please allow microphone.',
      'network':          'Network error. Check your connection.',
      'service-not-allowed': 'Speech service not allowed.',
    };
    const msg = msgs[event.error] || `Voice error: ${event.error}`;
    showToast(msg, 'warning');
    stopVoice();
  };

  rec.onend = () => {
    _isListening = false;
    hideVoiceIndicator();
  };

  return rec;
}

// ── START / STOP ──────────────────────────────────────────────
function startVoice() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    showToast('Voice recognition not supported. Please use Chrome or Edge.', 'warning');
    return;
  }
  if (_isListening) {
    showToast('Already listening!', 'info');
    return;
  }

  _recognition = initSpeechRecognition();
  if (!_recognition) return;

  try {
    _recognition.start();
    _isListening = true;
    showVoiceIndicator('🎤 Listening… Say "Add [task] [time] priority [1-5]"');
    showToast('🎤 Listening! Say a command…', 'info', 2000);
  } catch (e) {
    showToast('Could not start microphone.', 'error');
  }
}

function stopVoice() {
  if (_recognition) {
    try { _recognition.stop(); } catch { /* ignore */ }
  }
  _isListening = false;
  hideVoiceIndicator();
  showToast('Voice stopped.', 'info', 1500);
}

// ── INDICATOR ─────────────────────────────────────────────────
function showVoiceIndicator(text) {
  const ind    = document.getElementById('voice-indicator');
  const status = document.getElementById('voice-status-text');
  if (ind)    ind.classList.remove('hidden');
  if (status) status.textContent = text;
}
function hideVoiceIndicator() {
  document.getElementById('voice-indicator')?.classList.add('hidden');
}
function updateVoiceStatus(text) {
  const status = document.getElementById('voice-status-text');
  if (status) status.textContent = text;
}

// ── COMMAND PROCESSING ────────────────────────────────────────
function processVoiceCommand(transcript) {
  const lower = transcript.toLowerCase().trim();

  // Only handle "add" commands
  const addMatch = lower.match(/^(?:add|create|new|set)\s+(.+)/i);
  if (!addMatch) {
    showToast(`Command not recognized. Say "Add [task name] [time] priority [1-5]"`, 'warning');
    hideVoiceIndicator();
    return;
  }

  const parsed = parseVoiceCommand(lower);
  if (!parsed.title) {
    showToast('Could not extract task name. Please try again.', 'warning');
    hideVoiceIndicator();
    return;
  }

  // Auto-fill the add task modal
  document.getElementById('task-title').value    = parsed.title;
  document.getElementById('task-deadline').value = parsed.deadline;
  document.getElementById('task-priority').value = parsed.priority;
  updatePriorityDisplay(parsed.priority);

  openModal('modal-add-task');
  hideVoiceIndicator();
  showToast(`✅ Parsed: "${parsed.title}" | Priority ${parsed.priority}`, 'success', 4000);
}

// ── NLP PARSER ────────────────────────────────────────────────
/**
 * Parse natural language like:
 * "add os assignment tomorrow 10 pm priority 4"
 * "add math homework friday 3pm priority 2"
 * "add project next week priority 5"
 *
 * Returns: { title, deadline (datetime-local string), priority }
 */
function parseVoiceCommand(text) {
  let remaining = text.toLowerCase();

  // Remove leading trigger word
  remaining = remaining.replace(/^\s*(?:add|create|new|set)\s+/i, '');

  // 1. Extract priority number (e.g. "priority 4", "p 3")
  let priority = 3;
  const priorityMatch = remaining.match(/\bpriority\s*(\d)\b/i)
                     || remaining.match(/\bp\s*(\d)\b/);
  if (priorityMatch) {
    priority = Math.min(5, Math.max(1, parseInt(priorityMatch[1])));
    remaining = remaining.replace(priorityMatch[0], '').trim();
  }

  // 2. Extract time (e.g. "10 pm", "3pm", "10:30 am")
  let hour = 23, minute = 59; // default: end of day
  const timeMatch = remaining.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  if (timeMatch) {
    hour   = parseInt(timeMatch[1]);
    minute = timeMatch[2] ? parseInt(timeMatch[2]) : 0;
    const period = timeMatch[3].toLowerCase();
    if (period === 'pm' && hour !== 12) hour += 12;
    if (period === 'am' && hour === 12) hour  = 0;
    remaining = remaining.replace(timeMatch[0], '').trim();
  }

  // 3. Extract date keywords
  const deadline = new Date();
  deadline.setSeconds(0);
  deadline.setMilliseconds(0);

  const dayNames = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  let foundDate = false;

  if (/\btoday\b/.test(remaining)) {
    remaining = remaining.replace(/\btoday\b/, '').trim();
    foundDate = true;
  } else if (/\btomorrow\b/.test(remaining)) {
    deadline.setDate(deadline.getDate() + 1);
    remaining = remaining.replace(/\btomorrow\b/, '').trim();
    foundDate = true;
  } else if (/\bnext week\b/.test(remaining)) {
    deadline.setDate(deadline.getDate() + 7);
    remaining = remaining.replace(/\bnext week\b/, '').trim();
    foundDate = true;
  } else if (/\bnext month\b/.test(remaining)) {
    deadline.setMonth(deadline.getMonth() + 1);
    remaining = remaining.replace(/\bnext month\b/, '').trim();
    foundDate = true;
  } else {
    // day of week
    for (const day of dayNames) {
      if (remaining.includes(day)) {
        const target  = dayNames.indexOf(day);
        const current = deadline.getDay();
        let daysUntil = target - current;
        if (daysUntil <= 0) daysUntil += 7;
        deadline.setDate(deadline.getDate() + daysUntil);
        remaining = remaining.replace(new RegExp(`\\b${day}\\b`), '').trim();
        foundDate = true;
        break;
      }
    }
    // "in N days"
    const inDaysMatch = remaining.match(/\bin\s+(\d+)\s+days?\b/i);
    if (inDaysMatch) {
      deadline.setDate(deadline.getDate() + parseInt(inDaysMatch[1]));
      remaining = remaining.replace(inDaysMatch[0], '').trim();
      foundDate = true;
    }
  }

  // If no date found, default: tomorrow
  if (!foundDate) deadline.setDate(deadline.getDate() + 1);

  deadline.setHours(hour, minute, 0, 0);

  // 4. Clean up remaining = task title
  // Remove filler words
  remaining = remaining
    .replace(/\bat\b/g, '')
    .replace(/\bthe\b/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Capitalize first letter
  const title = remaining
    ? remaining.charAt(0).toUpperCase() + remaining.slice(1)
    : '';

  // Format deadline as datetime-local value
  const pad = n => String(n).padStart(2, '0');
  const dlStr = `${deadline.getFullYear()}-${pad(deadline.getMonth()+1)}-${pad(deadline.getDate())}T${pad(deadline.getHours())}:${pad(deadline.getMinutes())}`;

  return { title, deadline: dlStr, priority };
}
