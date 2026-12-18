const root = document.documentElement;
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isFinePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* -------------------------------------------------------------------------- */
/*  Tactile Micro-Sound Synth (Pure Web Audio API, off by default)            */
/* -------------------------------------------------------------------------- */
const soundEngine = {
  enabled: false,
  ctx: null,
  ensure() {
    if (!this.enabled) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  },
  playTick(freq = 640, gainPeak = 0.035) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.045);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  },
  playLampClick(turningOn) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.048].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const f = i === 0 ? (turningOn ? 920 : 620) : (turningOn ? 1280 : 480);
      osc.frequency.setValueAtTime(f, now + offset);
      osc.frequency.exponentialRampToValueAtTime(f * 0.4, now + offset + 0.04);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(0.06, now + offset + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.045);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.05);
    });
  },
  playChime() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.04, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  },
  playPop() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.075);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.05, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }
};

/* -------------------------------------------------------------------------- */
/*  Project Case Study Data (All 7 Systems)                                   */
/* -------------------------------------------------------------------------- */
const PROJECTS = [
  {
    id: 'interntrack',
    number: '01',
    title: 'InternTrack',
    subtitle: 'University OJT & internship management platform',
    category: 'LIVE / SLSU OJT SYSTEM',
    status: 'Live in production',
    year: '2026',
    image: 'assets/projects/interntrack.png',
    mobileFrame: false,
    summary:
      'A production Internship (OJT) Management System built for Southern Leyte State University (SLSU). It tracks the full student internship lifecycle by academic year and semester, from applications and company slot capacity to official endorsement PDFs, DTR logs, and audit trails.',
    highlights: [
      'End-to-end student & coordinator workflows across Applications, Partner Companies, Transactional Deployments, DTR & Hours, Daily Journals, Evaluations, and Reports.',
      'Row-level database locking on company slot capacities to guarantee over-deployment is impossible, with every dashboard KPI derived live from a shared metrics service.',
      'Automated generation of locked, versioned SHA-256 endorsement letters, internship agreements, and MOAs plus queued email notifications and append-only audit logging.',
      'Includes OJT analytics, voice announcements, mobile PDF document scanning, and RA 10173 Data Privacy protections.'
    ],
    stack: ['Laravel 12', 'Inertia.js v2', 'React 18', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Hostinger'],
    liveUrl: 'https://ojtfcis.com/',
    repoUrl: 'https://github.com/nothhin/interntrack'
  },
  {
    id: 'savervet',
    number: '02',
    title: 'SaverVet Distribution',
    subtitle: 'Hybrid B2C & B2B veterinary supply storefront',
    category: 'CLIENT / B2B & B2C E-COMMERCE',
    status: 'Live client storefront',
    year: '2026',
    image: 'assets/projects/savervet-distribution.png',
    mobileFrame: false,
    summary:
      'A hybrid retail storefront and verified veterinary clinic ordering portal built for SaverVet Distribution Veterinary Products Trading in Butuan City, serving veterinary clinics, pet shops, and pet owners across Caraga and Mindanao.',
    highlights: [
      'Dual-mode storefront: public retail buyers browse & order via bank transfer or COD, while verified veterinary clinics unlock custom Price Tiers, Credit Limits, and Net 15 / Net 30 terms.',
      'Built-in Purchase Order (PO #) checkout, 1-click Quick Reorder, promo deals (e.g., 3+1 / 10+2), and live price list downloads.',
      'Automated VAT-compliant PDF Invoices, Purchase Orders, Delivery Receipts, and Statements of Account (SOA) powered by DomPDF.',
      'Full Staff & Admin backoffice covering multi-variant catalogs, clinic permit verification, stock management, payment reconciliation, and automated overdue AR tracking.'
    ],
    stack: ['Laravel 12', 'Inertia.js v3', 'React 19', 'TypeScript', 'Tailwind CSS', 'MySQL', 'DomPDF', 'Hostinger'],
    liveUrl: 'https://savervet.ph/',
    repoUrl: 'https://github.com/nothhin/savervet-distribution'
  },
  {
    id: 'snowaz-staycation',
    number: '03',
    title: 'SnowAZ Staycation',
    subtitle: 'Direct-booking and property operations system',
    category: 'CLIENT / LIVE RESERVATIONS',
    status: 'Live client system',
    year: '2026',
    image: 'assets/projects/snowaz-staycation.png',
    mobileFrame: false,
    summary:
      'A direct-booking condo reservation and property operations platform enabling guests to inspect live calendar availability, calculate stay totals automatically, and manage bookings end-to-end.',
    highlights: [
      'Real-time date availability engine with guided guest booking flow and instant pricing breakdowns including extra guests and parking fees.',
      'Deposit tracking, guest self-service booking lookup, and automated booking lifecycle notifications.',
      'Dedicated admin dashboard for approving reservations, blocking dates, and tracking staycation occupancy.'
    ],
    stack: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vercel'],
    liveUrl: 'https://snowaz-staycation.vercel.app/#availability',
    repoUrl: null
  },
  {
    id: 'snowaz-car-rental',
    number: '04',
    title: 'SnowAZ Car Rental',
    subtitle: 'Vehicle booking and rental operations system',
    category: 'CLIENT / LIVE CAR RENTAL',
    status: 'Live client system',
    year: '2026',
    image: 'assets/projects/snowaz-car-rental.png',
    mobileFrame: false,
    summary:
      'A full-stack vehicle rental reservation platform providing fleet availability checks, instant rental estimates, delivery-zone mapping, and a mobile-friendly admin review workflow.',
    highlights: [
      'Live fleet availability calendar with automatic duration, extra-hour, delivery-zone, and downpayment calculations.',
      'Guided multi-step booking experience with customer booking lookup and status updates.',
      'Mobile-optimized admin workflow for reviewing bookings, verifying payments, and managing fleet schedules.'
    ],
    stack: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vercel'],
    liveUrl: 'https://snowaz-car-rental.vercel.app/',
    repoUrl: null
  },
  {
    id: 'abangbus',
    number: '05',
    title: 'AbangBus',
    subtitle: 'Mobile transit tracking application',
    category: 'APP / GUEST DASHBOARD',
    status: 'Under development',
    year: '2026',
    image: 'assets/projects/abangbus.png',
    mobileFrame: true,
    mobileDark: false,
    summary:
      'A role-based mobile bus tracking application designed for the Ormoc–Sogod transit corridor. Drivers publish live GPS telemetry while commuters browse active buses, routes, ETAs, and saved stops.',
    highlights: [
      'Built with Expo Router and React Native supporting guest rider access, authenticated commuters, and driver GPS publishing modes.',
      'Geospatial route and stop queries backed by Supabase PostgreSQL + PostGIS and Realtime location channels.',
      'Hardened with OAuth, Row-Level Security policies, audited role changes, and validation-backed RPC workflows.'
    ],
    stack: ['Expo', 'React Native', 'TypeScript', 'Supabase', 'PostGIS', 'OAuth'],
    liveUrl: null,
    repoUrl: 'https://github.com/Welmar6627/abangbus'
  },
  {
    id: 'uncleworks-kitchen',
    number: '06',
    title: 'UncleWorks Kitchen',
    subtitle: 'Mobile-first ordering and kitchen management',
    category: 'LIVE / FOOD ORDERING',
    status: 'Live client app',
    year: '2026',
    image: 'assets/projects/uncleworks-kitchen.png',
    mobileFrame: true,
    mobileDark: true,
    summary:
      'A mobile-first food ordering experience and kitchen workflow tailored for local delivery in Catarman, featuring instant menu search, cart management, customer accounts, and cash-on-delivery.',
    highlights: [
      'Thumb-friendly mobile ordering flow supporting both guest and account-based checkout.',
      'Live order tracking, walk-in kitchen order support, and inventory-aware menu availability.',
      'Edge-deployed on Cloudflare Workers for low-latency browsing even on mobile networks.'
    ],
    stack: ['Next.js', 'React', 'Ordering UI', 'Cloudflare Workers'],
    liveUrl: 'https://uncleworks-kitchen.allankey444.workers.dev/',
    repoUrl: null
  },
  {
    id: 'voting-system',
    number: '07',
    title: 'Voting System',
    subtitle: 'Console election management program',
    category: 'SOURCE / GITHUB',
    status: 'Under development',
    year: '2025',
    image: 'assets/projects/voting-system.png',
    mobileFrame: false,
    summary:
      'A structured, role-based C# and .NET console election system covering voter registration, multi-position candidate management, ballot casting, and transparent vote tallies.',
    highlights: [
      'Separated voter and administrator workflows enforcing one-vote-per-voter ballot integrity.',
      'Supports candidate management across seven distinct election positions with formatted result tables.',
      'Built as a clean software-foundations project demonstrating modular C# architecture.'
    ],
    stack: ['C#', '.NET', 'Console App'],
    liveUrl: null,
    repoUrl: 'https://github.com/Welmar6627/Code-Project'
  }
];

/* -------------------------------------------------------------------------- */
/*  Smooth Scroll (Lenis with velocity-driven marquee & card parallax)        */
/* -------------------------------------------------------------------------- */
let lenis = null;
let scrollVelocity = 0;

const marqueeGroups = [...document.querySelectorAll('.marquee-group')];
const marqueeEl = document.querySelector('.tech-marquee');
let marqueeOffset = 0;
let marqueeHover = false;
let marqueeSpeedScale = 1;

if (marqueeEl) {
  marqueeEl.addEventListener('mouseenter', () => { marqueeHover = true; });
  marqueeEl.addEventListener('mouseleave', () => { marqueeHover = false; });
}

const parallaxCards = [...document.querySelectorAll('.project-screenshot:not(.mobile-app-preview)')];
function updateCardParallax() {
  if (prefersReducedMotion || window.innerWidth < 701) return;
  const vh = window.innerHeight;
  parallaxCards.forEach((box) => {
    const rect = box.getBoundingClientRect();
    if (rect.bottom < -60 || rect.top > vh + 60) return;
    const progress = (rect.top + rect.height / 2 - vh / 2) / (vh / 2);
    const shift = Math.max(-14, Math.min(14, progress * -12));
    box.style.setProperty('--py-img', `${shift.toFixed(2)}px`);
  });
}

let pointerTargetX = window.innerWidth * 0.5;
let pointerTargetY = window.innerHeight * 0.35;
let pointerSmoothX = pointerTargetX;
let pointerSmoothY = pointerTargetY;
let currentSkew = 0;
const projectGridEl = document.querySelector('.project-grid');

if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
  lenis = new Lenis({
    duration: 1.25,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.45
  });
  lenis.on('scroll', ({ velocity }) => {
    scrollVelocity = velocity || 0;
    handleScrollUpdate();
    updateCardParallax();
    updateScrollIllumination();
  });
}

if (!prefersReducedMotion) {
  let lastMotionTime = performance.now();
  function motionLoop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastMotionTime) / 1000));
    lastMotionTime = now;

    if (lenis) lenis.raf(now);

    // Smooth lerped ambient spotlight
    const lerpFactor = 1 - Math.exp(-8 * dt);
    pointerSmoothX += (pointerTargetX - pointerSmoothX) * lerpFactor;
    pointerSmoothY += (pointerTargetY - pointerSmoothY) * lerpFactor;
    root.style.setProperty('--px', `${pointerSmoothX.toFixed(1)}px`);
    root.style.setProperty('--py', `${pointerSmoothY.toFixed(1)}px`);

    // Whisper-subtle elastic scroll shear on project grid
    if (projectGridEl) {
      const targetSkew = Math.max(-0.9, Math.min(0.9, scrollVelocity * 0.045));
      currentSkew += (targetSkew - currentSkew) * (1 - Math.exp(-10 * dt));
      if (Math.abs(currentSkew) < 0.004) currentSkew = 0;
      projectGridEl.style.setProperty('--scroll-skew', `${currentSkew.toFixed(3)}deg`);
    }

    // Velocity-reactive silky marquee
    if (marqueeGroups.length) {
      const targetScale = marqueeHover ? 0.12 : 1;
      marqueeSpeedScale += (targetScale - marqueeSpeedScale) * (1 - Math.exp(-6 * dt));
      const baseSpeed = 38; // px/sec
      const boost = Math.max(-180, Math.min(260, scrollVelocity * 10));
      marqueeOffset += (baseSpeed * marqueeSpeedScale + boost * 0.45) * dt;
      const groupWidth = marqueeGroups[0].offsetWidth || 1000;
      marqueeOffset = ((marqueeOffset % groupWidth) + groupWidth) % groupWidth;
      marqueeGroups.forEach((group) => {
        group.style.transform = `translate3d(${-marqueeOffset.toFixed(2)}px, 0, 0)`;
      });
    }

    // Decay velocity when Lenis isn't emitting
    scrollVelocity *= Math.exp(-9 * dt);

    requestAnimationFrame(motionLoop);
  }
  requestAnimationFrame(motionLoop);
}

function scrollToTarget(target, offset = -12) {
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.15 });
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  } else if (target instanceof Element) {
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  }
}

function setScrollLocked(locked) {
  document.body.style.overflow = locked ? 'hidden' : '';
  if (lenis) {
    locked ? lenis.stop() : lenis.start();
  }
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (event) => {
    const id = anchor.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    event.preventDefault();
    scrollToTarget(target, id === '#home' ? 0 : -16);
  });
});

/* -------------------------------------------------------------------------- */
/*  Hero Entrance & Stat Counter Animation                                    */
/* -------------------------------------------------------------------------- */
function animateCounters() {
  const counters = document.querySelectorAll('[data-count]');
  counters.forEach((el) => {
    const target = parseInt(el.dataset.count, 10);
    const pad = parseInt(el.dataset.pad || '0', 10);
    if (Number.isNaN(target)) return;
    if (prefersReducedMotion) {
      el.textContent = String(target).padStart(pad, '0');
      return;
    }
    const start = performance.now();
    const duration = 950;
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = Math.round(eased * target);
      el.textContent = String(current).padStart(pad, '0');
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

/* -------------------------------------------------------------------------- */
/*  Multiplayer Cursor Swarm Revealer (inspired by kenny-portfolio)           */
/* -------------------------------------------------------------------------- */
const SWARM_DARK_COLORS = ['#f2efe8', '#c9a86a', '#ff8fa3', '#8fd3ff', '#b4f08a', '#d4a8ff', '#ffd27a'];
const SWARM_LIGHT_COLORS = ['#18181b', '#b45309', '#be123c', '#0369a1', '#15803d', '#6d28d9', '#c2410c'];
const SWARM_NAMES = ['grid', 'type', 'pixel', 'frame', 'copy', 'layout', 'style', 'motion', 'scale', 'color', 'align', 'space', 'shape', 'depth'];

function getSwarmRect(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}

function splitHeadingIntoChars(el) {
  el.setAttribute('aria-label', (el.textContent || '').replace(/\s+/g, ' ').trim());
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = (child.textContent || '').split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
            return;
          }
          const word = document.createElement('span');
          word.style.whiteSpace = 'nowrap';
          word.style.display = 'inline-block';
          word.setAttribute('aria-hidden', 'true');
          [...part].forEach((ch) => {
            const span = document.createElement('span');
            span.className = 'ch';
            span.textContent = ch;
            word.appendChild(span);
          });
          frag.appendChild(word);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    });
  };
  walk(el);
}

class CursorSwarm {
  constructor(canvas, elements) {
    this.canvas = canvas;
    this.cx = canvas.getContext('2d');
    this.items = elements.map((el, index) => ({
      el,
      index,
      state: 'idle',
      chars: [...el.querySelectorAll('.ch')]
    }));
    this.agents = [];
    this.queue = [];
    this.tasks = [];
    this.ripples = [];
    this.sparks = [];
    this.fireworks = [];
    this.drawStrokes = [];
    this.activeStroke = null;
    this.floatingKeys = [];
    this.marquee = null;
    this.marqueeHits = [];
    this.recentClicks = [];
    this.shakeHistory = [];
    this.heart = null;
    this.loveWord = null;
    this.tornado = null;
    this.orbitEl = null;
    this.constellationAlpha = 0;
    this.holding = false;
    this.holdTime = 0;
    this.holdPos = { x: 0, y: 0 };
    this.isStatic = false;
    this.started = false;
    this.startTimer = 0;
    this.raf = 0;
    this.last = 0;
    this.scanT = 0;
    this.W = 0;
    this.H = 0;
    this.DPR = 1;
    this.mouse = null;

    this.size = this.size.bind(this);
    this.onPointer = this.onPointer.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
    this.frame = this.frame.bind(this);
  }

  isDark() {
    return root.dataset.theme === 'dark';
  }

  palette() {
    return this.isDark() ? SWARM_DARK_COLORS : SWARM_LIGHT_COLORS;
  }

  agentCount(width) {
    return width < 700 ? 12 : Math.round(24 + 8 * Math.min(1, Math.max(0, (width - 1440) / 760)));
  }

  start(initialDelay = 260) {
    this.isStatic = prefersReducedMotion || !root.classList.contains('js');
    if (this.isStatic) {
      this.items.forEach((item) => this.finish(item));
      this.canvas.style.display = 'none';
      return;
    }
    this.size();
    this.spawnAgents();
    addEventListener('resize', this.size);
    addEventListener('pointermove', this.onPointer, { passive: true });
    addEventListener('pointerdown', this.onPointerDown, { passive: true });
    addEventListener('pointerup', this.onPointerUp, { passive: true });
    addEventListener('pointercancel', this.onPointerUp, { passive: true });
    this.startAfter(initialDelay);
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  refreshThemeColors() {
    const pal = this.palette();
    this.agents.forEach((agent, idx) => {
      agent.col = pal[idx % pal.length];
    });
  }

  rebuild() {
    if (this.isStatic) return;
    this.reset();
    this.agents.forEach((agent) => {
      const a = Math.random() * Math.PI * 2;
      agent.vx = Math.cos(a) * 14;
      agent.vy = Math.sin(a) * 14;
    });
    this.startAfter(450);
  }

  ensureVisibleBuilt(elements) {
    if (this.isStatic) return;
    elements.forEach((el) => {
      const item = this.items.find((i) => i.el === el);
      if (item && item.state === 'idle') {
        this.enqueue(item);
      }
    });
  }

  startAfter(ms) {
    this.started = false;
    clearTimeout(this.startTimer);
    this.startTimer = window.setTimeout(() => {
      this.started = true;
      this.scan();
    }, ms);
  }

  reset() {
    this.heart = null;
    this.loveWord = null;
    this.tornado = null;
    this.drawStrokes = [];
    this.activeStroke = null;
    this.clearMarquee();
    this.tasks.slice().forEach((task) => this.endTask(task));
    this.queue.length = 0;
    this.items.forEach((item) => {
      item.el.classList.remove('stage', 'built', 'solid');
      item.chars.forEach((ch) => ch.classList.remove('on'));
      item.state = 'idle';
    });
  }

  size() {
    this.DPR = Math.min(window.devicePixelRatio || 1, 2);
    this.W = window.innerWidth;
    this.H = window.innerHeight;
    this.canvas.width = this.W * this.DPR;
    this.canvas.height = this.H * this.DPR;
    if (!this.agents.length) return;
    const target = this.agentCount(this.W);
    while (this.agents.length < target) this.agents.push(this.makeAgent(this.agents.length));
    for (let i = this.agents.length - 1; i >= 0 && this.agents.length > target; i--) {
      if (!this.agents[i].task) this.agents.splice(i, 1);
    }
    this.agents.forEach((agent) => {
      agent.vx *= 0.5;
      agent.vy *= 0.5;
      agent.x = Math.min(this.W - 4, Math.max(4, agent.x));
      agent.y = Math.min(this.H - 4, Math.max(4, agent.y));
    });
  }

  emitSparks(x, y, count = 12, paletteOverride = null) {
    if (this.isStatic) return;
    const pal = paletteOverride || this.palette();
    const shapes = ['plus', 'dot', 'sq'];
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const spd = 70 + Math.random() * 140;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: 0,
        maxLife: 0.42 + Math.random() * 0.28,
        size: 2.2 + Math.random() * 2.2,
        col: pal[i % pal.length],
        shape: shapes[i % shapes.length],
        rot: Math.random() * Math.PI
      });
    }
  }

  launchFireworks(originX, originY) {
    const colors = ['#c9a86a', '#ff6b8b', '#8fd3ff', '#b4f08a', '#d4a8ff', '#ffd27a'];
    const burstPoints = [
      { x: originX, y: Math.max(95, originY - 40), delay: 0 },
      { x: Math.max(90, originX - 130), y: Math.max(85, originY - 115), delay: 0.2 },
      { x: Math.min(this.W - 90, originX + 130), y: Math.max(85, originY - 95), delay: 0.36 }
    ];

    burstPoints.forEach((bp, idx) => {
      this.fireworks.push({
        x: bp.x,
        y: bp.y,
        delay: bp.delay,
        exploded: false,
        col: colors[idx % colors.length],
        particles: []
      });
    });

    // Give free cursors a celebratory upward launch
    this.agents.forEach((agent) => {
      if (agent.task) return;
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const spd = 8 + Math.random() * 8;
      agent.vx = Math.cos(ang) * spd;
      agent.vy = Math.sin(ang) * spd;
    });
  }

  clearMarquee() {
    this.marquee = null;
    this.marqueeHits.forEach((el) => el.classList.remove('is-marquee-hit'));
    this.marqueeHits = [];
  }

  spawnFloatingKey(char) {
    if (this.isStatic) return;
    const x = this.mouse ? this.mouse.x + (Math.random() - 0.5) * 34 : this.W * 0.5 + (Math.random() - 0.5) * 80;
    const y = this.mouse ? this.mouse.y - 16 : this.H * 0.45;
    const pal = this.palette();
    this.floatingKeys.push({
      char,
      x,
      y,
      vx: (Math.random() - 0.5) * 26,
      vy: -42 - Math.random() * 28,
      life: 0,
      maxLife: 1.05,
      col: pal[Math.floor(Math.random() * pal.length)]
    });
  }

  triggerWordCelebration(text, badgeLabel, accentColor, cx, cy) {
    if (this.isStatic) return;
    this.heart = null;
    this.tornado = null;
    this.holding = false;
    this.holdTime = 0;
    const boxW = this.W < 700 ? Math.min(this.W - 36, 300) : Math.max(360, text.length * 36 + 60);
    const boxH = this.W < 700 ? 86 : 110;
    const px = Math.min(this.W - boxW / 2 - 20, Math.max(boxW / 2 + 20, cx));
    const py = Math.min(this.H - boxH / 2 - 24, Math.max(boxH / 2 + 24, cy));
    const sparkles = Array.from({ length: 16 }, (_, i) => ({
      ang: (i / 16) * Math.PI * 2 + Math.random() * 0.3,
      dist: 0.55 + Math.random() * 0.65,
      size: 1.5 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2
    }));
    this.loveWord = {
      text,
      badge: badgeLabel,
      accent: accentColor,
      x: px,
      y: py,
      w: boxW,
      h: boxH,
      t: 0,
      duration: 4.8,
      sparkles
    };
    this.ripples.push({ x: px, y: py, r: 14, alpha: 0.85, color: accentColor });
    soundEngine.playChime();
  }

  onPointer(e) {
    const now = performance.now();
    this.mouse = { x: e.clientX, y: e.clientY, t: now };

    // Shift + Drag: Live Cursor-Swarm Drawing Pad
    if (this.activeStroke) {
      const pts = this.activeStroke.points;
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(e.clientX - last.x, e.clientY - last.y) >= 6) {
        pts.push({ x: e.clientX, y: e.clientY });
      }
      return;
    }

    // Upgrade drag into Figma Rubber-Band Selection Marquee once moved >= 14px
    if (this.holding) {
      const moved = Math.hypot(e.clientX - this.holdPos.x, e.clientY - this.holdPos.y);
      if (this.marquee) {
        this.marquee.x2 = e.clientX;
        this.marquee.y2 = e.clientY;
        this.updateMarqueeHits();
        return;
      }
      if (moved >= 14 && this.holdTime < 0.25) {
        this.marquee = { x1: this.holdPos.x, y1: this.holdPos.y, x2: e.clientX, y2: e.clientY };
        this.updateMarqueeHits();
        return;
      }
      this.holdPos.x = e.clientX;
      this.holdPos.y = e.clientY;
    }

    // Detect quick horizontal mouse shake -> Swarm Tornado
    if (!this.tornado && !this.heart && !this.loveWord && !this.holding) {
      this.shakeHistory.push({ x: e.clientX, y: e.clientY, t: now });
      this.shakeHistory = this.shakeHistory.filter((pt) => now - pt.t < 460);
      if (this.shakeHistory.length >= 6) {
        let reversals = 0;
        let lastDir = 0;
        let totalTravel = 0;
        for (let i = 1; i < this.shakeHistory.length; i++) {
          const dx = this.shakeHistory[i].x - this.shakeHistory[i - 1].x;
          totalTravel += Math.abs(dx);
          if (Math.abs(dx) > 14) {
            const dir = dx > 0 ? 1 : -1;
            if (lastDir && dir !== lastDir) reversals += 1;
            lastDir = dir;
          }
        }
        if (reversals >= 4 && totalTravel > 280) {
          this.shakeHistory = [];
          const cx = Math.min(this.W - 110, Math.max(110, e.clientX));
          const cy = Math.min(this.H - 120, Math.max(120, e.clientY));
          this.tornado = { x: cx, y: cy, t: 0, duration: 2.5 };
          this.ripples.push({ x: cx, y: cy, r: 12, alpha: 0.72 });
          soundEngine.playPop();
        }
      }
    }
  }

  updateMarqueeHits() {
    if (!this.marquee) return;
    const left = Math.min(this.marquee.x1, this.marquee.x2);
    const right = Math.max(this.marquee.x1, this.marquee.x2);
    const top = Math.min(this.marquee.y1, this.marquee.y2);
    const bottom = Math.max(this.marquee.y1, this.marquee.y2);

    this.marqueeHits.forEach((el) => el.classList.remove('is-marquee-hit'));
    this.marqueeHits = [];
    document.querySelectorAll('.project-card:not(.filtered-out), .services article, .now-card, .principles, .hero-stats > div').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.right >= left && r.left <= right && r.bottom >= top && r.top <= bottom) {
        el.classList.add('is-marquee-hit');
        this.marqueeHits.push(el);
      }
    });
  }

  onPointerDown(e) {
    if (this.isStatic || e.button !== 0) return;
    if (e.target instanceof Element && e.target.closest('input, textarea, select, .project-modal, .command-palette, .lamp-widget')) return;

    // Shift + Drag: Drawing Pad mode
    if (e.shiftKey) {
      this.activeStroke = {
        points: [{ x: e.clientX, y: e.clientY }],
        age: 0,
        maxAge: 3.6,
        col: this.isDark() ? '#c9a86a' : '#18181b'
      };
      this.drawStrokes.push(this.activeStroke);
      soundEngine.playTick(760, 0.025);
      return;
    }

    // Micro-spark burst & tactile tick when clicking interactive buttons or links
    if (e.target instanceof Element && e.target.closest('button, a.card-action-link, a.arrow-link, a.call-button, a.resume-button, a.contact-cta')) {
      this.emitSparks(e.clientX, e.clientY, 11);
      soundEngine.playTick();
    }

    const now = performance.now();
    this.recentClicks = this.recentClicks.filter(
      (c) => now - c.t < 1100 && Math.hypot(c.x - e.clientX, c.y - e.clientY) < 150
    );
    this.recentClicks.push({ t: now, x: e.clientX, y: e.clientY });

    if (this.recentClicks.length >= 5) {
      this.recentClicks = [];
      this.heart = null;
      this.loveWord = null;
      this.tornado = null;
      this.holding = false;
      this.holdTime = 0;
      this.launchFireworks(e.clientX, e.clientY);
      this.ripples.push({ x: e.clientX, y: e.clientY, r: 18, alpha: 0.9, color: '#c9a86a' });
      soundEngine.playPop();
      return;
    }

    if (this.recentClicks.length === 4) {
      this.triggerWordCelebration('I love you', '4× CLICK · LOVE', '#ff6b8b', e.clientX, e.clientY);
      return;
    }

    if (this.recentClicks.length === 3) {
      this.loveWord = null;
      this.tornado = null;
      this.holding = false;
      this.holdTime = 0;
      const pad = this.W < 700 ? 95 : 135;
      const cx = Math.min(this.W - pad, Math.max(pad, e.clientX));
      const cy = Math.min(this.H - pad, Math.max(pad, e.clientY));
      this.heart = { x: cx, y: cy, t: 0, duration: 4.0, scale: this.W < 700 ? 3.8 : 5.4 };
      this.ripples.push({ x: cx, y: cy, r: 10, alpha: 0.78, color: '#ff6b8b' });
      soundEngine.playChime();
      return;
    }

    if (e.target instanceof Element && e.target.closest('button, a')) return;
    this.holding = true;
    this.holdTime = 0;
    this.holdPos = { x: e.clientX, y: e.clientY };
    this.ripples.push({ x: e.clientX, y: e.clientY, r: 6, alpha: 0.55 });
  }

  onPointerUp() {
    if (this.activeStroke) {
      this.activeStroke = null;
      return;
    }
    if (this.marquee) {
      if (this.marqueeHits.length) {
        soundEngine.playTick(880, 0.03);
      }
      this.clearMarquee();
      this.holding = false;
      this.holdTime = 0;
      return;
    }
    if (!this.holding) return;
    const charged = this.holdTime > 0.16;
    const { x, y } = this.holdPos;
    this.holding = false;
    this.holdTime = 0;
    if (charged) {
      this.ripples.push({ x, y, r: 16, alpha: 0.8 });
      soundEngine.playPop();
    }
    const radius = charged ? 380 : 240;
    const strength = charged ? 16 : 9.5;
    this.agents.forEach((agent) => {
      if (agent.task) return;
      const dx = agent.x - x;
      const dy = agent.y - y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < radius) {
        const push = ((radius - dist) / radius) * strength;
        agent.vx += (dx / dist) * push;
        agent.vy += (dy / dist) * push;
      }
    });
  }

  spawnAgents() {
    const count = this.agentCount(this.W);
    this.agents = [];
    for (let i = 0; i < count; i++) {
      this.agents.push(this.makeAgent(i));
    }
  }

  makeAgent(index) {
    const pal = this.palette();
    const angle = Math.random() * Math.PI * 2;
    return {
      x: this.W * 0.54 + Math.cos(angle) * 70,
      y: this.H * 0.36 + Math.sin(angle) * 45,
      vx: Math.cos(angle) * 2.4,
      vy: Math.sin(angle) * 2.4,
      col: pal[index % pal.length],
      name: SWARM_NAMES[index % SWARM_NAMES.length],
      task: null,
      tx: 0,
      ty: 0,
      ang: 0,
      beam: false,
      trail: []
    };
  }

  scan() {
    this.items = this.items.filter((item) => item.el.isConnected);
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    const cutoff = atBottom ? window.innerHeight : window.innerHeight * 0.92;
    this.items.forEach((item) => {
      if (item.state !== 'idle') return;
      if (item.el.classList.contains('filtered-out')) return;
      const rect = item.el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      if (rect.top < cutoff && rect.bottom > 0) {
        this.enqueue(item);
      }
    });
  }

  enqueue(item) {
    item.state = 'queued';
    this.queue.push(item);
    this.queue.sort((a, b) => a.index - b.index);
  }

  finish(item) {
    item.el.classList.add('stage', 'built');
    if (item.el.dataset.b === 'h') {
      item.chars.forEach((ch) => ch.classList.add('on'));
      item.el.classList.add('solid');
    }
    item.state = 'done';
  }

  freeAgents() {
    return this.agents.filter((a) => !a.task);
  }

  startTask(item) {
    const free = this.freeAgents();
    if (free.length < 2) return false;
    const rect = item.el.getBoundingClientRect();
    free.sort((a, b) => Math.hypot(a.x - rect.left, a.y - rect.top) - Math.hypot(b.x - rect.left, b.y - rect.top));
    const type = item.el.dataset.b;
    const crewSize = type === 'box' && rect.width * rect.height > 60000 ? 3 : 2;
    const crew = free.slice(0, crewSize);
    const task = { item, type, crew, phase: 'go', t: 0, p: 0, typed: 0 };
    crew.forEach((a) => { a.task = task; });
    item.state = 'building';
    this.tasks.push(task);
    return true;
  }

  endTask(task) {
    task.crew.forEach((a) => {
      a.task = null;
      a.beam = false;
      a.vx += (Math.random() - 0.5) * 6;
      a.vy += (Math.random() - 0.5) * 6;
    });
    const idx = this.tasks.indexOf(task);
    if (idx !== -1) this.tasks.splice(idx, 1);
  }

  step(dt, now) {
    const { W, H, agents, queue, tasks } = this;
    this.scanT += dt;
    if (this.started && this.scanT > 0.14) {
      this.scanT = 0;
      this.scan();
    }

    if (this.started) {
      while (queue.length && tasks.length < 6) {
        const nextItem = queue[0];
        if (!nextItem.el.isConnected || nextItem.el.classList.contains('filtered-out')) {
          queue.shift();
          nextItem.state = 'idle';
          continue;
        }
        const rect = nextItem.el.getBoundingClientRect();
        if (rect.bottom < -40 || rect.top > H + 40) {
          queue.shift();
          nextItem.state = 'idle';
        } else {
          if (!this.startTask(nextItem)) break;
          queue.shift();
        }
      }
    }

    const easeOutCubic = (x) => 1 - (1 - x) ** 3;
    const charStep = 0.026;

    tasks.slice().forEach((task) => {
      const el = task.item.el;
      if (!el.isConnected || el.classList.contains('filtered-out')) {
        this.endTask(task);
        return;
      }
      const rect = getSwarmRect(el);
      task.t += dt;
      const lead = task.crew[0];
      const helpers = task.crew.slice(1);

      if (rect.y + rect.h < -220 || rect.y > H + 220 || rect.x + rect.w < -220 || rect.x > W + 220) {
        this.finish(task.item);
        this.endTask(task);
        return;
      }

      if (task.phase === 'go') {
        lead.tx = rect.x;
        lead.ty = rect.y;
        helpers.forEach((h, i) => {
          h.tx = rect.x + rect.w * (i ? 0.5 : 1);
          h.ty = rect.y + rect.h;
        });
        if (Math.hypot(lead.x - rect.x, lead.y - rect.y) < 12 || task.t > 1.1) {
          task.phase = 'draw';
          task.t = 0;
          if (task.type === 'img' || task.type === 'box') el.classList.add('stage');
        }
      } else if (task.phase === 'draw') {
        const dur = 0.3 + Math.min(0.45, (rect.w + rect.h) / 2600);
        task.p = easeOutCubic(Math.min(1, task.t / dur));
        lead.tx = rect.x + rect.w * task.p;
        lead.ty = rect.y + rect.h * task.p;
        helpers.forEach((h, i) => {
          h.tx = rect.x + rect.w * (i ? 0.15 : 0.9);
          h.ty = rect.y + rect.h * (i ? 0.9 : 0.1);
        });
        if (task.p >= 1) {
          task.phase = 'fill';
          task.t = 0;
          if (task.type === 'h') el.classList.add('stage');
          else el.classList.add('built');
          if (task.type === 'h' || task.type === 't') lead.beam = true;
        }
      } else if (task.phase === 'fill') {
        if (task.type === 'h') {
          const chars = task.item.chars;
          const count = Math.min(chars.length, Math.floor(task.t / charStep));
          for (let i = task.typed; i < count; i++) chars[i].classList.add('on');
          task.typed = count;
          if (chars.length) {
            const cRect = chars[Math.max(0, count - 1)].getBoundingClientRect();
            lead.tx = cRect.right + 2;
            lead.ty = cRect.top + cRect.height * 0.5;
          }
          helpers.forEach((h, i) => {
            h.tx = rect.x + rect.w * (0.2 + 0.6 * Math.random());
            h.ty = rect.y + rect.h * (0.3 + 0.4 * i);
          });
          if (count >= chars.length && task.t > chars.length * charStep + 0.22) {
            el.classList.add('stage', 'built', 'solid');
            task.phase = 'out';
            task.t = 0;
          }
        } else {
          const dur = task.type === 'img' ? 0.8 : task.type === 't' ? 0.65 : 0.45;
          const p = Math.min(1, task.t / dur);
          lead.tx = rect.x + rect.w * (task.type === 't' ? p : 0.5 + 0.3 * Math.sin(task.t * 6));
          lead.ty = rect.y + rect.h * (task.type === 't' ? 0.5 : 0.5 + 0.3 * Math.cos(task.t * 5));
          helpers.forEach((h, i) => {
            h.tx = rect.x + rect.w * (0.25 + 0.5 * i) + Math.sin(task.t * 4 + i) * 18;
            h.ty = rect.y + rect.h * 0.6 + Math.cos(task.t * 3 + i) * 14;
          });
          if (p >= 1) {
            task.phase = 'out';
            task.t = 0;
          }
        }
      } else if (task.phase === 'out' && task.t > 0.32) {
        task.item.state = 'done';
        this.endTask(task);
      }
    });

    // Boids flocking around the user's real mouse
    const sec = now / 1000;
    let targetX = W * (0.55 + Math.cos(sec * 0.31) * 0.3 + Math.cos(sec * 0.73) * 0.08);
    let targetY = H * 0.45 + Math.sin(sec * 0.47) * H * 0.22;
    targetX = Math.min(W - 60, Math.max(60, targetX));
    if (this.mouse && now - this.mouse.t < 4200) {
      targetX = targetX * 0.35 + this.mouse.x * 0.65;
      targetY = targetY * 0.35 + this.mouse.y * 0.65;
    }

    const free = this.freeAgents();
    let cx = 0;
    let cy = 0;
    let cvx = 0;
    let cvy = 0;
    free.forEach((a) => {
      cx += a.x;
      cy += a.y;
      cvx += a.vx;
      cvy += a.vy;
    });
    const denom = Math.max(1, free.length);
    cx /= denom;
    cy /= denom;
    cvx /= denom;
    cvy /= denom;

    if (this.holding) {
      this.holdTime += dt;
    }

    if (this.heart) {
      this.heart.t += dt;
      if (this.heart.t >= this.heart.duration) {
        const { x, y } = this.heart;
        this.ripples.push({ x, y, r: 24, alpha: 0.7, color: '#ff6b8b' });
        this.agents.forEach((agent) => {
          if (agent.task) return;
          const dx = agent.x - x;
          const dy = agent.y - y;
          const dist = Math.hypot(dx, dy) || 1;
          agent.vx += (dx / dist) * 8.5;
          agent.vy += (dy / dist) * 8.5;
        });
        this.heart = null;
      }
    }

    if (this.loveWord) {
      this.loveWord.t += dt;
      if (this.loveWord.t >= this.loveWord.duration) {
        const { x, y } = this.loveWord;
        this.ripples.push({ x, y, r: 28, alpha: 0.75, color: '#ff6b8b' });
        this.agents.forEach((agent) => {
          if (agent.task) return;
          agent.beam = false;
          const dx = agent.x - x;
          const dy = agent.y - y;
          const dist = Math.hypot(dx, dy) || 1;
          agent.vx += (dx / dist) * 9;
          agent.vy += (dy / dist) * 9;
        });
        this.loveWord = null;
      }
    }

    if (this.tornado) {
      this.tornado.t += dt;
      if (this.tornado.t >= this.tornado.duration) {
        const { x, y } = this.tornado;
        this.agents.forEach((agent) => {
          if (agent.task) return;
          const dx = agent.x - x;
          const dy = agent.y - y;
          const dist = Math.hypot(dx, dy) || 1;
          agent.vx += (dx / dist) * 10;
          agent.vy += (dy / dist) * 10;
        });
        this.tornado = null;
      }
    }

    // Idle constellation fade when mouse rests for > 2.4s
    const isIdleCalm = !this.tasks.length && !this.heart && !this.loveWord && !this.tornado && !this.holding && !this.orbitEl;
    const pointerIdle = !this.mouse || now - this.mouse.t > 2400;
    const targetConstellation = isIdleCalm && pointerIdle ? 1 : 0;
    this.constellationAlpha += (targetConstellation - this.constellationAlpha) * (1 - Math.exp(-3.5 * dt));

    const freeForSpecial = this.loveWord || this.heart || this.tornado || this.orbitEl || this.drawStrokes.length ? this.freeAgents() : [];
    const orbitRect = this.orbitEl ? this.orbitEl.getBoundingClientRect() : null;
    const latestStroke = this.drawStrokes.length ? this.drawStrokes[this.drawStrokes.length - 1] : null;

    agents.forEach((agent) => {
      let ax = 0;
      let ay = 0;
      if (agent.task) {
        const dx = agent.tx - agent.x;
        const dy = agent.ty - agent.y;
        const dist = Math.hypot(dx, dy) || 1;
        const speed = Math.min(16, dist * 0.19);
        ax = ((dx / dist) * speed - agent.vx) * 0.36;
        ay = ((dy / dist) * speed - agent.vy) * 0.36;
      } else if (this.loveWord) {
        // 4-click "I love you" live typing + orbiting cursor frame
        const lw = this.loveWord;
        const idx = freeForSpecial.indexOf(agent);
        const total = Math.max(1, freeForSpecial.length);
        const charsCount = lw.text.length;
        const drawEnd = 0.4;
        const typeDur = 1.15;
        let tx;
        let ty;

        if (idx === 0 && lw.t < drawEnd) {
          agent.beam = false;
          const p = 1 - Math.pow(1 - lw.t / drawEnd, 3);
          tx = lw.x - lw.w / 2 + lw.w * p;
          ty = lw.y - lw.h / 2 + lw.h * p;
        } else if (idx === 0 && lw.t < drawEnd + typeDur + 0.35) {
          agent.beam = true;
          const tp = Math.min(1, (lw.t - drawEnd) / typeDur);
          const typed = Math.floor(tp * charsCount);
          const ratio = typed / charsCount;
          tx = lw.x - lw.w * 0.36 + lw.w * 0.72 * ratio;
          ty = lw.y;
        } else {
          agent.beam = false;
          const perimPos = ((idx / total) + lw.t * 0.08) % 1;
          const rx = lw.w * 0.56;
          const ry = lw.h * 0.62;
          const ang = perimPos * Math.PI * 2;
          tx = lw.x + Math.cos(ang) * rx;
          ty = lw.y + Math.sin(ang) * ry;
        }

        const dx = tx - agent.x;
        const dy = ty - agent.y;
        const dist = Math.hypot(dx, dy) || 1;
        const speed = Math.min(19, dist * 0.25);
        ax = ((dx / dist) * speed - agent.vx) * 0.38;
        ay = ((dy / dist) * speed - agent.vy) * 0.38;
      } else if (this.heart) {
        // Triple-click parametric heart formation with gentle living heartbeat
        const idx = freeForSpecial.indexOf(agent);
        const total = Math.max(1, freeForSpecial.length);
        const theta = (idx / total) * Math.PI * 2 + this.heart.t * 0.22;
        const beat = 1 + Math.sin(this.heart.t * 5.2) * 0.045 + Math.max(0, Math.sin(this.heart.t * 5.2 - 0.9)) * 0.06;
        const s = this.heart.scale * beat;
        const hx = 16 * Math.pow(Math.sin(theta), 3);
        const hy = -(13 * Math.cos(theta) - 5 * Math.cos(2 * theta) - 2 * Math.cos(3 * theta) - Math.cos(4 * theta));
        const tx = this.heart.x + hx * s;
        const ty = this.heart.y + hy * s;
        const dx = tx - agent.x;
        const dy = ty - agent.y;
        const dist = Math.hypot(dx, dy) || 1;
        const speed = Math.min(18, dist * 0.24);
        ax = ((dx / dist) * speed - agent.vx) * 0.38;
        ay = ((dy / dist) * speed - agent.vy) * 0.38;
      } else if (this.tornado) {
        // Mouse-shake Swarm Tornado vertical cyclone
        const tn = this.tornado;
        const idx = freeForSpecial.indexOf(agent);
        const total = Math.max(1, freeForSpecial.length);
        const heightFrac = idx / total; // 0 (bottom tip) -> 1 (wide top)
        const radius = 16 + heightFrac * 88;
        const spin = tn.t * (7.5 - heightFrac * 2.4) + idx * 0.9;
        const tx = tn.x + Math.cos(spin) * radius;
        const ty = tn.y + 82 - heightFrac * 170 + Math.sin(spin) * (radius * 0.28);
        const dx = tx - agent.x;
        const dy = ty - agent.y;
        const dist = Math.hypot(dx, dy) || 1;
        const speed = Math.min(22, dist * 0.28);
        ax = ((dx / dist) * speed - agent.vx) * 0.42;
        ay = ((dy / dist) * speed - agent.vy) * 0.42;
      } else if (orbitRect) {
        // Magnetic "Let's talk" CTA halo orbit
        const idx = freeForSpecial.indexOf(agent);
        const total = Math.max(1, freeForSpecial.length);
        const ang = (idx / total) * Math.PI * 2 + sec * 0.95;
        const ocx = orbitRect.left + orbitRect.width / 2;
        const ocy = orbitRect.top + orbitRect.height / 2;
        const tx = ocx + Math.cos(ang) * (orbitRect.width * 0.62);
        const ty = ocy + Math.sin(ang) * (orbitRect.height * 0.78);
        const dx = tx - agent.x;
        const dy = ty - agent.y;
        const dist = Math.hypot(dx, dy) || 1;
        const speed = Math.min(17, dist * 0.22);
        ax = ((dx / dist) * speed - agent.vx) * 0.35;
        ay = ((dy / dist) * speed - agent.vy) * 0.35;
      } else if (latestStroke && latestStroke.points.length > 2) {
        // Cursors smoothly chase along the Shift+Drag chalk drawing
        const pts = latestStroke.points;
        const idx = freeForSpecial.indexOf(agent);
        const total = Math.max(1, freeForSpecial.length);
        const pos = ((idx / total + sec * 0.28) % 1) * (pts.length - 1);
        const pt = pts[Math.floor(pos)] || pts[pts.length - 1];
        const dx = pt.x - agent.x;
        const dy = pt.y - agent.y;
        const dist = Math.hypot(dx, dy) || 1;
        const speed = Math.min(18, dist * 0.24);
        ax = ((dx / dist) * speed - agent.vx) * 0.36;
        ay = ((dy / dist) * speed - agent.vy) * 0.36;
      } else if (this.holding && !this.marquee && this.holdTime > 0.14) {
        // Hold-to-vortex orbital gravity well around the pointer
        const dx = this.holdPos.x - agent.x;
        const dy = this.holdPos.y - agent.y;
        const dist = Math.hypot(dx, dy) || 1;
        const orbitR = 54 + Math.min(36, this.holdTime * 22);
        const radial = (dist - orbitR) * 0.012;
        const tangentX = -dy / dist;
        const tangentY = dx / dist;
        ax = (dx / dist) * radial + tangentX * 0.52 - agent.vx * 0.06;
        ay = (dy / dist) * radial + tangentY * 0.52 - agent.vy * 0.06;
      } else {
        ax += (targetX - agent.x) * 0.00095 + (cx - agent.x) * 0.002 + (cvx - agent.vx) * 0.04;
        ay += (targetY - agent.y) * 0.00095 + (cy - agent.y) * 0.002 + (cvy - agent.vy) * 0.04;
        free.forEach((other) => {
          if (other === agent) return;
          const dx = agent.x - other.x;
          const dy = agent.y - other.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 900 && d2 > 0) {
            ax += (dx / d2) * 1.65;
            ay += (dy / d2) * 1.65;
          }
        });
        if (agent.x < 10) ax += (10 - agent.x) * 0.012;
        else if (agent.x > W - 10) ax -= (agent.x - W + 10) * 0.012;
        if (agent.y < 10) ay += (10 - agent.y) * 0.012;
        else if (agent.y > H - 10) ay -= (agent.y - H + 10) * 0.012;

        const speed = Math.hypot(agent.vx, agent.vy);
        if (speed < 2.1) {
          ax += agent.vx * 0.05;
          ay += agent.vy * 0.05;
        }
        if (speed > 4.8) {
          agent.vx *= 0.94;
          agent.vy *= 0.94;
        }
      }

      agent.vx += ax * dt * 60;
      agent.vy += ay * dt * 60;
      agent.x += agent.vx * dt * 60;
      agent.y += agent.vy * dt * 60;

      agent.trail.push({ x: agent.x, y: agent.y });
      if (agent.trail.length > 7) agent.trail.shift();

      let targetAng;
      if (agent.task) {
        targetAng = 0;
      } else if (this.loveWord) {
        targetAng = Math.atan2(this.loveWord.y - agent.y, this.loveWord.x - agent.x) + Math.PI * 0.75;
      } else if (this.heart) {
        targetAng = Math.atan2(this.heart.y - agent.y, this.heart.x - agent.x) + Math.PI * 0.75;
      } else {
        targetAng = Math.atan2(agent.vy, agent.vx) + Math.PI * 0.75;
      }
      let diff = targetAng - agent.ang;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      agent.ang += diff * (1 - Math.exp(-11 * dt));
    });

    // Update click shockwave ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += (115 - rp.r) * (1 - Math.exp(-7 * dt)) + 36 * dt;
      rp.alpha -= dt * 1.15;
      if (rp.alpha <= 0) this.ripples.splice(i, 1);
    }

    // Update geometric micro-sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      sp.vx *= Math.exp(-3.6 * dt);
      sp.vy = sp.vy * Math.exp(-3.6 * dt) + 210 * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.rot += dt * 5;
    }

    // Update Shift+Drag chalk drawing strokes
    for (let i = this.drawStrokes.length - 1; i >= 0; i--) {
      const st = this.drawStrokes[i];
      if (st !== this.activeStroke) {
        st.age += dt;
        if (st.age >= st.maxAge) this.drawStrokes.splice(i, 1);
      }
    }

    // Update floating typewriter echo letters
    for (let i = this.floatingKeys.length - 1; i >= 0; i--) {
      const fk = this.floatingKeys[i];
      fk.life += dt;
      if (fk.life >= fk.maxLife) {
        this.floatingKeys.splice(i, 1);
        continue;
      }
      fk.x += fk.vx * dt;
      fk.y += fk.vy * dt;
      fk.vy *= Math.exp(-1.5 * dt);
    }

    // Update 5-click Fireworks bursts
    const fwColors = ['#c9a86a', '#ff6b8b', '#8fd3ff', '#b4f08a', '#d4a8ff', '#ffd27a'];
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      if (!fw.exploded) {
        fw.delay -= dt;
        if (fw.delay <= 0) {
          fw.exploded = true;
          this.ripples.push({ x: fw.x, y: fw.y, r: 8, alpha: 0.72, color: fw.col });
          const count = 34;
          for (let k = 0; k < count; k++) {
            const ang = (k / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
            const spd = 75 + Math.random() * 195;
            fw.particles.push({
              x: fw.x,
              y: fw.y,
              px: fw.x,
              py: fw.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 0,
              maxLife: 0.95 + Math.random() * 0.55,
              col: k % 3 === 0 ? fwColors[(k + i) % fwColors.length] : fw.col,
              size: 1.6 + Math.random() * 1.8
            });
          }
        }
      } else {
        for (let p = fw.particles.length - 1; p >= 0; p--) {
          const pt = fw.particles[p];
          pt.life += dt;
          if (pt.life >= pt.maxLife) {
            fw.particles.splice(p, 1);
            continue;
          }
          pt.px = pt.x;
          pt.py = pt.y;
          pt.vx *= Math.exp(-2.1 * dt);
          pt.vy = pt.vy * Math.exp(-2.1 * dt) + 170 * dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
        }
        if (!fw.particles.length) this.fireworks.splice(i, 1);
      }
    }
  }

  drawTaskOverlay(task) {
    if (task.phase === 'go') return;
    const { cx, W, H } = this;
    const dark = this.isDark();
    const rect = getSwarmRect(task.item.el);
    const p = task.phase === 'draw' ? task.p : 1;
    const alpha = task.phase === 'out' ? Math.max(0, 1 - task.t / 0.32) : 1;
    const w = rect.w * p;
    const h = rect.h * p;

    const frameColor = dark ? '#c9a86a' : '#18181b';
    const handleFill = dark ? '#0b0b0e' : '#ffffff';
    const tagInk = dark ? '#14110a' : '#ffffff';

    cx.save();
    cx.globalAlpha = alpha;

    if (task.phase === 'draw' || (task.phase === 'fill' && task.t < 0.28)) {
      cx.lineWidth = 1;
      cx.strokeStyle = dark ? 'rgba(255, 93, 93, 0.32)' : 'rgba(220, 38, 38, 0.24)';
      cx.beginPath();
      cx.moveTo(0, rect.y);
      cx.lineTo(W, rect.y);
      cx.moveTo(0, rect.y + h);
      cx.lineTo(W, rect.y + h);
      cx.stroke();

      cx.strokeStyle = dark ? 'rgba(93, 210, 255, 0.32)' : 'rgba(2, 132, 199, 0.24)';
      cx.beginPath();
      cx.moveTo(rect.x, 0);
      cx.lineTo(rect.x, H);
      cx.moveTo(rect.x + w, 0);
      cx.lineTo(rect.x + w, H);
      cx.stroke();
    }

    cx.strokeStyle = frameColor;
    cx.lineWidth = 1.2;
    cx.strokeRect(rect.x + 0.5, rect.y + 0.5, w, h);

    const handles = [
      [0, 0], [w, 0], [0, h], [w, h],
      [w / 2, 0], [w / 2, h], [0, h / 2], [w, h / 2]
    ];
    handles.forEach(([hx, hy]) => {
      cx.fillStyle = handleFill;
      cx.fillRect(rect.x + hx - 3, rect.y + hy - 3, 6, 6);
      cx.strokeRect(rect.x + hx - 3, rect.y + hy - 3, 6, 6);
    });

    const label = `${Math.round(w)} × ${Math.round(h)}`;
    cx.font = '500 10px "Geist Mono", monospace';
    const textW = cx.measureText(label).width;
    const tagX = rect.x + w / 2 - textW / 2 - 6;
    const tagY = rect.y + h + 8;
    cx.fillStyle = frameColor;
    cx.fillRect(tagX, tagY, textW + 12, 16);
    cx.fillStyle = tagInk;
    cx.fillText(label, tagX + 6, tagY + 11.5);
    cx.restore();
  }

  drawAgent(agent) {
    const { cx } = this;
    const dark = this.isDark();

    const agentColor = !agent.task && this.loveWord
      ? (this.loveWord.accent || '#ff6b8b')
      : (!agent.task && this.heart ? '#ff6b8b' : agent.col);

    // Silky faded motion ribbon behind moving cursors
    if (agent.trail.length > 2 && !agent.beam) {
      cx.save();
      cx.lineCap = 'round';
      for (let i = 1; i < agent.trail.length; i++) {
        const p0 = agent.trail[i - 1];
        const p1 = agent.trail[i];
        const ratio = i / agent.trail.length;
        cx.strokeStyle = agentColor;
        cx.globalAlpha = ratio * (agent.task || this.heart || this.loveWord ? 0.28 : 0.15);
        cx.lineWidth = ratio * 1.6;
        cx.beginPath();
        cx.moveTo(p0.x, p0.y);
        cx.lineTo(p1.x, p1.y);
        cx.stroke();
      }
      cx.restore();
    }

    cx.save();
    cx.translate(agent.x, agent.y);
    if (agent.beam) {
      cx.strokeStyle = agentColor;
      cx.lineWidth = 1.6;
      cx.beginPath();
      cx.moveTo(-3, -9);
      cx.lineTo(3, -9);
      cx.moveTo(0, -9);
      cx.lineTo(0, 9);
      cx.moveTo(-3, 9);
      cx.lineTo(3, 9);
      cx.stroke();
    } else {
      cx.rotate(agent.ang);
      cx.beginPath();
      cx.moveTo(0, 0);
      cx.lineTo(0, 15);
      cx.lineTo(4, 11.4);
      cx.lineTo(6.6, 17.5);
      cx.lineTo(9, 16.4);
      cx.lineTo(6.5, 10.6);
      cx.lineTo(11.2, 10.6);
      cx.closePath();
      cx.fillStyle = agentColor;
      cx.fill();
      cx.strokeStyle = dark ? 'rgba(0, 0, 0, 0.78)' : 'rgba(255, 255, 255, 0.92)';
      cx.lineWidth = 1;
      cx.stroke();
    }
    cx.restore();

    if (agent.task && agent.task.crew[0] === agent) {
      cx.font = '500 10px "Geist Mono", monospace';
      const tw = cx.measureText(agent.name).width;
      cx.fillStyle = agent.col;
      cx.fillRect(agent.x + 12, agent.y + 14, tw + 10, 16);
      cx.fillStyle = dark ? '#0b0b0e' : '#ffffff';
      cx.fillText(agent.name, agent.x + 17, agent.y + 25.5);
    }
  }

  drawRipples() {
    if (!this.ripples.length) return;
    const { cx } = this;
    const defaultStroke = this.isDark() ? '#c9a86a' : '#18181b';
    this.ripples.forEach((rp) => {
      cx.save();
      cx.globalAlpha = Math.max(0, rp.alpha);
      cx.strokeStyle = rp.color || defaultStroke;
      cx.lineWidth = 1.25;
      cx.beginPath();
      cx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      cx.stroke();
      cx.restore();
    });
  }

  drawHeartOverlay() {
    if (!this.heart) return;
    const { cx } = this;
    const { x, y, t, duration, scale } = this.heart;
    const fadeIn = Math.min(1, t / 0.45);
    const fadeOut = Math.min(1, (duration - t) / 0.55);
    const alpha = Math.max(0, Math.min(fadeIn, fadeOut)) * 0.42;
    const beat = 1 + Math.sin(t * 5.2) * 0.045 + Math.max(0, Math.sin(t * 5.2 - 0.9)) * 0.06;
    const s = scale * beat;

    cx.save();
    cx.globalAlpha = alpha;
    cx.strokeStyle = '#ff6b8b';
    cx.lineWidth = 1.25;
    cx.setLineDash([4, 4]);
    cx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const th = (i / 72) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(th), 3);
      const hy = -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th));
      const px = x + hx * s;
      const py = y + hy * s;
      if (i === 0) cx.moveTo(px, py);
      else cx.lineTo(px, py);
    }
    cx.closePath();
    cx.stroke();
    cx.setLineDash([]);
    cx.restore();
  }

  drawVortexHud() {
    if (!this.holding || this.marquee || this.holdTime <= 0.14) return;
    const { cx } = this;
    const { x, y } = this.holdPos;
    const dark = this.isDark();
    const color = dark ? '#c9a86a' : '#18181b';
    const r = 34 + Math.min(46, this.holdTime * 42);
    const alpha = Math.min(0.75, (this.holdTime - 0.1) * 2.2);

    cx.save();
    cx.globalAlpha = alpha;
    cx.strokeStyle = color;
    cx.lineWidth = 1.1;
    cx.setLineDash([4, 4]);
    cx.beginPath();
    cx.arc(x, y, r, 0, Math.PI * 2);
    cx.stroke();
    cx.setLineDash([]);

    cx.beginPath();
    cx.moveTo(x - 10, y);
    cx.lineTo(x + 10, y);
    cx.moveTo(x, y - 10);
    cx.lineTo(x, y + 10);
    cx.stroke();

    cx.font = '500 10px "Geist Mono", monospace';
    cx.fillStyle = color;
    cx.fillText(`GRAVITY · ${Math.round(x)}, ${Math.round(y)}`, x + r + 10, y + 3);
    cx.restore();
  }

  drawLoveWordOverlay() {
    if (!this.loveWord) return;
    const { cx } = this;
    const lw = this.loveWord;
    const dark = this.isDark();
    const drawEnd = 0.4;
    const typeDur = 1.15;
    const fadeOut = Math.min(1, (lw.duration - lw.t) / 0.55);
    const alpha = Math.max(0, fadeOut);
    const drawP = Math.min(1, lw.t / drawEnd);
    const easedDraw = 1 - Math.pow(1 - drawP, 3);
    const w = lw.w * easedDraw;
    const h = lw.h * easedDraw;
    const left = lw.x - lw.w / 2;
    const top = lw.y - lw.h / 2;

    const accent = lw.accent || '#ff6b8b';
    const surfaceBg = dark ? 'rgba(14, 12, 16, 0.88)' : 'rgba(255, 255, 255, 0.92)';
    const handleFill = dark ? '#0b0b0e' : '#ffffff';

    cx.save();
    cx.globalAlpha = alpha;

    // Soft glass drafting card + Figma selection frame
    cx.fillStyle = surfaceBg;
    cx.fillRect(left, top, w, h);
    cx.strokeStyle = accent;
    cx.lineWidth = 1.4;
    cx.strokeRect(left + 0.5, top + 0.5, w, h);

    // 8 selection handles
    const handles = [
      [0, 0], [w, 0], [0, h], [w, h],
      [w / 2, 0], [w / 2, h], [0, h / 2], [w, h / 2]
    ];
    handles.forEach(([hx, hy]) => {
      cx.fillStyle = handleFill;
      cx.fillRect(left + hx - 3, top + hy - 3, 6, 6);
      cx.strokeRect(left + hx - 3, top + hy - 3, 6, 6);
    });

    // Floating dimension badge
    const badge = lw.badge || '4× CLICK · LOVE';
    cx.font = '500 10px "Geist Mono", monospace';
    const bw = cx.measureText(badge).width;
    cx.fillStyle = accent;
    cx.fillRect(left + w / 2 - bw / 2 - 7, top + h + 8, bw + 14, 17);
    cx.fillStyle = '#ffffff';
    cx.fillText(badge, left + w / 2 - bw / 2, top + h + 20);

    // Typed "I love you" text: wireframe stroke first, then solid glow
    if (lw.t >= drawEnd) {
      const tp = Math.min(1, (lw.t - drawEnd) / typeDur);
      const shownCount = Math.max(1, Math.ceil(tp * lw.text.length));
      const shown = lw.text.slice(0, shownCount);
      const fillBlend = Math.max(0, Math.min(1, (lw.t - (drawEnd + typeDur * 0.72)) / 0.45));
      const beat = 1 + Math.sin(lw.t * 4.8) * 0.025;
      const fontSize = this.W < 700 ? 34 : 46;

      cx.save();
      cx.translate(lw.x, lw.y + 4);
      cx.scale(beat, beat);
      cx.font = `500 ${fontSize}px "Geist Mono", monospace`;
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';

      // Wireframe stroke outline
      cx.lineWidth = 1.4;
      cx.strokeStyle = accent;
      cx.strokeText(shown, 0, 0);

      // Smooth fade-in solid fill
      if (fillBlend > 0) {
        cx.globalAlpha = alpha * fillBlend;
        cx.fillStyle = accent;
        cx.fillText(shown, 0, 0);
      }
      cx.restore();

      // Twinkling sparkles orbiting the frame
      lw.sparkles.forEach((sp) => {
        const spAlpha = alpha * (0.35 + 0.55 * Math.abs(Math.sin(lw.t * 3.5 + sp.phase)));
        const sx = lw.x + Math.cos(sp.ang + lw.t * 0.35) * (lw.w * 0.58 * sp.dist);
        const sy = lw.y + Math.sin(sp.ang + lw.t * 0.35) * (lw.h * 0.78 * sp.dist);
        cx.save();
        cx.globalAlpha = spAlpha;
        cx.fillStyle = accent;
        cx.beginPath();
        cx.arc(sx, sy, sp.size, 0, Math.PI * 2);
        cx.fill();
        cx.restore();
      });
    }

    cx.restore();
  }

  drawConstellation() {
    if (this.constellationAlpha < 0.02) return;
    const free = this.freeAgents();
    if (free.length < 2) return;
    const { cx } = this;
    const strokeRgb = this.isDark() ? '201, 168, 106' : '24, 24, 27';
    const maxDist = 138;

    cx.save();
    cx.lineWidth = 0.85;
    for (let i = 0; i < free.length; i++) {
      for (let j = i + 1; j < free.length; j++) {
        const a = free[i];
        const b = free[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.32 * this.constellationAlpha;
          cx.strokeStyle = `rgba(${strokeRgb}, ${alpha.toFixed(3)})`;
          cx.beginPath();
          cx.moveTo(a.x, a.y);
          cx.lineTo(b.x, b.y);
          cx.stroke();
        }
      }
    }
    cx.restore();
  }

  drawTornadoOverlay() {
    if (!this.tornado) return;
    const { cx } = this;
    const tn = this.tornado;
    const fade = Math.min(1, tn.t / 0.25, (tn.duration - tn.t) / 0.45);
    const stroke = this.isDark() ? '#8fd3ff' : '#0369a1';
    cx.save();
    cx.strokeStyle = stroke;
    cx.lineWidth = 1.1;
    for (let i = 0; i < 6; i++) {
      const f = i / 5;
      const rx = 18 + f * 84;
      const ry = rx * 0.26;
      const cy = tn.y + 82 - f * 170;
      cx.globalAlpha = Math.max(0, fade * (0.18 + f * 0.22));
      cx.setLineDash([5, 6]);
      cx.lineDashOffset = -tn.t * (90 + i * 24);
      cx.beginPath();
      cx.ellipse(tn.x, cy, rx, ry, 0, 0, Math.PI * 2);
      cx.stroke();
    }
    cx.setLineDash([]);
    cx.restore();
  }

  drawOrbitHalo() {
    if (!this.orbitEl) return;
    const rect = this.orbitEl.getBoundingClientRect();
    const { cx } = this;
    const ocx = rect.left + rect.width / 2;
    const ocy = rect.top + rect.height / 2;
    cx.save();
    cx.globalAlpha = 0.34;
    cx.strokeStyle = this.isDark() ? '#c9a86a' : '#18181b';
    cx.lineWidth = 1.1;
    cx.setLineDash([4, 5]);
    cx.beginPath();
    cx.ellipse(ocx, ocy, rect.width * 0.62, rect.height * 0.78, 0, 0, Math.PI * 2);
    cx.stroke();
    cx.setLineDash([]);
    cx.restore();
  }

  drawSparksAndFireworks() {
    const { cx } = this;
    // Geometric micro-sparks
    this.sparks.forEach((sp) => {
      const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
      cx.save();
      cx.translate(sp.x, sp.y);
      cx.rotate(sp.rot);
      cx.globalAlpha = alpha;
      cx.strokeStyle = sp.col;
      cx.fillStyle = sp.col;
      cx.lineWidth = 1.3;
      if (sp.shape === 'plus') {
        cx.beginPath();
        cx.moveTo(-sp.size, 0);
        cx.lineTo(sp.size, 0);
        cx.moveTo(0, -sp.size);
        cx.lineTo(0, sp.size);
        cx.stroke();
      } else if (sp.shape === 'sq') {
        cx.strokeRect(-sp.size * 0.65, -sp.size * 0.65, sp.size * 1.3, sp.size * 1.3);
      } else {
        cx.beginPath();
        cx.arc(0, 0, sp.size * 0.55, 0, Math.PI * 2);
        cx.fill();
      }
      cx.restore();
    });

    // Fireworks streaks & ember heads
    this.fireworks.forEach((fw) => {
      if (!fw.exploded) return;
      fw.particles.forEach((pt) => {
        const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
        cx.save();
        cx.globalAlpha = alpha;
        cx.strokeStyle = pt.col;
        cx.lineWidth = pt.size;
        cx.lineCap = 'round';
        cx.beginPath();
        cx.moveTo(pt.px, pt.py);
        cx.lineTo(pt.x, pt.y);
        cx.stroke();
        cx.restore();
      });
    });
  }

  drawDrawStrokesAndMarquee() {
    const { cx } = this;

    // Shift+Drag chalk drawing pad strokes
    this.drawStrokes.forEach((st) => {
      if (st.points.length < 2) return;
      const alpha = st === this.activeStroke ? 0.88 : Math.max(0, 1 - st.age / st.maxAge) * 0.85;
      cx.save();
      cx.globalAlpha = alpha;
      cx.strokeStyle = st.col;
      cx.lineWidth = 2.4;
      cx.lineCap = 'round';
      cx.lineJoin = 'round';
      cx.beginPath();
      st.points.forEach((pt, idx) => {
        if (idx === 0) cx.moveTo(pt.x, pt.y);
        else cx.lineTo(pt.x, pt.y);
      });
      cx.stroke();
      cx.restore();
    });

    // Floating keyboard typewriter echo characters
    this.floatingKeys.forEach((fk) => {
      const alpha = Math.max(0, 1 - fk.life / fk.maxLife);
      cx.save();
      cx.globalAlpha = alpha * 0.85;
      cx.font = '500 18px "Geist Mono", monospace';
      cx.textAlign = 'center';
      cx.strokeStyle = fk.col;
      cx.lineWidth = 1;
      cx.strokeText(fk.char, fk.x, fk.y);
      cx.restore();
    });

    // Figma Rubber-Band Selection Marquee Box
    if (this.marquee) {
      const x = Math.min(this.marquee.x1, this.marquee.x2);
      const y = Math.min(this.marquee.y1, this.marquee.y2);
      const w = Math.abs(this.marquee.x2 - this.marquee.x1);
      const h = Math.abs(this.marquee.y2 - this.marquee.y1);
      const dark = this.isDark();
      const accent = dark ? '#c9a86a' : '#18181b';

      cx.save();
      cx.fillStyle = dark ? 'rgba(201, 168, 106, 0.08)' : 'rgba(24, 24, 27, 0.06)';
      cx.fillRect(x, y, w, h);
      cx.strokeStyle = accent;
      cx.lineWidth = 1.2;
      cx.setLineDash([4, 3]);
      cx.strokeRect(x + 0.5, y + 0.5, w, h);
      cx.setLineDash([]);

      const label = `${Math.round(w)} × ${Math.round(h)} · ${this.marqueeHits.length} selected`;
      cx.font = '500 10px "Geist Mono", monospace';
      const tw = cx.measureText(label).width;
      cx.fillStyle = accent;
      cx.fillRect(x, y + h + 6, tw + 12, 16);
      cx.fillStyle = dark ? '#111116' : '#ffffff';
      cx.fillText(label, x + 6, y + h + 17.5);
      cx.restore();
    }
  }

  frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.step(dt, now);
    const { cx, DPR, W, H } = this;
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cx.clearRect(0, 0, W, H);
    this.drawConstellation();
    this.drawRipples();
    this.drawDrawStrokesAndMarquee();
    this.drawTornadoOverlay();
    this.drawOrbitHalo();
    this.drawHeartOverlay();
    this.drawLoveWordOverlay();
    this.drawVortexHud();
    this.drawSparksAndFireworks();
    this.tasks.forEach((task) => this.drawTaskOverlay(task));
    this.agents.forEach((agent) => this.drawAgent(agent));
    this.raf = requestAnimationFrame(this.frame);
  }
}

let swarm = null;
const swarmCanvas = document.getElementById('swarm');
const introShutter = document.getElementById('intro-shutter');

function bootExperience() {
  if (swarmCanvas) {
    document.querySelectorAll('[data-b="h"]').forEach(splitHeadingIntoChars);
    swarm = new CursorSwarm(swarmCanvas, [...document.querySelectorAll('[data-b]')]);
    window.__swarmBooted = true;
  }

  const contactCta = document.querySelector('.contact-cta');
  if (contactCta && swarm && isFinePointer) {
    contactCta.addEventListener('mouseenter', () => { swarm.orbitEl = contactCta; });
    contactCta.addEventListener('mouseleave', () => {
      if (swarm.orbitEl === contactCta) swarm.orbitEl = null;
    });
  }

  // Snappy Architectural Intro Shutter (W+ 00 -> 100%)
  if (introShutter && !prefersReducedMotion) {
    const fill = introShutter.querySelector('.shutter-fill');
    const pct = introShutter.querySelector('.shutter-pct');
    const dur = 640;
    let start = null;
    let opened = false;

    const openShutter = () => {
      if (opened) return;
      opened = true;
      if (fill) fill.style.transform = 'scaleX(1)';
      if (pct) pct.textContent = '100%';
      introShutter.classList.add('is-open');
      document.body.classList.add('loaded');
      setTimeout(animateCounters, 240);
      setTimeout(() => introShutter.classList.add('is-done'), 760);
    };

    swarm?.start(720);
    setTimeout(openShutter, 900);

    function tickShutter(now) {
      if (opened) return;
      if (start === null) start = now;
      const p = Math.min(1, Math.max(0, (now - start) / dur));
      const eased = 1 - Math.pow(1 - p, 3);
      if (fill) fill.style.transform = `scaleX(${eased.toFixed(4)})`;
      if (pct) pct.textContent = `${String(Math.round(eased * 100)).padStart(2, '0')}%`;
      if (p < 1) {
        requestAnimationFrame(tickShutter);
      } else {
        openShutter();
      }
    }
    requestAnimationFrame(tickShutter);
  } else {
    introShutter?.classList.add('is-done');
    swarm?.start(220);
    requestAnimationFrame(() => {
      document.body.classList.add('loaded');
      setTimeout(animateCounters, 240);
    });
  }
}

bootExperience();

/* -------------------------------------------------------------------------- */
/*  Scroll-Driven Word Illumination (Apple/Linear-style)                      */
/* -------------------------------------------------------------------------- */
const illumTargets = [...document.querySelectorAll('[data-scroll-illuminate]')];
const illumGroups = illumTargets.map((el) => {
  const text = (el.textContent || '').trim();
  el.textContent = '';
  const words = [];
  text.split(/(\s+)/).forEach((part) => {
    if (!part) return;
    if (/^\s+$/.test(part)) {
      el.appendChild(document.createTextNode(part));
    } else {
      const span = document.createElement('span');
      span.className = 'illum-word';
      span.textContent = part;
      el.appendChild(span);
      words.push(span);
    }
  });
  return { el, words };
});

function updateScrollIllumination() {
  if (!illumGroups.length) return;
  if (prefersReducedMotion) {
    illumGroups.forEach(({ words }) => words.forEach((w) => {
      w.style.setProperty('--w-op', '1');
      w.style.setProperty('--w-y', '0px');
    }));
    return;
  }
  const vh = window.innerHeight;
  illumGroups.forEach(({ el, words }) => {
    const rect = el.getBoundingClientRect();
    const startY = vh * 0.9;
    const endY = vh * 0.34;
    const progress = Math.max(0, Math.min(1, (startY - rect.top) / (startY - endY)));
    const total = words.length || 1;
    words.forEach((word, i) => {
      const wordStart = (i / total) * 0.72;
      const wordP = Math.max(0, Math.min(1, (progress - wordStart) / 0.28));
      const op = 0.22 + wordP * 0.78;
      const shiftY = (1 - wordP) * 5;
      word.style.setProperty('--w-op', op.toFixed(3));
      word.style.setProperty('--w-y', `${shiftY.toFixed(2)}px`);
    });
  });
}

/* -------------------------------------------------------------------------- */
/*  Kinetic Slot-Roll Text Links (Sidebar Nav + Hero Links)                   */
/* -------------------------------------------------------------------------- */
if (!prefersReducedMotion) {
  const applySlotRoll = (el) => {
    const textNode = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
    if (!textNode) return;
    const label = textNode.textContent.trim();
    const wrap = document.createElement('span');
    wrap.className = 'roll-wrap';
    const top = document.createElement('span');
    top.className = 'roll-top';
    top.textContent = label;
    const bottom = document.createElement('span');
    bottom.className = 'roll-bottom';
    bottom.setAttribute('aria-hidden', 'true');
    bottom.textContent = label;
    wrap.append(top, bottom);
    textNode.replaceWith(wrap);
  };
  document.querySelectorAll('.sidebar .nav-link, .hero-actions .arrow-link').forEach(applySlotRoll);
}

/* -------------------------------------------------------------------------- */
/*  Interactive Magnetic Halftone Dot-Matrix Canvas (Hero)                    */
/* -------------------------------------------------------------------------- */
const heroMatrix = document.getElementById('hero-matrix');
if (heroMatrix && !prefersReducedMotion) {
  const mctx = heroMatrix.getContext('2d');
  const heroEl = document.getElementById('home');
  let dots = [];
  let mw = 0;
  let mh = 0;
  let mDpr = 1;
  let mMouse = { x: -9999, y: -9999, active: false };
  let heroVisible = true;

  function buildDotMatrix() {
    const rect = heroEl.getBoundingClientRect();
    mw = rect.width;
    mh = rect.height;
    mDpr = Math.min(window.devicePixelRatio || 1, 2);
    heroMatrix.width = Math.round(mw * mDpr);
    heroMatrix.height = Math.round(mh * mDpr);

    dots = [];
    const spacing = mw < 700 ? 22 : 20;
    const centerX = mw * 0.78;
    const centerY = mh * 0.38;
    const maxR = Math.min(mw * 0.44, 290);

    for (let y = 16; y < mh - 16; y += spacing) {
      for (let x = mw * 0.32; x < mw - 12; x += spacing) {
        const dist = Math.hypot(x - centerX, y - centerY);
        if (dist <= maxR) {
          const edgeFade = 1 - Math.pow(dist / maxR, 1.8);
          dots.push({
            ox: x, oy: y,
            x, y,
            vx: 0, vy: 0,
            baseAlpha: Math.max(0.06, edgeFade * 0.28),
            energy: 0
          });
        }
      }
    }
  }

  heroEl.addEventListener('pointermove', (e) => {
    const rect = heroEl.getBoundingClientRect();
    mMouse.x = e.clientX - rect.left;
    mMouse.y = e.clientY - rect.top;
    mMouse.active = true;
  }, { passive: true });

  heroEl.addEventListener('pointerleave', () => {
    mMouse.active = false;
  });

  const heroObserver = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
  }, { threshold: 0.02 });
  heroObserver.observe(heroEl);

  addEventListener('resize', buildDotMatrix);
  buildDotMatrix();

  function renderMatrix(now) {
    if (heroVisible && dots.length) {
      const dark = root.dataset.theme === 'dark';
      const baseRgb = dark ? '244, 244, 246' : '10, 10, 10';
      const accentRgb = dark ? '201, 168, 106' : '24, 24, 27';
      const t = now * 0.0014;
      const energized = [];

      mctx.setTransform(mDpr, 0, 0, mDpr, 0, 0);
      mctx.clearRect(0, 0, mw, mh);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        // Subtle organic idle wave
        const waveX = Math.sin(t + d.oy * 0.02) * 1.6;
        const waveY = Math.cos(t * 0.9 + d.ox * 0.02) * 1.6;
        let tx = d.ox + waveX;
        let ty = d.oy + waveY;
        let targetEnergy = 0;

        if (mMouse.active) {
          const dx = d.ox - mMouse.x;
          const dy = d.oy - mMouse.y;
          const dist = Math.hypot(dx, dy);
          const radius = 145;
          if (dist < radius && dist > 0.1) {
            const force = Math.pow(1 - dist / radius, 2);
            tx += (dx / dist) * force * 24;
            ty += (dy / dist) * force * 24;
            targetEnergy = force;
          }
        }

        d.vx = (d.vx + (tx - d.x) * 0.14) * 0.76;
        d.vy = (d.vy + (ty - d.y) * 0.14) * 0.76;
        d.x += d.vx;
        d.y += d.vy;
        d.energy += (targetEnergy - d.energy) * 0.18;

        if (d.energy > 0.25) energized.push(d);

        const r = 1.25 + d.energy * 2.1;
        const alpha = Math.min(0.95, d.baseAlpha + d.energy * 0.65);
        mctx.fillStyle = d.energy > 0.18
          ? `rgba(${accentRgb}, ${alpha.toFixed(3)})`
          : `rgba(${baseRgb}, ${alpha.toFixed(3)})`;
        mctx.beginPath();
        mctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        mctx.fill();
      }

      // Delicate constellation links between energized dots near cursor
      if (energized.length > 1) {
        mctx.lineWidth = 0.75;
        for (let i = 0; i < energized.length; i++) {
          for (let j = i + 1; j < energized.length; j++) {
            const a = energized[i];
            const b = energized[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < 42) {
              const alpha = (1 - dist / 42) * Math.min(a.energy, b.energy) * 0.42;
              mctx.strokeStyle = `rgba(${accentRgb}, ${alpha.toFixed(3)})`;
              mctx.beginPath();
              mctx.moveTo(a.x, a.y);
              mctx.lineTo(b.x, b.y);
              mctx.stroke();
            }
          }
        }
      }
    }
    requestAnimationFrame(renderMatrix);
  }
  requestAnimationFrame(renderMatrix);
}

/* -------------------------------------------------------------------------- */
/*  CAD / Blueprint Wireframe X-Ray Mode Toggle ([X])                         */
/* -------------------------------------------------------------------------- */
const xrayBtn = document.querySelector('.xray-btn');
function toggleXrayMode(originEvent) {
  const next = !root.classList.contains('xray-mode');
  const apply = () => {
    root.classList.toggle('xray-mode', next);
    if (xrayBtn) {
      xrayBtn.classList.toggle('active', next);
      xrayBtn.setAttribute('aria-pressed', String(next));
    }
  };
  if (!document.startViewTransition || prefersReducedMotion) {
    apply();
    return;
  }
  const rect = originEvent?.currentTarget?.getBoundingClientRect?.();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
  const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = document.startViewTransition(apply);
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
      { duration: 520, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' }
    );
  }).catch(() => {});
}
xrayBtn?.addEventListener('click', toggleXrayMode);

/* -------------------------------------------------------------------------- */
/*  Drafting-Pen Section Divider Sweep Observer                               */
/* -------------------------------------------------------------------------- */
const dividerObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      dividerObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });
document.querySelectorAll('main .section').forEach((sec) => dividerObserver.observe(sec));

document.querySelectorAll('.rebuild-btn, .mobile-rebuild-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    swarm?.rebuild();
  });
});

/* -------------------------------------------------------------------------- */
/*  Hanging Lamp Pull-Cord Toggle (Spring Physics + Bulb Light Bloom)         */
/* -------------------------------------------------------------------------- */
const themeButtons = document.querySelectorAll('.theme-toggle');
const themeLabel = document.querySelector('.theme-label');
const lampWidget = document.getElementById('lamp-widget');
const lampSwingRig = document.getElementById('lamp-swing-rig');
const lampCordPath = document.getElementById('lamp-cord-path');
const lampBeadGroup = document.getElementById('lamp-bead-group');
const lampPullHit = document.getElementById('lamp-pull-hit');
const lampHint = document.getElementById('lamp-hint');

function updateThemeLabel() {
  const isDark = root.dataset.theme === 'dark';
  if (themeLabel) themeLabel.textContent = isDark ? 'Light mode' : 'Dark mode';
  if (lampHint) lampHint.textContent = isDark ? 'Pull for light' : 'Pull for dark';
  if (lampPullHit) {
    lampPullHit.setAttribute('aria-pressed', String(!isDark));
    lampPullHit.setAttribute('aria-label', isDark ? 'Pull lamp cord to turn on light mode' : 'Pull lamp cord to turn on dark mode');
  }
}

function getLampBulbCenter() {
  const bulb = lampWidget?.querySelector('.lamp-bulb');
  if (bulb) {
    const rect = bulb.getBoundingClientRect();
    if (rect.width > 0) {
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
  }
  return { x: window.innerWidth - 66, y: 48 };
}

function toggleTheme(originEvent, fromLamp = false) {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  const bulb = getLampBulbCenter();
  const apply = () => {
    root.dataset.theme = next;
    localStorage.setItem('portfolio-theme', next);
    updateThemeLabel();
    swarm?.refreshThemeColors();
  };

  if (swarm && !prefersReducedMotion) {
    const sparkPalette = next === 'light'
      ? ['#fde08d', '#c9a86a', '#f59e0b', '#18181b']
      : ['#c9a86a', '#8fd3ff', '#f4f4f6'];
    swarm.emitSparks(bulb.x, bulb.y + 4, 14, sparkPalette);
  }
  soundEngine.playLampClick(next === 'light');

  if (!document.startViewTransition || prefersReducedMotion) {
    apply();
    return;
  }

  let x = bulb.x;
  let y = bulb.y;
  if (!fromLamp && originEvent && typeof originEvent.clientX === 'number' && (originEvent.clientX || originEvent.clientY)) {
    x = originEvent.clientX;
    y = originEvent.clientY;
  }

  const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = document.startViewTransition(apply);
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
      { duration: 600, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' }
    );
  }).catch(() => {});
}

// Spring-physics hanging pull cord + ceiling-pivoting lamp shade swing
const lampState = {
  restX: 40,
  restY: 112,
  x: 40,
  y: 112,
  vx: 0,
  vy: 0,
  shadeAngle: 0,
  shadeVel: 0,
  dragging: false,
  dragStartX: 0,
  dragStartY: 0,
  triggeredInDrag: false,
  pointerId: null
};

function renderLampCord() {
  if (!lampCordPath || !lampBeadGroup) return;
  const ctrlX = 40 + (lampState.x - 40) * 0.42;
  const ctrlY = 53 + (lampState.y - 53) * 0.52;
  lampCordPath.setAttribute('d', `M 40 53 Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${lampState.x.toFixed(1)} ${lampState.y.toFixed(1)}`);
  lampBeadGroup.setAttribute('transform', `translate(${lampState.x.toFixed(1)}, ${lampState.y.toFixed(1)})`);
  if (lampSwingRig) {
    lampSwingRig.style.transform = `rotate(${lampState.shadeAngle.toFixed(2)}deg)`;
  }
}

function tugLampAndToggle() {
  if (prefersReducedMotion) {
    toggleTheme(null, true);
    return;
  }
  // Quick physical pull impulse + pendulum shade swing
  const dir = Math.random() > 0.5 ? 1 : -1;
  lampState.vy = 420;
  lampState.vx = dir * 82;
  lampState.shadeVel += dir * 68;
  setTimeout(() => toggleTheme(null, true), 90);
}

if (lampPullHit && lampWidget && !prefersReducedMotion) {
  let lastLampTime = performance.now();
  function lampPhysicsLoop(now) {
    const dt = Math.min(0.04, Math.max(0.001, (now - lastLampTime) / 1000));
    lastLampTime = now;

    if (!lampState.dragging) {
      // Damped harmonic spring back to rest with soft pendulum sway
      const kY = 230;
      const dampY = 11.5;
      const kX = 125;
      const dampX = 5.4;

      const ay = (lampState.restY - lampState.y) * kY - lampState.vy * dampY;
      const ax = (lampState.restX - lampState.x) * kX - lampState.vx * dampX;

      lampState.vy += ay * dt;
      lampState.vx += ax * dt;
      lampState.y += lampState.vy * dt;
      lampState.x += lampState.vx * dt;

      // Coupled ceiling-pendulum swing for the lamp shade + light cone
      const shadeAcc = -lampState.shadeAngle * 42 - lampState.shadeVel * 2.8 + (lampState.x - lampState.restX) * 2.2;
      lampState.shadeVel += shadeAcc * dt;
      lampState.shadeAngle += lampState.shadeVel * dt;

      // Clamp cord so it never goes above the lamp socket
      if (lampState.y < 76) {
        lampState.y = 76;
        lampState.vy = Math.abs(lampState.vy) * 0.35;
      }
      renderLampCord();
    }
    requestAnimationFrame(lampPhysicsLoop);
  }
  requestAnimationFrame(lampPhysicsLoop);

  lampPullHit.addEventListener('pointerenter', () => {
    if (!lampState.dragging) {
      lampState.vx += 42;
      lampState.vy += 30;
      lampState.shadeVel += 22;
    }
  });

  lampPullHit.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    lampState.dragging = true;
    lampState.triggeredInDrag = false;
    lampState.dragStartX = e.clientX;
    lampState.dragStartY = e.clientY;
    lampState.pointerId = e.pointerId;
    lampWidget.classList.add('is-pulling');
    lampPullHit.setPointerCapture?.(e.pointerId);
  });

  lampPullHit.addEventListener('pointermove', (e) => {
    if (!lampState.dragging) return;
    const rawDx = e.clientX - lampState.dragStartX;
    const rawDy = e.clientY - lampState.dragStartY;
    // Elastic resistance as you pull downward
    const pullY = rawDy > 0 ? Math.min(46, rawDy * 0.72) : Math.max(-10, rawDy * 0.25);
    const pullX = Math.max(-24, Math.min(24, rawDx * 0.55));
    lampState.x = lampState.restX + pullX;
    lampState.y = lampState.restY + pullY;
    lampState.shadeAngle = Math.max(-18, Math.min(18, -pullX * 0.55));
    renderLampCord();

    if (!lampState.triggeredInDrag && pullY >= 24) {
      lampState.triggeredInDrag = true;
      toggleTheme(null, true);
    }
  });

  const releaseLamp = (e) => {
    if (!lampState.dragging) return;
    const moved = Math.hypot(e.clientX - lampState.dragStartX, e.clientY - lampState.dragStartY);
    lampState.dragging = false;
    lampWidget.classList.remove('is-pulling');
    if (lampState.pointerId !== null) {
      lampPullHit.releasePointerCapture?.(lampState.pointerId);
      lampState.pointerId = null;
    }
    if (!lampState.triggeredInDrag && moved < 10) {
      // Quick click/tap performs a snappy pull-down tug and toggles
      tugLampAndToggle();
    } else {
      // Elastic recoil snap upward + energetic pendulum swing
      lampState.vy = -180;
      lampState.shadeVel = -lampState.shadeAngle * 5.2;
    }
  };

  lampPullHit.addEventListener('pointerup', releaseLamp);
  lampPullHit.addEventListener('pointercancel', releaseLamp);
  lampPullHit.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      tugLampAndToggle();
    }
  });
} else if (lampPullHit) {
  lampPullHit.addEventListener('click', () => toggleTheme(null, true));
}

themeButtons.forEach((button) => button.addEventListener('click', () => tugLampAndToggle()));
updateThemeLabel();

/* -------------------------------------------------------------------------- */
/*  Mobile Menu                                                               */
/* -------------------------------------------------------------------------- */
const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');

function closeMenu() {
  menuButton.classList.remove('open');
  mobileMenu.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  mobileMenu.setAttribute('aria-hidden', 'true');
  setScrollLocked(false);
}

menuButton.addEventListener('click', () => {
  const opening = !mobileMenu.classList.contains('open');
  menuButton.classList.toggle('open', opening);
  mobileMenu.classList.toggle('open', opening);
  menuButton.setAttribute('aria-expanded', String(opening));
  mobileMenu.setAttribute('aria-hidden', String(!opening));
  setScrollLocked(opening);
});

mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

/* -------------------------------------------------------------------------- */
/*  Scroll Reveals & Staggered Wave                                           */
/* -------------------------------------------------------------------------- */
const reveals = document.querySelectorAll('.reveal');
const revealCards = document.querySelectorAll('.reveal-card');
const staggerItems = document.querySelectorAll('.stagger-item');

if (prefersReducedMotion) {
  reveals.forEach((el) => el.classList.add('visible'));
  revealCards.forEach((el) => el.classList.add('visible'));
  staggerItems.forEach((el) => el.classList.add('visible'));
} else {
  const sectionRevealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        sectionRevealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -40px 0px' });

  reveals.forEach((el) => sectionRevealObserver.observe(el));

  const cardObserver = new IntersectionObserver((entries) => {
    let waveIndex = 0;
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${Math.min(waveIndex * 80, 240)}ms`;
        entry.target.classList.add('visible');
        cardObserver.unobserve(entry.target);
        waveIndex += 1;
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  revealCards.forEach((card) => cardObserver.observe(card));

  const staggerObserver = new IntersectionObserver((entries) => {
    let idx = 0;
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${Math.min(idx * 55, 280)}ms`;
        entry.target.classList.add('visible');
        staggerObserver.unobserve(entry.target);
        idx += 1;
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -24px 0px' });

  staggerItems.forEach((item) => staggerObserver.observe(item));
}

/* -------------------------------------------------------------------------- */
/*  Sidebar Active Indicator & Scroll Effects                                 */
/* -------------------------------------------------------------------------- */
const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.sidebar .nav-link')];
const navIndicator = document.querySelector('.nav-indicator');
const scrollProgress = document.querySelector('.scroll-progress');
const backToTopBtn = document.querySelector('.back-to-top');

let lastNavTop = null;
let navStretchTimer = 0;
function moveNavIndicator(activeLink) {
  if (!navIndicator || !activeLink) return;
  const top = activeLink.offsetTop + (activeLink.offsetHeight - 18) / 2;
  if (lastNavTop !== null && Math.abs(top - lastNavTop) > 4 && !prefersReducedMotion) {
    const jump = Math.min(2.8, 1 + Math.abs(top - lastNavTop) / 48);
    const mid = (top + lastNavTop) / 2;
    navIndicator.style.transform = `translateY(${mid}px) scaleY(${jump.toFixed(2)})`;
    clearTimeout(navStretchTimer);
    navStretchTimer = window.setTimeout(() => {
      navIndicator.style.transform = `translateY(${top}px) scaleY(1)`;
    }, 110);
  } else {
    navIndicator.style.transform = `translateY(${top}px) scaleY(1)`;
  }
  lastNavTop = top;
}

function setActiveSection(id) {
  let matched = null;
  navLinks.forEach((link) => {
    const isActive = link.hash === `#${id}`;
    link.classList.toggle('active', isActive);
    if (isActive) matched = link;
  });
  if (matched) moveNavIndicator(matched);
  document.querySelectorAll('.ruler-tick').forEach((tick) => {
    tick.classList.toggle('active', tick.dataset.target === `#${id}`);
  });
}

const sectionObserver = new IntersectionObserver((entries) => {
  if (window.scrollY < 40) {
    setActiveSection('home');
    return;
  }
  entries.forEach((entry) => {
    if (entry.isIntersecting) setActiveSection(entry.target.id);
  });
}, { rootMargin: '-32% 0px -56%' });
sections.forEach((section) => sectionObserver.observe(section));

function handleScrollUpdate() {
  const y = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = maxScroll > 0 ? Math.min(Math.max(y / maxScroll, 0), 1) : 0;

  if (scrollProgress) {
    scrollProgress.style.transform = `scaleX(${ratio})`;
  }
  if (backToTopBtn) {
    backToTopBtn.classList.toggle('visible', y > 420);
  }
  if (maxScroll > 0 && y >= maxScroll - 40) {
    setActiveSection('contact');
  } else if (y < 80) {
    setActiveSection('home');
  }
}

addEventListener('scroll', () => {
  handleScrollUpdate();
  updateCardParallax();
  updateScrollIllumination();
}, { passive: true });
addEventListener('resize', () => {
  const current = document.querySelector('.sidebar .nav-link.active');
  if (current) moveNavIndicator(current);
  updateFilterPill();
  updateCardParallax();
  updateScrollIllumination();
});
handleScrollUpdate();
updateCardParallax();
updateScrollIllumination();
setTimeout(() => moveNavIndicator(document.querySelector('.sidebar .nav-link.active')), 80);

if (backToTopBtn) {
  backToTopBtn.addEventListener('click', () => scrollToTarget(0));
}

/* -------------------------------------------------------------------------- */
/*  Project Filters with Sliding Monochrome Pill & Balanced Grid Math         */
/* -------------------------------------------------------------------------- */
const filterBar = document.querySelector('.project-filters');
const filterPill = document.querySelector('.filter-pill');
const filterButtons = [...document.querySelectorAll('.project-filters button')];
const projectCards = [...document.querySelectorAll('.project-card')];
const filterCount = document.querySelector('.filter-count');

function updateFilterPill() {
  if (!filterPill || !filterBar) return;
  const active = filterBar.querySelector('button.active');
  if (!active) return;
  filterPill.style.transform = `translateX(${active.offsetLeft}px) scaleX(${active.offsetWidth})`;
}

function rebalanceGrid() {
  const visibleCards = projectCards.filter((card) => !card.classList.contains('filtered-out'));
  projectCards.forEach((card) => card.classList.remove('grid-span-full'));

  // Count non-featured cards in contiguous runs between featured cards; if a run ends odd, span the last card full-width for visual balance.
  let run = [];
  const flushRun = () => {
    if (run.length % 2 === 1) {
      run[run.length - 1].classList.add('grid-span-full');
    }
    run = [];
  };

  visibleCards.forEach((card) => {
    if (card.classList.contains('project-featured')) {
      flushRun();
    } else {
      run.push(card);
    }
  });
  flushRun();
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    let visible = 0;

    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    });
    updateFilterPill();

    projectCards.forEach((card) => {
      const categories = (card.dataset.categories || '').split(' ');
      const show = filter === 'all' || categories.includes(filter);
      card.classList.toggle('filtered-out', !show);
      card.classList.remove('filter-entering');
      if (show) {
        card.classList.add('visible', 'stage', 'built');
        card.style.animationDelay = `${Math.min(visible * 45, 220)}ms`;
        void card.offsetWidth;
        card.classList.add('filter-entering');
        visible += 1;
      }
    });

    rebalanceGrid();
    swarm?.ensureVisibleBuilt(projectCards.filter((card) => !card.classList.contains('filtered-out')));
    filterCount.textContent = `${String(visible).padStart(2, '0')} ${visible === 1 ? 'project' : 'projects'}`;
  });
});

rebalanceGrid();
document.fonts?.ready.then(updateFilterPill);
setTimeout(updateFilterPill, 100);

/* -------------------------------------------------------------------------- */
/*  Pointer Effects: Lerped Spotlight, 3D Tilt, Magnetic Pull & Scramble      */
/* -------------------------------------------------------------------------- */
const coordHudSpans = document.querySelectorAll('.coord-hud span');

if (isFinePointer && !prefersReducedMotion) {
  window.addEventListener('mousemove', (e) => {
    document.body.classList.add('pointer-active');
    pointerTargetX = e.clientX;
    pointerTargetY = e.clientY;
    if (coordHudSpans.length === 2) {
      coordHudSpans[0].textContent = `X ${String(Math.round(e.clientX)).padStart(4, '0')}`;
      coordHudSpans[1].textContent = `Y ${String(Math.round(e.clientY + window.scrollY)).padStart(4, '0')}`;
    }
  }, { passive: true });

  // Gaussian Magnetic Wave on Hero Display Typography
  const heroTitleEl = document.querySelector('.hero-title');
  if (heroTitleEl) {
    heroTitleEl.addEventListener('mousemove', (e) => {
      if (!heroTitleEl.classList.contains('solid')) return;
      const chars = heroTitleEl.querySelectorAll('.ch');
      chars.forEach((ch) => {
        const rect = ch.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
        const influence = Math.exp(-(dist * dist) / (2 * 64 * 64));
        if (influence > 0.03) {
          const lift = -influence * 10;
          const scale = 1 + influence * 0.08;
          ch.style.transform = `translate3d(0, ${lift.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
        } else {
          ch.style.transform = '';
        }
      });
    }, { passive: true });

    heroTitleEl.addEventListener('mouseleave', () => {
      heroTitleEl.querySelectorAll('.ch').forEach((ch) => {
        ch.style.transform = '';
      });
    });
  }

  // Spotlight cards
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    }, { passive: true });
  });

  // 3D Micro-Tilt, Floating Parallax Layers & Holofoil Glare on Project Visuals and Portrait
  document.querySelectorAll('.tilt-surface').forEach((surface) => {
    surface.addEventListener('mousemove', (e) => {
      const rect = surface.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 7;
      const rotateX = (0.5 - y) * 5.6;
      const layerX = (x - 0.5) * 14;
      const layerY = (y - 0.5) * 10;
      const angle = 100 + x * 65;
      surface.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-5px)`;
      surface.style.setProperty('--sx', `${(x * 100).toFixed(1)}%`);
      surface.style.setProperty('--sy', `${(y * 100).toFixed(1)}%`);
      surface.style.setProperty('--layer-x', `${layerX.toFixed(1)}px`);
      surface.style.setProperty('--layer-y', `${layerY.toFixed(1)}px`);
      surface.style.setProperty('--glare-angle', `${angle.toFixed(0)}deg`);
    }, { passive: true });

    surface.addEventListener('mouseleave', () => {
      surface.style.transform = '';
      surface.style.setProperty('--layer-x', '0px');
      surface.style.setProperty('--layer-y', '0px');
    });
  });

  // Subtle Magnetic Pull on key interactive buttons/links
  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    }, { passive: true });

    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });

  // Crisp monospace hover scramble on section meta labels & card action buttons
  const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-';
  document.querySelectorAll('.section-heading span, .card-action-btn').forEach((el) => {
    const original = el.textContent;
    let rafId = 0;
    el.addEventListener('mouseenter', () => {
      cancelAnimationFrame(rafId);
      const start = performance.now();
      const duration = 260;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const locked = Math.floor(p * original.length);
        let out = '';
        for (let i = 0; i < original.length; i++) {
          if (original[i] === ' ' || i < locked) out += original[i];
          else out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
        el.textContent = out;
        if (p < 1) rafId = requestAnimationFrame(tick);
        else el.textContent = original;
      };
      rafId = requestAnimationFrame(tick);
    });
  });
}

/* -------------------------------------------------------------------------- */
/*  Project Case Study Modal                                                  */
/* -------------------------------------------------------------------------- */
const modal = document.getElementById('project-modal');
const modalVisual = document.getElementById('modal-visual');
const modalImg = document.getElementById('modal-img');
const modalNumber = document.getElementById('modal-number');
const modalCategory = document.getElementById('modal-category');
const modalYear = document.getElementById('modal-year');
const modalTitle = document.getElementById('modal-title');
const modalSubtitle = document.getElementById('modal-subtitle');
const modalStatus = document.getElementById('modal-status');
const modalSummary = document.getElementById('modal-summary');
const modalHighlights = document.getElementById('modal-highlights');
const modalStack = document.getElementById('modal-stack');
const modalLinks = document.getElementById('modal-links');
const modalScroll = modal.querySelector('.modal-scroll');
const modalPrev = document.getElementById('modal-prev');
const modalNext = document.getElementById('modal-next');

let activeProjectIndex = 0;
let modalReturnFocus = null;

function renderModalProject(index) {
  activeProjectIndex = (index + PROJECTS.length) % PROJECTS.length;
  const project = PROJECTS[activeProjectIndex];

  modalNumber.textContent = project.number;
  modalCategory.textContent = project.category;
  modalYear.textContent = project.year;
  modalTitle.textContent = project.title;
  modalSubtitle.textContent = project.subtitle;
  modalStatus.textContent = project.status;
  modalSummary.textContent = project.summary;

  modalVisual.classList.toggle('is-mobile-frame', Boolean(project.mobileFrame));
  modalVisual.classList.toggle('is-mobile-dark', Boolean(project.mobileDark));
  modalImg.src = project.image;
  modalImg.alt = `${project.title} preview screenshot`;

  modalHighlights.textContent = '';
  project.highlights.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = item;
    modalHighlights.appendChild(li);
  });

  modalStack.textContent = '';
  project.stack.forEach((tech) => {
    const span = document.createElement('span');
    span.textContent = tech;
    modalStack.appendChild(span);
  });

  modalLinks.textContent = '';
  const buildLink = (className, href, labelText) => {
    const link = document.createElement('a');
    link.className = className;
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.append(document.createTextNode(`${labelText} `));
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    link.append(arrow);
    return link;
  };
  if (project.repoUrl) {
    modalLinks.appendChild(
      buildLink(project.liveUrl ? 'modal-cta-secondary' : 'modal-cta-primary', project.repoUrl, 'GitHub Source')
    );
  }
  if (project.liveUrl) {
    modalLinks.appendChild(buildLink('modal-cta-primary', project.liveUrl, 'Visit Live Site'));
  }

  modalScroll.scrollTop = 0;
}

function openProjectModal(projectId) {
  const index = PROJECTS.findIndex((p) => p.id === projectId);
  if (index === -1) return;
  modalReturnFocus = document.activeElement;
  renderModalProject(index);
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('sheet-open');
  setScrollLocked(true);
  soundEngine.playTick(720, 0.03);
  requestAnimationFrame(() => modal.querySelector('.modal-close').focus());
}

function closeProjectModal() {
  if (!modal.classList.contains('open')) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('sheet-open');
  setScrollLocked(false);
  modalReturnFocus?.focus();
}

document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
  trigger.addEventListener('click', () => openProjectModal(trigger.dataset.openModal));
  if (trigger.getAttribute('role') === 'button') {
    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openProjectModal(trigger.dataset.openModal);
      }
    });
  }
});

let modalSwitchTimer = 0;
function switchModalProject(index, direction) {
  if (prefersReducedMotion) {
    renderModalProject(index);
    return;
  }
  clearTimeout(modalSwitchTimer);
  const cls = direction > 0 ? 'is-switching-next' : 'is-switching-prev';
  modalScroll.classList.add(cls);
  modalSwitchTimer = window.setTimeout(() => {
    renderModalProject(index);
    requestAnimationFrame(() => modalScroll.classList.remove(cls));
  }, 160);
}

modal.querySelector('.modal-close').addEventListener('click', closeProjectModal);
modal.querySelector('.modal-backdrop').addEventListener('click', closeProjectModal);
modalPrev.addEventListener('click', () => switchModalProject(activeProjectIndex - 1, -1));
modalNext.addEventListener('click', () => switchModalProject(activeProjectIndex + 1, 1));

/* -------------------------------------------------------------------------- */
/*  Smooth Animated FAQ Accordion                                             */
/* -------------------------------------------------------------------------- */
const faqItems = [...document.querySelectorAll('.faq-item')];
faqItems.forEach((item) => {
  const trigger = item.querySelector('.faq-trigger');
  trigger.addEventListener('click', () => {
    const opening = !item.classList.contains('open');
    faqItems.forEach((other) => {
      other.classList.remove('open');
      other.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
    });
    if (opening) {
      item.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
    }
  });
});

/* -------------------------------------------------------------------------- */
/*  Local Time (Asia/Manila PHT)                                              */
/* -------------------------------------------------------------------------- */
const localTime = document.querySelector('.local-time');
function updateLocalTime() {
  if (!localTime) return;
  localTime.textContent = `${new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(new Date())} PHT`;
}
updateLocalTime();
setInterval(updateLocalTime, 30000);

/* -------------------------------------------------------------------------- */
/*  Copy Email                                                                */
/* -------------------------------------------------------------------------- */
const copyButton = document.querySelector('.copy-email');
let copyTimer = null;

async function copyEmailAddress() {
  const email = copyButton.dataset.email;
  const label = copyButton.querySelector('span');
  const icon = copyButton.querySelector('i');
  try {
    await navigator.clipboard.writeText(email);
    label.textContent = 'Email copied';
    icon.textContent = '✓';
    copyButton.classList.add('copied');
  } catch {
    label.textContent = email;
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    label.textContent = 'Copy email address';
    icon.textContent = '↗';
    copyButton.classList.remove('copied');
  }, 2000);
}

copyButton.addEventListener('click', copyEmailAddress);

/* -------------------------------------------------------------------------- */
/*  Command Palette with Arrow-Key Navigation                                 */
/* -------------------------------------------------------------------------- */
const palette = document.querySelector('.command-palette');
const paletteInput = palette.querySelector('input');
const commandItems = [...palette.querySelectorAll('.command-results > *')];
const commandEmpty = palette.querySelector('.command-empty');
let previousFocus = null;
let selectedCommandIndex = 0;

function getVisibleCommands() {
  return commandItems.filter((item) => !item.hidden);
}

function updateCommandSelection() {
  const visible = getVisibleCommands();
  commandItems.forEach((item) => item.classList.remove('is-selected'));
  if (!visible.length) return;
  selectedCommandIndex = (selectedCommandIndex + visible.length) % visible.length;
  const active = visible[selectedCommandIndex];
  active.classList.add('is-selected');
  active.scrollIntoView({ block: 'nearest' });
}

function openPalette() {
  previousFocus = document.activeElement;
  palette.classList.add('open');
  palette.setAttribute('aria-hidden', 'false');
  document.body.classList.add('sheet-open');
  setScrollLocked(true);
  soundEngine.playTick(760, 0.03);
  paletteInput.value = '';
  commandItems.forEach((item) => { item.hidden = false; });
  commandEmpty.classList.remove('visible');
  selectedCommandIndex = 0;
  updateCommandSelection();
  requestAnimationFrame(() => paletteInput.focus());
}

function closePalette() {
  if (!palette.classList.contains('open')) return;
  palette.classList.remove('open');
  palette.setAttribute('aria-hidden', 'true');
  if (!modal.classList.contains('open')) document.body.classList.remove('sheet-open');
  setScrollLocked(false);
  previousFocus?.focus();
}

document.querySelector('.command-open')?.addEventListener('click', openPalette);
document.querySelector('.mobile-cmd-btn')?.addEventListener('click', openPalette);
palette.querySelector('.command-close').addEventListener('click', closePalette);
palette.querySelector('.command-backdrop').addEventListener('click', closePalette);

paletteInput.addEventListener('input', () => {
  const query = paletteInput.value.toLowerCase().trim();
  let matches = 0;
  commandItems.forEach((item) => {
    const match = `${item.textContent} ${item.dataset.keywords || ''}`.toLowerCase().includes(query);
    item.hidden = !match;
    if (match) matches += 1;
  });
  commandEmpty.classList.toggle('visible', matches === 0);
  selectedCommandIndex = 0;
  updateCommandSelection();
});

palette.querySelectorAll('a').forEach((link) => link.addEventListener('click', closePalette));
palette.querySelector('[data-command="theme"]')?.addEventListener('click', () => {
  closePalette();
  tugLampAndToggle();
});
palette.querySelector('[data-command="rebuild"]')?.addEventListener('click', () => {
  closePalette();
  setTimeout(() => swarm?.rebuild(), 120);
});
palette.querySelector('[data-command="xray"]')?.addEventListener('click', (event) => {
  closePalette();
  setTimeout(() => toggleXrayMode(event), 90);
});
palette.querySelector('[data-command="sound"]')?.addEventListener('click', () => {
  closePalette();
  toggleSound();
});
palette.querySelector('[data-command="gravity"]')?.addEventListener('click', () => {
  closePalette();
  scrollToTarget(document.getElementById('about'), -24);
  setTimeout(() => toggleGravityPills(), 420);
});
palette.querySelector('[data-command="copy-email"]')?.addEventListener('click', () => {
  closePalette();
  copyEmailAddress();
});
palette.querySelectorAll('[data-command="project"]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const projectId = btn.dataset.projectId;
    closePalette();
    setTimeout(() => openProjectModal(projectId), 80);
  });
});

/* Global Keyboard Shortcuts */
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (modal.classList.contains('open')) closeProjectModal();
    palette.classList.contains('open') ? closePalette() : openPalette();
    return;
  }

  if (palette.classList.contains('open')) {
    if (event.key === 'Escape') {
      closePalette();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      selectedCommandIndex += 1;
      updateCommandSelection();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      selectedCommandIndex -= 1;
      updateCommandSelection();
    } else if (event.key === 'Enter') {
      const visible = getVisibleCommands();
      if (visible[selectedCommandIndex]) {
        event.preventDefault();
        visible[selectedCommandIndex].click();
      }
    }
    return;
  }

  if (modal.classList.contains('open')) {
    if (event.key === 'Escape') {
      closeProjectModal();
    } else if (event.key === 'ArrowRight') {
      switchModalProject(activeProjectIndex + 1, 1);
    } else if (event.key === 'ArrowLeft') {
      switchModalProject(activeProjectIndex - 1, -1);
    }
    return;
  }

  if (event.key === 'Escape' && mobileMenu.classList.contains('open')) {
    closeMenu();
    return;
  }

  if (
    !event.ctrlKey && !event.metaKey && !event.altKey &&
    !(event.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName))
  ) {
    const key = event.key.toLowerCase();
    if (event.key.length === 1 && /[a-z0-9]/i.test(event.key)) {
      typedSecretBuffer = (typedSecretBuffer + key).slice(-6);
      swarm?.spawnFloatingKey(event.key.toUpperCase());
      soundEngine.playTick(540 + Math.random() * 240, 0.018);

      if (typedSecretBuffer === 'welmar') {
        typedSecretBuffer = '';
        const cx = swarm?.mouse ? swarm.mouse.x : window.innerWidth * 0.56;
        const cy = swarm?.mouse ? swarm.mouse.y : window.innerHeight * 0.42;
        swarm?.triggerWordCelebration('WELMAR', 'SECRET · FOUND', '#c9a86a', cx, cy);
        swarm?.launchFireworks(cx, cy - 30);
        return;
      }
    }

    if (key === 'r' && !typedSecretBuffer.endsWith('welmar')) swarm?.rebuild();
    else if (key === 'x') toggleXrayMode();
    else if (key === 'm') toggleSound();
    else if (key === 'g') toggleGravityPills();
  }
});

/* -------------------------------------------------------------------------- */
/*  Additional Interactive Engines (Sound, 3D Flip, Signature, Notes,         */
/*  Gravity Pills, Section Ruler, Brand Wave, Hero Blob)                      */
/* -------------------------------------------------------------------------- */
let typedSecretBuffer = '';

// 1. Tactile Micro-Sound Toggle
const soundBtn = document.querySelector('.sound-btn');
function toggleSound() {
  soundEngine.enabled = !soundEngine.enabled;
  if (soundBtn) {
    soundBtn.classList.toggle('active', soundEngine.enabled);
    soundBtn.setAttribute('aria-pressed', String(soundEngine.enabled));
  }
  if (soundEngine.enabled) soundEngine.playChime();
}
soundBtn?.addEventListener('click', toggleSound);

// 2. 3D Flip / Interactive Code-Peek Blueprint Cards
document.querySelectorAll('.project-card').forEach((card) => {
  const projectId = card.dataset.project;
  const project = PROJECTS.find((p) => p.id === projectId);
  const visual = card.querySelector('.project-visual');
  const flipBtn = card.querySelector('[data-flip-card]');
  if (!project || !visual || !flipBtn) return;

  const back = document.createElement('div');
  back.className = 'card-blueprint-back';
  const top = document.createElement('div');
  top.className = 'bp-top';
  const topTitle = document.createElement('strong');
  topTitle.textContent = `${project.number} · ${project.title}`;
  const topTag = document.createElement('span');
  topTag.textContent = 'ARCHITECTURE';
  top.append(topTitle, topTag);

  const list = document.createElement('ul');
  list.className = 'bp-code';
  const rows = [
    ['STACK', project.stack.slice(0, 5).join(' · ')],
    ['STATUS', project.status],
    ['CORE', project.highlights[0]?.slice(0, 108) + (project.highlights[0]?.length > 108 ? '…' : '') || project.subtitle],
    ['DEPLOY', project.liveUrl ? project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '') : 'github.com/Welmar6627']
  ];
  rows.forEach(([k, v]) => {
    const li = document.createElement('li');
    const b = document.createElement('b');
    b.textContent = k;
    const span = document.createElement('span');
    span.textContent = v;
    li.append(b, span);
    list.appendChild(li);
  });

  const foot = document.createElement('div');
  foot.className = 'bp-foot';
  const footL = document.createElement('span');
  footL.textContent = `YEAR ${project.year}`;
  const footR = document.createElement('span');
  footR.textContent = 'CLICK TO FLIP BACK ↺';
  foot.append(footL, footR);

  back.append(top, list, foot);
  visual.appendChild(back);

  const toggleFlip = (e) => {
    e?.stopPropagation();
    const flipped = visual.classList.toggle('is-flipped');
    flipBtn.classList.toggle('active', flipped);
    flipBtn.setAttribute('aria-pressed', String(flipped));
    soundEngine.playTick(flipped ? 740 : 520, 0.035);
  };

  flipBtn.addEventListener('click', toggleFlip);
  back.addEventListener('click', toggleFlip);
});

// 3. Scroll-Linked SVG Signature Autograph ("Welmar")
const sigSvg = document.getElementById('signature-svg');
if (sigSvg) {
  const sigPaths = [...sigSvg.querySelectorAll('path')].map((p) => {
    const len = p.getTotalLength();
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = prefersReducedMotion ? '0' : `${len}`;
    return { p, len };
  });

  const updateSignatureDraw = () => {
    if (prefersReducedMotion) return;
    const rect = sigSvg.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = Math.max(0, Math.min(1, (vh * 0.92 - rect.top) / (vh * 0.42)));
    sigPaths.forEach(({ p, len }, idx) => {
      const pLocal = idx === 0
        ? Math.min(1, progress / 0.82)
        : Math.max(0, Math.min(1, (progress - 0.65) / 0.35));
      p.style.strokeDashoffset = `${(len * (1 - pLocal)).toFixed(1)}`;
    });
  };
  addEventListener('scroll', updateSignatureDraw, { passive: true });
  if (lenis) lenis.on('scroll', updateSignatureDraw);
  updateSignatureDraw();
}

// 4. Floating Velocity-Tilted Notes Thumbnail Preview
const notePreview = document.getElementById('note-preview');
const notePreviewImg = document.getElementById('note-preview-img');
const notePreviewCap = document.getElementById('note-preview-cap');
if (notePreview && isFinePointer && !prefersReducedMotion) {
  let npActive = false;
  let npX = 0;
  let npY = 0;
  let npTX = 0;
  let npTY = 0;
  let npRot = 0;

  document.querySelectorAll('.note-list a[data-preview]').forEach((row) => {
    row.addEventListener('mouseenter', (e) => {
      notePreviewImg.src = row.dataset.preview;
      notePreviewCap.textContent = row.dataset.title || '';
      npTX = Math.min(window.innerWidth - 260, e.clientX + 24);
      npTY = Math.max(20, e.clientY - 96);
      if (!npActive) {
        npX = npTX;
        npY = npTY;
      }
      npActive = true;
      notePreview.classList.add('visible');
    });
    row.addEventListener('mousemove', (e) => {
      npTX = Math.min(window.innerWidth - 260, e.clientX + 24);
      npTY = Math.max(20, Math.min(window.innerHeight - 190, e.clientY - 96));
    }, { passive: true });
    row.addEventListener('mouseleave', () => {
      npActive = false;
      notePreview.classList.remove('visible');
    });
  });

  function animateNotePreview() {
    if (npActive) {
      const dx = npTX - npX;
      const dy = npTY - npY;
      npX += dx * 0.16;
      npY += dy * 0.16;
      const targetRot = Math.max(-9, Math.min(9, dx * 0.14));
      npRot += (targetRot - npRot) * 0.18;
      notePreview.style.transform = `translate3d(${npX.toFixed(1)}px, ${npY.toFixed(1)}px, 0) rotate(${npRot.toFixed(2)}deg)`;
    }
    requestAnimationFrame(animateNotePreview);
  }
  requestAnimationFrame(animateNotePreview);
}

// 5. Interactive 2D Gravity Drop Physics Pills (About Capabilities)
const capStage = document.getElementById('capabilities-stage');
const capPillsContainer = document.getElementById('capabilities-pills');
const gravityBtn = document.getElementById('gravity-btn');
let gravityActive = false;
let gravityBodies = [];
let gravityRaf = 0;

function toggleGravityPills() {
  if (!capStage || !capPillsContainer || prefersReducedMotion) return;
  const pills = [...capPillsContainer.querySelectorAll('span')];
  gravityActive = !gravityActive;
  capStage.classList.toggle('is-gravity', gravityActive);
  if (gravityBtn) {
    gravityBtn.classList.toggle('active', gravityActive);
    gravityBtn.textContent = gravityActive ? '↑ Snap' : '↓ Drop';
  }
  soundEngine.playPop();

  if (!gravityActive) {
    cancelAnimationFrame(gravityRaf);
    pills.forEach((p) => { p.style.transform = ''; });
    gravityBodies = [];
    return;
  }

  const stageRect = capStage.getBoundingClientRect();
  gravityBodies = pills.map((el) => {
    const r = el.getBoundingClientRect();
    return {
      el,
      ox: r.left - stageRect.left,
      oy: r.top - stageRect.top,
      w: r.width,
      h: r.height,
      x: 0,
      y: 0,
      vx: (Math.random() - 0.5) * 140,
      vy: -60 - Math.random() * 90,
      ang: 0,
      vang: (Math.random() - 0.5) * 180
    };
  });

  let lastT = performance.now();
  function stepGravity(now) {
    if (!gravityActive) return;
    const dt = Math.min(0.032, Math.max(0.004, (now - lastT) / 1000));
    lastT = now;
    const sW = capStage.clientWidth - 16;
    const sH = capStage.clientHeight - 12;

    gravityBodies.forEach((b) => {
      b.vy += 980 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.ang += b.vang * dt;

      const absLeft = b.ox + b.x;
      const absTop = b.oy + b.y;
      if (absTop + b.h > sH) {
        b.y = sH - b.h - b.oy;
        b.vy = -b.vy * 0.54;
        b.vx *= 0.86;
        b.vang *= 0.78;
        if (Math.abs(b.vy) < 16) b.vy = 0;
      }
      if (absLeft < 6) {
        b.x = 6 - b.ox;
        b.vx = Math.abs(b.vx) * 0.65;
      } else if (absLeft + b.w > sW) {
        b.x = sW - b.w - b.ox;
        b.vx = -Math.abs(b.vx) * 0.65;
      }
    });

    // Soft elastic separation between overlapping pills
    for (let i = 0; i < gravityBodies.length; i++) {
      for (let j = i + 1; j < gravityBodies.length; j++) {
        const a = gravityBodies[i];
        const b = gravityBodies[j];
        const ax = a.ox + a.x + a.w / 2;
        const ay = a.oy + a.y + a.h / 2;
        const bx = b.ox + b.x + b.w / 2;
        const by = b.oy + b.y + b.h / 2;
        const dx = bx - ax;
        const dy = by - ay;
        const minX = (a.w + b.w) * 0.52;
        const minY = (a.h + b.h) * 0.55;
        if (Math.abs(dx) < minX && Math.abs(dy) < minY) {
          const pushX = dx >= 0 ? 1 : -1;
          a.vx -= pushX * 26;
          b.vx += pushX * 26;
          a.y -= 1.2;
          b.y -= 1.2;
        }
      }
    }

    gravityBodies.forEach((b) => {
      b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.ang.toFixed(1)}deg)`;
    });
    gravityRaf = requestAnimationFrame(stepGravity);
  }
  gravityRaf = requestAnimationFrame(stepGravity);
}
gravityBtn?.addEventListener('click', toggleGravityPills);

// 6. Interactive Vertical Section Ruler (macOS Dock Magnification)
const sectionRuler = document.getElementById('section-ruler');
if (sectionRuler && !prefersReducedMotion) {
  const rulerItems = [...sectionRuler.querySelectorAll('.ruler-tick, .ruler-minor')];
  sectionRuler.addEventListener('mousemove', (e) => {
    rulerItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const cy = rect.top + rect.height / 2;
      const dist = Math.abs(e.clientY - cy);
      const scale = 1 + Math.exp(-(dist * dist) / (2 * 44 * 44)) * 1.15;
      item.style.setProperty('--tick-scale', scale.toFixed(3));
    });
  }, { passive: true });
  sectionRuler.addEventListener('mouseleave', () => {
    rulerItems.forEach((item) => item.style.removeProperty('--tick-scale'));
  });
  sectionRuler.querySelectorAll('.ruler-tick').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.querySelector(btn.dataset.target);
      if (target) {
        soundEngine.playTick(680, 0.03);
        scrollToTarget(target, btn.dataset.target === '#home' ? 0 : -16);
      }
    });
  });
}

// 7. W+ Brand Logo Matrix Decode + Nav Wave + Live Status Ticker
const sidebarBrand = document.querySelector('.sidebar .brand');
const statusTextEl = document.querySelector('#status-ticker .status-text');
const STATUS_LINES = [
  'Available for work',
  'Shipping Laravel & Next.js',
  'Open for freelance',
  'Building clean software'
];
let statusIdx = 0;
if (sidebarBrand && statusTextEl) {
  sidebarBrand.addEventListener('click', () => {
    sidebarBrand.classList.add('is-decoding');
    soundEngine.playTick(840, 0.03);
    setTimeout(() => sidebarBrand.classList.remove('is-decoding'), 380);

    navLinks.forEach((link, idx) => {
      setTimeout(() => link.classList.add('is-wave'), idx * 45);
      setTimeout(() => link.classList.remove('is-wave'), idx * 45 + 240);
    });

    statusIdx = (statusIdx + 1) % STATUS_LINES.length;
    statusTextEl.classList.add('is-swapping');
    setTimeout(() => {
      statusTextEl.textContent = STATUS_LINES[statusIdx];
      statusTextEl.classList.remove('is-swapping');
    }, 180);
  });
}

// 8. Magnetic Liquid Morphing Hero Blob Tracking
const heroBlob = document.getElementById('hero-blob');
const heroSectionEl = document.getElementById('home');
if (heroBlob && heroSectionEl && isFinePointer && !prefersReducedMotion) {
  heroSectionEl.addEventListener('pointermove', (e) => {
    const rect = heroSectionEl.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 65;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 45;
    heroBlob.style.setProperty('--bx', `${dx.toFixed(1)}px`);
    heroBlob.style.setProperty('--by', `${dy.toFixed(1)}px`);
  }, { passive: true });
}

/* -------------------------------------------------------------------------- */
/*  Booking Inquiry Form                                                      */
/* -------------------------------------------------------------------------- */
const bookingForm = document.querySelector('.booking-form');
const bookingStatus = bookingForm.querySelector('.form-status');
const bookingSubmit = bookingForm.querySelector('button[type="submit"]');
const bookingSubmitLabel = bookingSubmit.childNodes[0];

function showBookingAlert(icon, title, text) {
  if (typeof Swal === 'undefined') return;
  Swal.fire({
    icon,
    title,
    text,
    confirmButtonText: 'Okay',
    iconColor: getComputedStyle(document.documentElement).getPropertyValue('--ink').trim(),
    customClass: { popup: 'bryl-alert' }
  });
}

bookingForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const requiredFields = [...bookingForm.querySelectorAll('[required]')];
  requiredFields.forEach((field) => field.classList.remove('invalid'));
  const invalidFields = requiredFields.filter((field) => !field.checkValidity());

  if (invalidFields.length) {
    invalidFields.forEach((field) => field.classList.add('invalid'));
    bookingStatus.textContent = 'Please complete all required fields with valid information.';
    bookingStatus.classList.add('error');
    showBookingAlert('warning', 'A few details are missing', 'Please complete the required fields before sending your booking request.');
    invalidFields[0].focus();
    return;
  }

  const data = new FormData(bookingForm);
  data.set('_subject', `Project booking inquiry — ${data.get('projectType')} — ${data.get('name')}`);
  data.set('_url', window.location.href.split('#')[0]);
  bookingStatus.textContent = 'Sending your booking request…';
  bookingStatus.classList.remove('error');
  bookingSubmit.disabled = true;
  bookingSubmitLabel.textContent = 'Sending request ';

  try {
    const response = await fetch('https://formsubmit.co/ajax/1febd34c85d66729c2e37c9743e5bad9', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: data
    });
    const result = await response.json();
    if (!response.ok || result.success === false) throw new Error('Submission failed');

    bookingForm.reset();
    bookingStatus.textContent = 'Booking request accepted for email delivery.';
    bookingSubmitLabel.textContent = 'Request accepted ';
    showBookingAlert('success', 'Request accepted', 'Your booking was accepted for email delivery. I’ll respond immediately.');
  } catch {
    bookingStatus.textContent = 'Could not send right now. Please call 0930 237 4431 or email me directly.';
    bookingStatus.classList.add('error');
    bookingSubmitLabel.textContent = 'Try again ';
    showBookingAlert('error', 'Request not sent', 'Please try again, call 0930 237 4431, or email me directly.');
  } finally {
    bookingSubmit.disabled = false;
  }
});

bookingForm.addEventListener('input', (event) => {
  if (event.target.matches('input, select, textarea')) event.target.classList.remove('invalid');
  bookingStatus.textContent = 'Required fields are marked with *';
  bookingStatus.classList.remove('error');
});
