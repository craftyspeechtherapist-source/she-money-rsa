/* ── She Money RSA ─ Email Capture System ── */

/* ─────────────────────────────────────────────────────
   SETUP: Paste your Formspree Form ID below.
   Get one free at https://formspree.io (takes 2 min).
   It looks like: xrgwkpbz
   ───────────────────────────────────────────────────── */
const FORMSPREE_ID = 'YOUR_FORM_ID_HERE';

const SMR = {
  STORAGE_KEY: 'smr_subscribers',
  POPUP_KEY:   'smr_popup_seen',

  isConfigured() {
    return FORMSPREE_ID !== 'YOUR_FORM_ID_HERE' && FORMSPREE_ID.length > 4;
  },

  endpoint() {
    return `https://formspree.io/f/${FORMSPREE_ID}`;
  },

  getSubscribers() {
    try { return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]'); }
    catch { return []; }
  },

  addSubscriber(name, email, source) {
    const subs = this.getSubscribers();
    if (subs.find(s => s.email.toLowerCase() === email.toLowerCase())) return 'duplicate';
    const entry = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      source,
      date: new Date().toISOString(),
    };
    subs.unshift(entry);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(subs));
    this.updateCountBadges();
    return 'ok';
  },

  exportCSV() {
    const subs = this.getSubscribers();
    if (!subs.length) { alert('No subscribers yet.'); return; }
    const header = ['ID','Name','Email','Source','Date'];
    const rows = subs.map(s => [
      s.id, `"${s.name}"`, s.email, s.source,
      new Date(s.date).toLocaleString('en-ZA')
    ]);
    const csv = [header, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `smr-subscribers-${new Date().toISOString().split('T')[0]}.csv`;
    a.click(); URL.revokeObjectURL(url);
  },

  updateCountBadges() {
    const count = this.getSubscribers().length;
    document.querySelectorAll('[data-sub-count]').forEach(el => el.textContent = count);
  },

  // ── Send to Formspree → email arrives in your inbox
  async sendToFormspree(name, email, source) {
    if (!this.isConfigured()) return { ok: false, reason: 'not_configured' };
    try {
      const res = await fetch(this.endpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name: name || 'Not provided',
          email,
          source,
          _subject: `💌 New subscriber from She Money RSA website — ${source}`,
          _replyto: email,
        }),
      });
      const data = await res.json();
      return { ok: res.ok, data };
    } catch (err) {
      return { ok: false, reason: 'network_error' };
    }
  },

  async handleSubmit(form, source, onSuccess) {
    const nameEl  = form.querySelector('[name="name"]');
    const emailEl = form.querySelector('[name="email"]');
    const btn     = form.querySelector('button[type="submit"], .popup-submit');
    const name    = nameEl  ? nameEl.value.trim()  : '';
    const email   = emailEl ? emailEl.value.trim() : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emailEl.style.borderColor = '#f87171';
      emailEl.focus();
      setTimeout(() => emailEl.style.borderColor = '', 2000);
      return;
    }

    btn.disabled = true;
    const origText = btn.textContent;
    btn.textContent = 'Saving…';

    // 1. Save locally (always works, no setup needed)
    const result = this.addSubscriber(name, email, source);

    // 2. Send to Formspree → you receive an email
    if (result !== 'duplicate') {
      this.sendToFormspree(name, email, source);
    }

    btn.textContent = origText;
    btn.disabled = false;

    if (result === 'duplicate') {
      emailEl.style.borderColor = '#d4a060';
      emailEl.value = '';
      emailEl.placeholder = 'Already subscribed! 🎉';
      setTimeout(() => { emailEl.placeholder = 'your@email.com'; emailEl.style.borderColor = ''; }, 3000);
      return;
    }

    if (typeof onSuccess === 'function') onSuccess();
    if (nameEl)  nameEl.value  = '';
    if (emailEl) emailEl.value = '';
  },
};

// ── Popup
function initPopup() {
  const overlay = document.getElementById('email-popup-overlay');
  if (!overlay) return;
  const form    = overlay.querySelector('.popup-form');
  const success = overlay.querySelector('.popup-success');
  const closeBtn = overlay.querySelector('.popup-close');

  if (sessionStorage.getItem(SMR.POPUP_KEY)) return;
  const delay = window.location.hash === '#subscribe' ? 500 : 10000;
  setTimeout(() => overlay.classList.add('active'), delay);

  overlay.addEventListener('click', e => { if (e.target === overlay) closePopup(); });
  if (closeBtn) closeBtn.addEventListener('click', closePopup);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePopup(); });

  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      await SMR.handleSubmit(form, 'popup', () => {
        form.style.display = 'none';
        success.style.display = 'block';
        setTimeout(closePopup, 3500);
      });
    });
  }

  function closePopup() {
    overlay.classList.remove('active');
    sessionStorage.setItem(SMR.POPUP_KEY, '1');
  }
}

// ── Inline subscribe forms
function initInlineForms() {
  document.querySelectorAll('[data-email-form]').forEach(form => {
    const source      = form.dataset.emailForm || 'inline';
    const feedbackEl  = form.querySelector('[data-feedback]');
    const redirectUrl = form.dataset.successRedirect;

    form.addEventListener('submit', async e => {
      e.preventDefault();
      await SMR.handleSubmit(form, source, () => {
        if (redirectUrl) {
          if (feedbackEl) {
            feedbackEl.innerHTML = '✅ You\'re in! Opening your guide now…';
            feedbackEl.style.color = '#4ade80';
            feedbackEl.style.display = 'block';
          }
          setTimeout(() => { window.location.href = redirectUrl + '?ref=freebie'; }, 1200);
        } else if (feedbackEl) {
          feedbackEl.textContent = '🎉 You\'re in! We\'ll keep you in the loop.';
          feedbackEl.style.color = '#C4857A';
          feedbackEl.style.display = 'block';
          setTimeout(() => feedbackEl.style.display = 'none', 4000);
        }
      });
    });
  });
}

// ── Admin page
function initAdmin() {
  const tableBody = document.getElementById('admin-table-body');
  if (!tableBody) return;

  // Show setup warning if Formspree not configured
  const setupBanner = document.getElementById('setup-banner');
  if (setupBanner) {
    setupBanner.style.display = SMR.isConfigured() ? 'none' : 'block';
  }
  const configStatus = document.getElementById('config-status');
  if (configStatus) {
    configStatus.textContent = SMR.isConfigured()
      ? '✓ Connected — emails going to your inbox'
      : '⚠ Not connected yet — follow the 3 steps below';
    configStatus.style.color = SMR.isConfigured() ? '#4ade80' : '#f59e0b';
  }

  function renderTable() {
    const subs    = SMR.getSubscribers();
    const search  = (document.getElementById('admin-search')?.value || '').toLowerCase();
    const filter  = document.getElementById('admin-filter')?.value || 'all';
    const filtered = subs.filter(s => {
      const matchSearch = !search || s.name.toLowerCase().includes(search) || s.email.toLowerCase().includes(search);
      const matchFilter = filter === 'all' || s.source === filter;
      return matchSearch && matchFilter;
    });

    const totalEl = document.getElementById('stat-total');
    const todayEl = document.getElementById('stat-today');
    const weekEl  = document.getElementById('stat-week');
    if (totalEl) totalEl.textContent = subs.length;
    if (todayEl) {
      const today = new Date().toDateString();
      todayEl.textContent = subs.filter(s => new Date(s.date).toDateString() === today).length;
    }
    if (weekEl) {
      const weekAgo = Date.now() - 7*24*60*60*1000;
      weekEl.textContent = subs.filter(s => new Date(s.date) > weekAgo).length;
    }

    if (!filtered.length) {
      tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:3rem;color:rgba(245,235,232,.3);">
        ${subs.length ? 'No results match your search.' : 'No subscribers yet — share your site to start collecting!'}
      </td></tr>`;
      return;
    }

    tableBody.innerHTML = filtered.map(s => {
      const tagClass = `tag-${s.source?.replace(/[^a-z]/g,'') || 'popup'}`;
      return `<tr>
        <td>${s.name || '<span style="opacity:.35">—</span>'}</td>
        <td><a href="mailto:${s.email}" style="color:var(--gold);text-decoration:none;">${s.email}</a></td>
        <td><span class="tag ${tagClass}">${s.source}</span></td>
        <td>${new Date(s.date).toLocaleDateString('en-ZA',{day:'2-digit',month:'short',year:'numeric'})}</td>
        <td><button onclick="deleteSubscriber(${s.id})" style="background:rgba(255,80,80,.1);border:1px solid rgba(255,80,80,.2);color:#f87171;border-radius:6px;padding:.25rem .6rem;cursor:pointer;font-size:.78rem;">Delete</button></td>
      </tr>`;
    }).join('');
  }

  window.deleteSubscriber = function(id) {
    if (!confirm('Remove this subscriber?')) return;
    const subs = SMR.getSubscribers().filter(s => s.id !== id);
    localStorage.setItem(SMR.STORAGE_KEY, JSON.stringify(subs));
    renderTable(); SMR.updateCountBadges();
  };

  window.clearAllSubscribers = function() {
    if (!confirm('Delete ALL subscribers? This cannot be undone.')) return;
    localStorage.removeItem(SMR.STORAGE_KEY);
    renderTable(); SMR.updateCountBadges();
  };

  document.getElementById('admin-search')?.addEventListener('input', renderTable);
  document.getElementById('admin-filter')?.addEventListener('change', renderTable);
  document.getElementById('export-btn')?.addEventListener('click', () => SMR.exportCSV());

  // Seed demo data on first open
  if (!SMR.getSubscribers().length) {
    const demos = [
      { id:1700000001, name:'Thandi Nkosi',   email:'thandi@example.com',  source:'popup',    date:new Date(Date.now()-2*86400000).toISOString() },
      { id:1700000002, name:'Zanele Mokoena', email:'zanele@example.com',  source:'freebie',  date:new Date(Date.now()-5*86400000).toISOString() },
      { id:1700000003, name:'Lerato Khumalo', email:'lerato@example.com',  source:'footer',   date:new Date(Date.now()-1*86400000).toISOString() },
      { id:1700000004, name:'Nomsa Dlamini',  email:'nomsa@example.com',   source:'services', date:new Date(Date.now()-3*86400000).toISOString() },
    ];
    localStorage.setItem(SMR.STORAGE_KEY, JSON.stringify(demos));
  }
  renderTable();
}

document.addEventListener('DOMContentLoaded', () => {
  SMR.updateCountBadges();
  initPopup();
  initInlineForms();
  initAdmin();
});
