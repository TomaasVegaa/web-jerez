// ============================================================
// ESTUDIO CONTABLE LORENA JEREZ — script.js
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  // ── 1. NAVBAR scroll effect ────────────────────────────────
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  // ── 2. HAMBURGER mobile menu ───────────────────────────────
  const hamburger   = document.getElementById('hamburger');
  const navLinks    = document.getElementById('nav-links');
  const overlayBg   = document.getElementById('overlay-bg');

  function closeMenu() {
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
    overlayBg.classList.remove('show');
    document.body.style.overflow = '';
  }
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    overlayBg.classList.toggle('show', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
  overlayBg.addEventListener('click', closeMenu);
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

  // ── 3. FADE-IN on scroll ───────────────────────────────────
  const fadeEls = document.querySelectorAll('.fade-in');
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        fadeObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  fadeEls.forEach(el => fadeObserver.observe(el));

  // ── 4. ANIMATED COUNTERS ───────────────────────────────────
  const counters = document.querySelectorAll('.metric-number[data-target]');

  function animateCounter(el) {
    const target   = parseInt(el.dataset.target, 10);
    const duration = 2200; // ms
    const startTime = performance.now();

    // easeOutCubic
    function ease(t) { return 1 - Math.pow(1 - t, 3); }

    function tick(now) {
      const elapsed  = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const value    = Math.round(ease(progress) * target);
      el.textContent = value.toLocaleString('es-AR');
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        counterObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach(c => counterObserver.observe(c));

  // ── 5. CONTACT FORM async submit ──────────────────────────
  const form       = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn  = document.getElementById('submit-btn');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Basic validation
      const requiredFields = form.querySelectorAll('[required]');
      let valid = true;
      requiredFields.forEach(f => {
        if (!f.value.trim()) {
          f.style.borderColor = '#EF4444';
          valid = false;
        } else {
          f.style.borderColor = '';
        }
      });
      if (!valid) {
        showStatus('Por favor completá todos los campos obligatorios.', 'error');
        return;
      }

      // State: sending
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="spinner"></span> Enviando...`;
      showStatus('Enviando tu consulta...', 'sending');

      const data = new FormData(form);

      try {
        // Replace YOUR_FORMSPREE_ID with your actual Formspree endpoint
        const endpoint = form.dataset.endpoint || 'https://formspree.io/f/YOUR_FORMSPREE_ID';

        const response = await fetch(endpoint, {
          method: 'POST',
          body: data,
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          showStatus('✅ ¡Consulta enviada con éxito! Nos pondremos en contacto a la brevedad.', 'success');
          form.reset();
        } else {
          const errorData = await response.json();
          const msg = (errorData.errors || []).map(e => e.message).join(', ') || 'Error desconocido.';
          showStatus(`❌ Hubo un error al enviar: ${msg}. Por favor intentá nuevamente o contactanos directamente.`, 'error');
        }
      } catch {
        // If no endpoint configured or network error — show success simulation for demo
        if (!form.dataset.endpoint || form.dataset.endpoint.includes('YOUR_FORMSPREE_ID')) {
          showStatus('✅ ¡Formulario enviado! (Modo demo — configurá tu endpoint en Formspree para recibir los mensajes reales)', 'success');
          form.reset();
        } else {
          showStatus('❌ Error de conexión. Por favor verificá tu conexión e intentá nuevamente.', 'error');
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `📩 Enviar Consulta`;
      }
    });
  }

  function showStatus(msg, type) {
    formStatus.textContent = msg;
    formStatus.className = `form-status ${type}`;
  }

  // ── 6. SMOOTH scroll for anchor links ─────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = navbar.offsetHeight + 20;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ── 7. Active nav highlight on scroll ────────────────────
  const sections = document.querySelectorAll('section[id]');
  const navAnchs = document.querySelectorAll('.nav-links a[href^="#"]');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAnchs.forEach(a => {
          a.style.color = '';
          if (a.getAttribute('href') === `#${entry.target.id}`) {
            a.style.color = '#14B8A8';
          }
        });
      }
    });
  }, { threshold: 0.3 });

  sections.forEach(s => sectionObserver.observe(s));

});
