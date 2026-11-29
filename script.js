/**
 * Portfolio — Vaikunth Ankola
 * Vanilla JavaScript: theme toggle, mobile nav, progress bar, scroll reveal.
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. THEME CONTROLLER ─────────────────────────────────────────── */
  const themeCheckbox = document.getElementById('theme-checkbox');
  const storedTheme = localStorage.getItem('va_theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  // Default to dark mode (as shown in design reference) unless user explicitly saved light
  const currentTheme = storedTheme ? storedTheme : (prefersDark ? 'dark' : 'dark');
  document.documentElement.setAttribute('data-theme', currentTheme);

  if (themeCheckbox) {
    themeCheckbox.checked = (currentTheme === 'dark');

    themeCheckbox.addEventListener('change', () => {
      const nextTheme = themeCheckbox.checked ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', nextTheme);
      localStorage.setItem('va_theme', nextTheme);
    });
  }

  /* ── 2. MOBILE NAVIGATION ────────────────────────────────────────── */
  const menuBtn = document.getElementById('mobile-menu-btn');
  const nav = document.getElementById('primary-nav');

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open');
    });

    nav.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        menuBtn.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
      });
    });
  }

  /* ── 3. TOP READING PROGRESS BAR ─────────────────────────────────── */
  const bar = document.getElementById('reading-progress');

  function updateProgress() {
    if (!bar) return;
    const scrolled = window.scrollY;
    const total = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    bar.style.width = total > 0 ? (scrolled / total) * 100 + '%' : '0%';
  }

  window.addEventListener('scroll', updateProgress, { passive: true });

  /* ── 4. SCROLL REVEAL (IntersectionObserver) ─────────────────────── */
  const reveals = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ── 5. SKILLS NAVIGATION TABS ───────────────────────────────────── */
  const skillTabBtns = document.querySelectorAll('.skills-tab-btn');
  const skillTabPanels = document.querySelectorAll('.skills-tab-panel');

  if (skillTabBtns.length > 0) {
    skillTabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-tab');

        // Deactivate all tab buttons
        skillTabBtns.forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
          b.setAttribute('tabindex', '-1');
        });

        // Hide all tab panels
        skillTabPanels.forEach((panel) => {
          panel.classList.remove('is-active');
          panel.removeAttribute('hidden');
          panel.style.display = 'none';
        });

        // Activate selected button
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        btn.setAttribute('tabindex', '0');

        // Reveal selected panel
        const targetPanel = document.getElementById(targetId);
        if (targetPanel) {
          targetPanel.classList.add('is-active');
          targetPanel.removeAttribute('hidden');
          targetPanel.style.display = 'block';
        }
      });

      // Accessible keyboard arrow key navigation
      btn.addEventListener('keydown', (e) => {
        const tabsArray = Array.from(skillTabBtns);
        const index = tabsArray.indexOf(btn);

        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const nextIndex = (index + 1) % tabsArray.length;
          tabsArray[nextIndex].focus();
          tabsArray[nextIndex].click();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prevIndex = (index - 1 + tabsArray.length) % tabsArray.length;
          tabsArray[prevIndex].focus();
          tabsArray[prevIndex].click();
        }
      });
    });
  }

  /* ── 6. GEOMETRIC PARTICLE SPAWNER CURSOR ───────────────────────── */
  const cursorDot = document.getElementById('cursor-dot');

  if (window.matchMedia('(pointer: fine)').matches) {
    let lastX = -100;
    let lastY = -100;
    let lastSpawnTime = 0;
    const spawnThrottle = 32; // Spawns smoothly every ~32ms while in motion
    const minDistance = 14;   // Minimum distance moved before spawning a shape
    const shapes = ['shape-square', 'shape-diamond', 'shape-circle', 'shape-triangle', 'shape-cross'];

    function spawnParticle(x, y) {
      const particle = document.createElement('div');
      const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
      particle.className = `cursor-particle ${randomShape}`;

      // Random micro drift and rotation for organic dispersal
      const angle = Math.random() * Math.PI * 2;
      const distance = 14 + Math.random() * 22;
      const driftX = Math.cos(angle) * distance;
      const driftY = Math.sin(angle) * distance - (6 + Math.random() * 8); // slight upward float
      const rot = (Math.random() - 0.5) * 180;

      particle.style.setProperty('--tx', `${x}px`);
      particle.style.setProperty('--ty', `${y}px`);
      particle.style.setProperty('--drift-x', `${driftX}px`);
      particle.style.setProperty('--drift-y', `${driftY}px`);
      particle.style.setProperty('--rot', `${rot}deg`);

      document.body.appendChild(particle);

      // Clean removal after animation finishes (0.8s)
      setTimeout(() => {
        if (particle.parentNode) {
          particle.parentNode.removeChild(particle);
        }
      }, 820);
    }

    window.addEventListener('mousemove', (e) => {
      const curX = e.clientX;
      const curY = e.clientY;

      if (cursorDot) {
        cursorDot.style.opacity = '1';
        cursorDot.style.transform = `translate(${curX}px, ${curY}px) translate(-50%, -50%)`;
      }

      const now = performance.now();
      const dist = Math.hypot(curX - lastX, curY - lastY);

      if (now - lastSpawnTime > spawnThrottle && dist > minDistance) {
        spawnParticle(curX, curY);
        lastX = curX;
        lastY = curY;
        lastSpawnTime = now;
      }
    }, { passive: true });

    // Burst of shapes on click
    window.addEventListener('mousedown', (e) => {
      for (let i = 0; i < 4; i++) {
        spawnParticle(e.clientX, e.clientY);
      }
    });

    document.addEventListener('mouseleave', () => {
      if (cursorDot) cursorDot.style.opacity = '0';
    });

    document.addEventListener('mouseenter', () => {
      if (cursorDot) cursorDot.style.opacity = '1';
    });
  }
});
