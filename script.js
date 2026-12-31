/* =========================================================
   TULIPS & ROSES — Interactive Paper Scroll Experience
   ========================================================= */

(() => {
  'use strict';

  const STEMS = {
    'crimson-rose': {
      name: 'Velvet Crimson Rose',
      latin: 'Rosa × hybrida',
      meaning: 'For how deeply I choose you',
      img: 'assets/rose-crimson.jpg',
      note: '“You aren’t just someone I love—you’re the most special part of my life. Going into 2027, I want you to feel chosen, deeply appreciated, and completely sure of how much you mean to me every single day.”'
    },
    'blush-rose': {
      name: 'Blush Garden Rose',
      latin: 'Rosa centifolia',
      meaning: 'For gentler words in 2027',
      img: 'assets/rose-blush.jpg',
      note: '“For the softness you bring into my days—and my promise to speak to you with that exact same gentleness in 2027. Fewer sharp edges, more warmth, more listening, and softer evenings together.”'
    },
    'pink-tulip': {
      name: 'Soft Pink Tulip',
      latin: 'Tulipa gesneriana',
      meaning: 'For leaving old fights behind',
      img: 'assets/tulip-pink.jpg',
      note: '“Every fight, misunderstanding, and tense night from 2026 stays behind in the old year. I don’t want to keep score—I just want to forgive completely, forget the hurt, and love you fresh.”'
    },
    'coral-tulip': {
      name: 'Coral Parrot Tulip',
      latin: "Tulipa 'Parrot'",
      meaning: 'For the light you bring',
      img: 'assets/tulip-coral.jpg',
      note: '“For how effortlessly special you make ordinary days feel—every laugh on a call, every little update, every message that warms me up even when we’re miles apart. Entering another year with you is my favorite gift.”'
    },
    'cream-tulip': {
      name: 'Ivory Cream Tulip',
      latin: "Tulipa 'Ivory'",
      meaning: 'For our clean slate',
      img: 'assets/tulip-cream.jpg',
      note: '“Ivory is for a blank page—and an IOU. Please don’t feel sad about not holding physical flowers tonight. I’m going to make it up to you properly with real tulips and roses, zero old baggage, and a fresh start in 2027.”'
    },
    'eucalyptus': {
      name: 'Eucalyptus & Baby’s Breath',
      latin: 'Eucalyptus & Gypsophila',
      meaning: 'For peace & fewer fights',
      img: 'assets/eucalyptus.jpg',
      note: '“Here’s to calm, steady love in 2027. Less fighting, more breathing room, more patience with the distance, and the quiet comfort of always knowing we’re on the same team under the same moon.”'
    }
  };

  const STEM_ORDER = Object.keys(STEMS);

  const DEFAULT_LETTER_PARAGRAPHS = [
    'Happy New Year, my love. Out of every single day that passed in 2026 and every single day waiting ahead in 2027, the one constant that means everything to me is you. I don’t think you fully realize how extraordinarily special you are to me—how your laugh resets my whole mood, how your voice makes any room feel warm, and how deeply grateful I am that I get to step into a brand-new year calling you mine.',
    'Before we write a single memory into 2027, I want to be completely honest with you about the past year. We weren’t always perfect. There were fights, misunderstandings, tired tones, and nights when distance made small problems feel way too heavy. So right here, on the very first page of this New Year, I want to say it clearly: every single past fight is forgiven, let go, and forgotten. We are not carrying old hurt, old pride, or old arguments into 2027.',
    'This year, I promise you fewer fights and so much more peace. When things get tense or stressful, I want to pause before reacting, listen with patience instead of stubbornness, speak gently even when I’m upset, and remember that it’s always you and me against the problem—never against each other. If we ever stumble, we won’t let silence drag out; we’ll apologize faster, understand deeper, and choose love over ego.',
    'I also want you to know that I see how hard it really is for you to live out there in Magdeburg. Being so far from home, dealing with cold days, unfamiliar streets, pressure, and doing so much on your own takes a quiet strength most people don’t even notice. And whenever you catch yourself comparing your life, your pace, or yourself to other people—please pause and look at yourself through my eyes. You are not behind, and you don’t have to match anyone else’s timeline. You’re doing something genuinely brave every single day, and I am so proud of you.',
    'You deserve a love that feels safe, steady, and light—not heavy. And please don’t get sad about not getting physical flowers tonight. I know painted petals on a screen can’t sit in a vase on your desk in Magdeburg or smell like fresh roses, and I hate that I couldn’t hand them to you myself. But I promise I’ll make it up to you—with real tulips and roses right in your arms, and twice the hugs to match.',
    'So here is to our 2027: fewer fights, softer mornings, louder laughs, zero old grudges, and counting down the days until I finally make up for every missed bouquet in person. Thank you for being mine, Aishubee. Happy New Year, my heart.'
  ];

  // Default reunion date: February 23, 2027
  function getDefaultReunionDate() {
    return '2027-02-23';
  }

  const STORAGE_KEY = 'tulips-roses-config-v1';
  const COLLECTED_KEY = 'tulips-roses-collected-v1';
  const HUGS_KEY = 'tulips-roses-hugs-v1';

  const DEFAULT_CONFIG = {
    to: 'Aishubee',
    from: 'Abi',
    cityFrom: 'Ernakulam',
    cityTo: 'Magdeburg',
    distance: '~7,350 km · Same moon',
    date: getDefaultReunionDate(),
    letter: ''
  };

  let state = {
    config: loadConfig(),
    collected: loadCollected(),
    hugCount: Number(localStorage.getItem(HUGS_KEY) || 0),
    activeStemKey: null,
    scrollManualOpen: false,
    soundPlaying: false,
    audioCtx: null,
    chimeTimer: null
  };

  /* ---------------------------------------------------------
     Config persistence + URL hash sharing
     --------------------------------------------------------- */
  function loadConfig() {
    try {
      if (window.location.hash.startsWith('#gift=')) {
        const encoded = window.location.hash.slice(6);
        const json = decodeURIComponent(escape(atob(decodeURIComponent(encoded))));
        const parsed = JSON.parse(json);
        if (parsed && typeof parsed === 'object') {
          return { ...DEFAULT_CONFIG, ...parsed };
        }
      }
    } catch (_) {
      // Ignore malformed hash
    }
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return { ...DEFAULT_CONFIG, ...saved };
    } catch (_) {
      return { ...DEFAULT_CONFIG };
    }
  }

  function saveConfig(cfg) {
    state.config = cfg;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (_) {}
  }

  function loadCollected() {
    try {
      const arr = JSON.parse(localStorage.getItem(COLLECTED_KEY) || '[]');
      return new Set(Array.isArray(arr) ? arr.filter((k) => STEMS[k]) : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveCollected() {
    try {
      localStorage.setItem(COLLECTED_KEY, JSON.stringify([...state.collected]));
    } catch (_) {}
  }

  /* ---------------------------------------------------------
     Apply Personalized Content
     --------------------------------------------------------- */
  function applyConfig() {
    const c = state.config;
    const toName = (c.to || '').trim();
    const fromName = (c.from || '').trim();

    document.getElementById('envelope-recipient').textContent = toName ? `For ${toName}` : 'For my favorite person';
    document.getElementById('hero-to-label').textContent = toName ? `For ${toName}` : 'For you';
    document.getElementById('hero-from-line').textContent = fromName
      ? `Entering 2027 with a clean slate & all of ${fromName}’s love.`
      : 'Entering 2027 with a clean slate & all my love.';
    document.getElementById('tag-text').textContent = toName ? `For ${toName} · 2027` : 'Here’s to 2027';
    document.getElementById('letter-salutation').textContent = toName ? `My dearest ${toName},` : 'My dearest love,';
    document.getElementById('letter-sender').textContent = fromName || 'Your person';
    document.getElementById('place-from').textContent = c.cityFrom || 'Ernakulam';
    document.getElementById('place-to').textContent = c.cityTo || 'Magdeburg';
    document.getElementById('distance-pill').textContent = c.distance || '~7,350 km · Same moon';
    document.getElementById('postmark-year').textContent = new Date().getFullYear();

    // Update letter paragraphs
    const bodyEl = document.getElementById('letter-body');
    const custom = (c.letter || '').trim();
    const paragraphs = custom
      ? custom.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
      : DEFAULT_LETTER_PARAGRAPHS;

    bodyEl.innerHTML = '';
    paragraphs.forEach((text) => {
      const p = document.createElement('p');
      p.className = 'ink-line';
      p.textContent = text;
      bodyEl.appendChild(p);
    });

    // Update countdown display subtitle
    const dateDisplay = document.getElementById('countdown-date-display');
    if (c.date) {
      const parsed = new Date(`${c.date}T00:00:00`);
      if (!Number.isNaN(parsed.getTime())) {
        const formatted = parsed.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
        dateDisplay.textContent = `Counting down to ${formatted} · Editable anytime in “Personalize”`;
      }
    }

    // Recalculate scroll letter measurements cleanly
    measureLetterScroll();
    updateScrollEffects();
  }

  /* ---------------------------------------------------------
     Petal Particle Canvas Engine
     --------------------------------------------------------- */
  const petalsCanvas = document.getElementById('petals-canvas');
  const pCtx = petalsCanvas.getContext('2d');
  let petals = [];
  let ambientTimer = null;

  const PETAL_COLORS = [
    '#d97b8a', // blush rose
    '#b54557', // crimson rose
    '#f2b5aa', // soft pink tulip
    '#e48a78', // coral tulip
    '#f5e6d2', // ivory cream tulip
    '#dfb4c0', // light mauve
    '#e0c078'  // champagne gold sparkle
  ];

  function resizePetalsCanvas() {
    petalsCanvas.width = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
    petalsCanvas.height = window.innerHeight * Math.min(window.devicePixelRatio || 1, 2);
    petalsCanvas.style.width = `${window.innerWidth}px`;
    petalsCanvas.style.height = `${window.innerHeight}px`;
    pCtx.setTransform(Math.min(window.devicePixelRatio || 1, 2), 0, 0, Math.min(window.devicePixelRatio || 1, 2), 0, 0);
  }

  function spawnPetal(x, y, burst = false) {
    const isTulip = Math.random() > 0.45;
    petals.push({
      x,
      y,
      vx: burst ? (Math.random() - 0.5) * 9 : (Math.random() - 0.5) * 0.9,
      vy: burst ? -(Math.random() * 6 + 2) : Math.random() * 1.1 + 0.65,
      size: burst ? Math.random() * 10 + 9 : Math.random() * 8 + 7,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * (burst ? 0.12 : 0.03),
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.03 + 0.015,
      alpha: burst ? 0.95 : Math.random() * 0.35 + 0.42,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      gravity: burst ? 0.14 : 0.008,
      drag: burst ? 0.985 : 0.999,
      life: 0,
      maxLife: burst ? 260 + Math.random() * 120 : 900,
      isTulip
    });
  }

  function burstPetals(originX, originY, count = 34) {
    for (let i = 0; i < count; i++) {
      spawnPetal(
        originX + (Math.random() - 0.5) * 32,
        originY + (Math.random() - 0.5) * 20,
        true
      );
    }
  }

  function showerPetalsFromTop(count = 46) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        spawnPetal(Math.random() * window.innerWidth, -24, false);
        const last = petals[petals.length - 1];
        if (last) {
          last.vy = Math.random() * 2.1 + 1.4;
          last.alpha = 0.88;
        }
      }, i * 32);
    }
  }

  function tickPetals() {
    pCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.life++;
      p.swayPhase += p.swaySpeed;
      p.vx = p.vx * p.drag + Math.sin(p.swayPhase) * 0.04;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.rotSpeed;

      const fadeOut = p.life > p.maxLife * 0.75
        ? Math.max(0, 1 - (p.life - p.maxLife * 0.75) / (p.maxLife * 0.25))
        : 1;

      if (p.y > window.innerHeight + 40 || p.life > p.maxLife) {
        petals.splice(i, 1);
        continue;
      }

      pCtx.save();
      pCtx.translate(p.x, p.y);
      pCtx.rotate(p.rot);
      pCtx.scale(1, 0.78 + Math.sin(p.swayPhase * 1.4) * 0.22);
      pCtx.globalAlpha = p.alpha * fadeOut;
      pCtx.fillStyle = p.color;

      pCtx.beginPath();
      if (p.isTulip) {
        // Tapered graceful tulip petal
        pCtx.moveTo(0, -p.size);
        pCtx.bezierCurveTo(p.size * 0.8, -p.size * 0.4, p.size * 0.7, p.size * 0.65, 0, p.size);
        pCtx.bezierCurveTo(-p.size * 0.7, p.size * 0.65, -p.size * 0.8, -p.size * 0.4, 0, -p.size);
      } else {
        // Rounded heart-soft rose petal
        pCtx.moveTo(0, p.size * 0.8);
        pCtx.bezierCurveTo(-p.size * 0.95, p.size * 0.2, -p.size * 0.85, -p.size * 0.85, 0, -p.size * 0.55);
        pCtx.bezierCurveTo(p.size * 0.85, -p.size * 0.85, p.size * 0.95, p.size * 0.2, 0, p.size * 0.8);
      }
      pCtx.fill();
      pCtx.restore();
    }

    requestAnimationFrame(tickPetals);
  }

  function startAmbientPetals() {
    if (ambientTimer) return;
    ambientTimer = setInterval(() => {
      if (petals.length < 10 && !document.hidden) {
        spawnPetal(Math.random() * window.innerWidth, -24, false);
      }
    }, 2400);
  }

  /* ---------------------------------------------------------
     Starfield / Fireflies Canvas (for Same Moon twilight mode)
     --------------------------------------------------------- */
  const starsCanvas = document.getElementById('stars-canvas');
  const sCtx = starsCanvas.getContext('2d');
  let stars = [];

  function initStars() {
    starsCanvas.width = window.innerWidth;
    starsCanvas.height = window.innerHeight;
    stars = Array.from({ length: 78 }, () => ({
      x: Math.random() * starsCanvas.width,
      y: Math.random() * starsCanvas.height,
      r: Math.random() * 1.5 + 0.4,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.008,
      warm: Math.random() > 0.72
    }));
  }

  function drawStars() {
    if (document.documentElement.dataset.theme === 'night') {
      sCtx.clearRect(0, 0, starsCanvas.width, starsCanvas.height);
      for (const st of stars) {
        st.phase += st.speed;
        const tw = 0.35 + (Math.sin(st.phase) * 0.5 + 0.5) * 0.65;
        sCtx.globalAlpha = tw;
        sCtx.fillStyle = st.warm ? '#f7d99b' : '#f2ede4';
        sCtx.beginPath();
        sCtx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        sCtx.fill();
      }
    }
    requestAnimationFrame(drawStars);
  }

  /* ---------------------------------------------------------
     Wax Seal Unwrapping Curtain
     --------------------------------------------------------- */
  const curtain = document.getElementById('envelope-curtain');
  const sealBtn = document.getElementById('wax-seal-btn');

  function openEnvelope() {
    if (curtain.classList.contains('is-opening')) return;
    const rect = sealBtn.getBoundingClientRect();
    burstPetals(rect.left + rect.width / 2, rect.top + rect.height / 2, 42);
    playSingleChime(523.25);
    setTimeout(() => playSingleChime(659.25), 110);
    setTimeout(() => playSingleChime(783.99), 230);

    curtain.classList.add('is-opening');
    document.body.classList.remove('is-sealed');

    setTimeout(() => {
      curtain.classList.add('is-gone');
      measureLetterScroll();
      updateScrollEffects();
      startAmbientPetals();
    }, 1050);
  }

  function closeEnvelope() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      curtain.classList.remove('is-gone');
      // Force reflow so transition runs cleanly
      void curtain.offsetWidth;
      curtain.classList.remove('is-opening');
      document.body.classList.add('is-sealed');
    }, 450);
  }

  sealBtn.addEventListener('click', openEnvelope);
  document.getElementById('retie-btn').addEventListener('click', closeEnvelope);

  /* ---------------------------------------------------------
     Parchment Scroll Unroll, Paper Wings & Flight Path
     --------------------------------------------------------- */
  const scrollWindow = document.getElementById('scroll-window');
  const scrollPaper = document.getElementById('scroll-paper');
  const parchmentStage = document.getElementById('parchment-stage');
  const unrollAllBtn = document.getElementById('unroll-all-btn');
  const ribbonFill = document.getElementById('ribbon-fill');
  const wingLeft = document.getElementById('wrap-wing-left');
  const wingRight = document.getElementById('wrap-wing-right');
  const tissueLeft = document.getElementById('wrap-tissue-left');
  const tissueRight = document.getElementById('wrap-tissue-right');
  const peekTL = document.getElementById('peek-tl');
  const peekTR = document.getElementById('peek-tr');
  const peekBL = document.getElementById('peek-bl');
  const peekBR = document.getElementById('peek-br');
  const bouquetFrame = document.getElementById('bouquet-frame');
  const flightTrace = document.getElementById('flight-trace');
  const paperPlane = document.getElementById('paper-plane');

  let fullPaperHeight = 900;
  let flightLength = 380;

  if (flightTrace && typeof flightTrace.getTotalLength === 'function') {
    flightLength = flightTrace.getTotalLength();
    flightTrace.style.strokeDasharray = flightLength;
    flightTrace.style.strokeDashoffset = flightLength;
  }

  function measureLetterScroll() {
    if (!scrollPaper) return;
    fullPaperHeight = Math.max(scrollPaper.scrollHeight, 560);
  }

  function updateScrollEffects() {
    const winH = window.innerHeight;
    const scrollY = window.scrollY || window.pageYOffset;
    const docH = Math.max(document.documentElement.scrollHeight - winH, 1);
    const totalProgress = Math.min(1, Math.max(0, scrollY / docH));

    // Left vertical ribbon progress
    if (ribbonFill) {
      ribbonFill.style.height = `${(totalProgress * 100).toFixed(2)}%`;
    }

    // Hero kraft-paper & tissue wrapping wings + peeking stems fan out as you scroll down
    const heroRatio = Math.min(1, Math.max(0, scrollY / (winH * 0.75)));
    if (wingLeft && wingRight) {
      wingLeft.style.transform = `translate(${-heroRatio * 40}px, ${heroRatio * 20}px) rotate(${-11 - heroRatio * 15}deg)`;
      wingRight.style.transform = `translate(${heroRatio * 40}px, ${heroRatio * 20}px) rotate(${11 + heroRatio * 15}deg)`;
    }
    if (tissueLeft && tissueRight) {
      tissueLeft.style.transform = `translate(${-heroRatio * 28}px, ${-heroRatio * 8}px) rotate(${-18 - heroRatio * 12}deg)`;
      tissueRight.style.transform = `translate(${heroRatio * 28}px, ${-heroRatio * 8}px) rotate(${18 + heroRatio * 12}deg)`;
    }
    if (peekTL && peekTR && peekBL && peekBR) {
      peekTL.style.transform = `translate(${-heroRatio * 34}px, ${-heroRatio * 22}px) rotate(${-28 - heroRatio * 14}deg) scale(${1 + heroRatio * 0.08})`;
      peekTR.style.transform = `translate(${heroRatio * 34}px, ${-heroRatio * 22}px) rotate(${26 + heroRatio * 14}deg) scaleX(-1) scale(${1 + heroRatio * 0.08})`;
      peekBL.style.transform = `translate(${-heroRatio * 30}px, ${heroRatio * 14}px) rotate(${-36 - heroRatio * 10}deg)`;
      peekBR.style.transform = `translate(${heroRatio * 28}px, ${heroRatio * 14}px) rotate(${22 + heroRatio * 10}deg)`;
    }

    // Unrolling Parchment Scroll Letter
    if (parchmentStage && scrollWindow) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const rect = parchmentStage.getBoundingClientRect();

      let letterProgress;
      if (state.scrollManualOpen || reduced) {
        letterProgress = 1;
      } else {
        // Begins unrolling as the top reaches 78% of viewport height; fully open cleanly as user reads down
        const start = winH * 0.78;
        const travel = Math.max(fullPaperHeight * 0.88, winH * 0.92);
        letterProgress = Math.min(1, Math.max(0.18, (start - rect.top) / travel));
      }

      const targetMaxH = Math.round(letterProgress * (fullPaperHeight + 20));
      scrollWindow.style.maxHeight = `${targetMaxH}px`;
      const bottomRoller = document.getElementById('bottom-roller');
      if (bottomRoller) {
        bottomRoller.style.setProperty('--roll-pos', `${(letterProgress * 220).toFixed(1)}%`);
      }

      // Reveal ink paragraphs right as the bottom roller passes them
      const inkLines = scrollPaper.querySelectorAll('.ink-line');
      const revealThreshold = targetMaxH - 60;
      inkLines.forEach((line, idx) => {
        const lineTop = line.offsetTop;
        if (letterProgress >= 0.96 || state.scrollManualOpen || revealThreshold >= lineTop || idx === 0 && letterProgress > 0.22) {
          line.classList.add('is-inked');
        }
      });

      if (letterProgress >= 0.95) {
        unrollAllBtn.style.opacity = '0';
        unrollAllBtn.style.pointerEvents = 'none';
      } else {
        unrollAllBtn.style.opacity = '1';
        unrollAllBtn.style.pointerEvents = 'auto';
      }
    }

    // Animated Paper Airplane along SVG flight path
    if (flightTrace && paperPlane && flightLength > 0) {
      const svgRect = flightTrace.closest('.postcards-bridge').getBoundingClientRect();
      const flightProgress = Math.min(1, Math.max(0, (winH * 0.88 - svgRect.top) / (winH * 0.65)));
      const drawLen = flightLength * flightProgress;
      flightTrace.style.strokeDashoffset = Math.max(0, flightLength - drawLen);

      const pt = flightTrace.getPointAtLength(drawLen);
      const nextPt = flightTrace.getPointAtLength(Math.min(flightLength, drawLen + 2));
      const angle = (Math.atan2(nextPt.y - pt.y, nextPt.x - pt.x) * 180) / Math.PI;
      paperPlane.setAttribute('transform', `translate(${pt.x}, ${pt.y}) rotate(${angle})`);
    }

    // Update active scroll ribbon stop
    const sections = ['hero', 'stems', 'letter', 'miles', 'promises', 'keepsake'];
    let activeId = 'hero';
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= winH * 0.42) {
        activeId = id;
      }
    }
    document.querySelectorAll('.ribbon-stops a').forEach((link) => {
      link.classList.toggle('is-active', link.dataset.section === activeId);
    });
  }

  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      requestAnimationFrame(() => {
        updateScrollEffects();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }, { passive: true });

  unrollAllBtn.addEventListener('click', () => {
    state.scrollManualOpen = true;
    scrollWindow.classList.add('is-manual-open');
    measureLetterScroll();
    updateScrollEffects();
    document.querySelectorAll('.ink-line').forEach((el, i) => {
      setTimeout(() => el.classList.add('is-inked'), i * 160);
    });
  });

  // Gentle mouse parallax + interactive click-to-bloom burst on hero bouquet
  const heroSection = document.getElementById('hero');
  const tapHint = document.getElementById('bouquet-tap-hint');
  if (heroSection && bouquetFrame && window.matchMedia('(pointer: fine)').matches) {
    heroSection.addEventListener('mousemove', (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      bouquetFrame.style.marginLeft = `${nx * 12}px`;
      bouquetFrame.style.marginTop = `${ny * 9}px`;
    });
  }

  if (bouquetFrame) {
    const BLOOM_LINES = [
      'A fresh bloom just for you, Aishubee ♥',
      'More tulips & roses coming your way in person ✨',
      'Sent with love from Ernakulam to Magdeburg',
      'Tap again whenever you want more petals'
    ];
    let bloomCount = 0;

    const triggerBloom = () => {
      const rect = bouquetFrame.getBoundingClientRect();
      burstPetals(rect.left + rect.width / 2, rect.top + rect.height * 0.38, 38);
      showerPetalsFromTop(20);
      bouquetFrame.classList.remove('is-blooming');
      void bouquetFrame.offsetWidth;
      bouquetFrame.classList.add('is-blooming');
      playSingleChime(523.25, 0.036);
      setTimeout(() => playSingleChime(659.25, 0.032), 110);
      setTimeout(() => playSingleChime(783.99, 0.028), 220);
      if (tapHint) {
        tapHint.textContent = BLOOM_LINES[bloomCount % BLOOM_LINES.length];
        bloomCount++;
      }
      setTimeout(() => bouquetFrame.classList.remove('is-blooming'), 700);
    };

    bouquetFrame.addEventListener('click', triggerBloom);
    bouquetFrame.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerBloom();
      }
    });
  }

  /* ---------------------------------------------------------
     Intersection Observer for crisp reveal-up elements
     --------------------------------------------------------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  document.querySelectorAll('.reveal-up').forEach((el) => io.observe(el));

  /* ---------------------------------------------------------
     Interactive Stem Cards, Modal & Keepsake Tray
     --------------------------------------------------------- */
  const stemModal = document.getElementById('stem-modal');
  const modalImg = document.getElementById('modal-stem-img');
  const modalLatin = document.getElementById('modal-stem-latin');
  const modalName = document.getElementById('modal-stem-name');
  const modalMeaning = document.getElementById('modal-stem-meaning');
  const modalNote = document.getElementById('modal-stem-note');
  const modalCollectBtn = document.getElementById('modal-collect-btn');
  const modalNextBtn = document.getElementById('modal-next-btn');

  function openStemModal(key) {
    const stem = STEMS[key];
    if (!stem) return;
    state.activeStemKey = key;

    modalImg.src = stem.img;
    modalImg.alt = stem.name;
    modalLatin.textContent = stem.latin;
    modalName.textContent = stem.name;
    modalMeaning.textContent = stem.meaning;
    modalNote.textContent = stem.note;

    updateModalCollectBtn();

    stemModal.hidden = false;
    stemModal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => stemModal.classList.add('is-open'));
  }

  function closeStemModal() {
    stemModal.classList.remove('is-open');
    stemModal.setAttribute('aria-hidden', 'true');
    setTimeout(() => { stemModal.hidden = true; }, 280);
  }

  function updateModalCollectBtn() {
    const isIn = state.collected.has(state.activeStemKey);
    modalCollectBtn.textContent = isIn ? 'Tucked in your wrap ♥' : 'Tuck into my bouquet';
  }

  function renderKeepsakeTray() {
    const countEl = document.getElementById('tray-count');
    const slotsEl = document.getElementById('tray-slots');
    const tieBtn = document.getElementById('tie-keepsake-btn');

    countEl.textContent = `${state.collected.size} of ${STEM_ORDER.length} stems tucked in`;
    slotsEl.innerHTML = '';

    if (state.collected.size === 0) {
      const empty = document.createElement('span');
      empty.className = 'tray-empty';
      empty.textContent = 'Tap any flower above to read its note and tuck it into your bouquet.';
      slotsEl.appendChild(empty);
    } else {
      state.collected.forEach((key) => {
        const stem = STEMS[key];
        const chip = document.createElement('span');
        chip.className = 'tray-chip';
        chip.innerHTML = `<img src="${stem.img}" alt="" /><span>${stem.name}</span>`;
        slotsEl.appendChild(chip);
      });
    }

    tieBtn.hidden = state.collected.size < 2;

    // Reflect on grid cards
    document.querySelectorAll('.stem-card').forEach((card) => {
      card.classList.toggle('is-collected', state.collected.has(card.dataset.stem));
    });
  }

  document.querySelectorAll('.stem-card').forEach((card) => {
    const open = () => openStemModal(card.dataset.stem);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  document.getElementById('modal-close').addEventListener('click', closeStemModal);
  stemModal.addEventListener('click', (e) => {
    if (e.target === stemModal) closeStemModal();
  });

  modalCollectBtn.addEventListener('click', () => {
    if (!state.activeStemKey) return;
    if (state.collected.has(state.activeStemKey)) {
      state.collected.delete(state.activeStemKey);
    } else {
      state.collected.add(state.activeStemKey);
      const rect = modalCollectBtn.getBoundingClientRect();
      burstPetals(rect.left + rect.width / 2, rect.top, 18);
      playSingleChime(659.25);
    }
    saveCollected();
    renderKeepsakeTray();
    updateModalCollectBtn();
  });

  modalNextBtn.addEventListener('click', () => {
    const idx = STEM_ORDER.indexOf(state.activeStemKey);
    const nextKey = STEM_ORDER[(idx + 1) % STEM_ORDER.length];
    openStemModal(nextKey);
  });

  document.getElementById('tie-keepsake-btn').addEventListener('click', () => {
    showerPetalsFromTop(52);
    playSingleChime(523.25);
    setTimeout(() => playSingleChime(659.25), 140);
    setTimeout(() => playSingleChime(783.99), 280);
    setTimeout(() => playSingleChime(1046.5), 420);
  });

  /* ---------------------------------------------------------
     Countdown & Live Local Clock
     --------------------------------------------------------- */
  function updateClocks() {
    const now = new Date();
    const clockEl = document.getElementById('local-clock');
    if (clockEl) {
      const fromTime = new Intl.DateTimeFormat(undefined, {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit'
      }).format(now);
      clockEl.textContent = `${fromTime} · Ernakulam (IST)`;
    }

    const targetClockEl = document.getElementById('target-note');
    if (targetClockEl) {
      const toTime = new Intl.DateTimeFormat(undefined, {
        timeZone: 'Europe/Berlin',
        hour: '2-digit',
        minute: '2-digit'
      }).format(now);
      targetClockEl.textContent = `${toTime} · Magdeburg (Germany)`;
    }

    const targetDateStr = state.config.date || getDefaultReunionDate();
    const target = new Date(`${targetDateStr}T00:00:00`);
    const diff = target.getTime() - now.getTime();

    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minsEl = document.getElementById('cd-mins');
    const secsEl = document.getElementById('cd-secs');
    const labelEl = document.getElementById('countdown-label');

    if (diff <= 0) {
      labelEl.textContent = 'Our reunion day is here ♥';
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      return;
    }

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minsEl.textContent = String(mins).padStart(2, '0');
    secsEl.textContent = String(secs).padStart(2, '0');
  }

  /* ---------------------------------------------------------
     Same Moon Night Toggle
     --------------------------------------------------------- */
  const themeToggle = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');

  themeToggle.addEventListener('click', () => {
    const isNight = document.documentElement.dataset.theme === 'night';
    document.documentElement.dataset.theme = isNight ? 'day' : 'night';
    themeLabel.textContent = isNight ? 'Same Moon' : 'Daylight';
  });

  /* ---------------------------------------------------------
     Delicate Web Audio Music Box Chimes (Optional, off by default)
     --------------------------------------------------------- */
  function ensureAudio() {
    if (!state.audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) state.audioCtx = new AC();
    }
    if (state.audioCtx && state.audioCtx.state === 'suspended') {
      state.audioCtx.resume().catch(() => {});
    }
  }

  function playSingleChime(freq, gainPeak = 0.045) {
    if (!state.audioCtx && !state.soundPlaying) return;
    ensureAudio();
    if (!state.audioCtx) return;

    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const osc2 = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g2 = state.audioCtx.createGain();
    g2.gain.value = 0.18;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(state.audioCtx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 2.5);
    osc2.stop(now + 2.5);
  }

  const MELODY = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.0, 698.46,
    493.88, 659.25, 783.99, 987.77,
    523.25, 659.25, 783.99, 659.25
  ];

  const soundToggle = document.getElementById('sound-toggle');
  soundToggle.addEventListener('click', () => {
    state.soundPlaying = !state.soundPlaying;
    soundToggle.setAttribute('aria-pressed', String(state.soundPlaying));
    if (state.soundPlaying) {
      ensureAudio();
      let step = 0;
      const playNext = () => {
        if (!state.soundPlaying) return;
        playSingleChime(MELODY[step % MELODY.length], 0.038);
        step++;
      };
      playNext();
      state.chimeTimer = setInterval(playNext, 1350);
    } else if (state.chimeTimer) {
      clearInterval(state.chimeTimer);
      state.chimeTimer = null;
    }
  });

  /* ---------------------------------------------------------
     Send a Kiss / Shower Petals Button
     --------------------------------------------------------- */
  const hugBtn = document.getElementById('send-hug-btn');
  const hugResponse = document.getElementById('hug-response');

  const HUG_LINES = [
    'Happy New Year 2027, my love. Past fights forgotten—only us ahead.',
    'Here’s to fewer fights, softer words, and loving you even better.',
    'Still the most special person in my world, in every single year.',
    'Fresh page sealed. Counting down until I hand you real tulips & roses.'
  ];

  /* ---------------------------------------------------------
     Interactive 3D Folded Reassurance Note (Magdeburg + Comparison)
     --------------------------------------------------------- */
  const foldedBtn = document.getElementById('folded-note-btn');
  const foldedInside = document.getElementById('folded-note-inside');
  if (foldedBtn && foldedInside) {
    foldedBtn.addEventListener('click', () => {
      const isOpen = foldedInside.classList.toggle('is-open');
      foldedBtn.setAttribute('aria-expanded', String(isOpen));
      foldedInside.setAttribute('aria-hidden', String(!isOpen));
      const hint = foldedBtn.querySelector('.fold-hint');
      if (hint) hint.textContent = isOpen ? 'Tap to fold it back up ↑' : 'Tap to unfold this note ↓';
      if (isOpen) {
        const r = foldedBtn.getBoundingClientRect();
        burstPetals(r.left + r.width / 2, r.bottom - 12, 20);
        playSingleChime(659.25, 0.036);
        setTimeout(() => playSingleChime(783.99, 0.03), 140);
      }
    });
  }

  /* ---------------------------------------------------------
     Gentle Pointer / Tap Sparkle & Mini-Petal Trail
     --------------------------------------------------------- */
  const SPARK_COLORS = ['#e0c078', '#df9ba5', '#f2b5aa', '#c99db3'];
  let lastSparkTime = 0;

  function dropSpark(x, y, size = 7) {
    const el = document.createElement('span');
    el.className = 'tap-spark';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.background = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
    el.style.setProperty('--sx', `${(Math.random() - 0.5) * 34}px`);
    el.style.setProperty('--sy', `${-(Math.random() * 26 + 10)}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 920);
  }

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const now = Date.now();
      if (now - lastSparkTime < 140) return;
      lastSparkTime = now;
      dropSpark(e.clientX, e.clientY, Math.random() * 4 + 4);
    }, { passive: true });

    document.addEventListener('click', (e) => {
      if (e.target.closest('input, textarea, button, a')) return;
      for (let i = 0; i < 4; i++) {
        dropSpark(e.clientX + (Math.random() - 0.5) * 14, e.clientY + (Math.random() - 0.5) * 14, Math.random() * 5 + 5);
      }
    });
  }

  /* ---------------------------------------------------------
     Subtle 3D Tilt on Stem Cards (Desktop Pointer)
     --------------------------------------------------------- */
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.stem-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-10px) rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg) scale(1.02)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------------------------------------------------------
     Interactive Clean Slate 2026 -> 2027 Ritual
     --------------------------------------------------------- */
  const slateCard = document.getElementById('clean-slate-card');
  const slateFront = document.getElementById('slate-front');
  const slateBack = document.getElementById('slate-back');
  const releaseBtn = document.getElementById('release-2026-btn');
  const replaySlateBtn = document.getElementById('replay-slate-btn');

  if (releaseBtn && slateCard && slateFront && slateBack) {
    releaseBtn.addEventListener('click', () => {
      const rect = releaseBtn.getBoundingClientRect();
      burstPetals(rect.left + rect.width / 2, rect.top, 36);
      showerPetalsFromTop(26);
      playSingleChime(523.25);
      setTimeout(() => playSingleChime(659.25), 110);
      setTimeout(() => playSingleChime(783.99), 220);
      setTimeout(() => playSingleChime(1046.5), 340);

      slateFront.classList.add('is-fading');
      setTimeout(() => {
        slateFront.hidden = true;
        slateFront.classList.remove('is-fading');
        slateBack.hidden = false;
        slateCard.classList.add('is-released');
      }, 460);
    });
  }

  if (replaySlateBtn && slateCard && slateFront && slateBack) {
    replaySlateBtn.addEventListener('click', () => {
      slateBack.hidden = true;
      slateFront.hidden = false;
      slateCard.classList.remove('is-released');
    });
  }

  hugBtn.addEventListener('click', () => {
    state.hugCount++;
    try { localStorage.setItem(HUGS_KEY, String(state.hugCount)); } catch (_) {}
    const rect = hugBtn.getBoundingClientRect();
    burstPetals(rect.left + rect.width / 2, rect.top, 28);
    showerPetalsFromTop(38);
    hugResponse.textContent = HUG_LINES[(state.hugCount - 1) % HUG_LINES.length];
    playSingleChime(587.33);
    setTimeout(() => playSingleChime(783.99), 120);
    setTimeout(() => playSingleChime(1046.5), 250);
  });

  /* ---------------------------------------------------------
     Personalize Drawer & Shareable URL Generator
     --------------------------------------------------------- */
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const form = document.getElementById('personalize-form');
  const drawerStatus = document.getElementById('drawer-status');

  const inputTo = document.getElementById('input-to');
  const inputFrom = document.getElementById('input-from');
  const inputCityFrom = document.getElementById('input-city-from');
  const inputCityTo = document.getElementById('input-city-to');
  const inputDistance = document.getElementById('input-distance');
  const inputDate = document.getElementById('input-date');
  const inputLetter = document.getElementById('input-letter');

  function openDrawer() {
    const c = state.config;
    inputTo.value = c.to || '';
    inputFrom.value = c.from || '';
    inputCityFrom.value = c.cityFrom || '';
    inputCityTo.value = c.cityTo || '';
    inputDistance.value = c.distance || '';
    inputDate.value = c.date || getDefaultReunionDate();
    inputLetter.value = c.letter || '';
    drawerStatus.textContent = '';

    drawerBackdrop.hidden = false;
    drawerBackdrop.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => drawerBackdrop.classList.add('is-open'));
  }

  function closeDrawer() {
    drawerBackdrop.classList.remove('is-open');
    drawerBackdrop.setAttribute('aria-hidden', 'true');
    setTimeout(() => { drawerBackdrop.hidden = true; }, 320);
  }

  function collectFormConfig() {
    return {
      to: inputTo.value.trim(),
      from: inputFrom.value.trim(),
      cityFrom: inputCityFrom.value.trim() || 'Ernakulam',
      cityTo: inputCityTo.value.trim() || 'Magdeburg',
      distance: inputDistance.value.trim() || '~7,350 km · Same moon',
      date: inputDate.value || getDefaultReunionDate(),
      letter: inputLetter.value.trim()
    };
  }

  document.getElementById('personalize-toggle').addEventListener('click', openDrawer);
  document.getElementById('footer-personalize').addEventListener('click', openDrawer);
  document.getElementById('drawer-close').addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', (e) => {
    if (e.target === drawerBackdrop) closeDrawer();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    saveConfig(collectFormConfig());
    applyConfig();
    drawerStatus.textContent = 'Saved! Your bouquet & letter are updated.';
  });

  document.getElementById('copy-link-btn').addEventListener('click', async () => {
    const cfg = collectFormConfig();
    saveConfig(cfg);
    applyConfig();

    const json = JSON.stringify(cfg);
    const encoded = encodeURIComponent(btoa(unescape(encodeURIComponent(json))));
    const url = `${window.location.origin}${window.location.pathname}#gift=${encoded}`;

    try {
      await navigator.clipboard.writeText(url);
      drawerStatus.textContent = 'Shareable link copied! Send it straight to her.';
    } catch (_) {
      window.history.replaceState(null, '', `#gift=${encoded}`);
      drawerStatus.textContent = 'Link updated in your address bar — copy & share!';
    }
  });

  document.getElementById('reset-defaults-btn').addEventListener('click', () => {
    const fresh = { ...DEFAULT_CONFIG, date: getDefaultReunionDate() };
    saveConfig(fresh);
    window.history.replaceState(null, '', window.location.pathname);
    openDrawer();
    applyConfig();
    drawerStatus.textContent = 'Reset back to the original bouquet letter.';
  });

  // Escape key closes open modal/drawer
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!stemModal.hidden) closeStemModal();
      if (!drawerBackdrop.hidden) closeDrawer();
    }
  });

  /* ---------------------------------------------------------
     Initialize
     --------------------------------------------------------- */
  resizePetalsCanvas();
  initStars();
  tickPetals();
  drawStars();

  applyConfig();
  renderKeepsakeTray();
  updateClocks();
  setInterval(updateClocks, 1000);

  window.addEventListener('resize', () => {
    resizePetalsCanvas();
    initStars();
    measureLetterScroll();
    updateScrollEffects();
  });

  window.addEventListener('load', () => {
    measureLetterScroll();
    updateScrollEffects();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureLetterScroll();
      updateScrollEffects();
    });
  }
})();
