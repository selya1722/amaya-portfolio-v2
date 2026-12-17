/**
 * AMAYA JAYASEKARA PORTFOLIO - ENGINE
 * 
 * Features:
 * 1. 300-Frame Canvas Sequence with Sub-Pixel LERP Smoothing & Natural Scrolling
 * 2. Progressive Preloading with Visual Buffer Progress
 * 3. In-Project Interactive Case Study Modals (SheSafe, AloeGuard, AuraSafe, TechFlow)
 * 4. Project Category Interactive Filtering
 * 5. Active ScrollSpy for 4 Navbar Tabs (Home, About, Projects, Contact)
 */

(() => {
  'use strict';

  // --- Configuration ---
  // --- Configuration ---
const TOTAL_FRAMES = 300;

// Optimize image sequence for mobile and reduced-motion devices
const MOBILE_FRAME_MODE = window.matchMedia(
  '(max-width: 768px), (pointer: coarse), (prefers-reduced-motion: reduce)'
).matches;

const FRAME_PREFIX = 'frames/ezgif-frame-';
const FRAME_EXT = '.jpg';

  // --- DOM Elements ---
  const canvas = document.getElementById('animation-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const scrollTrack = document.getElementById('home');
  const loader = document.getElementById('loader');
  const loaderBar = document.getElementById('loader-bar');
  const loaderPercent = document.getElementById('loader-percent');
  const loaderCount = document.getElementById('loader-count');
  const replayBtn = document.getElementById('replay-btn');
  const backTopBtn = document.getElementById('back-top-btn');
  const narrativePanels = document.querySelectorAll('.narrative-panel');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  const navLinks = document.querySelectorAll('.nav-link');

  // Case Study Modal Elements
  const modal = document.getElementById('case-study-modal');
  const modalBackdrop = modal ? modal.querySelector('.modal-backdrop') : null;
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalContentArea = document.getElementById('modal-content-area');
  const caseStudyBtns = document.querySelectorAll('.btn-case-study');

  // --- State Variables ---
  const images = new Array(TOTAL_FRAMES);
  let loadedCount = 0;
  let isReady = false;
  let targetFrame = 0;
  let currentFrame = 0;
  let lastDrawnIndex = -1;
  let trackTop = 0;
  let maxScroll = 1;
  let lastTime = 0;

  /**
   * Generates formatted frame path: frames/ezgif-frame-001.jpg
   */
  function getFramePath(index) {
    const numStr = String(index + 1).padStart(3, '0');
    return `${FRAME_PREFIX}${numStr}${FRAME_EXT}`;
  }

  /**
   * Pre-calculates scroll track dimensions to eliminate layout thrashing during scroll
   */
  function measureTrack() {
    if (!scrollTrack) return;
    const rect = scrollTrack.getBoundingClientRect();
    trackTop = rect.top + window.scrollY;
    maxScroll = Math.max(1, rect.height - window.innerHeight);
  }

  /**
   * Adjusts canvas dimensions for high-DPI (Retina) displays with high-fidelity smoothing
   */
 function resizeCanvas() {
  const dpr = Math.min(
    window.devicePixelRatio || 1,
    MOBILE_FRAME_MODE ? 1 : 2
  );

  const displayWidth = window.innerWidth;
  const displayHeight = window.innerHeight;

  const targetW = Math.floor(displayWidth * dpr);
  const targetH = Math.floor(displayHeight * dpr);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    lastDrawnIndex = -1;

    drawFrame(
      MOBILE_FRAME_MODE ? 0 : Math.round(currentFrame)
    );
  }
}

  /**
   * Fast canvas draw with object-fit cover math and fallback to nearest cached frame
   */
  function drawFrame(index) {
    const safeIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, index));
    let img = images[safeIndex];

    if (!img || !img.complete || img.naturalWidth === 0) {
      // Find nearest loaded frame as graceful fallback so playback never drops out
      for (let offset = 1; offset < 25; offset++) {
        const prev = safeIndex - offset;
        if (prev >= 0 && images[prev] && images[prev].complete && images[prev].naturalWidth > 0) {
          img = images[prev];
          break;
        }
        const next = safeIndex + offset;
        if (next < TOTAL_FRAMES && images[next] && images[next].complete && images[next].naturalWidth > 0) {
          img = images[next];
          break;
        }
      }
      if (!img || !img.complete || img.naturalWidth === 0) return;
    }

    const cWidth = canvas.width;
    const cHeight = canvas.height;
    const imgWidth = img.naturalWidth || 1920;
    const imgHeight = img.naturalHeight || 1080;

    const hRatio = cWidth / imgWidth;
    const vRatio = cHeight / imgHeight;
    const ratio = Math.max(hRatio, vRatio);

    const renderWidth = imgWidth * ratio;
    const renderHeight = imgHeight * ratio;
    const shiftX = (cWidth - renderWidth) * 0.5;
    const shiftY = (cHeight - renderHeight) * 0.5;

    ctx.drawImage(img, 0, 0, imgWidth, imgHeight, shiftX, shiftY, renderWidth, renderHeight);
    lastDrawnIndex = safeIndex;
  }

  /**
   * Preload 300 image frames asynchronously
   */
 function preloadImages() {
  let completed = 0;

  function checkProgress() {
    loadedCount = completed;

    const totalToLoad = MOBILE_FRAME_MODE ? 1 : TOTAL_FRAMES;
    const percent = Math.floor(
      (completed / totalToLoad) * 100
    );

    if (loaderBar) {
      loaderBar.style.width = `${percent}%`;
    }

    if (loaderPercent) {
      loaderPercent.textContent = `${percent}%`;
    }

    if (loaderCount) {
      loaderCount.textContent = MOBILE_FRAME_MODE
        ? 'MOBILE OPTIMIZED'
        : `${completed} / ${TOTAL_FRAMES} FRAMES`;
    }

    if (completed >= totalToLoad) {
      onAllLoaded();
    }
  }

  function onAllLoaded() {
    if (isReady) return;

    isReady = true;

    setTimeout(() => {
      if (loader) {
        loader.classList.add('hidden');
      }

      measureTrack();
      updateScrollTarget();

      drawFrame(
        MOBILE_FRAME_MODE ? 0 : Math.round(currentFrame)
      );
    }, 250);
  }

  // Load first image
  const firstImg = new Image();

  images[0] = firstImg;

  firstImg.onload = () => {
    completed++;

    drawFrame(0);

    if ('decode' in firstImg) {
      firstImg.decode().catch(() => {});
    }

    checkProgress();
  };

  firstImg.onerror = () => {
    completed++;

    if (MOBILE_FRAME_MODE) {
      if (loaderCount) {
        loaderCount.textContent =
          'CONTINUING WITHOUT ANIMATION';
      }
    }

    checkProgress();
  };

  firstImg.src = getFramePath(0);

  // Mobile: stop after loading one frame
  if (MOBILE_FRAME_MODE) {
    return;
  }

  // Desktop: load remaining 299 frames
  for (let i = 1; i < TOTAL_FRAMES; i++) {
    const img = new Image();

    images[i] = img;

    img.onload = () => {
      completed++;
      checkProgress();
    };

    img.onerror = () => {
      completed++;
      checkProgress();
    };

    img.src = getFramePath(i);
  }
}

    // Safety fallback so UI never stays stuck
    setTimeout(() => {
      if (!isReady && completed >= 30) {
        onAllLoaded();
      }
    }, 4500);

    // Load first frame immediately
    const firstImg = new Image();
    firstImg.src = getFramePath(0);
    images[0] = firstImg;
    firstImg.onload = () => {
      completed++;
      checkProgress();
      drawFrame(0);
      if ('decode' in firstImg) firstImg.decode().catch(() => {});
    };
    firstImg.onerror = () => {
      completed++;
      checkProgress();
    };

    // Load remaining frames in background
    for (let i = 1; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFramePath(i);
      images[i] = img;

      img.onload = () => {
        completed++;
        checkProgress();
        if ('decode' in img) img.decode().catch(() => {});
      };
      img.onerror = () => {
        completed++;
        checkProgress();
      };
    }
  }

  /**
   * Calculate Target Frame based on natural page scroll (zero layout thrashing)
   */
  function updateScrollTarget() {
    if (maxScroll <= 0) return;
    const currentScroll = Math.max(0, Math.min(maxScroll, window.scrollY - trackTop));
    const progress = currentScroll / maxScroll;
    targetFrame = progress * (TOTAL_FRAMES - 1);
  }

  /**
   * Sync narrative storytelling panels with natural scroll progress (state-guarded)
   */
  const dfHeroBrand = document.getElementById('df-hero-brand');

  function updateNarrativePanels(progress) {
    const safeProgress = Math.max(0, Math.min(1, progress));

    const ranges = [
      { start: 0.00, end: 0.22 },
      { start: 0.24, end: 0.48 },
      { start: 0.50, end: 0.74 },
      { start: 0.76, end: 0.98 }
    ];

    narrativePanels.forEach((panel, idx) => {
      const range = ranges[idx];
      const shouldBeActive = Boolean(range && safeProgress >= range.start && safeProgress <= range.end);
      if (panel.classList.contains('active') !== shouldBeActive) {
        if (shouldBeActive) {
          panel.classList.add('active');
        } else {
          panel.classList.remove('active');
        }
      }
    });

    if (dfHeroBrand) {
      if (safeProgress <= 0.22) {
        const factor = Math.max(0, 1 - (safeProgress / 0.22) * 1.3);
        dfHeroBrand.style.opacity = factor.toFixed(2);
        dfHeroBrand.style.transform = `translateX(-50%) translateY(${(safeProgress / 0.22 * 25).toFixed(1)}px)`;
      } else {
        dfHeroBrand.style.opacity = '0';
      }
    }
  }

  /**
   * Main RAF Render Loop with Delta-Time Normalized Sub-Pixel Smoothing
   */
 function tick(timestamp) {
  if (!lastTime) {
    lastTime = timestamp;
  }

  const dt = Math.min(
    (timestamp - lastTime) / 1000,
    0.1
  );

  lastTime = timestamp;

  const diff = targetFrame - currentFrame;

  if (Math.abs(diff) < 0.004) {
    currentFrame = targetFrame;
  } else {
    const decay = 1 - Math.exp(-7.2 * dt);
    currentFrame += diff * decay;
  }

  const frameToDraw = Math.round(currentFrame);

  // Only animate the image sequence on desktop
  if (
    !MOBILE_FRAME_MODE &&
    frameToDraw !== lastDrawnIndex
  ) {
    drawFrame(frameToDraw);
  }

  // Keep storytelling panels working on mobile
  const currentProgress =
    currentFrame / (TOTAL_FRAMES - 1);

  updateNarrativePanels(currentProgress);

  requestAnimationFrame(tick);
}

    // Delta-time normalized exponential smoothing for consistent feel across 60Hz - 240Hz
    const diff = targetFrame - currentFrame;
    if (Math.abs(diff) < 0.004) {
      currentFrame = targetFrame;
    } else {
      const decay = 1 - Math.exp(-7.2 * dt);
      currentFrame += diff * decay;
    }

    const frameToDraw = Math.round(currentFrame);

    if (frameToDraw !== lastDrawnIndex) {
      drawFrame(frameToDraw);
    }

    const currentProgress = currentFrame / (TOTAL_FRAMES - 1);
    updateNarrativePanels(currentProgress);

    requestAnimationFrame(tick);
  }

  // --- Scroll & Window Events ---
  window.addEventListener('scroll', updateScrollTarget, { passive: true });
  window.addEventListener('resize', () => {
    resizeCanvas();
    measureTrack();
    updateScrollTarget();
  }, { passive: true });

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  if (backTopBtn) {
    backTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- Project Category Filtering ---
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      projectCards.forEach(card => {
        const cat = card.dataset.category;
        if (filter === 'all' || cat === filter) {
          card.style.display = 'flex';
          card.style.opacity = '1';
        } else {
          card.style.display = 'none';
          card.style.opacity = '0';
        }
      });
    });
  });

// --- Active Nav ScrollSpy (Home, About, Experience, Projects, Contact) ---
  const sections = document.querySelectorAll('main#home, section#about, section#experience, section#projects, section#contact');

  function updateActiveNav() {
    const scrollPos = window.scrollY + 250;
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });

  // Immediately highlight clicked nav link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });
  // =========================================================================
  // CASE STUDY MODAL ENGINE (Inside-Project Case Studies)
  // =========================================================================

  const caseStudyData = {
    shesafe: {
      title: "SheSafe — Women's Safety App",
      badge: "UX CASE STUDY & USER PERSONAS",
      intro: "Designing an emergency response mobile application requires removing all cognitive friction under high panic and extreme stress.",
      content: `
        <div class="personas-grid">
          <div class="persona-card">
            <div class="persona-header">
              <img src="images/kavini.jpg" alt="Kavini Perera" class="persona-avatar">
              <div>
                <h4 class="persona-name">Kavini Perera</h4>
                <p class="persona-role">20 | University student, part-time tutor</p>
              </div>
            </div>
            <blockquote class="persona-quote">
              "I just want to press one button and know someone's coming to help."
            </blockquote>
            <div class="persona-section">
              <h5>Goals</h5>
              <ul class="bullet-list">
                <li>Stay safe during evening commutes after classes or tutoring.</li>
                <li>Get location-based help quickly with one-touch emergency triggering.</li>
                <li>Use a simple, no-confusion interface during stressful moments.</li>
              </ul>
            </div>
            <div class="persona-section">
              <h5>Pain Points</h5>
              <ul class="bullet-list warning-list">
                <li>Struggles with complex multi-tap UIs when under stress.</li>
                <li>Manual calling or texting feels too slow during panic.</li>
                <li>Needs immediate reassurance that trusted contacts and help are dispatched.</li>
              </ul>
            </div>
          </div>

          <div class="persona-card">
            <div class="persona-header">
              <img src="images/fernando.jpg" alt="Nadeesha Fernando" class="persona-avatar">
              <div>
                <h4 class="persona-name">Nadeesha Fernando</h4>
                <p class="persona-role">32 | Working mother, daily commuter</p>
              </div>
            </div>
            <blockquote class="persona-quote">
              "Balancing work, kids, and travel — safety needs to be effortless and reliable."
            </blockquote>
            <div class="persona-section">
              <h5>Goals</h5>
              <ul class="bullet-list">
                <li>Ensure safety during early morning and late-night commutes.</li>
                <li>Alert family automatically in emergency events.</li>
                <li>Access trusted safe locations in unfamiliar routes.</li>
              </ul>
            </div>
            <div class="persona-section">
              <h5>Pain Points</h5>
              <ul class="bullet-list warning-list">
                <li>Often travels alone early or late due to shift work.</li>
                <li>Worries about response delays in remote areas.</li>
                <li>Needs quick, voice-based or instant activation while driving.</li>
              </ul>
            </div>
          </div>
        </div>
        <div style="margin-top: 28px; text-align: center;">
          <a href="https://www.figma.com/proto/DvsvEEiWdriVvehnvKkaCW/SheSafe?page-id=0%3A1&node-id=1-2&p=f&viewport=20%2C263%2C0.11&t=8onp5Ljvgmelgd88-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=1%3A2" target="_blank" rel="noopener noreferrer" class="action-btn-primary">
            Explore Full Figma Prototype ↗
          </a>
        </div>
      `
    },

    aloe: {
      title: "AloeGuard — Smart Plant Health App",
      badge: "FIELD RESEARCH & EMPATHY MAPPING",
      intro: "Field-tested mobile diagnostics built to support Aloe Vera farmers in rural Kurunegala with zero network dependencies.",
      content: `
        <div class="field-stats-grid">
          <div class="stat-box glass-card">
            <span class="stat-large gradient-text">12+</span>
            <span class="stat-sub">Farmers Interviewed</span>
          </div>
          <div class="stat-box glass-card">
            <span class="stat-large gradient-text">6</span>
            <span class="stat-sub">Agricultural Regions</span>
          </div>
          <div class="stat-box glass-card">
            <span class="stat-large gradient-text">120+</span>
            <span class="stat-sub">Survey Responses</span>
          </div>
        </div>

        <div class="empathy-grid">
          <div class="empathy-card">
            <span class="empathy-tag">THINK & FEEL</span>
            <ul class="bullet-list">
              <li>Worries about losing seasonal crop yield and family income.</li>
              <li>Wants reliable guidance, not confusing agricultural jargon.</li>
              <li>Feels anxious when plant rot spreads rapidly without warning.</li>
            </ul>
          </div>

          <div class="empathy-card">
            <span class="empathy-tag">SEE</span>
            <ul class="bullet-list">
              <li>Other smallholders using simple paper notes and manual tools.</li>
              <li>Extension officers who sometimes arrive too late for early intervention.</li>
              <li>Visual photos of damaged aloe leaf tips and fungus spots.</li>
            </ul>
          </div>

          <div class="empathy-card">
            <span class="empathy-tag">SAY & DO</span>
            <ul class="bullet-list">
              <li>Asks neighbours and agricultural officers for advice.</li>
              <li>Searches for symptoms online when mobile connectivity allows.</li>
              <li>Takes photos and saves them directly to smartphone gallery.</li>
            </ul>
          </div>

          <div class="empathy-card">
            <span class="empathy-tag">PAINS & GAINS</span>
            <ul class="bullet-list">
              <li><strong>Pain:</strong> Unreliable diagnoses and weak network coverage in fields.</li>
              <li><strong>Gain:</strong> High confidence with offline-first step-by-step remedies.</li>
            </ul>
          </div>
        </div>
        <div style="margin-top: 28px; text-align: center;">
          <a href="https://www.figma.com/proto/aDSIPkAOJQBAu19wGI097h/AloeGuard?page-id=0%3A1&node-id=32-51&p=f&viewport=119%2C-3%2C0.19&t=tBlcApV47mrdjcQI-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=32%3A51" target="_blank" rel="noopener noreferrer" class="action-btn-primary">
            Explore Full Figma Prototype ↗
          </a>
        </div>
      `
    },

    aurasafe: {
      title: "AuraSafe — Women's Safety with Smart Ring Integration",
      badge: "1ST PLACE VICTORY JOURNEY // ARTEMIA 1.0 (2025)",
      intro: "How our team transformed an emergency concept into a championship-winning wearable & mobile ecosystem at University of Sri Jayewardenepura.",
      content: `
        <div class="timeline-steps-grid">
          <div class="timeline-card">
            <div class="step-num gradient-text">01</div>
            <img src="images/art1.jpeg" alt="Ideation" class="step-img">
            <h4>Ideation & Brainstorming</h4>
            <p>Crafting a design concept addressing women's safety in Sri Lanka through user journeys and UI screen flows.</p>
            <a href="https://drive.google.com/file/d/10Jjde5mq1fGtWr05hW3maAJrEfUgW5Li/view?usp=sharing" target="_blank" rel="noopener noreferrer" class="step-btn">Watch Video →</a>
          </div>

          <div class="timeline-card">
            <div class="step-num gradient-text">02</div>
            <img src="images/art02.png" alt="Wireframes" class="step-img">
            <h4>Wireframes & User Flows</h4>
            <p>Mapping empathetic user flows, user personas, and iterative wireframes for seamless interaction.</p>
            <a href="https://www.figma.com/design/rDpoYLiyumW57abNtUzfch/Team-Valkyries?node-id=0-1&t=w7BeLAMUy0g0Xyce-1" target="_blank" rel="noopener noreferrer" class="step-btn">View Figma Design →</a>
          </div>

          <div class="timeline-card">
            <div class="step-num gradient-text">03</div>
            <img src="images/auracover.png" alt="UI Prototype" class="step-img">
            <h4>UI Design & Prototype</h4>
            <p>Building high-fidelity UI screens and interactive clickable prototypes with focus on usability and aesthetics.</p>
            <a href="https://drive.google.com/drive/folders/16r3xfVhaDDUnrObt-lzNXKwb0G19TZrg?usp=drive_link" target="_blank" rel="noopener noreferrer" class="step-btn">View Prototype Files →</a>
          </div>

          <div class="timeline-card">
            <div class="step-num gradient-text">04</div>
            <img src="images/art3.png" alt="Presentation Day" class="step-img">
            <h4>Presentation Day</h4>
            <p>Pitching the prototype, defending the UX decisions, and answering judge questions on technical feasibility.</p>
            <a href="https://docs.google.com/presentation/d/11Rq89KOcaC7DY6ABPlRbTl3W7ESNxXFIoxAJbNwt1Ig/edit?usp=sharing" target="_blank" rel="noopener noreferrer" class="step-btn">Watch Slides →</a>
          </div>

          <div class="timeline-card trophy-card">
            <div class="step-num gradient-text">🏆 05</div>
            <img src="images/my4.jpg" alt="Victory Moment" class="step-img">
            <h4>Championship Victory</h4>
            <p>Awarded 1st Place at Artemia 1.0 Designathon 2025! A landmark validation of design thinking and perseverance.</p>
          </div>
        </div>
        <div style="margin-top: 28px; text-align: center;">
          <a href="https://www.figma.com/proto/rDpoYLiyumW57abNtUzfch/Team-Valkyries?page-id=0%3A1&node-id=95-1392&p=f&viewport=116%2C240%2C0.04&t=3Tdf1d18TEvQttC4-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=95%3A1392" target="_blank" rel="noopener noreferrer" class="action-btn-primary">
            Explore Interactive Prototype ↗
          </a>
        </div>
      `
    },

    tfs: {
      title: "TechFlow Solutions — Business Performance Dashboard",
      badge: "EXECUTIVE DASHBOARD & KPI UX",
      intro: "Enterprise analytics interface crafted for rapid decision-making through hierarchical data visualization.",
      content: `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-top: 20px;">
          <div class="glass-card" style="padding: 24px;">
            <h4 style="color: #fff; font-size: 1.1rem; margin-bottom: 8px;">Design Objectives</h4>
            <p style="color: var(--text-muted); font-size: 0.92rem; line-height: 1.6;">
              Minimize visual clutter while aggregating multi-channel business metrics into glanceable KPI cards and interactive charts.
            </p>
          </div>
          <div class="glass-card" style="padding: 24px;">
            <h4 style="color: #fff; font-size: 1.1rem; margin-bottom: 8px;">Key Deliverables</h4>
            <p style="color: var(--text-muted); font-size: 0.92rem; line-height: 1.6;">
              Comprehensive component library, responsive desktop dashboard layouts, visual hierarchy tokens, and micro-interaction states.
            </p>
          </div>
        </div>
        <div style="margin-top: 28px; text-align: center;">
          <a href="https://www.figma.com/proto/vWWKyOBgQSLoOw2IqyZQO3/TFS-dashboard--my-first-?page-id=0%3A1&node-id=21-83&p=f&viewport=420%2C201%2C0.1&t=ccxKPmSJQZ3JmLde-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=21%3A83" target="_blank" rel="noopener noreferrer" class="action-btn-primary">
            Explore Full Figma Prototype ↗
          </a>
        </div>
      `
    },
   petcare: {
      title: "PawCare: Smart Pet Health & Care Management",
      badge: "MOBILE UI/UX CASE STUDY",
      intro: "A user-centered mobile app concept designed in Figma to help pet owners track daily routines, health records, and upcoming vet care in one calm, organized space.",
      content: `
        <div class="cs-hero-split">
          <div>
            <p class="modal-intro-text">
              Designed with a warm, approachable visual language so pet owners can quickly check care schedules, sign in effortlessly, and stay on top of their pets' well-being.
            </p>
            <div class="cs-cta-row">
              <a href="https://www.figma.com/design/Xea2cU1UnkKPcN6uCPkqTL/Amaya-141034---concept-app?node-id=225-248&t=HBE9uOFg9YStsDJt-1" target="_blank" rel="noopener noreferrer" class="action-btn-primary">
                View Figma Design ↗
              </a>
              <a href="https://www.behance.net/amayajayasekara" target="_blank" rel="noopener noreferrer" class="action-btn-secondary">
                Behance Profile ↗
              </a>
            </div>
          </div>
          <img src="images/petcare.png" alt="PawCare App Hero Showcase" class="cs-hero-img">
        </div>

        <div class="cs-block cs-two-col">
          <div>
            <h4 class="gradient-text">The Problem</h4>
            <p class="modal-intro-text">
              Pet owners often manage feeding times, vaccinations, and health notes across scattered reminders or paper records, making it easy to miss important routines.
            </p>
          </div>
          <div>
            <h4 class="gradient-text">The Solution</h4>
            <p class="modal-intro-text">
              PawCare brings pet profiles, daily care habits, and wellness reminders into a clean mobile interface with calming sage-green tones and clear visual hierarchy.
            </p>
          </div>
        </div>

        <div class="cs-block cs-two-col">
          <div>
            <h4 class="gradient-text">My Role</h4>
            <p class="modal-intro-text">UI/UX Designer &amp; Concept Creator</p>
          </div>
          <div>
            <h4 class="gradient-text">Tools Used</h4>
            <div class="cs-tools-row">
              <span class="tag-pill">Figma</span>
              <span class="tag-pill">Prototyping</span>
              <span class="tag-pill">UI System</span>
            </div>
          </div>
        </div>

        <div class="cs-block">
          <h4 class="gradient-text" style="text-align:center;">Project Goals</h4>
          <div class="cs-goals-grid">
            <div class="cs-goal-card">
              <h5 class="gradient-text">Effortless Onboarding</h5>
              <p>Create a welcoming, low-friction sign-in experience tailored to pet lovers.</p>
            </div>
            <div class="cs-goal-card">
              <h5 class="gradient-text">Daily Care Clarity</h5>
              <p>Keep feeding, grooming, and health status scannable at a single glance.</p>
            </div>
            <div class="cs-goal-card">
              <h5 class="gradient-text">Friendly Visual Tone</h5>
              <p>Pair soft natural greens and pet visuals with clean, readable typography.</p>
            </div>
          </div>
        </div>

        <div class="cs-block">
          <h4 class="gradient-text" style="text-align:center;">User Persona</h4>
          <div class="cs-persona-box" id="petcare-persona-box">
            <div class="cs-persona-controls">
              <span class="chronicle-counter" id="petcare-persona-counter">PERSONA 1 / 2</span>
              <div class="quest-nav-group">
                <button type="button" class="quest-nav-btn" id="cs-prev-persona" aria-label="Previous persona">←</button>
                <button type="button" class="quest-nav-btn" id="cs-next-persona" aria-label="Next persona">→</button>
              </div>
            </div>
            <div id="petcare-persona-display"></div>
          </div>
        </div>

        <div class="cs-block">
          <h4 class="gradient-text" style="text-align:center;">UI Screens</h4>
          <p class="modal-intro-text" style="text-align:center; max-width:640px; margin:0 auto;">
            Key mobile screens highlighting welcoming onboarding, clear action hierarchy, and a calming pet-care palette.
          </p>
          <div class="cs-screens-grid">
            <!-- Swap src paths below with your individual exported Figma frames -->
            <div class="cs-screen-card">
              <img src="images/petcare.png" alt="PawCare Welcome & Sign In Screen">
              <p class="cs-screen-caption">Welcome &amp; Sign In Flow</p>
            </div>
            <div class="cs-screen-card">
              <img src="images/petcare.png" alt="PawCare Pet Health Overview">
              <p class="cs-screen-caption">Pet Profile &amp; Care Summary</p>
            </div>
            <div class="cs-screen-card">
              <img src="images/petcare.png" alt="PawCare Routine Reminders">
              <p class="cs-screen-caption">Routines &amp; Reminders</p>
            </div>
          </div>
        </div>

        <div class="cs-block" style="text-align:center;">
          <h4 class="gradient-text">Let's Collaborate 💕</h4>
          <p class="modal-intro-text" style="max-width:480px; margin:0 auto 18px;">
            Want to discuss this concept app or collaborate on a UI/UX project?
          </p>
          <a href="#contact" class="action-btn-primary" onclick="document.getElementById('modal-close-btn').click()">Get in Touch</a>
        </div>
      `
    }
  };

  function openCaseStudy(studyKey) {
    const data = caseStudyData[studyKey];
    if (!data || !modal || !modalContentArea) return;

    modalContentArea.innerHTML = `
      <div class="modal-header-meta">
        <span class="pill-badge">${data.badge}</span>
        <h3 class="modal-project-title">${data.title}</h3>
        <p class="modal-intro-text">${data.intro}</p>
      </div>
      ${data.content}
    `;

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeCaseStudy() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  caseStudyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const studyKey = btn.dataset.study;
      if (studyKey) openCaseStudy(studyKey);
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeCaseStudy);
  }
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', closeCaseStudy);
  }

  // =========================================================================
  // 3D FANTASY MAP & LOGO REVEAL ENGINE
  // =========================================================================

  const achieveModal = document.getElementById('achievement-modal');
  const achieveModalBackdrop = achieveModal ? achieveModal.querySelector('.modal-backdrop') : null;
  const achieveCloseBtn = document.getElementById('achieve-close-btn');
  const achieveContentArea = document.getElementById('achieve-content-area');
  const achievementCards = document.querySelectorAll('.clickable-achievement');

  const fantasyQuests = {
    artemia: {
      mapTitle: "Journey of AuraSafe",
      mapSubtitle: "Five chapters. One extraordinary victory.",
      mapEyebrow: "REALM OF ARTEMIA · 2025",
      detailBrand: "ARTEMIA 1.0",
      mapPositions: [
        { left: '16%', top: '78%' }, { left: '27%', top: '43%' },
        { left: '63%', top: '53%' }, { left: '53%', top: '25%' },
        { left: '83%', top: '13%' }
      ],
      realmTag: "REALM OF ARTEMIA 1.0 // DESIGNATHON SAGA",
      title: "✦ The Quest of AuraSafe: 3D Fantasy Map ✦",
      subtitle: "Ascend through the 5 magical waypoints from the spark of ideation to claiming the 1st Place Champions Crown at University of Sri Jayewardenepura (2025).",
      svgPathD: "M 65 350 Q 110 310, 160 270 T 280 210 Q 220 150, 185 130 T 350 50",
      waypoints: [
        {
          id: 0,
          left: "15%",
          top: "80%",
          icon: "💡",
          tag: "01. Genesis",
          phase: "PHASE I: THE SPARK",
          title: "Ideation & Problem Discovery",
          lore: "The quest ignited with a vital mission: protecting women across Sri Lanka. Our squad brainstormed empathetic user journeys and innovative emergency interaction models.",
          image: "images/art1.jpeg",
          actionHtml: '<a href="https://drive.google.com/file/d/10Jjde5mq1fGtWr05hW3maAJrEfUgW5Li/view?usp=sharing" target="_blank" rel="noopener noreferrer" class="action-btn-primary">Watch Ideation Video ↗</a>'
        },
        {
          id: 1,
          left: "36%",
          top: "62%",
          icon: "📐",
          tag: "02. Wireframes",
          phase: "PHASE II: EMPATHY FORGE",
          title: "Wireframes, Flows & Personas",
          lore: "Venturing deeper into user psychology under panic. We mapped seamless flows and sketched low-cognitive-load wireframes so help is never more than a gesture away.",
          image: "images/art02.png",
          actionHtml: '<a href="https://www.figma.com/design/rDpoYLiyumW57abNtUzfch/Team-Valkyries?node-id=0-1&t=w7BeLAMUy0g0Xyce-1" target="_blank" rel="noopener noreferrer" class="action-btn-primary">View Figma Design Canvas ↗</a>'
        },
        {
          id: 2,
          left: "64%",
          top: "48%",
          icon: "💍",
          tag: "03. Prototype",
          phase: "PHASE III: THE WEARABLE FORGE",
          title: "UI Design & Smart Ring Sync",
          lore: "Forged high-fidelity UI screens synchronized with an innovative wearable Smart Ring panic trigger, giving users discreet protection wherever they walk.",
          image: "images/auracover.png",
          actionHtml: '<a href="https://drive.google.com/drive/folders/16r3xfVhaDDUnrObt-lzNXKwb0G19TZrg?usp=drive_link" target="_blank" rel="noopener noreferrer" class="action-btn-primary">Explore Prototype Files ↗</a>'
        },
        {
          id: 3,
          left: "42%",
          top: "30%",
          icon: "⚔️",
          tag: "04. The Pitch",
          phase: "PHASE IV: JUDGES ARENA",
          title: "Presentation Day & Defense",
          lore: "Stepped onto the presentation stage before industry judges and academia. Defended our UX methodology, technical feasibility, and human impact.",
          image: "images/art3.png",
          actionHtml: '<a href="https://docs.google.com/presentation/d/11Rq89KOcaC7DY6ABPlRbTl3W7ESNxXFIoxAJbNwt1Ig/edit?usp=sharing" target="_blank" rel="noopener noreferrer" class="action-btn-primary">View Pitch Slide Deck ↗</a>'
        },
        {
          id: 4,
          left: "80%",
          top: "12%",
          icon: "👑",
          tag: "05. Victory Crown",
          phase: "PHASE V: GRAND VICTORY",
          title: "Crown of Champions: 1st Place",
          lore: "Crowned 1st Place Champions of Artemia 1.0 Designathon (2025)! Hard work, sleepless nights, and relentless design passion culminated in trophy glory and LKR 30,000 award.",
          image: "images/my4.jpg",
          actionHtml: '<span class="pill-badge" style="background: rgba(245, 158, 11, 0.2); border-color: #f59e0b; color: #f59e0b;">🏆 1ST PLACE CHAMPIONS // USJ 2025</span>'
        }
      ]
    },

    microsoft: {
      mapTitle: "Microsoft Champs Expedition",
      mapSubtitle: "Three chapters. One unforgettable Azure & AI adventure.",
      mapEyebrow: "REALM OF AZURE & VISION AI · JUNE 2025",
      detailBrand: "MICROSOFT CHAMPS · JUNE 2025",
      mapPositions: [
        { left: '27%', top: '43%' }, { left: '63%', top: '53%' },
        { left: '83%', top: '13%' }
      ],
      realmTag: "REALM OF AZURE & VISION AI // JUNE 2025",
      title: "✦ Microsoft Champs Expedition: 3D Quest Map ✦",
      subtitle: "Explore the journey at Microsoft Sri Lanka HQ, building intelligent image classification systems and winning the Microsoft Champs Quiz.",
      svgPathD: "M 90 330 Q 180 260, 220 210 T 350 90",
      waypoints: [
        {
          id: 0,
          left: "20%",
          top: "76%",
          icon: "🌐",
          tag: "01. Arrival",
          phase: "PHASE I: CITADEL ARRIVAL",
          title: "Representing at Microsoft Sri Lanka",
          lore: "Arrived at Microsoft Sri Lanka HQ as an official participant for Microsoft Champs June 2025. Trained machine learning vision models with Azure Custom Vision.",
          image: "images/achievements/2mq.jpg",
          actionHtml: '<span class="pill-badge">Azure Custom Vision & Cloud AI</span>'
        },
        {
          id: 1,
          left: "50%",
          top: "48%",
          icon: "⚡",
          tag: "02. Azure Arena",
          phase: "PHASE II: DEEP DIVE SESSION",
          title: "Official Tech Session & Cloud Learning",
          lore: "Immersed in deep architectural sessions, exploring Microsoft's enterprise AI suite, networking with passionate developers, and gaining insights for the future.",
          image: "images/achievements/3mq.jpg",
          actionHtml: '<span class="pill-badge">AI Architecture & Community</span>'
        },
        {
          id: 2,
          left: "80%",
          top: "20%",
          icon: "🎁",
          tag: "03. Quiz Reward",
          phase: "PHASE III: VICTORY TOKEN",
          title: "Champs Quiz Arena Winner",
          lore: "Emerged victorious in the Microsoft Champs Quiz 2025! Awarded the official Microsoft recognition token and celebratory gift.",
          image: "images/achievements/1mq.jpg",
          actionHtml: '<span class="pill-badge" style="background: rgba(16, 185, 129, 0.2); border-color: #10b981; color: #10b981;">🏆 Champs Quiz Winner June 2025</span>'
        }
      ]
    }
  };

  let currentQuestKey = null;
  let activeWaypointIdx = 0;

  function renderFantasyMap(questKey) {
    // Artemia uses the new full-screen Royal Journey experience.
    // Other achievement journeys retain their existing presentation.
    if (questKey === 'artemia' || questKey === 'microsoft') {
      renderRoyalJourneyMap(questKey);
      return;
    }

    const quest = fantasyQuests[questKey];
    if (!quest || !achieveContentArea) return;

    currentQuestKey = questKey;
    activeWaypointIdx = 0;

    let waypointsHtml = '';
    quest.waypoints.forEach((wp, idx) => {
      waypointsHtml += `
        <div class="waypoint-node ${idx === 0 ? 'active' : ''}" data-idx="${idx}" style="left: ${wp.left}; top: ${wp.top};" title="${wp.title}">
          <div class="node-pedestal"></div>
          <span class="node-crystal">${wp.icon}</span>
          <span class="node-tag">${wp.tag}</span>
        </div>
      `;
    });

    achieveContentArea.innerHTML = `
      <div class="achieve-modal-header">
        <span class="fantasy-realm-tag">${quest.realmTag}</span>
        <h3 class="fantasy-quest-title gradient-text">${quest.title}</h3>
        <p class="fantasy-quest-subtitle">${quest.subtitle}</p>
      </div>

      <div class="fantasy-quest-layout">
        <!-- 3D Interactive Map Stage -->
        <div class="fantasy-map-viewport" id="fantasy-map-viewport">
          <div class="fantasy-stardust"></div>
          
          <div class="fantasy-3d-board" id="fantasy-3d-board">
            <!-- SVG Winding Energy Trail -->
            <svg class="fantasy-path-svg" viewBox="0 0 440 440">
              <defs>
                <linearGradient id="trailGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#ec4899" />
                  <stop offset="50%" stop-color="#a855f7" />
                  <stop offset="100%" stop-color="#3b82f6" />
                </linearGradient>
              </defs>
              <path class="energy-trail-glow" d="${quest.svgPathD}" />
            </svg>

            <!-- 3D Waypoint Pedestals -->
            ${waypointsHtml}
          </div>
        </div>

        <!-- Active Waypoint Chronicle Card -->
        <div class="quest-chronicle-card glass-card" id="quest-chronicle-card">
          <!-- Injected dynamically -->
        </div>
      </div>
    `;

    updateActiveChronicleCard();
    setupFantasyMapInteractions();
  }

  function updateActiveChronicleCard() {
    const quest = fantasyQuests[currentQuestKey];
    if (!quest) return;
    const wp = quest.waypoints[activeWaypointIdx];
    const chronicleCard = document.getElementById('quest-chronicle-card');
    if (!chronicleCard || !wp) return;

    chronicleCard.innerHTML = `
      <div class="chronicle-badge-row">
        <span class="chronicle-step-badge">${wp.phase}</span>
        <span class="chronicle-counter">MILESTONE ${activeWaypointIdx + 1} OF ${quest.waypoints.length}</span>
      </div>

      <div class="chronicle-media-box">
        <img src="${wp.image}" alt="${wp.title}" class="chronicle-media">
      </div>

      <h4 class="chronicle-title">${wp.title}</h4>
      <p class="chronicle-lore">${wp.lore}</p>

      <div class="chronicle-actions-row">
        ${wp.actionHtml}
        <div class="quest-nav-group">
          <button class="quest-nav-btn" id="quest-prev-btn" title="Previous Milestone">←</button>
          <button class="quest-nav-btn" id="quest-next-btn" title="Next Milestone">→</button>
        </div>
      </div>
    `;

    // Wire Prev / Next buttons
    const prevBtn = document.getElementById('quest-prev-btn');
    const nextBtn = document.getElementById('quest-next-btn');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (activeWaypointIdx > 0) {
          selectWaypoint(activeWaypointIdx - 1);
        } else {
          selectWaypoint(quest.waypoints.length - 1);
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (activeWaypointIdx < quest.waypoints.length - 1) {
          selectWaypoint(activeWaypointIdx + 1);
        } else {
          selectWaypoint(0);
        }
      });
    }
  }

  function selectWaypoint(index) {
    const quest = fantasyQuests[currentQuestKey];
    if (!quest || index < 0 || index >= quest.waypoints.length) return;

    activeWaypointIdx = index;

    // Update node active states
    const nodes = document.querySelectorAll('.waypoint-node');
    nodes.forEach(node => {
      if (parseInt(node.dataset.idx) === index) {
        node.classList.add('active');
      } else {
        node.classList.remove('active');
      }
    });

    updateActiveChronicleCard();
  }

  function setupFantasyMapInteractions() {
    const viewport = document.getElementById('fantasy-map-viewport');
    const board = document.getElementById('fantasy-3d-board');
    const nodes = document.querySelectorAll('.waypoint-node');

    nodes.forEach(node => {
      node.addEventListener('click', () => {
        const idx = parseInt(node.dataset.idx);
        selectWaypoint(idx);
      });
    });

    // 3D Mouse Parallax Effect on Map Stage
    if (viewport && board) {
      viewport.addEventListener('mousemove', (e) => {
        const rect = viewport.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        board.style.transform = `rotateX(${32 - y * 18}deg) rotateZ(${-3 + x * 15}deg) scale(1.02)`;
      });

      viewport.addEventListener('mouseleave', () => {
        board.style.transform = `rotateX(32deg) rotateZ(-3deg) scale(1)`;
      });
    }
  }


  // =========================================================================
  // ROYAL JOURNEY — FULL-SCREEN MAP + CINEMATIC MILESTONE SCREENS
  // =========================================================================
  function renderRoyalJourneyMap(questKey) {
    const quest = fantasyQuests[questKey];
    if (!quest || !achieveContentArea) return;
    currentQuestKey = questKey;
    activeWaypointIdx = 0;
    const mapPositions = quest.mapPositions || [];

    const nodes = quest.waypoints.map((wp, idx) => {
      const pos = mapPositions[idx] || { left: wp.left, top: wp.top };
      return `
        <button class="royal-waypoint ${idx === 0 ? 'is-current' : ''}" type="button"
          data-royal-idx="${idx}" style="--node-x:${pos.left};--node-y:${pos.top}"
          aria-label="Explore ${wp.tag}: ${wp.title}">
          <span class="royal-waypoint-orbit"></span>
          <span class="royal-waypoint-number">${String(idx + 1).padStart(2, '0')}</span>
          <span class="royal-waypoint-icon">${wp.icon}</span>
          <span class="royal-waypoint-label">${wp.tag}</span>
        </button>`;
    }).join('');

    achieveContentArea.innerHTML = `
      <section class="royal-map-screen" aria-label="${quest.title}">
        <div class="royal-map-scene" id="royal-map-scene">
          <div class="royal-map-art" role="img" aria-label="A magical kingdom of floating islands, glowing bridges and a royal castle"></div>
          <div class="royal-map-vignette"></div>
          <div class="royal-map-sparkles" aria-hidden="true"></div>
          <div class="royal-map-heading">
            <span class="royal-map-eyebrow">${quest.mapEyebrow || quest.realmTag}</span>
            <h2>${quest.mapTitle || "The Royal Journey"}</h2>
            <p>${quest.mapSubtitle || quest.subtitle}</p>
          </div>
          <div class="royal-map-progress"><span>YOUR QUEST</span><strong>01 <i>/</i> ${String(quest.waypoints.length).padStart(2, '0')}</strong></div>
          ${nodes}
          <div class="royal-map-hint"><span class="royal-hint-spark">✦</span> Select a destination to explore the story</div>
        </div>
      </section>`;

    achieveContentArea.querySelectorAll('[data-royal-idx]').forEach(node => {
      node.addEventListener('click', () => {
        const index = Number(node.dataset.royalIdx);
        const scene = document.getElementById('royal-map-scene');
        const position = mapPositions[index];
        if (!scene || !position) return;
        achieveContentArea.querySelectorAll('.royal-waypoint').forEach(item => item.classList.remove('is-current'));
        node.classList.add('is-current');
        scene.style.setProperty('--travel-x', position.left);
        scene.style.setProperty('--travel-y', position.top);
        scene.classList.add('is-travelling');
        window.setTimeout(() => showRoyalMilestone(index), 1050);
      });
    });
  }

  function showRoyalMilestone(index) {
    const quest = fantasyQuests[currentQuestKey];
    const wp = quest && quest.waypoints[index];
    if (!wp || !achieveContentArea) return;
    activeWaypointIdx = index;
    const count = quest.waypoints.length;

    achieveContentArea.innerHTML = `
      <section class="royal-detail-screen" aria-label="${wp.title}">
        <div class="royal-detail-backdrop"></div>
        <button class="royal-back-map" id="royal-back-map" type="button"><span>←</span> Back to kingdom</button>
        <div class="royal-detail-inner">
          <div class="royal-detail-copy">
            <span class="royal-detail-kicker">${wp.phase}</span>
            <span class="royal-detail-count">CHAPTER ${String(index + 1).padStart(2, '0')} <i>/</i> ${String(count).padStart(2, '0')}</span>
            <h2>${wp.title}</h2>
            <p>${wp.lore}</p>
            <div class="royal-detail-actions">
              ${wp.actionHtml}
              <div class="royal-detail-nav">
                <button type="button" id="royal-prev" aria-label="Previous chapter" ${index === 0 ? 'disabled' : ''}>←</button>
                <button type="button" id="royal-next" aria-label="Next chapter" ${index === count - 1 ? 'disabled' : ''}>→</button>
              </div>
            </div>
            <div class="royal-chapter-track" aria-label="Chapter progress">
              ${quest.waypoints.map((_, i) => `<span class="${i <= index ? 'is-filled' : ''}"></span>`).join('')}
            </div>
          </div>
          <figure class="royal-detail-visual">
            <div class="royal-image-glow"></div>
            <img src="${wp.image}" alt="${wp.title}" />
            <figcaption><span>${quest.detailBrand || quest.realmTag}</span><span>${String(index + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}</span></figcaption>
          </figure>
        </div>
      </section>`;

    const back = document.getElementById('royal-back-map');
    if (back) back.addEventListener('click', () => {
      renderRoyalJourneyMap(currentQuestKey);
      const scene = document.getElementById('royal-map-scene');
      if (scene) scene.classList.add('is-returning');
    });
    const prev = document.getElementById('royal-prev');
    const next = document.getElementById('royal-next');
    if (prev) prev.addEventListener('click', () => showRoyalMilestone(index - 1));
    if (next) next.addEventListener('click', () => showRoyalMilestone(index + 1));
  }

  // =========================================================================
  // HOLOGRAPHIC LOGO REVEAL ENGINE
  // =========================================================================

  function renderLogoReveal() {
    if (!achieveContentArea) return;

    achieveContentArea.innerHTML = `
      <div class="achieve-modal-header">
        <span class="fantasy-realm-tag">OFFICIAL BRAND IDENTITY // 2024</span>
        <h3 class="fantasy-quest-title gradient-text">ICT Society Crest & Emblem Reveal</h3>
        <p class="fantasy-quest-subtitle">Official emblem designed for the Faculty of Technology, University of Sri Jayewardenepura.</p>
      </div>

      <div class="logo-reveal-stage">
        <!-- Holographic Pedestal Showcase -->
        <div class="logo-hologram-viewport">
          <div class="logo-scanline"></div>
          <div class="logo-pedestal-rings"></div>
          
          <div class="logo-floating-disc">
            <img src="images/achievements/logoicts.jpg" alt="ICT Society Official Logo" class="logo-emblem-img">
          </div>
        </div>

        <!-- Design Details & Meaning Pane -->
        <div class="logo-details-pane">
          <div class="logo-title-group">
            <span class="logo-faculty-tag">Faculty of Technology • USJ</span>
            <h4 class="logo-main-title">Official Brand Emblem</h4>
            <div class="logo-designer-credit">
              <span></span> Designed by Dewni Amaya Jayasekara
            </div>
          </div>

          <p style="color: var(--text-muted); font-size: 0.95rem; line-height: 1.6;">
            A modern, iconic visual identity unifying future technology pioneers, software engineers, and innovators under one cohesive emblem.
          </p>

          <div class="logo-symbolism-grid">
            <div class="symbolism-card">
              <span class="symbolism-name">⚡ Circuit Core</span>
              <span class="symbolism-desc">Intricate digital traces representing computing architecture and hardware connectivity.</span>
            </div>
            <div class="symbolism-card">
              <span class="symbolism-name">🛡️ Shield of Unity</span>
              <span class="symbolism-desc">Circular shield signifying solidarity, prestige, and integrity across the faculty.</span>
            </div>
            <div class="symbolism-card">
              <span class="symbolism-name">🌐 Concentric Orbits</span>
              <span class="symbolism-desc">Represents ongoing learning, modern development cycles, and cosmic ambition.</span>
            </div>
            <div class="symbolism-card">
              <span class="symbolism-name">🏛️ Academic Pride</span>
              <span class="symbolism-desc">Adopted university-wide across tech symposiums, hackathons, and CryptX events.</span>
            </div>
          </div>

          <div style="margin-top: 14px; display: flex; gap: 12px;">
            <a href="images/achievements/logoicts.jpg" target="_blank" rel="noopener noreferrer" class="action-btn-primary">
              View High-Resolution Crest ↗
            </a>
          </div>
        </div>
      </div>
    `;
  }

  function openAchievement(key) {
    if (!achieveModal) return;

    if (key === 'artemia' || key === 'microsoft') {
      renderFantasyMap(key);
    } else if (key === 'logo') {
      renderLogoReveal();
    } else {
      return;
    }

    achieveModal.classList.add('open');
    achieveModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAchievement() {
    if (!achieveModal) return;
    achieveModal.classList.remove('open');
    achieveModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  achievementCards.forEach(card => {
    card.addEventListener('click', () => {
      const key = card.dataset.achievement;
      if (key) openAchievement(key);
    });
  });

  if (achieveCloseBtn) {
    achieveCloseBtn.addEventListener('click', closeAchievement);
  }
  if (achieveModalBackdrop) {
    achieveModalBackdrop.addEventListener('click', closeAchievement);
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (achieveModal && achieveModal.classList.contains('open')) {
        closeAchievement();
      } else if (modal && modal.classList.contains('open')) {
        closeCaseStudy();
      }
    }
  });

  // --- Initialization ---
  measureTrack();
  resizeCanvas();
  updateScrollTarget();
  preloadImages();
  requestAnimationFrame(tick);

  // =========================================
// MOBILE NAVIGATION TOGGLE
// =========================================

const navbar = document.querySelector('.navbar');
const navToggle = document.getElementById('nav-toggle');
const mobileNavLinks = document.querySelectorAll('.nav-links .nav-link');

if (navbar && navToggle) {

  // Toggle mobile menu
  navToggle.addEventListener('click', () => {
    const isOpen = navbar.classList.toggle('menu-open');

    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
  });

  // Close menu after selecting a navigation link
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      navbar.classList.remove('menu-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open navigation menu');
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (event) => {
    if (!navbar.contains(event.target)) {
      navbar.classList.remove('menu-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open navigation menu');
    }
  });

  // Close menu when resizing to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      navbar.classList.remove('menu-open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
}
})();
