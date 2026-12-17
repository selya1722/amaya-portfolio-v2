/**
 * AMAYA JAYASEKARA PORTFOLIO - ENGINE
 * Mobile Performance Optimized Version
 */

(() => {
  'use strict';

  // --- Configuration ---
  const TOTAL_FRAMES = 300;
  const FRAME_PREFIX = 'frames/ezgif-frame-';
  const FRAME_EXT = '.jpg';

  // Static hero on touch/mobile devices and reduced-motion devices.
  const MOBILE_FRAME_MODE = window.matchMedia(
    '(max-width: 768px), (pointer: coarse), (prefers-reduced-motion: reduce)'
  ).matches;

  // --- DOM Elements ---
  const canvas = document.getElementById('animation-canvas');
  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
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
  const modalBackdrop = modal
    ? modal.querySelector('.modal-backdrop')
    : null;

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

  function getFramePath(index) {
    const numStr = String(index + 1).padStart(3, '0');
    return `${FRAME_PREFIX}${numStr}${FRAME_EXT}`;
  }

  function measureTrack() {
    if (!scrollTrack) return;

    const rect = scrollTrack.getBoundingClientRect();

    trackTop = rect.top + window.scrollY;
    maxScroll = Math.max(1, rect.height - window.innerHeight);
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;

    const dpr = Math.min(
      window.devicePixelRatio || 1,
      MOBILE_FRAME_MODE ? 1 : 2
    );

    const targetWidth = Math.max(
      1,
      Math.floor(window.innerWidth * dpr)
    );

    const targetHeight = Math.max(
      1,
      Math.floor(window.innerHeight * dpr)
    );

    if (
      canvas.width !== targetWidth ||
      canvas.height !== targetHeight
    ) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      lastDrawnIndex = -1;

      drawFrame(
        MOBILE_FRAME_MODE ? 0 : Math.round(currentFrame)
      );
    }
  }

  function drawFrame(index) {
    if (!canvas || !ctx) return;

    const safeIndex = Math.max(
      0,
      Math.min(TOTAL_FRAMES - 1, index)
    );

    let img = images[safeIndex];

    if (
      !img ||
      !img.complete ||
      img.naturalWidth === 0
    ) {
      for (let offset = 1; offset < 25; offset++) {
        const prev = safeIndex - offset;

        if (
          prev >= 0 &&
          images[prev] &&
          images[prev].complete &&
          images[prev].naturalWidth > 0
        ) {
          img = images[prev];
          break;
        }

        const next = safeIndex + offset;

        if (
          next < TOTAL_FRAMES &&
          images[next] &&
          images[next].complete &&
          images[next].naturalWidth > 0
        ) {
          img = images[next];
          break;
        }
      }

      if (
        !img ||
        !img.complete ||
        img.naturalWidth === 0
      ) {
        return;
      }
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

    ctx.drawImage(
      img,
      0,
      0,
      imgWidth,
      imgHeight,
      shiftX,
      shiftY,
      renderWidth,
      renderHeight
    );

    lastDrawnIndex = safeIndex;
  }

  // --- Optimized Image Preloading ---
  function preloadImages() {
    let completed = 0;
    let nextFrameToStart = 1;
    let activeLoads = 0;
    let readyTimer = null;

    const totalToLoad = MOBILE_FRAME_MODE
      ? 1
      : TOTAL_FRAMES;

    const maxConcurrentLoads = 8;

    function updateLoader() {
      loadedCount = completed;

      const percent = Math.min(
        100,
        Math.floor((completed / totalToLoad) * 100)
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
    }

    function onReady() {
      if (isReady) return;

      isReady = true;

      if (readyTimer) {
        clearTimeout(readyTimer);
        readyTimer = null;
      }

      window.setTimeout(() => {
        if (loader) {
          loader.classList.add('hidden');
        }

        measureTrack();
        updateScrollTarget();
        drawFrame(0);
      }, 150);
    }

    function handleFrameComplete() {
      completed += 1;

      activeLoads = Math.max(
        0,
        activeLoads - 1
      );

      updateLoader();

      if (completed >= totalToLoad) {
        onReady();
      } else if (!MOBILE_FRAME_MODE) {
        loadNextDesktopFrames();
      }
    }

    function loadFrame(index) {
      const img = new Image();

      images[index] = img;

      img.onload = () => {
        if (index === 0) {
          drawFrame(0);
        }

        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }

        handleFrameComplete();
      };

      img.onerror = () => {
        handleFrameComplete();
      };

      img.src = getFramePath(index);
    }

    function loadNextDesktopFrames() {
      while (
        activeLoads < maxConcurrentLoads &&
        nextFrameToStart < TOTAL_FRAMES
      ) {
        const index = nextFrameToStart++;

        activeLoads++;

        loadFrame(index);
      }
    }

    // Prevent an endless loading screen.
    readyTimer = window.setTimeout(() => {
      const minimumReadyFrames = MOBILE_FRAME_MODE
        ? 1
        : 12;

      if (
        !isReady &&
        completed >= minimumReadyFrames
      ) {
        onReady();
      }
    }, 5000);

    // Always load the first frame first.
    activeLoads = 1;
    loadFrame(0);

    // Desktop loads all frames progressively.
    // Mobile loads only the first frame.
    if (!MOBILE_FRAME_MODE) {
      loadNextDesktopFrames();
    }
  }
