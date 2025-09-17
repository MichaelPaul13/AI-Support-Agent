// public/app.js
const chatEl = document.getElementById('chat');
const msgEl  = document.getElementById('msg');
const sendEl = document.getElementById('send');
const typing = document.getElementById('typing');
const tenantBadge = document.getElementById('tenant');

const tenantKey = localStorage.getItem('tenantKey') || 'default';
if (tenantBadge) tenantBadge.textContent = tenantKey;

sendEl.addEventListener('click', send);
msgEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
});

async function loadHistory() {
  const res  = await fetch('/api/chatbot/history', {
    headers: { 'x-tenant-key': tenantKey }
  });
  const rows = await res.json();
  chatEl.innerHTML = '';
  for (const m of rows) {
    addBubble(m.role, m.text, m.source);
  }
  chatEl.scrollTop = chatEl.scrollHeight;
}

function addBubble(role, text, source) {
  const wrap = document.createElement('div');
  wrap.className = 'bubble ' + (role === 'user' ? 'me' : 'bot');

  const body = document.createElement('div');
  body.className = 'body';
  body.textContent = text;
  wrap.appendChild(body);

  if (role === 'assistant') {
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = source ? `[${source}]` : '';
    // copy icon
    const copy = document.createElement('button');
    copy.className = 'copy';
    copy.title = 'Copy';
    copy.textContent = '⧉';
    copy.onclick = () => navigator.clipboard.writeText(text);
    meta.appendChild(copy);
    wrap.appendChild(meta);
  }

  chatEl.appendChild(wrap);
}

async function send() {
  const text = msgEl.value.trim();
  if (!text) return;

  addBubble('user', text);
  msgEl.value = '';
  typing.style.display = '';

  try {
    const res = await fetch('/api/chatbot', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-tenant-key': tenantKey
      },
      body: JSON.stringify({ message: text })
    });
    const data = await res.json();
    typing.style.display = 'none';

    if (data && data.reply) {
      addBubble('assistant', data.reply, data.source || 'AI');
      chatEl.scrollTop = chatEl.scrollHeight;
    } else {
      addBubble('assistant', 'Sorry, no reply.', 'AI');
    }
  } catch (e) {
    typing.style.display = 'none';
    addBubble('assistant', 'Network error: ' + e.message, 'AI');
  }
}

loadHistory();
