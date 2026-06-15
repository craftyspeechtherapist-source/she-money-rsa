/* ── She Money RSA ─ Main JS ── */

// ── Navbar scroll effect
const navbar = document.querySelector('.navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  });
}

// ── Mobile menu
const hamburger = document.querySelector('.hamburger');
const mobileNav = document.querySelector('.mobile-nav');
const mobileClose = document.querySelector('.mobile-nav-close');

if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => mobileNav.classList.add('open'));
  if (mobileClose) mobileClose.addEventListener('click', () => mobileNav.classList.remove('open'));
  mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileNav.classList.remove('open')));
}

// ── Floating coins animation (signature)
function spawnCoins() {
  const canvas = document.querySelector('.coins-canvas');
  if (!canvas) return;
  const symbols = ['₽', '$', '€', '£', 'R'];
  for (let i = 0; i < 14; i++) {
    const coin = document.createElement('div');
    coin.className = 'coin';
    coin.style.setProperty('--dur', `${3 + Math.random() * 4}s`);
    coin.style.setProperty('--delay', `${Math.random() * 5}s`);
    coin.style.left = `${10 + Math.random() * 80}%`;
    coin.style.width = coin.style.height = `${20 + Math.random() * 18}px`;
    coin.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    coin.style.fontSize = '.65rem';
    coin.style.display = 'flex';
    coin.style.alignItems = 'center';
    coin.style.justifyContent = 'center';
    coin.style.color = '#120720';
    coin.style.fontWeight = '700';
    canvas.appendChild(coin);
  }
}
spawnCoins();

// ── GSAP hero stagger (via CDN)
window.addEventListener('load', () => {
  if (typeof gsap !== 'undefined') {
    gsap.from('.hero-badge', { opacity: 0, y: 20, duration: .7, ease: 'power2.out' });
    gsap.from('.hero h1', { opacity: 0, y: 40, duration: .9, delay: .2, ease: 'power3.out' });
    gsap.from('.hero p', { opacity: 0, y: 30, duration: .7, delay: .5, ease: 'power2.out' });
    gsap.from('.hero-btns', { opacity: 0, y: 20, duration: .7, delay: .7, ease: 'power2.out' });
    gsap.from('.hero-stat', { opacity: 0, y: 20, duration: .6, delay: .9, stagger: .15, ease: 'power2.out' });
  }
});

// ── Scroll reveal
const reveals = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); } });
}, { threshold: 0.12 });
reveals.forEach(el => revealObserver.observe(el));

// ── CountUp animation
function countUp(el) {
  const target = parseInt(el.dataset.count);
  const duration = 1800;
  const start = performance.now();
  const suffix = el.dataset.suffix || '';
  const update = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target) + suffix;
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target + suffix;
  };
  requestAnimationFrame(update);
}

const countObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      countUp(e.target);
      countObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-count]').forEach(el => countObserver.observe(el));

// ── Contact form state
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  const btn = contactForm.querySelector('.form-submit-btn');
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    btn.textContent = 'Sending…';
    btn.disabled = true;
    // Simulate send — swap for Formspree / EmailJS endpoint
    await new Promise(r => setTimeout(r, 1800));
    btn.textContent = '✓ Message Sent!';
    btn.style.background = '#4ade80';
    btn.style.color = '#0a2e0a';
    setTimeout(() => {
      btn.textContent = 'Send Message';
      btn.disabled = false;
      btn.style.background = '';
      btn.style.color = '';
      contactForm.reset();
    }, 3500);
  });
}

// ── Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ── Logo icon — injected into every .nav-logo on every page
(function injectLogoIcon() {
  const ICON = `<svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true" style="flex-shrink:0;display:block">
    <circle cx="18" cy="18" r="16.5" fill="#1A0810" stroke="#C4857A" stroke-width="1.5"/>
    <circle cx="18" cy="18" r="13" fill="none" stroke="#C4857A" stroke-width="0.6" opacity="0.22"/>
    <line x1="18" y1="5.5" x2="18" y2="9" stroke="#C4857A" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="18" y1="27" x2="18" y2="30.5" stroke="#C4857A" stroke-width="1.5" stroke-linecap="round"/>
    <text x="18" y="25" text-anchor="middle" font-family="Cormorant Garamond,Georgia,serif" font-style="italic" font-size="22" font-weight="600" fill="#C4857A">S</text>
  </svg>`;

  document.querySelectorAll('.nav-logo').forEach(el => {
    if (el.querySelector('svg')) return;
    el.style.display    = 'inline-flex';
    el.style.alignItems = 'center';
    el.style.gap        = '10px';
    el.insertAdjacentHTML('afterbegin', ICON);
  });
})();
