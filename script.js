/**
 * for kaycee ♡
 * Interactive 3-scene scrapbook surprise:
 *   1. Curious Chiikawa greeting with playful dodging "No" button
 *   2. Blooming pink stargazer lilies + drifting petals
 *   3. "crush ko" Polaroid reveal, lightbox viewer, and replay
 */
document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const body = document.body;
  const petalLayer = document.getElementById('petal-layer');
  const lilyStage = document.getElementById('lily-stage');

  const sceneGreeting = document.getElementById('scene-greeting');
  const sceneLilies = document.getElementById('scene-lilies');
  const sceneGallery = document.getElementById('scene-gallery');

  const btnNo = document.getElementById('btn-no');
  const btnYes = document.getElementById('btn-yes');
  const cheekyMsg = document.getElementById('cheeky-msg');
  const btnMore = document.getElementById('btn-more');
  const btnReplay = document.getElementById('btn-replay');

  const polaroidCards = Array.from(document.querySelectorAll('.polaroid-card'));
  const lightbox = document.getElementById('lightbox');
  const lightboxBackdrop = lightbox.querySelector('.lightbox-backdrop');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  /* ------------------------------------------------------------------------
     State & Configuration
     ------------------------------------------------------------------------ */
  const CHEEKY_PROMPTS = [
    'are you sure? 🥺',
    'wait, just one peek? ✨',
    'wrong button hehe 💗',
    'chiikawa is begging pls 🥺👉👈',
    'okay fine, only ✓ works now~ 💕'
  ];

  const MAX_NO_ATTEMPTS = CHEEKY_PROMPTS.length;

  const photos = polaroidCards.map((card) => {
    const img = card.querySelector('img');
    return {
      src: img.getAttribute('src'),
      alt: img.getAttribute('alt') || '',
      caption: card.dataset.caption || ''
    };
  });

  let currentScene = 'greeting';
  let noDodgeCount = 0;
  let noOffset = { x: 0, y: 0 };
  let bloomTimer = null;
  let galleryTimer = null;
  let lightboxHideTimer = null;
  let currentLightboxIndex = 0;
  let lastFocusedEl = null;
  let touchStartX = null;

  const supportsFineHover = () =>
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Scene 1: Playful "No" Button Dodge & "Yes" Burst
     ------------------------------------------------------------------------ */
  function showCheekyMessage(text) {
    cheekyMsg.textContent = text;
    cheekyMsg.classList.add('is-shown');
    cheekyMsg.classList.remove('pop');
    // Force reflow so the pop animation replays cleanly on every update
    void cheekyMsg.offsetWidth;
    cheekyMsg.classList.add('pop');
  }

  function dodgeNoButton(event) {
    if (event) event.preventDefault();
    if (currentScene !== 'greeting' || noDodgeCount >= MAX_NO_ATTEMPTS) return;

    noDodgeCount += 1;
    const message = CHEEKY_PROMPTS[noDodgeCount - 1];
    showCheekyMessage(message);

    // Measure current rect and derive the button's natural (untranslated) box
    const rect = btnNo.getBoundingClientRect();
    const baseLeft = rect.left - noOffset.x;
    const baseRight = rect.right - noOffset.x;
    const baseTop = rect.top - noOffset.y;
    const baseBottom = rect.bottom - noOffset.y;

    const pad = 20;
    const minDx = Math.max(-135, pad - baseLeft);
    const maxDx = Math.min(135, window.innerWidth - pad - baseRight);
    const minDy = Math.max(-110, pad - baseTop);
    const maxDy = Math.min(110, window.innerHeight - pad - baseBottom);

    let nextX = 0;
    let nextY = 0;

    if (noDodgeCount < MAX_NO_ATTEMPTS) {
      // Pick a playful jump inside safe viewport bounds that noticeably moves away
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const candidateX = minDx + Math.random() * Math.max(0, maxDx - minDx);
        const candidateY = minDy + Math.random() * Math.max(0, maxDy - minDy);
        const dist = Math.hypot(candidateX - noOffset.x, candidateY - noOffset.y);
        nextX = candidateX;
        nextY = candidateY;
        if (dist >= 46) break;
      }
    }

    noOffset = { x: nextX, y: nextY };
    const noScale = Math.max(0.58, 1 - noDodgeCount * 0.085);
    btnNo.style.transform = `translate3d(${nextX.toFixed(1)}px, ${nextY.toFixed(1)}px, 0) scale(${noScale.toFixed(3)})`;

    // Subtly enlarge and pulse the Yes button to draw attention
    const yesScale = Math.min(1.16, 1 + noDodgeCount * 0.032);
    btnYes.style.transform = `scale(${yesScale.toFixed(3)})`;
    btnYes.classList.add('is-nudged');

    // After 5 attempts, playfully retire the No button
    if (noDodgeCount >= MAX_NO_ATTEMPTS) {
      btnNo.style.opacity = '0.35';
      btnNo.style.pointerEvents = 'none';
      btnNo.setAttribute('tabindex', '-1');
    }
  }

  btnNo.addEventListener('mouseenter', () => {
    if (supportsFineHover()) {
      dodgeNoButton();
    }
  });

  btnNo.addEventListener('click', (event) => {
    dodgeNoButton(event);
  });

  function spawnYesHearts() {
    if (prefersReducedMotion()) return;
    const rect = btnYes.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;
    const symbols = ['♡', '♥', '✿', '♡', '♥', '✨'];

    symbols.forEach((symbol, index) => {
      const heart = document.createElement('span');
      heart.className = 'burst-heart';
      heart.textContent = symbol;

      const angle = (Math.PI * 2 * index) / symbols.length - Math.PI / 2;
      const radius = 44 + Math.random() * 28;
      heart.style.left = `${originX}px`;
      heart.style.top = `${originY}px`;
      heart.style.setProperty('--bx', `${(Math.cos(angle) * radius).toFixed(1)}px`);
      heart.style.setProperty('--by', `${(Math.sin(angle) * radius - 14).toFixed(1)}px`);
      heart.style.setProperty('--br', `${((Math.random() - 0.5) * 34).toFixed(1)}deg`);

      document.body.appendChild(heart);
      window.setTimeout(() => heart.remove(), 800);
    });
  }

  /* ------------------------------------------------------------------------
     Ambient Drifting Pink Lily Petals (Scenes 2 & 3)
     ------------------------------------------------------------------------ */
  function createPetalElement(index) {
    const petal = document.createElement('div');
    petal.className = 'petal';

    const size = 16 + Math.random() * 14;
    const startX = Math.random() * 100;
    const dur = 9.5 + Math.random() * 5.5;
    const delay = -(Math.random() * dur);
    const driftX = (Math.random() - 0.5) * 140;
    const spin = (Math.random() > 0.5 ? 1 : -1) * (160 + Math.random() * 180);
    const swayDur = 3.2 + Math.random() * 2.4;
    const maxOpacity = 0.45 + Math.random() * 0.35;

    petal.style.setProperty('--size', `${size.toFixed(1)}px`);
    petal.style.setProperty('--start-x', `${startX.toFixed(2)}vw`);
    petal.style.setProperty('--dur', `${dur.toFixed(2)}s`);
    petal.style.setProperty('--delay', `${delay.toFixed(2)}s`);
    petal.style.setProperty('--drift-x', `${driftX.toFixed(1)}px`);
    petal.style.setProperty('--spin', `${spin.toFixed(0)}deg`);
    petal.style.setProperty('--sway-dur', `${swayDur.toFixed(2)}s`);
    petal.style.setProperty('--max-opacity', maxOpacity.toFixed(2));

    const gradId = `miniPetalGrad-${index}`;
    petal.innerHTML = `
      <svg viewBox="0 0 28 38" aria-hidden="true">
        <defs>
          <linearGradient id="${gradId}" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stop-color="#FFF7FA" />
            <stop offset="48%" stop-color="#F6BDD2" />
            <stop offset="100%" stop-color="#D44C7A" />
          </linearGradient>
        </defs>
        <path d="M14,1 C22,9 26,21 20,31 C17,35 15,37 14,37 C13,37 11,35 8,31 C2,21 6,9 14,1 Z"
              fill="url(#${gradId})" />
      </svg>
    `;
    return petal;
  }

  function startPetals() {
    if (prefersReducedMotion()) return;
    petalLayer.innerHTML = '';
    const count = window.innerWidth < 640 ? 14 : 18;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      frag.appendChild(createPetalElement(i));
    }

    petalLayer.appendChild(frag);
    petalLayer.classList.add('is-active');
  }

  function stopPetals() {
    petalLayer.classList.remove('is-active');
    petalLayer.innerHTML = '';
  }

  /* ------------------------------------------------------------------------
     Scene Transitions
     ------------------------------------------------------------------------ */
  function setActiveScene(activeEl) {
    [sceneGreeting, sceneLilies, sceneGallery].forEach((scene) => {
      const isMatch = scene === activeEl;
      scene.classList.toggle('is-active', isMatch);
      scene.setAttribute('aria-hidden', String(!isMatch));
    });
  }

  function spawnBloomMotes() {
    if (prefersReducedMotion()) return;
    const count = 16;
    const colors = [
      'radial-gradient(circle, #FFFDF9 0%, #FADCE7 55%, rgba(230, 103, 147, 0) 100%)',
      'radial-gradient(circle, #FFF8E6 0%, #F7C97E 55%, rgba(240, 147, 62, 0) 100%)',
      'radial-gradient(circle, #FFFFFF 0%, #F4A7BF 60%, rgba(201, 59, 107, 0) 100%)'
    ];

    for (let i = 0; i < count; i += 1) {
      const mote = document.createElement('span');
      mote.className = 'bloom-mote';

      const size = 6 + Math.random() * 8;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const radius = 110 + Math.random() * 150;
      const dur = 1.25 + Math.random() * 0.6;
      const delay = Math.random() * 0.5;

      mote.style.width = `${size.toFixed(1)}px`;
      mote.style.height = `${size.toFixed(1)}px`;
      mote.style.background = colors[i % colors.length];
      mote.style.setProperty('--mx', `${(Math.cos(angle) * radius).toFixed(1)}px`);
      mote.style.setProperty('--my', `${(Math.sin(angle) * radius).toFixed(1)}px`);
      mote.style.setProperty('--mote-dur', `${dur.toFixed(2)}s`);
      mote.style.setProperty('--mote-delay', `${delay.toFixed(2)}s`);

      document.body.appendChild(mote);
      window.setTimeout(() => mote.remove(), 1900);
    }
  }

  function goToSceneLilies() {
    if (currentScene !== 'greeting') return;
    currentScene = 'lilies';

    spawnYesHearts();
    body.classList.add('theme-lilies');
    setActiveScene(sceneLilies);

    // Trigger dramatic multi-stage blooming animation from center
    lilyStage.classList.remove('is-framed');
    void lilyStage.offsetWidth;
    lilyStage.classList.add('is-blooming');

    spawnBloomMotes();
    startPetals();

    // Reveal the "there's more here" pill once all petals & stamens finish unfurling (~2.35s)
    window.clearTimeout(bloomTimer);
    bloomTimer = window.setTimeout(() => {
      if (currentScene === 'lilies') {
        btnMore.classList.add('is-visible');
      }
    }, 2350);
  }

  function goToSceneGallery() {
    if (currentScene !== 'lilies') return;
    currentScene = 'gallery';

    btnMore.classList.remove('is-visible');
    sceneLilies.classList.remove('is-active');
    sceneLilies.setAttribute('aria-hidden', 'true');

    // Part the blooming lilies outward into a soft edge frame
    lilyStage.classList.remove('is-blooming');
    lilyStage.classList.add('is-framed');

    // Reveal "crush ko" and staggered Polaroids right as the lilies begin parting
    window.clearTimeout(galleryTimer);
    galleryTimer = window.setTimeout(() => {
      if (currentScene === 'gallery') {
        setActiveScene(sceneGallery);
        sceneGallery.scrollTop = 0;
      }
    }, 320);
  }

  function replaySequence() {
    window.clearTimeout(bloomTimer);
    window.clearTimeout(galleryTimer);

    if (!lightbox.hidden) {
      closeLightbox(true);
    }

    // Reset Scene 2 & 3 states
    lilyStage.classList.remove('is-blooming', 'is-framed');
    body.classList.remove('theme-lilies');
    stopPetals();
    btnMore.classList.remove('is-visible');

    // Reset Scene 1 playful button state
    noDodgeCount = 0;
    noOffset = { x: 0, y: 0 };
    btnNo.style.transform = '';
    btnNo.style.opacity = '';
    btnNo.style.pointerEvents = '';
    btnNo.removeAttribute('tabindex');

    btnYes.style.transform = '';
    btnYes.classList.remove('is-nudged');

    cheekyMsg.textContent = '';
    cheekyMsg.classList.remove('is-shown', 'pop');

    // Force a clean reflow before re-activating Scene 1
    currentScene = 'greeting';
    setActiveScene(null);
    void sceneGreeting.offsetWidth;
    setActiveScene(sceneGreeting);
  }

  btnYes.addEventListener('click', goToSceneLilies);
  btnMore.addEventListener('click', goToSceneGallery);
  btnReplay.addEventListener('click', replaySequence);

  /* ------------------------------------------------------------------------
     Scene 3: Polaroid Lightbox Modal
     ------------------------------------------------------------------------ */
  function renderLightboxPhoto(index) {
    currentLightboxIndex = (index + photos.length) % photos.length;
    const item = photos[currentLightboxIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCaption.textContent = item.caption;
    lightboxCounter.textContent = `${currentLightboxIndex + 1} / ${photos.length}`;
  }

  function openLightbox(index, triggerEl) {
    window.clearTimeout(lightboxHideTimer);
    lastFocusedEl = triggerEl || document.activeElement;

    renderLightboxPhoto(index);
    lightbox.hidden = false;
    void lightbox.offsetWidth;
    lightbox.classList.add('is-open');
    body.classList.add('lightbox-open');

    lightboxClose.focus({ preventScroll: true });
  }

  function closeLightbox(immediate = false) {
    lightbox.classList.remove('is-open');
    body.classList.remove('lightbox-open');

    const finishClose = () => {
      lightbox.hidden = true;
      lightboxImg.src = '';
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus({ preventScroll: true });
      }
      lastFocusedEl = null;
    };

    window.clearTimeout(lightboxHideTimer);
    if (immediate) {
      finishClose();
    } else {
      lightboxHideTimer = window.setTimeout(finishClose, 260);
    }
  }

  polaroidCards.forEach((card) => {
    card.addEventListener('click', () => {
      const idx = Number(card.dataset.index || 0);
      openLightbox(idx, card);
    });
  });

  lightboxClose.addEventListener('click', () => closeLightbox());
  lightboxBackdrop.addEventListener('click', () => closeLightbox());
  lightboxPrev.addEventListener('click', () => renderLightboxPhoto(currentLightboxIndex - 1));
  lightboxNext.addEventListener('click', () => renderLightboxPhoto(currentLightboxIndex + 1));

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') {
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      renderLightboxPhoto(currentLightboxIndex - 1);
    } else if (event.key === 'ArrowRight') {
      renderLightboxPhoto(currentLightboxIndex + 1);
    }
  });

  // Mobile swipe navigation inside lightbox
  lightbox.addEventListener('touchstart', (event) => {
    if (event.touches.length === 1) {
      touchStartX = event.touches[0].clientX;
    }
  }, { passive: true });

  lightbox.addEventListener('touchend', (event) => {
    if (touchStartX === null || event.changedTouches.length !== 1) return;
    const deltaX = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;

    if (Math.abs(deltaX) > 45) {
      if (deltaX > 0) {
        renderLightboxPhoto(currentLightboxIndex - 1);
      } else {
        renderLightboxPhoto(currentLightboxIndex + 1);
      }
    }
  }, { passive: true });
});
