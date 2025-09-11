// public/app.js
(function () {
  const chatEl   = document.getElementById('chat');
  const msgEl    = document.getElementById('msg');
  const sendEl   = document.getElementById('send');
  const typingEl = document.getElementById('typing');

  function bubble(text, who = 'bot') {
    const div = document.createElement('div');
    div.className = `bubble ${who}`;
    div.innerHTML = (text || '').toString()
      .replace(/\n/g, '<br>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    chatEl.appendChild(div);
    chatEl.scrollTop = chatEl.scrollHeight;
  }

  async function send() {
    const text = msgEl.value.trim();
    if (!text) return;
    bubble(text, 'user');
    msgEl.value = '';

    typingEl.style.display = '';

    try {
      const res = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });

      // If server failed, show the reason
      if (!res.ok) {
        let errText = `Request failed (${res.status})`;
        try {
          const j = await res.json();
          if (j?.error) errText = j.error;
        } catch {}
        bubble(`⚠️ ${errText}`, 'bot');
        return;
      }

      const data = await res.json();
      bubble(data.reply || '⚠️ Empty reply', 'bot');
    } catch (e) {
      bubble(`⚠️ Network error: ${e.message}`, 'bot');
    } finally {
      typingEl.style.display = 'none';
    }
  }

  sendEl.addEventListener('click', send);
  msgEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault(); send();
    }
  });

  // Load recent history (optional)
  (async () => {
    try {
      const res = await fetch('/api/history');
      const data = await res.json();
      data.forEach(d => { bubble(d.text, 'user'); bubble(d.reply, 'bot'); });
    } catch {}
  })();
})();
