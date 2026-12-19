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
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { });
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

let scrollSyncQueued = false;
function scheduleScrollSync() {
  if (scrollSyncQueued) return;
  scrollSyncQueued = true;
  requestAnimationFrame(() => {
    scrollSyncQueued = false;
    handleScrollUpdate();
    updateCardParallax();
    updateScrollIllumination();
    heroSculpture?.updateScatterFromScroll();
  });
}

function initLenis() {
  if (lenis || typeof Lenis === 'undefined' || prefersReducedMotion) return;
  lenis = new Lenis({
    duration: 0.78,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1.05,
    touchMultiplier: 1.45
  });
  lenis.on('scroll', ({ velocity }) => {
    scrollVelocity = velocity || 0;
    scheduleScrollSync();
  });
}
window.__initLenis = initLenis;
initLenis();

const ambientSpotlightEl = document.querySelector('.ambient-spotlight');
let cachedMarqueeWidth = marqueeGroups.length ? (marqueeGroups[0].offsetWidth || 1000) : 1000;
let lastSpotX = -999;
let lastSpotY = -999;
let lastSkewWritten = 0;
window.addEventListener('resize', () => {
  if (marqueeGroups.length) cachedMarqueeWidth = marqueeGroups[0].offsetWidth || 1000;
});

if (!prefersReducedMotion) {
  let lastMotionTime = performance.now();
  function motionLoop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastMotionTime) / 1000));
    lastMotionTime = now;

    if (lenis) lenis.raf(now);

    // Smooth lerped ambient spotlight (scoped to .ambient-spotlight, ONLY writes when moving!)
    if (ambientSpotlightEl) {
      const lerpFactor = 1 - Math.exp(-8 * dt);
      pointerSmoothX += (pointerTargetX - pointerSmoothX) * lerpFactor;
      pointerSmoothY += (pointerTargetY - pointerSmoothY) * lerpFactor;
      if (Math.abs(pointerSmoothX - lastSpotX) > 0.4 || Math.abs(pointerSmoothY - lastSpotY) > 0.4) {
        lastSpotX = pointerSmoothX;
        lastSpotY = pointerSmoothY;
        ambientSpotlightEl.style.setProperty('--px', `${pointerSmoothX.toFixed(1)}px`);
        ambientSpotlightEl.style.setProperty('--py', `${pointerSmoothY.toFixed(1)}px`);
      }
    }

    // Velocity-reactive silky marquee (cached width, skipped when scrolled well past hero!)
    if (marqueeGroups.length && window.scrollY < 1100) {
      const targetScale = marqueeHover ? 0.12 : 1;
      marqueeSpeedScale += (targetScale - marqueeSpeedScale) * (1 - Math.exp(-6 * dt));
      const baseSpeed = 38;
      const boost = Math.max(-180, Math.min(260, scrollVelocity * 10));
      marqueeOffset += (baseSpeed * marqueeSpeedScale + boost * 0.45) * dt;
      marqueeOffset = ((marqueeOffset % cachedMarqueeWidth) + cachedMarqueeWidth) % cachedMarqueeWidth;
      const tx = `translate3d(${-marqueeOffset.toFixed(2)}px, 0, 0)`;
      for (let i = 0; i < marqueeGroups.length; i++) {
        marqueeGroups[i].style.transform = tx;
      }
    }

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
/*  Full-Page Scroll-Choreographed 3D WebGL Particle Sculpture                */
/*  (Original Welmar W+ Studio Formations + Scroll-Linked Ember Morphs)       */
/* -------------------------------------------------------------------------- */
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

const SCULPTURE_DARK_PALETTE = {
  primary: '#FFC107',
  'gold-soft': '#F6D999',
  'gold-deep': '#D98B27',
  foreground: '#F6F4EE',
  slate: '#8EA5B4',
  'slate-deep': '#5E7381',
  signal: '#18D8FF'
};

const SCULPTURE_LIGHT_PALETTE = {
  primary: '#B45309',
  'gold-soft': '#92400E',
  'gold-deep': '#78350F',
  foreground: '#09090B',
  slate: '#334155',
  'slate-deep': '#64748B',
  signal: '#0369A1'
};

function hexToRgb01(hex) {
  const m = hex.trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return [1, 1, 1];
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function resolvePaletteRgb(map) {
  const out = {};
  Object.keys(map).forEach((k) => { out[k] = hexToRgb01(map[k]); });
  return out;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
  ctx.fill();
}

const paintPathFill = (d) => (ctx) => ctx.fill(new Path2D(d));
const paintPathStroke = (d, width, join = 'round') => (ctx) => {
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = join;
  ctx.stroke(new Path2D(d));
};
const paintCircle = (x, y, r) => (ctx) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
};
const paintCircleStroke = (x, y, r, width) => (ctx) => {
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
};
const paintRoundRect = (x, y, w, h, r) => (ctx) => drawRoundedRect(ctx, x, y, w, h, r);

// 1. Hero Centerpiece: Welmar W+ Architect Prism Crest (100% original brand sculpture)
const STUDIO_LAYERS = [
  // Subtle outer architectural drafting ring + cardinal compass ticks
  { paint: paintCircleStroke(0, 0, 212, 6), color: 'slate-deep', weight: 0.42, z: -0.18 },
  { paint: paintPathStroke('M0 -226 L0 -206 M0 206 L0 226 M-226 0 L-206 0 M206 0 L226 0', 6), color: 'slate', weight: 0.9, z: -0.14 },
  // Translucent dark inner prism depth fill
  { paint: paintPathFill('M0 -192 L166 -96 L166 96 L0 192 L-166 96 L-166 -96 Z'), color: 'slate-deep', weight: 0.14, z: -0.06 },
  // Upper light-catching golden crown facet
  { paint: paintPathFill('M0 -196 L168 -98 L0 -30 L-168 -98 Z'), color: 'gold-deep', weight: 0.68, z: 0.02 },
  // Bold golden isometric hexagon prism frame
  { paint: paintPathStroke('M0 -196 L170 -98 L170 98 L0 196 L-170 98 L-170 -98 Z', 17, 'round'), color: 'primary', weight: 1.55, z: 0.08 },
  // Inner architectural facet lines & lower bezel
  { paint: paintPathStroke('M-162 -92 L0 -26 L162 -92 M0 -196 L0 -122 M-118 118 L0 184 L118 118', 6, 'round'), color: 'gold-soft', weight: 1.15, z: 0.11 },
  // Crisp ivory vertex anchor nodes around the prism
  { paint: paintCircle(0, -196, 11), color: 'foreground', weight: 2.2, z: 0.16 },
  { paint: paintCircle(170, -98, 9), color: 'foreground', weight: 1.8, z: 0.14 },
  { paint: paintCircle(170, 98, 9), color: 'foreground', weight: 1.8, z: 0.14 },
  { paint: paintCircle(0, 196, 11), color: 'foreground', weight: 2.2, z: 0.16 },
  { paint: paintCircle(-170, 98, 9), color: 'foreground', weight: 1.8, z: 0.14 },
  { paint: paintCircle(-170, -98, 9), color: 'foreground', weight: 1.8, z: 0.14 },
  // Blazing electric-cyan signature W+ core floating in front
  { paint: paintPathStroke('M-112 -32 L-76 58 L-34 -8 L8 58 L44 -32', 24, 'round'), color: 'signal', weight: 3.9, z: 0.20 },
  { paint: paintPathStroke('M74 12 L130 12 M102 -16 L102 40', 20, 'round'), color: 'signal', weight: 4.1, z: 0.22 },
  // Subtle ivory studio baseline beneath W+
  { paint: paintPathStroke('M-76 92 L76 92', 8, 'round'), color: 'foreground', weight: 1.9, z: 0.15 }
];
const STUDIO_BOUNDS = { x: -240, y: -240, w: 480, h: 480 };

// 2. Welmar W+ Brand Emblem + Architectural Stepped Bars (intro & hero toggle)
const MARK_LAYERS = [
  { paint: paintRoundRect(152, 6, 120, 18, 9), color: 'foreground', weight: 1.0, z: 0.1 },
  { paint: paintRoundRect(104, 34, 216, 18, 9), color: 'slate', weight: 1.0, z: 0.05 },
  { paint: paintRoundRect(56, 62, 312, 18, 9), color: 'slate-deep', weight: 1.0, z: 0 },
  { paint: paintPathStroke('M82 106 L116 176 L156 124 L196 176 L230 106', 22, 'round'), color: 'primary', weight: 1.9, z: 0.08 },
  { paint: paintPathStroke('M278 140 L338 140 M308 110 L308 170', 19, 'round'), color: 'signal', weight: 2.4, z: 0.12 }
];
const MARK_BOUNDS = { x: 0, y: 0, w: 423, h: 196 };

// 3. Selected Work Formation: Glowing Code Brackets < / > + Orbital Frame
const CODE_LAYERS = [
  { paint: paintCircleStroke(0, 0, 178, 10), color: 'slate-deep', weight: 0.55, z: -0.14 },
  { paint: paintCircleStroke(0, 0, 136, 7), color: 'slate', weight: 0.45, z: -0.06 },
  { paint: paintPathStroke('M-76 -66 L-148 0 L-76 66', 24, 'round'), color: 'primary', weight: 2.1, z: 0.08 },
  { paint: paintPathStroke('M76 -66 L148 0 L76 66', 24, 'round'), color: 'primary', weight: 2.1, z: 0.08 },
  { paint: paintPathStroke('M24 -94 L-24 94', 22, 'round'), color: 'signal', weight: 2.8, z: 0.16 },
  { paint: paintCircle(0, -178, 12), color: 'foreground', weight: 1.8, z: 0.12 },
  { paint: paintCircle(0, 178, 12), color: 'signal', weight: 2.2, z: 0.12 }
];
const CODE_BOUNDS = { x: -210, y: -210, w: 420, h: 420 };

// 4. About Formation: Designer's Bezier Pen Nib & Anchor Handles
const NIB_LAYERS = [
  { paint: paintPathStroke('M-186 108 C-140 -142 140 -142 186 108', 9, 'round'), color: 'gold-soft', weight: 1.05, z: -0.08 },
  { paint: paintPathStroke('M-158 -126 L158 -126', 6, 'round'), color: 'slate', weight: 0.85, z: -0.04 },
  { paint: paintCircle(-158, -126, 15), color: 'signal', weight: 3.2, z: 0.12 },
  { paint: paintCircle(158, -126, 15), color: 'signal', weight: 3.2, z: 0.12 },
  { paint: paintCircle(0, -126, 13), color: 'foreground', weight: 2.4, z: 0.14 },
  { paint: paintPathFill('M0 -114 L90 34 L54 134 L-54 134 L-90 34 Z'), color: 'primary', weight: 1.25, z: 0.06 },
  { paint: paintPathStroke('M0 -114 L90 34 L54 134 L-54 134 L-90 34 Z', 10, 'round'), color: 'gold-soft', weight: 1.5, z: 0.10 },
  { paint: paintRoundRect(-66, 148, 132, 30, 12), color: 'gold-deep', weight: 1.35, z: 0.04 },
  { paint: paintPathStroke('M0 -110 L0 10', 9, 'round'), color: 'signal', weight: 3.8, z: 0.18 },
  { paint: paintCircle(0, 22, 20), color: 'signal', weight: 4.0, z: 0.20 }
];
const NIB_BOUNDS = { x: -225, y: -175, w: 450, h: 390 };

// 5. Experience Formation: 3D Isometric Stacked Full-Stack System Layers
const STACK_LAYERS = [
  { paint: paintPathFill('M0 156 L176 74 L0 -6 L-176 74 Z'), color: 'gold-deep', weight: 0.72, z: -0.16 },
  { paint: paintPathStroke('M0 156 L176 74 L0 -6 L-176 74 Z', 10), color: 'gold-soft', weight: 1.4, z: -0.12 },
  { paint: paintPathFill('M0 72 L162 -4 L0 -78 L-162 -4 Z'), color: 'slate', weight: 0.65, z: 0 },
  { paint: paintPathStroke('M0 72 L162 -4 L0 -78 L-162 -4 Z', 10), color: 'foreground', weight: 1.5, z: 0.04 },
  { paint: paintPathFill('M0 -14 L148 -84 L0 -154 L-148 -84 Z'), color: 'primary', weight: 1.25, z: 0.14 },
  { paint: paintPathStroke('M0 -14 L148 -84 L0 -154 L-148 -84 Z', 10), color: 'gold-soft', weight: 1.8, z: 0.18 },
  { paint: paintPathStroke('M0 -106 L0 112', 14), color: 'signal', weight: 3.0, z: 0.22 },
  { paint: paintCircle(0, -84, 20), color: 'signal', weight: 3.4, z: 0.26 }
];
const STACK_BOUNDS = { x: -210, y: -185, w: 420, h: 375 };

// 6. Notes Formation: Celestial Spark Starburst + Orbital Rings
const SPARK_LAYERS = [
  { paint: paintCircleStroke(0, 0, 168, 9), color: 'slate-deep', weight: 0.5, z: -0.12 },
  { paint: paintCircleStroke(0, 0, 108, 7), color: 'gold-deep', weight: 0.65, z: -0.04 },
  { paint: paintPathFill('M0 -164 Q22 -22 164 0 Q22 22 0 164 Q-22 22 -164 0 Q-22 -22 0 -164 Z'), color: 'primary', weight: 1.5, z: 0.10 },
  { paint: paintPathFill('M0 -84 Q14 -14 84 0 Q14 14 0 84 Q-14 14 -84 0 Q-14 -14 0 -84 Z'), color: 'signal', weight: 2.8, z: 0.18 },
  { paint: paintCircle(0, 0, 20), color: 'foreground', weight: 2.6, z: 0.22 },
  { paint: paintCircle(-118, -118, 12), color: 'signal', weight: 2.2, z: 0.12 },
  { paint: paintCircle(124, 112, 10), color: 'gold-soft', weight: 1.8, z: 0.10 },
  { paint: paintCircle(118, -114, 9), color: 'foreground', weight: 1.8, z: 0.12 }
];
const SPARK_BOUNDS = { x: -200, y: -200, w: 400, h: 400 };

// 7. Contact Finale: Soaring Golden Origami Paper-Plane / "Let's talk ↗" Signal Beacon
const BEACON_LAYERS = [
  { paint: paintCircleStroke(10, -10, 192, 6), color: 'slate-deep', weight: 0.36, z: -0.16 },
  { paint: paintCircleStroke(10, -10, 134, 5), color: 'slate', weight: 0.38, z: -0.10 },
  { paint: paintPathFill('M168 -148 L-162 -16 L-28 24 Z'), color: 'primary', weight: 1.55, z: 0.12 },
  { paint: paintPathFill('M168 -148 L-28 24 L26 154 Z'), color: 'gold-deep', weight: 1.25, z: 0.04 },
  { paint: paintPathStroke('M168 -148 L-28 24', 9, 'round'), color: 'foreground', weight: 2.2, z: 0.18 },
  { paint: paintPathStroke('M-28 24 L-46 104 L12 58', 8, 'round'), color: 'gold-soft', weight: 1.4, z: 0.08 },
  { paint: paintPathStroke('M-72 72 L-156 156 M-110 48 L-172 110 M-46 116 L-108 178', 11, 'round'), color: 'signal', weight: 3.6, z: 0.16 },
  { paint: paintCircle(168, -148, 18), color: 'signal', weight: 4.0, z: 0.22 }
];
const BEACON_BOUNDS = { x: -220, y: -220, w: 440, h: 440 };

function createMulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

function sampleLayersToParticles(layers, bounds, count, worldSize, darkPalette, lightPalette, rand) {
  const scale = 1.5;
  const cw = Math.ceil(bounds.w * scale);
  const ch = Math.ceil(bounds.h * scale);
  const off = document.createElement('canvas');
  off.width = cw;
  off.height = ch;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  const positions = new Float32Array(count * 3);
  const colorsDark = new Float32Array(count * 3);
  const colorsLight = new Float32Array(count * 3);
  if (!ctx) return { positions, colorsDark, colorsLight };

  ctx.setTransform(scale, 0, 0, scale, -bounds.x * scale, -bounds.y * scale);
  layers.forEach((layer, idx) => {
    const idColor = `rgb(${(idx + 1) * 16},0,0)`;
    ctx.fillStyle = idColor;
    ctx.strokeStyle = idColor;
    layer.paint(ctx);
  });

  const data = ctx.getImageData(0, 0, cw, ch).data;
  const buckets = layers.map(() => []);
  const totalPixels = cw * ch;
  for (let i = 0; i < totalPixels; i++) {
    const o = i * 4;
    const r = data[o];
    if (data[o + 3] !== 255 || data[o + 1] !== 0 || data[o + 2] !== 0 || r === 0 || r % 16 !== 0) continue;
    const idx = r / 16 - 1;
    if (idx < layers.length) buckets[idx].push(i);
  }

  const weights = layers.map((layer, idx) => buckets[idx].length * layer.weight);
  const weightSum = weights.reduce((a, b) => a + b, 0) || 1;
  const counts = weights.map((w) => Math.floor((count * w) / weightSum));
  const allocated = counts.reduce((a, b) => a + b, 0);
  const maxIdx = weights.indexOf(Math.max(...weights));
  counts[maxIdx] += count - allocated;

  const worldScale = worldSize / Math.max(bounds.w, bounds.h);
  const cx = bounds.x + bounds.w / 2;
  const cy = bounds.y + bounds.h / 2;

  let cursor = 0;
  layers.forEach((layer, idx) => {
    const pix = buckets[idx];
    const rgbDark = darkPalette[layer.color] || [1, 1, 1];
    const rgbLight = lightPalette[layer.color] || [0.1, 0.1, 0.1];
    for (let k = 0; k < counts[idx] && cursor < count; k++, cursor++) {
      const p = pix.length ? pix[Math.floor(rand() * pix.length)] : 0;
      const px = (p % cw) + rand();
      const py = Math.floor(p / cw) + rand();
      const lx = px / scale + bounds.x;
      const ly = py / scale + bounds.y;
      const i3 = cursor * 3;
      positions[i3] = (lx - cx) * worldScale;
      positions[i3 + 1] = -(ly - cy) * worldScale;
      positions[i3 + 2] = layer.z + (rand() - 0.5) * 0.14;
      colorsDark.set(rgbDark, i3);
      colorsLight.set(rgbLight, i3);
    }
  });

  // Fisher-Yates shuffle for organic cross-sculpture flight arcs
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    for (let c = 0; c < 3; c++) {
      const a = i * 3 + c;
      const b = j * 3 + c;
      let tmp = positions[a]; positions[a] = positions[b]; positions[b] = tmp;
      tmp = colorsDark[a]; colorsDark[a] = colorsDark[b]; colorsDark[b] = tmp;
      tmp = colorsLight[a]; colorsLight[a] = colorsLight[b]; colorsLight[b] = tmp;
    }
  }

  return { positions, colorsDark, colorsLight };
}

function buildPerspectiveMatrix(out, fovDeg, aspect, near, far) {
  const f = 1.0 / Math.tan((fovDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  out.fill(0);
  out[0] = f / Math.max(aspect, 0.0001);
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function buildModelViewMatrix(out, tx, ty, tz, rotX, rotY, scale) {
  const cy = Math.cos(rotY);
  const sy = Math.sin(rotY);
  const cx = Math.cos(rotX);
  const sx = Math.sin(rotX);

  out[0] = cy * scale;
  out[1] = 0;
  out[2] = -sy * scale;
  out[3] = 0;

  out[4] = sy * sx * scale;
  out[5] = cx * scale;
  out[6] = cy * sx * scale;
  out[7] = 0;

  out[8] = sy * cx * scale;
  out[9] = -sx * scale;
  out[10] = cy * cx * scale;
  out[11] = 0;

  out[12] = tx;
  out[13] = ty;
  out[14] = tz;
  out[15] = 1;
  return out;
}

const SCULPTURE_VERT_SHADER = `
  uniform mat4 uProj;
  uniform mat4 uModelView;
  uniform float uTime;
  uniform float uMorph;
  uniform float uScatter;
  uniform float uFlash;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform float uScrollDrift;
  uniform vec3 uGold;
  uniform vec3 uGoldSoft;
  uniform vec3 uHoverPos;
  uniform float uHoverStrength;

  attribute vec3 aStar;
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec3 aColorFrom;
  attribute vec3 aColorTo;
  attribute vec4 aRand;

  varying vec3 vColor;
  varying float vAlpha;

  vec2 rot(vec2 p, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
  }

  float inOut(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) * 0.5;
  }

  void main() {
    float dust = step(0.93, aRand.w);

    // After Effects style burn-line disintegration sweep left-to-right
    float sweep = clamp(aFrom.x / 4.6 + 0.5, 0.0, 1.0);
    float t = clamp((uMorph - sweep * 0.5 - aRand.z * 0.12) / 0.38, 0.0, 1.0);
    float e = inOut(t);
    float arc = sin(t * 3.14159265);

    vec3 p = mix(aFrom, aTo, e);

    // Mid-flight 3D curl, expansion, depth swoop, wind drift & turbulence
    p.xy = rot(p.xy, arc * (0.9 + aRand.x * 1.6));
    p.xy *= 1.0 + arc * (0.25 + aRand.y * 0.5);
    p.z += arc * (aRand.x - 0.35) * 3.2;
    p += arc * aRand.y * vec3(0.7, 0.45, 0.0);
    p += arc * 0.3 * vec3(
      sin(uTime * 2.1 + aRand.y * 40.0),
      cos(uTime * 1.7 + aRand.x * 37.0),
      sin(uTime * 1.3 + aRand.z * 29.0)
    );

    // Organic alive shimmer once formed
    float live = smoothstep(0.0, 1.8, uTime) * (1.0 - arc);
    p += live * 0.024 * vec3(
      sin(uTime * 1.3 + aRand.x * 31.0),
      cos(uTime * 1.1 + aRand.y * 29.0),
      sin(uTime * 0.9 + aRand.z * 23.0)
    );

    // Subtle magnetic pointer ripple directly on the sculpture
    float hoverBoost = 0.0;
    if (dust < 0.5 && uHoverStrength > 0.005) {
      vec2 hd = p.xy - uHoverPos.xy;
      float hdist = length(hd);
      float hrad = 0.95;
      if (hdist < hrad && hdist > 0.0001) {
        float hf = pow(1.0 - hdist / hrad, 2.0) * uHoverStrength * (1.0 - arc);
        p.xy += normalize(hd) * hf * 0.36;
        p.z += hf * 0.42;
        hoverBoost = hf;
      }
    }

    // Drifting 3D stardust reacts to scroll depth
    vec3 starPos = aStar;
    starPos.y = mod(starPos.y + uScrollDrift * (0.6 + aRand.x * 0.9) + 5.0, 10.0) - 5.0;
    p = mix(p, starPos, dust);

    // Scroll handoff: blow radially outward and toward the camera
    float s = uScatter;
    vec3 dir = normalize(p + (aRand.xyz - 0.5) * 2.0 + vec3(0.0, 0.0, 0.8));
    p += dir * s * (1.5 + aRand.y * 6.5);
    p.z += s * s * aRand.z * 6.5;

    vec4 mv = uModelView * vec4(p, 1.0);
    gl_Position = uProj * mv;

    float size = uSize * (0.55 + aRand.y * 0.85) * (1.0 + s * 0.45) * (1.0 + arc * 0.55) * (1.0 + hoverBoost * 0.3);
    gl_PointSize = clamp(size * uPixelRatio * (10.0 / max(2.8, -mv.z)), 1.0, 10.5 * uPixelRatio);

    // Hot golden ember burn line, golden flight glow, landing flash, twinkling stardust
    float burn = smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.05, 0.3, t));
    vColor = mix(aColorFrom, aColorTo, e);
    vColor = mix(vColor, uGoldSoft, arc * 0.55) + uGoldSoft * burn * 0.9;
    vColor = mix(vColor, uGoldSoft, uFlash * (0.25 + 0.75 * e) * 0.72);
    vColor += uGoldSoft * hoverBoost * 0.35;
    vColor = mix(vColor, mix(uGoldSoft, uGold, aRand.x), dust);

    float twinkle = 0.38 + 0.38 * sin(uTime * (0.6 + aRand.x * 1.5) + aRand.y * 40.0);
    float scatterFade = 1.0 - smoothstep(0.65, 1.0, s) * 0.45;
    float layerOpacity = dust > 0.5 ? max(0.55, uOpacity) : uOpacity;
    vAlpha = (0.48 + 0.52 * aRand.w) * scatterFade * (dust > 0.5 ? twinkle : 1.0) * layerOpacity;
  }
`;

const SCULPTURE_FRAG_SHADER = `
  precision mediump float;
  uniform float uIsDark;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d2 = dot(c, c);
    if (d2 > 0.25) discard;
    float f = 1.0 - sqrt(d2) * 2.0;
    float core = uIsDark > 0.5 ? (f * f * 0.92) : (f * 1.12);
    gl_FragColor = vec4(vColor, clamp(core * vAlpha, 0.0, 1.0));
  }
`;

const SECTION_FORMATION_MAP = {
  home: 'studio',
  work: 'code',
  about: 'nib',
  experience: 'layers',
  notes: 'constellation',
  contact: 'beacon'
};

const FORMATION_LABELS = {
  studio: 'W+ Crest',
  mark: 'Bars',
  code: 'Code < / >',
  nib: 'Design Nib',
  layers: 'Stack',
  constellation: 'Notes',
  beacon: 'Launch ↗'
};

class HeroParticleSculpture {
  constructor(canvas, stageEl, heroEl) {
    this.canvas = canvas;
    this.stageEl = stageEl;
    this.heroEl = heroEl;
    this.w = 1;
    this.h = 1;
    this.dpr = 1;
    this.isWebGL = false;
    this.gl = null;
    this.ctx2d = null;
    this.raf = 0;
    this.lastTime = 0;

    // Driver state
    this.time = 0;
    this.fromKey = 'mark';
    this.toKey = 'studio';
    this.heroPreferredKey = 'studio';
    this.activeSectionId = 'home';
    this.morph = prefersReducedMotion ? 1 : 0;
    this.morphAnim = null;
    this.flash = 0;
    this.flashAnim = null;
    this.scatter = 0;
    this.scatterTarget = 0;
    this.scrollDrift = 0;
    this.pointerX = 0;
    this.pointerY = 0;
    this.rotX = 0;
    this.rotY = 0;
    this.hoverWorld = [0, 0, 0];
    this.hoverStrength = 0;
    this.hoverTarget = 0;

    // Smoothly damped stage transform + opacity across scroll sections
    this.curPosX = 0;
    this.curPosY = 0;
    this.curScale = 1;
    this.curOpacity = 1;
    this.initializedTransform = false;

    this.darkRgb = resolvePaletteRgb(SCULPTURE_DARK_PALETTE);
    this.lightRgb = resolvePaletteRgb(SCULPTURE_LIGHT_PALETTE);
    this.projMat = new Float32Array(16);
    this.mvMat = new Float32Array(16);

    const vw = window.innerWidth;
    this.count = vw < 700 ? 3600 : vw < 1080 ? 6500 : 9500;
    this.pointSize = vw < 700 ? 4.4 : vw < 1080 ? 3.8 : 3.6;
    this.stageLeft = 0;
    this.stageTop = 0;
    this.heroLeft = 0;
    this.heroDocTop = 0;
    this.heroW = 896;
    this.heroH = 740;
    this.isSleeping = false;

    this.generateParticleData();
    this.initRenderer();
    this.bindEvents();
    this.resize();
    this.updateScatterFromScroll();

    if (prefersReducedMotion) {
      this.morph = 1;
      this.time = 3.0;
      this.renderFrame(0);
    } else {
      this.lastTime = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  isDark() {
    return root.dataset.theme === 'dark';
  }

  generateParticleData() {
    const rand = createMulberry32(1987);
    const n = this.count;
    const random = new Float32Array(n * 4);
    for (let i = 0; i < random.length; i++) random[i] = rand();

    const stars = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      stars[i * 3] = (rand() - 0.5) * 16;
      stars[i * 3 + 1] = (rand() - 0.5) * 10;
      stars[i * 3 + 2] = -1 - rand() * 4.5;
    }

    const formations = {
      mark: sampleLayersToParticles(MARK_LAYERS, MARK_BOUNDS, n, 4.2, this.darkRgb, this.lightRgb, rand),
      studio: sampleLayersToParticles(STUDIO_LAYERS, STUDIO_BOUNDS, n, 3.5, this.darkRgb, this.lightRgb, rand),
      code: sampleLayersToParticles(CODE_LAYERS, CODE_BOUNDS, n, 3.35, this.darkRgb, this.lightRgb, rand),
      nib: sampleLayersToParticles(NIB_LAYERS, NIB_BOUNDS, n, 3.4, this.darkRgb, this.lightRgb, rand),
      layers: sampleLayersToParticles(STACK_LAYERS, STACK_BOUNDS, n, 3.4, this.darkRgb, this.lightRgb, rand),
      constellation: sampleLayersToParticles(SPARK_LAYERS, SPARK_BOUNDS, n, 3.35, this.darkRgb, this.lightRgb, rand),
      beacon: sampleLayersToParticles(BEACON_LAYERS, BEACON_BOUNDS, n, 3.45, this.darkRgb, this.lightRgb, rand)
    };

    this.data = { stars, formations, random };
  }

  compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  initRenderer() {
    const gl = this.canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: 'high-performance'
    });

    if (gl) {
      const vs = this.compileShader(gl, gl.VERTEX_SHADER, SCULPTURE_VERT_SHADER);
      const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, SCULPTURE_FRAG_SHADER);
      if (vs && fs) {
        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          this.gl = gl;
          this.program = program;
          this.isWebGL = true;
          gl.useProgram(program);

          const makeBuf = (arr, usage = gl.STATIC_DRAW) => {
            const buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(gl.ARRAY_BUFFER, arr, usage);
            return buf;
          };

          const bindAttr = (name, buf, size) => {
            const loc = gl.getAttribLocation(program, name);
            if (loc < 0) return;
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
          };

          const dark = this.isDark();
          const fFrom = this.data.formations[this.fromKey];
          const fTo = this.data.formations[this.toKey];

          this.bufStar = makeBuf(this.data.stars);
          this.bufFrom = makeBuf(fFrom.positions, gl.DYNAMIC_DRAW);
          this.bufTo = makeBuf(fTo.positions, gl.DYNAMIC_DRAW);
          this.bufColorFrom = makeBuf(dark ? fFrom.colorsDark : fFrom.colorsLight, gl.DYNAMIC_DRAW);
          this.bufColorTo = makeBuf(dark ? fTo.colorsDark : fTo.colorsLight, gl.DYNAMIC_DRAW);
          this.bufRand = makeBuf(this.data.random);

          bindAttr('aStar', this.bufStar, 3);
          bindAttr('aFrom', this.bufFrom, 3);
          bindAttr('aTo', this.bufTo, 3);
          bindAttr('aColorFrom', this.bufColorFrom, 3);
          bindAttr('aColorTo', this.bufColorTo, 3);
          bindAttr('aRand', this.bufRand, 4);

          this.uniforms = {
            uProj: gl.getUniformLocation(program, 'uProj'),
            uModelView: gl.getUniformLocation(program, 'uModelView'),
            uTime: gl.getUniformLocation(program, 'uTime'),
            uMorph: gl.getUniformLocation(program, 'uMorph'),
            uScatter: gl.getUniformLocation(program, 'uScatter'),
            uFlash: gl.getUniformLocation(program, 'uFlash'),
            uSize: gl.getUniformLocation(program, 'uSize'),
            uPixelRatio: gl.getUniformLocation(program, 'uPixelRatio'),
            uOpacity: gl.getUniformLocation(program, 'uOpacity'),
            uScrollDrift: gl.getUniformLocation(program, 'uScrollDrift'),
            uGold: gl.getUniformLocation(program, 'uGold'),
            uGoldSoft: gl.getUniformLocation(program, 'uGoldSoft'),
            uHoverPos: gl.getUniformLocation(program, 'uHoverPos'),
            uHoverStrength: gl.getUniformLocation(program, 'uHoverStrength'),
            uIsDark: gl.getUniformLocation(program, 'uIsDark')
          };

          gl.enable(gl.BLEND);
          gl.disable(gl.DEPTH_TEST);
          this.applyThemeColors();
          return;
        }
      }
    }

    this.ctx2d = this.canvas.getContext('2d');
  }

  uploadFormationPair(fromKey, toKey) {
    this.fromKey = fromKey;
    this.toKey = toKey;
    if (!this.isWebGL || !this.gl) return;
    const gl = this.gl;
    const dark = this.isDark();
    const fFrom = this.data.formations[fromKey] || this.data.formations.studio;
    const fTo = this.data.formations[toKey] || this.data.formations.studio;

    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufFrom);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, fFrom.positions);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufTo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, fTo.positions);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufColorFrom);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, dark ? fFrom.colorsDark : fFrom.colorsLight);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufColorTo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, dark ? fTo.colorsDark : fTo.colorsLight);
  }

  applyThemeColors() {
    if (!this.isWebGL || !this.gl) return;
    const gl = this.gl;
    const dark = this.isDark();
    const fFrom = this.data.formations[this.fromKey] || this.data.formations.studio;
    const fTo = this.data.formations[this.toKey] || this.data.formations.studio;

    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufColorFrom);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, dark ? fFrom.colorsDark : fFrom.colorsLight);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufColorTo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, dark ? fTo.colorsDark : fTo.colorsLight);
    if (dark) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    } else {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }
    if (prefersReducedMotion) this.renderFrame(0);
  }

  bindEvents() {
    this.onResize = () => this.resize();
    window.addEventListener('resize', this.onResize);

    if (isFinePointer && !prefersReducedMotion) {
      this.onPointerMove = (e) => {
        this.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
        this.pointerY = (e.clientY / window.innerHeight) * 2 - 1;

        const rect = this.stageEl.getBoundingClientRect();
        if (
          e.clientX >= rect.left && e.clientX <= rect.right &&
          e.clientY >= rect.top && e.clientY <= rect.bottom
        ) {
          const ndcX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
          const ndcY = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
          const camZ = 10 - 4.2 * this.scatter;
          const worldH = 2 * camZ * Math.tan((35 * Math.PI) / 360);
          const worldW = worldH * (this.w / Math.max(1, this.h));
          const wx = ndcX * (worldW / 2);
          const wy = ndcY * (worldH / 2);
          this.hoverWorld[0] = (wx - this.curPosX) / Math.max(0.1, this.curScale);
          this.hoverWorld[1] = (wy - this.curPosY) / Math.max(0.1, this.curScale);
          const distFromCenter = Math.hypot(this.hoverWorld[0], this.hoverWorld[1]);
          this.hoverTarget = distFromCenter < 2.6 ? 1 : 0;
        } else {
          this.hoverTarget = 0;
        }
      };
      window.addEventListener('pointermove', this.onPointerMove, { passive: true });
      document.addEventListener('pointerleave', () => { this.hoverTarget = 0; });
    }

    const hitEl = document.getElementById('hero-sculpture-hit');
    hitEl?.addEventListener('click', () => {
      if (prefersReducedMotion) return;
      this.toggleMorph();
    });

    this.onScroll = () => this.updateScatterFromScroll();
    window.addEventListener('scroll', this.onScroll, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !prefersReducedMotion && !this.raf) {
        this.lastTime = performance.now();
        this.raf = requestAnimationFrame(this.tick);
      }
    });
  }

  resize() {
    const rect = this.stageEl.getBoundingClientRect();
    const hRect = this.heroEl.getBoundingClientRect();
    this.w = Math.max(1, Math.round(rect.width));
    this.h = Math.max(1, Math.round(rect.height));
    this.stageLeft = rect.left;
    this.stageTop = rect.top;
    this.heroLeft = hRect.left;
    this.heroDocTop = hRect.top + window.scrollY;
    this.heroW = Math.max(1, hRect.width);
    this.heroH = Math.max(360, hRect.height);
    const maxDpr = this.w < 700 ? 1.15 : 1.25;
    this.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    if (this.isWebGL && this.gl) {
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }
    if (prefersReducedMotion) this.renderFrame(0);
  }

  wake() {
    if (prefersReducedMotion || document.hidden) return;
    this.isSleeping = false;
    if (!this.raf) {
      this.lastTime = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  updateScatterFromScroll() {
    if (prefersReducedMotion) {
      this.scatterTarget = 0;
      return;
    }
    const y = window.scrollY;
    this.scatterTarget = Math.max(0, Math.min(1, y / (this.heroH * 0.88)));
    this.scrollDrift = y * 0.0045;
    if (y < this.heroH * 1.15) this.wake();
  }

  morphToFormation(nextKey, duration = 2000, delayMs = 0) {
    if (prefersReducedMotion) {
      this.uploadFormationPair(nextKey, nextKey);
      this.morph = 1;
      this.renderFrame(0);
      return;
    }
    if (this.toKey === nextKey && !this.morphAnim) return;
    const currentKey = this.morph >= 0.5 ? this.toKey : this.fromKey;
    this.uploadFormationPair(currentKey, nextKey);
    this.morph = 0;
    this.morphAnim = {
      from: 0,
      to: 1,
      startAt: performance.now() + delayMs,
      duration,
      flashTriggered: false
    };
    this.updateChipLabel();
  }

  setSection(sectionId) {
    if (!sectionId || this.activeSectionId === sectionId) return;
    this.activeSectionId = sectionId;
  }

  startInitialMorph(delayMs = 640) {
    if (prefersReducedMotion) return;
    this.heroPreferredKey = 'studio';
    this.uploadFormationPair('mark', 'studio');
    this.morph = 0;
    this.morphAnim = {
      from: 0,
      to: 1,
      startAt: performance.now() + delayMs,
      duration: 2850,
      flashTriggered: false
    };
    this.updateChipLabel();
  }

  replayMorph() {
    if (prefersReducedMotion) return;
    soundEngine.playPop();
    const target = this.activeSectionId === 'home'
      ? 'studio'
      : (SECTION_FORMATION_MAP[this.activeSectionId] || 'studio');
    const source = target === 'mark' ? 'studio' : 'mark';
    this.heroPreferredKey = 'studio';
    this.uploadFormationPair(source, target);
    this.morph = 0;
    this.flash = 0.55;
    this.flashAnim = { startAt: performance.now(), upDur: 120, downDur: 750, peak: 0.65 };
    this.morphAnim = {
      from: 0,
      to: 1,
      startAt: performance.now() + 240,
      duration: 2650,
      flashTriggered: false
    };
    this.updateChipLabel();
  }

  toggleMorph() {
    if (prefersReducedMotion) return;
    const next = this.toKey === 'studio' ? 'mark' : 'studio';
    this.heroPreferredKey = next;
    soundEngine.playTick(next === 'studio' ? 680 : 520, 0.032);
    this.morphToFormation(next, 2150, 0);
  }

  triggerFlash(peak = 0.85) {
    if (prefersReducedMotion) return;
    this.flashAnim = { startAt: performance.now(), upDur: 180, downDur: 950, peak };
  }

  updateChipLabel() {
    const label = document.querySelector('.morph-chip-label');
    if (!label) return;
    const currentName = FORMATION_LABELS[this.toKey] || 'W+ Crest';
    const altName = this.toKey === 'studio' ? 'Bars' : 'W+ Crest';
    label.textContent = `Morph · ${currentName} ↔ ${altName}`;
  }

  computeTargetLayout(worldW, worldH, isDesktop) {
    const heroTop = this.heroDocTop - window.scrollY;
    const heroCenterX = this.heroLeft + this.heroW * (isDesktop ? 0.74 : 0.5);
    const heroCenterY = isDesktop
      ? heroTop + this.heroH * 0.43
      : heroTop + 162;

    const ndcX = ((heroCenterX - this.stageLeft) / Math.max(1, this.w)) * 2 - 1;
    const ndcY = -(((heroCenterY - this.stageTop) / Math.max(1, this.h)) * 2 - 1);

    const scale = isDesktop
      ? Math.min(1.12, (0.58 * worldH) / 3.45, (0.38 * worldW) / 4.2)
      : Math.min((0.76 * worldW) / 4.2, (0.29 * worldH) / 3.45);

    const fadeOut = 1 - smoothstep(0.58, 0.96, this.scatter);
    return {
      posX: ndcX * (worldW / 2),
      posY: ndcY * (worldH / 2),
      scale,
      opacity: fadeOut
    };
  }

  stepAnimations(now) {
    if (this.morphAnim) {
      const a = this.morphAnim;
      if (now >= a.startAt) {
        const p = Math.min(1, (now - a.startAt) / a.duration);
        const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        this.morph = a.from + (a.to - a.from) * eased;
        if (!a.flashTriggered && p >= 0.82) {
          a.flashTriggered = true;
          this.triggerFlash(1.0);
        }
        if (p >= 1) {
          this.morph = a.to;
          this.morphAnim = null;
        }
      }
    }

    if (this.flashAnim) {
      const f = this.flashAnim;
      const elapsed = now - f.startAt;
      if (elapsed <= f.upDur) {
        const p = Math.max(0, elapsed / f.upDur);
        this.flash = f.peak * (1 - Math.pow(1 - p, 2));
      } else if (elapsed <= f.upDur + f.downDur) {
        const p = (elapsed - f.upDur) / f.downDur;
        this.flash = f.peak * (1 - (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2));
      } else {
        this.flash = 0;
        this.flashAnim = null;
      }
    }
  }

  renderFrame(dt) {
    this.time += dt;
    const damp = 1 - Math.exp(-3.2 * Math.max(dt, 0.016));
    const fastDamp = 1 - Math.exp(-6.5 * Math.max(dt, 0.016));

    // Direct 1:1 scroll-linked scatter (Lenis already smooths scrollY; no double-damping lag!)
    this.scatter = this.scatterTarget;
    const extraSpin = this.activeSectionId === 'experience' || this.activeSectionId === 'work'
      ? 0.24 * Math.sin(0.45 * this.time)
      : 0.14 * Math.sin(0.35 * this.time);
    const targetRotY = 0.35 * this.pointerX + extraSpin;
    const targetRotX = -0.16 * this.pointerY + Math.max(-0.18, Math.min(0.18, scrollVelocity * 0.008));
    this.rotY += (targetRotY - this.rotY) * damp;
    this.rotX += (targetRotX - this.rotX) * damp;
    this.hoverStrength += (this.hoverTarget - this.hoverStrength) * Math.min(1, dt * 8 + 0.08);

    const aspect = this.w / Math.max(1, this.h);
    const camZ = 10 - 4.2 * this.scatter;
    const worldH = 2 * 10 * Math.tan((35 * Math.PI) / 360);
    const worldW = worldH * aspect;
    const isDesktop = window.innerWidth >= 701;

    const layout = this.computeTargetLayout(worldW, worldH, isDesktop);
    if (!this.initializedTransform || prefersReducedMotion) {
      this.curPosX = layout.posX;
      this.curPosY = layout.posY;
      this.curScale = layout.scale;
      this.curOpacity = layout.opacity;
      this.initializedTransform = true;
    } else {
      const moveDamp = 1 - Math.exp(-5.0 * Math.max(dt, 0.016));
      this.curPosX += (layout.posX - this.curPosX) * moveDamp;
      this.curPosY += (layout.posY - this.curPosY) * moveDamp;
      this.curScale += (layout.scale - this.curScale) * moveDamp;
      this.curOpacity += (layout.opacity - this.curOpacity) * moveDamp;
    }

    if (this.isWebGL && this.gl) {
      const gl = this.gl;
      const dark = this.isDark();
      const pal = dark ? this.darkRgb : this.lightRgb;
      buildPerspectiveMatrix(this.projMat, 35, aspect, 0.1, 60);
      buildModelViewMatrix(this.mvMat, this.curPosX, this.curPosY, -camZ, this.rotX, this.rotY, this.curScale);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(this.program);

      const u = this.uniforms;
      gl.uniformMatrix4fv(u.uProj, false, this.projMat);
      gl.uniformMatrix4fv(u.uModelView, false, this.mvMat);
      gl.uniform1f(u.uTime, this.time);
      gl.uniform1f(u.uMorph, this.morph);
      gl.uniform1f(u.uScatter, this.scatter);
      gl.uniform1f(u.uFlash, this.flash);
      gl.uniform1f(u.uSize, this.pointSize);
      gl.uniform1f(u.uPixelRatio, this.dpr);
      gl.uniform1f(u.uOpacity, this.curOpacity);
      gl.uniform1f(u.uScrollDrift, this.scrollDrift);
      gl.uniform3fv(u.uGold, pal.primary);
      gl.uniform3fv(u.uGoldSoft, pal['gold-soft']);
      gl.uniform3fv(u.uHoverPos, this.hoverWorld);
      gl.uniform1f(u.uHoverStrength, this.hoverStrength);
      gl.uniform1f(u.uIsDark, dark ? 1.0 : 0.0);

      gl.drawArrays(gl.POINTS, 0, this.count);
      return;
    }

    // Canvas 2D graceful fallback
    if (this.ctx2d) {
      const ctx = this.ctx2d;
      const dark = this.isDark();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.w, this.h);
      ctx.globalAlpha = this.curOpacity;
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      const fFrom = this.data.formations[this.fromKey] || this.data.formations.studio;
      const fTo = this.data.formations[this.toKey] || this.data.formations.studio;
      const colB = dark ? fTo.colorsDark : fTo.colorsLight;
      const cx = this.w * 0.5 + (this.curPosX / (worldW / 2)) * (this.w * 0.5);
      const cy = this.h * 0.5 - (this.curPosY / (worldH / 2)) * (this.h * 0.5);
      const pxScale = (this.curScale / (worldH / 2)) * (this.h * 0.5);
      const step = 3;
      const e = this.morph;
      for (let i = 0; i < this.count; i += step) {
        const i3 = i * 3;
        const x = fFrom.positions[i3] + (fTo.positions[i3] - fFrom.positions[i3]) * e;
        const y = fFrom.positions[i3 + 1] + (fTo.positions[i3 + 1] - fFrom.positions[i3 + 1]) * e;
        const sx = cx + x * pxScale;
        const sy = cy - y * pxScale;
        const r = Math.round(colB[i3] * 255);
        const g = Math.round(colB[i3 + 1] * 255);
        const b = Math.round(colB[i3 + 2] * 255);
        ctx.fillStyle = `rgba(${r},${g},${b},0.82)`;
        ctx.fillRect(sx, sy, 1.8, 1.8);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
  }

  tick = (now) => {
    if (document.hidden) {
      this.raf = 0;
      return;
    }
    // Immediately sleep WebGL once scrolled past Hero so 100% GPU is free for Work -> Contact scroll!
    if (window.scrollY > this.heroH * 0.96) {
      this.scatter = 1;
      this.curOpacity = 0;
      if (this.isWebGL && this.gl) {
        this.gl.clearColor(0, 0, 0, 0);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT);
      }
      this.isSleeping = true;
      this.raf = 0;
      return;
    }
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    this.stepAnimations(now);
    this.renderFrame(dt);
    this.raf = requestAnimationFrame(this.tick);
  };
}

/* -------------------------------------------------------------------------- */
/*  Scroll-Scrubbed Fine Micro-Dust Assembly (01 / Work -> Contact)           */
/*  Crisp 1-2px monochrome + champagne-gold dust grains condensing on scroll  */
/* -------------------------------------------------------------------------- */
const STAR_DARK_PALETTE = ['#f4f4f6', '#c9a86a', '#e7d6b8', '#8a8a96'];
const STAR_LIGHT_PALETTE = ['#18181b', '#9a7332', '#52525b', '#a1a1aa'];

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function buildElementParticleCloud(el, seed) {
  const rand = createMulberry32(seed);
  const kind = el.getAttribute('data-b') || 'box';
  const isImg = kind === 'img';
  const isText = kind === 'h' || kind === 't';
  const isCard = el.classList.contains('project-card') || el.classList.contains('now-card') || el.classList.contains('principles') || el.classList.contains('booking-form') || el.classList.contains('booking-block');
  const isMobile = window.innerWidth < 700;
  const count = isImg
    ? (isMobile ? 120 : 240)
    : isCard
      ? (isMobile ? 100 : 190)
      : kind === 'h'
        ? (isMobile ? 76 : 140)
        : (isMobile ? 64 : 115);

  const buckets = [[], [], [], []];
  const lineBands = kind === 'h' ? 2 : 3;

  for (let i = 0; i < count; i++) {
    let nx;
    let ny;

    if (isImg) {
      // Images: 62% hairline frame perimeter + 38% fine interior dust grid
      if (i < count * 0.62) {
        const side = Math.floor(rand() * 4);
        const t = rand();
        const jitter = (rand() - 0.5) * 0.018;
        if (side === 0) { nx = t; ny = clamp01(jitter); }
        else if (side === 1) { nx = clamp01(1 + jitter); ny = t; }
        else if (side === 2) { nx = t; ny = clamp01(1 + jitter); }
        else { nx = clamp01(jitter); ny = t; }
      } else {
        const gridIdx = i - Math.floor(count * 0.62);
        const cols = isMobile ? 9 : 14;
        const rows = Math.max(4, Math.ceil((count * 0.38) / cols));
        const gx = (gridIdx % cols) + 0.2 + rand() * 0.6;
        const gy = (Math.floor(gridIdx / cols) % rows) + 0.2 + rand() * 0.6;
        nx = clamp01(gx / cols);
        ny = clamp01(gy / rows);
      }
    } else if (isText) {
      // Text & headings: fine micro-dust along crisp horizontal typographic baselines
      const band = i % lineBands;
      const bandCenter = (band + 0.5) / lineBands;
      nx = 0.01 + rand() * 0.96;
      ny = clamp01(bandCenter + (rand() - 0.5) * (0.30 / lineBands));
    } else {
      // Boxes / cards / filters: 68% crisp perimeter + 32% subtle interior grains
      if (i < count * 0.68) {
        const side = Math.floor(rand() * 4);
        const t = rand();
        const jitter = (rand() - 0.5) * 0.022;
        if (side === 0) { nx = t; ny = clamp01(jitter); }
        else if (side === 1) { nx = clamp01(1 + jitter); ny = t; }
        else if (side === 2) { nx = t; ny = clamp01(1 + jitter); }
        else { nx = clamp01(jitter); ny = t; }
      } else {
        nx = 0.04 + rand() * 0.92;
        ny = 0.06 + rand() * 0.88;
      }
    }

    // Disciplined outward vector from element center (tight architectural pull-in, zero messy confetti)
    let dx = (nx - 0.5) * 1.9 + (rand() - 0.5) * 0.85;
    let dy = (ny - 0.5) * 1.9 + (rand() - 0.5) * 0.85;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;

    // Editorial monochrome + champagne-gold balance
    const roll = rand();
    let colorIdx = 0;
    if (roll < 0.46) colorIdx = 0;      // monochrome ink / white
    else if (roll < 0.80) colorIdx = 1; // champagne gold
    else if (roll < 0.92) colorIdx = 2; // warm ivory-gold / charcoal
    else colorIdx = 3;                  // subtle silver

    buckets[colorIdx].push({
      nx,
      ny,
      dirX: dx,
      dirY: dy,
      spread: (isImg ? 32 : isText ? 18 : 26) + rand() * (isImg ? 68 : isText ? 40 : 58),
      curl: (rand() - 0.5) * 0.65,
      sz: 1.0 + rand() * 0.95, // strictly crisp 1.0px - 1.95px micro-dust
      stagger: rand() * 0.20
    });
  }
  return buckets;
}

class ReverseScatterAssembler {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.items = [];
    this.sparks = [];
    this.ambient = [];
    this.raf = 0;
    this.lastTime = 0;
    this.lastTrailAt = 0;

    this.resize();
    this.seedAmbientStars();
    window.addEventListener('resize', () => this.resize());

    if (!prefersReducedMotion) {
      this.bindPointerInteractions();
    }
  }

  isDark() {
    return root.dataset.theme === 'dark';
  }

  palette() {
    return this.isDark() ? STAR_DARK_PALETTE : STAR_LIGHT_PALETTE;
  }

  resize() {
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.cacheLayout();
  }

  cacheLayout() {
    const sy = window.scrollY;
    this.maxScroll = Math.max(0, document.documentElement.scrollHeight - this.h);
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      const r = it.el.getBoundingClientRect();
      it.docTop = r.top + sy;
      it.docLeft = r.left;
      it.width = r.width;
      it.height = r.height;
    }
  }

  seedAmbientStars() {
    this.ambient = [];
    const count = this.w < 700 ? 14 : 24;
    for (let i = 0; i < count; i++) {
      this.ambient.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        sz: 1.0 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.1,
        driftX: (Math.random() - 0.5) * 6,
        driftY: -3 - Math.random() * 6,
        colorIdx: Math.floor(Math.random() * STAR_DARK_PALETTE.length)
      });
    }
  }

  bindPointerInteractions() {
    if (isFinePointer) {
      window.addEventListener('pointermove', (e) => {
        const now = performance.now();
        if (now - this.lastTrailAt < 52) return;
        this.lastTrailAt = now;
        this.emitSpark(e.clientX + (Math.random() - 0.5) * 5, e.clientY + (Math.random() - 0.5) * 5, {
          vx: (Math.random() - 0.5) * 18,
          vy: -10 - Math.random() * 16,
          sz: 1.2 + Math.random() * 0.7,
          life: 0.42 + Math.random() * 0.25
        });
      }, { passive: true });
    }

    window.addEventListener('click', (e) => {
      if (e.target instanceof Element && e.target.closest('input, textarea, select, button, a')) return;
      this.emitBurst(e.clientX, e.clientY, 12);
    }, { passive: true });
  }

  emitSpark(x, y, opts = {}) {
    if (prefersReducedMotion || this.sparks.length > 220) return;
    this.sparks.push({
      x,
      y,
      vx: opts.vx ?? (Math.random() - 0.5) * 70,
      vy: opts.vy ?? (Math.random() - 0.5) * 70 - 14,
      sz: opts.sz ?? (1.2 + Math.random() * 0.9),
      colorIdx: opts.colorIdx ?? Math.floor(Math.random() * STAR_DARK_PALETTE.length),
      life: opts.life ?? (0.45 + Math.random() * 0.35),
      age: 0
    });
    this.ensureLoop();
  }

  emitBurst(x, y, count = 16) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = 38 + Math.random() * 105;
      this.emitSpark(x, y, {
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 10,
        sz: 1.3 + Math.random() * 0.9,
        colorIdx: i % STAR_DARK_PALETTE.length,
        life: 0.45 + Math.random() * 0.32
      });
    }
  }

  observeAll() {
    const heroEls = [...document.querySelectorAll('#home [data-b]')];
    const sectionEls = [...document.querySelectorAll('main .section [data-b]')];

    if (prefersReducedMotion) {
      [...heroEls, ...sectionEls].forEach((el) => el.classList.add('star-built'));
      return;
    }

    // Hero elements reveal crisply on load alongside the W+ Prism Crest
    heroEls.forEach((el, idx) => {
      setTimeout(() => el.classList.add('star-built'), 80 + idx * 70);
    });

    // Every element from 01 / Selected Work -> Contact gets a deterministic reverse-scatter particle cloud!
    const sy = window.scrollY;
    this.maxScroll = Math.max(0, document.documentElement.scrollHeight - this.h);
    this.items = sectionEls.map((el, idx) => {
      const r = el.getBoundingClientRect();
      const kind = el.getAttribute('data-b') || 'box';
      const item = {
        el,
        kind,
        docTop: r.top + sy,
        docLeft: r.left,
        width: r.width,
        height: r.height,
        particles: buildElementParticleCloud(el, 4109 + idx * 131),
        progress: 0,
        lastDomP: -1,
        wasBuilt: false,
        forceScatterUntil: 0
      };
      item.progress = this.computeTargetProgress(r.top, r.width, r.height, sy);
      item.wasBuilt = item.progress >= 0.96;
      this.applyDomState(item);
      return item;
    });

    // Recache after fonts/images settle or main height changes (e.g. FAQ accordion, filters)
    window.addEventListener('load', () => this.cacheLayout(), { once: true });
    document.fonts?.ready.then(() => this.cacheLayout());
    if (typeof ResizeObserver !== 'undefined') {
      const mainEl = document.getElementById('main');
      if (mainEl) {
        let roTimer = 0;
        new ResizeObserver(() => {
          clearTimeout(roTimer);
          roTimer = setTimeout(() => {
            this.cacheLayout();
            refreshScrollMetrics();
          }, 80);
        }).observe(mainEl);
      }
    }
    this.ensureLoop();
  }

  computeTargetProgress(rectTop, width, height, y) {
    if (width === 0 && height === 0) return 1;
    const vh = Math.max(1, this.h);
    const maxScroll = this.maxScroll || 0;
    const bottomBoost = maxScroll > 0 && y > maxScroll - 260
      ? clamp01((y - (maxScroll - 260)) / 220)
      : 0;

    const startY = vh * 1.04;
    const endY = vh * 0.56;
    const raw = (startY - rectTop) / Math.max(1, startY - endY);
    return clamp01(Math.max(raw, bottomBoost));
  }

  applyDomState(item) {
    const p = item.progress;
    if (p >= 0.96) {
      if (!item.wasBuilt || item.lastDomP < 0.96) {
        item.wasBuilt = true;
        item.lastDomP = 1;
        item.el.classList.add('star-built');
        item.el.style.removeProperty('--rev-op');
        item.el.style.removeProperty('--rev-scale');
        item.el.style.removeProperty('--rev-y');
        item.el.style.removeProperty('--gen-b');
        item.el.style.removeProperty('--gen-r');
      }
      return;
    }

    if (item.wasBuilt && p < 0.92) {
      item.wasBuilt = false;
      item.el.classList.remove('star-built');
    }

    if (!item.wasBuilt && Math.abs(p - item.lastDomP) > 0.004) {
      item.lastDomP = p;
      if (item.kind === 'img') {
        const genP = smoothstep(0.14, 0.94, p);
        const op = smoothstep(0.06, 0.24, p);
        const inv = 1 - genP;
        item.el.style.setProperty('--gen-b', `${((1 - genP) * 100).toFixed(2)}%`);
        item.el.style.setProperty('--rev-op', op.toFixed(3));
        item.el.style.setProperty('--rev-scale', (1 + inv * 0.02).toFixed(4));
        item.el.style.setProperty('--rev-y', `${(inv * 12).toFixed(1)}px`);
      } else if (item.kind === 'h' || item.kind === 't') {
        const genP = smoothstep(0.14, 0.94, p);
        const op = smoothstep(0.06, 0.24, p);
        const inv = 1 - genP;
        item.el.style.setProperty('--gen-r', `${((1 - genP) * 100).toFixed(2)}%`);
        item.el.style.setProperty('--rev-op', op.toFixed(3));
        item.el.style.setProperty('--rev-scale', '1');
        item.el.style.setProperty('--rev-y', `${(inv * 10).toFixed(1)}px`);
      } else {
        const domOp = smoothstep(0.32, 0.88, p);
        const inv = 1 - domOp;
        item.el.style.setProperty('--rev-op', domOp.toFixed(3));
        item.el.style.setProperty('--rev-scale', (1 + inv * 0.018).toFixed(4));
        item.el.style.setProperty('--rev-y', `${(inv * 16).toFixed(1)}px`);
      }
    }
  }

  finishImmediately(el) {
    const found = this.items.find((it) => it.el === el);
    if (found) {
      found.progress = 1;
      found.lastDomP = 1;
      found.wasBuilt = true;
    }
    el.classList.add('star-built');
    el.style.removeProperty('--rev-op');
    el.style.removeProperty('--rev-scale');
    el.style.removeProperty('--rev-y');
    el.style.removeProperty('--gen-b');
    el.style.removeProperty('--gen-r');
  }

  sweepVisible() {
    // Live scrub runs every RAF frame; this keeps external callers happy
    this.ensureLoop();
  }

  rebuildVisible() {
    if (prefersReducedMotion) return;
    const vh = window.innerHeight;
    const now = performance.now();
    this.items.forEach((item) => {
      const r = item.el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      if (r.top < vh * 1.02 && r.bottom > 10) {
        item.progress = 0;
        item.wasBuilt = false;
        item.el.classList.remove('star-built');
        item.forceScatterUntil = now + 220;
        this.applyDomState(item);
      }
    });
    this.ensureLoop();
  }

  ensureLoop() {
    if (!this.raf && !document.hidden) {
      this.lastTime = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  frame = (now) => {
    if (document.hidden) {
      this.raf = 0;
      return;
    }
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    const ctx = this.ctx;
    const dark = this.isDark();
    const cols = this.palette();
    const tSec = now * 0.001;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);

    // 1. Ultra-faint 1px architectural ambient dust specks
    for (let i = 0; i < this.ambient.length; i++) {
      const a = this.ambient[i];
      a.x = (a.x + a.driftX * dt + this.w) % this.w;
      a.y = (a.y + (a.driftY - scrollVelocity * 1.4) * dt + this.h) % this.h;
      const tw = 0.08 + 0.16 * (0.5 + 0.5 * Math.sin(tSec * a.speed + a.phase));
      ctx.globalAlpha = tw;
      ctx.fillStyle = cols[a.colorIdx % cols.length];
      ctx.fillRect(a.x, a.y, a.sz, a.sz);
    }

    // 2. Scroll-Scrubbed 1-2px Monochrome & Champagne-Gold Micro-Dust Assembly
    const damp = 1 - Math.exp(-16.0 * Math.max(dt, 0.016));
    const vh = this.h;
    const sy = window.scrollY;
    let anyMoving = false;

    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (item.width === 0 && item.height === 0) continue;
      const rectTop = item.docTop - sy;
      const rectBottom = rectTop + item.height;

      if (rectTop > vh + 240 && item.progress <= 0.002) continue;
      if (rectBottom < -180 && item.wasBuilt) continue;

      const targetP = now < item.forceScatterUntil
        ? 0.04
        : this.computeTargetProgress(rectTop, item.width, item.height, sy);
      if (item.forceScatterUntil > 0 && now < item.forceScatterUntil + 750) {
        item.progress += (targetP - item.progress) * damp;
        if (Math.abs(targetP - item.progress) < 0.004) {
          item.progress = targetP;
          item.forceScatterUntil = 0;
        }
        anyMoving = true;
      } else if (Math.abs(targetP - item.progress) > 0.001) {
        item.progress = targetP;
        anyMoving = true;
      }

      this.applyDomState(item);

      // Draw live scroll-scrubbed pic & text particle generation (batched fillRect -> <1ms/frame!)
      if (item.progress > 0.02 && item.progress < 0.96 && rectTop < vh + 180 && rectBottom > -160) {
        anyMoving = true;
        const buckets = item.particles;
        const pGlobal = item.progress;
        const rLeft = item.docLeft;
        const rWidth = item.width;
        const rHeight = item.height;

        if (item.kind === 'img') {
          // LIVE PIC GENERATOR: horizontal glowing scanline sweeps top -> bottom while
          // ungenerated micro-dust pixels below pull inward and snap straight into the scanline!
          const genP = smoothstep(0.14, 0.94, pGlobal);
          const genY = rectTop + genP * rHeight;
          const envIn = smoothstep(0.02, 0.16, pGlobal);
          const envOut = 1 - smoothstep(0.84, 0.96, pGlobal);
          const baseAlpha = envIn * envOut * (dark ? 0.86 : 0.72);
          if (baseAlpha <= 0.01) continue;

          if (genP > 0.01 && genP < 0.99 && genY > -8 && genY < this.h + 8) {
            // Razor-fine luminous champagne-gold & ivory printing scanline
            ctx.globalAlpha = baseAlpha * 0.85;
            ctx.fillStyle = cols[1];
            ctx.fillRect(rLeft, genY - 0.75, rWidth, 1.5);

            // Sizzling micro-sparks dancing along the active generation edge
            const edgeCount = Math.min(26, Math.max(10, Math.round(rWidth / 28)));
            ctx.globalAlpha = baseAlpha;
            ctx.fillStyle = cols[0];
            for (let e = 0; e < edgeCount; e++) {
              const ex = rLeft + ((e + 0.5) / edgeCount) * rWidth + Math.sin(tSec * 7 + e * 2.1) * 4;
              const ey = genY + Math.cos(tSec * 9 + e * 1.9) * 3.5;
              const esz = 1.6 + (e % 2) * 0.9;
              ctx.fillRect(ex, ey, esz, esz);
            }
          }

          ctx.globalAlpha = baseAlpha;
          for (let c = 0; c < buckets.length; c++) {
            const pts = buckets[c];
            if (!pts.length) continue;
            ctx.fillStyle = cols[c];
            for (let k = 0; k < pts.length; k++) {
              const pt = pts[k];
              if (pt.ny < genP - 0.04) continue; // Already printed cleanly into the photo above!
              const ahead = clamp01((pt.ny - genP) / 0.58);
              const s = Math.pow(ahead, 1.15) * (0.35 + (1 - pGlobal) * 0.85);
              const hx = rLeft + pt.nx * rWidth;
              const hy = rectTop + pt.ny * rHeight;
              const dist = s * pt.spread * 1.35;
              const ang = s * pt.curl;
              const cosA = Math.cos(ang);
              const sinA = Math.sin(ang);
              const dx = pt.dirX * cosA - pt.dirY * sinA;
              const dy = pt.dirX * sinA + pt.dirY * cosA;
              const x = hx + dx * dist;
              const y = hy + dy * dist + s * 16;
              if (x < -4 || x > this.w + 4 || y < -4 || y > this.h + 4) continue;
              const nearEdge = 1 - clamp01(Math.abs(pt.ny - genP) / 0.14);
              const sz = pt.sz * (0.95 + s * 0.55 + nearEdge * 0.65);
              ctx.fillRect(x, y, sz, sz);
            }
          }
        } else if (item.kind === 'h' || item.kind === 't') {
          // LIVE TEXT GENERATOR: crisp left-to-right micro-dust printing edge
          const genP = smoothstep(0.14, 0.94, pGlobal);
          const genX = rLeft + genP * rWidth;
          const envIn = smoothstep(0.02, 0.16, pGlobal);
          const envOut = 1 - smoothstep(0.84, 0.96, pGlobal);
          const baseAlpha = envIn * envOut * (dark ? 0.82 : 0.66);
          if (baseAlpha <= 0.01) continue;

          if (genP > 0.02 && genP < 0.98 && genX > -8 && genX < this.w + 8) {
            const edgeDots = Math.min(10, Math.max(4, Math.round(rHeight / 9)));
            ctx.globalAlpha = baseAlpha;
            ctx.fillStyle = cols[1];
            for (let e = 0; e < edgeDots; e++) {
              const ex = genX + Math.sin(tSec * 9 + e * 2.3) * 2.5;
              const ey = rectTop + ((e + 0.5) / edgeDots) * rHeight;
              ctx.fillRect(ex, ey, 2.0, 2.0);
            }
          }

          ctx.globalAlpha = baseAlpha;
          for (let c = 0; c < buckets.length; c++) {
            const pts = buckets[c];
            if (!pts.length) continue;
            ctx.fillStyle = cols[c];
            for (let k = 0; k < pts.length; k++) {
              const pt = pts[k];
              if (pt.nx < genP - 0.05) continue;
              const ahead = clamp01((pt.nx - genP) / 0.55);
              const s = Math.pow(ahead, 1.2) * (0.3 + (1 - pGlobal) * 0.85);
              const hx = rLeft + pt.nx * rWidth;
              const hy = rectTop + pt.ny * rHeight;
              const dist = s * pt.spread * 1.2;
              const x = hx + pt.dirX * dist;
              const y = hy + pt.dirY * dist + s * 10;
              if (x < -4 || x > this.w + 4 || y < -4 || y > this.h + 4) continue;
              const sz = pt.sz * (0.9 + s * 0.45);
              ctx.fillRect(x, y, sz, sz);
            }
          }
        } else {
          // BOXES / FORMS: radial micro-dust condensation
          const envIn = smoothstep(0.02, 0.22, pGlobal);
          const envOut = 1 - smoothstep(0.64, 0.92, pGlobal);
          const baseAlpha = envIn * envOut * (dark ? 0.78 : 0.62);
          if (baseAlpha <= 0.01) continue;

          ctx.globalAlpha = baseAlpha;
          for (let c = 0; c < buckets.length; c++) {
            const pts = buckets[c];
            if (!pts.length) continue;
            ctx.fillStyle = cols[c];
            for (let k = 0; k < pts.length; k++) {
              const pt = pts[k];
              const lp = clamp01((pGlobal - pt.stagger * 0.55) / (1 - pt.stagger * 0.55));
              const s = Math.pow(1 - lp, 1.5);
              const hx = rLeft + pt.nx * rWidth;
              const hy = rectTop + pt.ny * rHeight;
              const dist = s * pt.spread;
              const ang = s * pt.curl;
              const cosA = Math.cos(ang);
              const sinA = Math.sin(ang);
              const dx = pt.dirX * cosA - pt.dirY * sinA;
              const dy = pt.dirX * sinA + pt.dirY * cosA;
              const x = hx + dx * dist;
              const y = hy + dy * dist + s * 14;
              if (x < -4 || x > this.w + 4 || y < -4 || y > this.h + 4) continue;
              const sz = pt.sz * (0.9 + s * 0.45);
              ctx.fillRect(x, y, sz, sz);
            }
          }
        }
      }
    }

    // 3. Dainty interactive micro-dust sparks (pointer dust, click burst, lamp bulb burst)
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const spk = this.sparks[i];
      spk.age += dt;
      if (spk.age >= spk.life) {
        this.sparks.splice(i, 1);
        continue;
      }
      const lp = spk.age / spk.life;
      spk.vx *= Math.exp(-3.6 * dt);
      spk.vy = spk.vy * Math.exp(-3.0 * dt) - 12 * dt;
      spk.x += spk.vx * dt;
      spk.y += spk.vy * dt;
      const sz = spk.sz * (1 - lp * 0.35);
      ctx.globalAlpha = clamp01((1 - lp) * (dark ? 0.8 : 0.65));
      ctx.fillStyle = cols[spk.colorIdx % cols.length];
      ctx.fillRect(spk.x, spk.y, sz, sz);
    }

    ctx.globalAlpha = 1;

    // Auto-sleep when sitting still with no active particle assembly or sparks -> 0% idle CPU/GPU!
    if (anyMoving || this.sparks.length > 0 || Math.abs(scrollVelocity) > 0.25) {
      this.idleFrames = 0;
    } else {
      this.idleFrames = (this.idleFrames || 0) + 1;
    }
    if (this.idleFrames > 18) {
      this.raf = 0;
      return;
    }
    this.raf = requestAnimationFrame(this.frame);
  };
}

let heroSculpture = null;
let starBuilder = null;
const heroParticleCanvas = document.getElementById('hero-particles');
const starBuilderCanvas = document.getElementById('star-builder');
const particleStageFixed = document.getElementById('particle-stage-fixed');
const heroSectionEl = document.getElementById('home');
const introShutter = document.getElementById('intro-shutter');

function sweepVisibleReveals() {
  starBuilder?.sweepVisible();
}

function replayHeroMorph() {
  heroSculpture?.replayMorph();
  starBuilder?.rebuildVisible();
}

function bootExperience() {
  const heroTitleEl = document.querySelector('.hero-title');
  if (heroTitleEl && !prefersReducedMotion) {
    splitHeadingIntoChars(heroTitleEl);
  }

  if (heroParticleCanvas && particleStageFixed && heroSectionEl) {
    heroSculpture = new HeroParticleSculpture(heroParticleCanvas, particleStageFixed, heroSectionEl);
  }
  if (starBuilderCanvas) {
    starBuilder = new ReverseScatterAssembler(starBuilderCanvas);
  }

  const morphChip = document.getElementById('hero-morph-chip');
  morphChip?.addEventListener('click', () => heroSculpture?.toggleMorph());

  window.__portfolioBooted = true;

  // Snappy Architectural Intro Shutter (W+ 00 -> 100%)
  if (introShutter && !prefersReducedMotion) {
    const fill = introShutter.querySelector('.shutter-fill');
    const pct = introShutter.querySelector('.shutter-pct');
    const dur = 480;
    let start = null;
    let opened = false;

    const openShutter = () => {
      if (opened) return;
      opened = true;
      if (fill) fill.style.transform = 'scaleX(1)';
      if (pct) pct.textContent = '100%';
      introShutter.classList.add('is-open');
      document.body.classList.add('loaded');
      starBuilder?.observeAll();
      heroSculpture?.startInitialMorph(640);
      setTimeout(animateCounters, 200);
      setTimeout(() => introShutter.classList.add('is-done'), 700);
    };

    setTimeout(openShutter, 720);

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
    starBuilder?.observeAll();
    requestAnimationFrame(() => {
      document.body.classList.add('loaded');
      setTimeout(animateCounters, 220);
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
  illumGroups.forEach((group) => {
    const rect = group.el.getBoundingClientRect();
    if (rect.bottom < -40 || rect.top > vh + 40) return;
    const startY = vh * 0.9;
    const endY = vh * 0.34;
    const progress = Math.max(0, Math.min(1, (startY - rect.top) / (startY - endY)));
    if (group.lastP !== undefined && Math.abs(progress - group.lastP) < 0.005) return;
    group.lastP = progress;
    const total = group.words.length || 1;
    group.words.forEach((word, i) => {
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
  }).catch(() => { });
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
    replayHeroMorph();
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
    heroSculpture?.applyThemeColors();
    heroSculpture?.triggerFlash(0.75);
  };

  if (starBuilder && !prefersReducedMotion) {
    starBuilder.emitBurst(bulb.x, bulb.y + 4, 20);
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
  }).catch(() => { });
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

let lampRaf = 0;
function wakeLampPhysics() {
  if (prefersReducedMotion || !lampPullHit || !lampWidget || lampRaf) return;
  lastLampTime = performance.now();
  lampRaf = requestAnimationFrame(lampPhysicsLoop);
}

function tugLampAndToggle() {
  if (prefersReducedMotion) {
    toggleTheme(null, true);
    return;
  }
  const dir = Math.random() > 0.5 ? 1 : -1;
  lampState.vy = 420;
  lampState.vx = dir * 82;
  lampState.shadeVel += dir * 68;
  wakeLampPhysics();
  setTimeout(() => toggleTheme(null, true), 90);
}

let lastLampTime = performance.now();
function lampPhysicsLoop(now) {
  const dt = Math.min(0.04, Math.max(0.001, (now - lastLampTime) / 1000));
  lastLampTime = now;

  if (!lampState.dragging) {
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

    const shadeAcc = -lampState.shadeAngle * 42 - lampState.shadeVel * 2.8 + (lampState.x - lampState.restX) * 2.2;
    lampState.shadeVel += shadeAcc * dt;
    lampState.shadeAngle += lampState.shadeVel * dt;

    if (lampState.y < 76) {
      lampState.y = 76;
      lampState.vy = Math.abs(lampState.vy) * 0.35;
    }
    renderLampCord();

    const settled =
      Math.abs(lampState.x - lampState.restX) < 0.08 &&
      Math.abs(lampState.y - lampState.restY) < 0.08 &&
      Math.abs(lampState.vx) < 0.15 &&
      Math.abs(lampState.vy) < 0.15 &&
      Math.abs(lampState.shadeAngle) < 0.05 &&
      Math.abs(lampState.shadeVel) < 0.1;

    if (settled) {
      lampState.x = lampState.restX;
      lampState.y = lampState.restY;
      lampState.vx = 0;
      lampState.vy = 0;
      lampState.shadeAngle = 0;
      lampState.shadeVel = 0;
      renderLampCord();
      lampRaf = 0;
      return;
    }
  }
  lampRaf = requestAnimationFrame(lampPhysicsLoop);
}

if (lampPullHit && lampWidget && !prefersReducedMotion) {
  renderLampCord();

  lampPullHit.addEventListener('pointerenter', () => {
    if (!lampState.dragging) {
      lampState.vx += 42;
      lampState.vy += 30;
      lampState.shadeVel += 22;
      wakeLampPhysics();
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
      wakeLampPhysics();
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

function syncOverlayState() {
  const modalOpen = document.getElementById('project-modal')?.classList.contains('open');
  const paletteOpen = document.querySelector('.command-palette')?.classList.contains('open');
  const menuOpen = mobileMenu?.classList.contains('open');
  document.body.classList.toggle('sheet-open', Boolean(modalOpen || paletteOpen));
  setScrollLocked(Boolean(modalOpen || paletteOpen || menuOpen));
}

function closeMenu() {
  menuButton.classList.remove('open');
  mobileMenu.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  mobileMenu.setAttribute('aria-hidden', 'true');
  syncOverlayState();
}

menuButton.addEventListener('click', () => {
  const opening = !mobileMenu.classList.contains('open');
  menuButton.classList.toggle('open', opening);
  mobileMenu.classList.toggle('open', opening);
  menuButton.setAttribute('aria-expanded', String(opening));
  mobileMenu.setAttribute('aria-hidden', String(!opening));
  syncOverlayState();
});

mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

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

let currentActiveSection = null;
const rulerTicks = [...document.querySelectorAll('.ruler-tick')];
function setActiveSection(id) {
  if (currentActiveSection === id) return;
  currentActiveSection = id;
  let matched = null;
  navLinks.forEach((link) => {
    const isActive = link.hash === `#${id}`;
    link.classList.toggle('active', isActive);
    if (isActive) matched = link;
  });
  if (matched) moveNavIndicator(matched);
  rulerTicks.forEach((tick) => {
    tick.classList.toggle('active', tick.dataset.target === `#${id}`);
  });
  heroSculpture?.setSection(id);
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

let cachedMaxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
let cachedSectionTops = sections.map((sec) => ({ id: sec.id, top: sec.offsetTop }));
function refreshScrollMetrics() {
  cachedMaxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  cachedSectionTops = sections.map((sec) => ({ id: sec.id, top: sec.offsetTop }));
}
window.addEventListener('load', refreshScrollMetrics, { once: true });

function handleScrollUpdate() {
  const y = window.scrollY;
  const maxScroll = cachedMaxScroll;
  const ratio = maxScroll > 0 ? Math.min(Math.max(y / maxScroll, 0), 1) : 0;

  if (scrollProgress) {
    scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }
  if (backToTopBtn) {
    backToTopBtn.classList.toggle('visible', y > 420);
  }
  if (maxScroll > 0 && y >= maxScroll - 40) {
    setActiveSection('contact');
  } else if (y < 80) {
    setActiveSection('home');
  } else {
    const probeY = y + window.innerHeight * 0.42;
    for (let i = cachedSectionTops.length - 1; i >= 0; i--) {
      if (cachedSectionTops[i].top <= probeY) {
        setActiveSection(cachedSectionTops[i].id);
        break;
      }
    }
  }
  sweepVisibleReveals();
}

addEventListener('scroll', () => {
  scheduleScrollSync();
}, { passive: true });
addEventListener('resize', () => {
  refreshScrollMetrics();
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
  const barW = filterPill.offsetWidth;
  if (!barW) return;
  const left = Math.max(0, active.offsetLeft - 4);
  const right = Math.max(0, barW - (left + active.offsetWidth));
  filterPill.style.clipPath = `inset(0 ${right.toFixed(1)}px 0 ${left.toFixed(1)}px round 8px)`;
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
        starBuilder?.finishImmediately(card);
        card.querySelectorAll('[data-b]').forEach((child) => starBuilder?.finishImmediately(child));
        card.classList.add('star-built');
        card.style.animationDelay = `${Math.min(visible * 45, 220)}ms`;
        void card.offsetWidth;
        card.classList.add('filter-entering');
        visible += 1;
      }
    });

    rebalanceGrid();
    refreshScrollMetrics();
    starBuilder?.cacheLayout();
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
      if (surface.classList.contains('is-flipped')) return;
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
  syncOverlayState();
  soundEngine.playTick(720, 0.03);
  requestAnimationFrame(() => modal.querySelector('.modal-close').focus());
}

function closeProjectModal() {
  if (!modal.classList.contains('open')) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  syncOverlayState();
  modalReturnFocus?.focus();
}

document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    if (trigger.classList.contains('is-flipped')) return;
    openProjectModal(trigger.dataset.openModal);
  });
  if (trigger.getAttribute('role') === 'button') {
    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (trigger.classList.contains('is-flipped')) return;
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
  syncOverlayState();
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
  syncOverlayState();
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
  setTimeout(() => replayHeroMorph(), 120);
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

/* Global Keyboard Shortcuts & Secret Word Buffer */
let typedSecretBuffer = '';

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
    const prevBuffer = typedSecretBuffer;
    if (event.key.length === 1 && /[a-z0-9]/i.test(event.key)) {
      typedSecretBuffer = (typedSecretBuffer + key).slice(-6);
      soundEngine.playTick(540 + Math.random() * 240, 0.018);

      if (typedSecretBuffer === 'welmar') {
        typedSecretBuffer = '';
        soundEngine.playChime();
        replayHeroMorph();
        return;
      }
    }

    if (key === 'r' && !prevBuffer.endsWith('welma')) replayHeroMorph();
    else if (key === 'x') toggleXrayMode();
    else if (key === 'm' && !prevBuffer.endsWith('wel')) toggleSound();
    else if (key === 'g') toggleGravityPills();
  }
});

/* -------------------------------------------------------------------------- */
/*  Additional Interactive Engines (Sound, 3D Flip, Signature, Notes,         */
/*  Gravity Pills, Section Ruler, Brand Wave, Hero Blob)                      */
/* -------------------------------------------------------------------------- */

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
  if (typeof Swal === 'undefined') return Promise.resolve();
  return Swal.fire({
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
    await showBookingAlert('warning', 'A few details are missing', 'Please complete the required fields before sending your booking request.');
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
