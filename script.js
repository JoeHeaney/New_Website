/* ============================================================
   PORTFOLIO SCRIPT
   Two responsibilities:
     1. Section navigation (switching between the 4 states)
     2. Project carousel (sliding cards with arrows + dots)
============================================================ */

'use strict';

// ============================================================
// SECTION NAVIGATION
//
// How it works:
//   - All <section> elements start hidden (display: none in CSS)
//   - The home section has class "active" in the HTML by default
//   - Clicking a nav link calls showSection(sectionId), which:
//       1. Removes "active" from all sections and nav links
//       2. Adds "active" to the target section and its nav link
//       3. CSS fadeInUp animation fires automatically on .section.active
// ============================================================

const sections = document.querySelectorAll('.section');
const navLinks = document.querySelectorAll('.nav-link');
const siteLogoLink = document.querySelector('.site-logo');
const siteNav = document.querySelector('.site-nav');
const navToggle = document.querySelector('.nav-toggle');

/**
 * Show a section and mark its nav link as active.
 * @param {string} sectionId - The data-section value (e.g. "home", "work")
 */
function showSection(sectionId) {
  // Hide all sections
  sections.forEach(section => section.classList.remove('active'));

  // Deactivate all nav links
  navLinks.forEach(link => link.classList.remove('active'));

  // Activate target section
  const targetSection = document.getElementById('section-' + sectionId);
  if (targetSection) {
    targetSection.classList.add('active');
    // Scroll to the top of the page on each section switch
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Activate matching nav link
  const targetLink = document.querySelector('.nav-link[data-section="' + sectionId + '"]');
  if (targetLink) {
    targetLink.classList.add('active');
  }
}

// Wire up nav links
navLinks.forEach(link => {
  link.addEventListener('click', function (event) {
    event.preventDefault();
    const target = this.dataset.section;
    showSection(target);

    // Close mobile nav if open
    closeMobileNav();
  });
});

// Logo link goes home
if (siteLogoLink) {
  siteLogoLink.addEventListener('click', function (event) {
    event.preventDefault();
    showSection('home');
    closeMobileNav();
  });
}


// ============================================================
// MOBILE NAV TOGGLE
//
// The hamburger button toggles `.open` on the <nav> element.
// CSS handles the visual show/hide and slide-in effect.
// ============================================================

function closeMobileNav() {
  if (siteNav) siteNav.classList.remove('open');
  if (navToggle) {
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
}

if (navToggle && siteNav) {
  navToggle.addEventListener('click', function () {
    const isOpen = siteNav.classList.toggle('open');
    this.classList.toggle('open', isOpen);
    this.setAttribute('aria-expanded', String(isOpen));
  });
}

// Close mobile nav when clicking outside of it
document.addEventListener('click', function (event) {
  if (
    siteNav &&
    siteNav.classList.contains('open') &&
    !siteNav.contains(event.target) &&
    !navToggle.contains(event.target)
  ) {
    closeMobileNav();
  }
});


// ============================================================
// PROJECT CAROUSEL
//
// How it works:
//   - All .project-card elements are children of #carouselTrack
//   - The track has overflow: hidden — only one card is visible at a time
//   - Each card gets minWidth: 100% so it fills the track exactly
//   - Moving left/right applies CSS transform: translateX to the track
//   - currentIndex tracks which card is visible (0-based)
//
// To add a project:
//   1. Copy a .project-card block in index.html
//   2. Paste it as a sibling inside #carouselTrack
//   3. That's it — the carousel detects it automatically
// ============================================================

const track = document.getElementById('carouselTrack');
const dotsContainer = document.getElementById('carouselDots');
const prevBtn = document.querySelector('.carousel-arrow--prev');
const nextBtn = document.querySelector('.carousel-arrow--next');

let currentIndex = 0;
let cards = [];
let carouselInner = null;

/**
 * Initialize the carousel.
 * Wraps cards in an inner sliding div, builds dot indicators.
 *
 * Why the inner div?
 *   translateX must be applied to a child of the overflow:hidden container,
 *   not the container itself — otherwise the clipping box moves with it,
 *   covering the arrow buttons and showing all cards at once.
 */
function initCarousel() {
  if (!track) return;

  cards = Array.from(track.querySelectorAll('.project-card'));
  if (cards.length === 0) return;

  // Create the inner sliding wrapper and move all cards into it
  carouselInner = document.createElement('div');
  carouselInner.className = 'carousel-inner';
  cards.forEach(card => carouselInner.appendChild(card));
  track.appendChild(carouselInner);

  // Set aria-hidden on off-screen cards for accessibility
  cards.forEach((card, index) => {
    card.setAttribute('aria-hidden', index !== 0 ? 'true' : 'false');
  });

  // Build dot indicators (one per card)
  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    cards.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.classList.add('carousel-dot');
      if (index === 0) dot.classList.add('active');
      dot.setAttribute('aria-label', 'Go to project ' + (index + 1));
      dot.addEventListener('click', () => goToCard(index));
      dotsContainer.appendChild(dot);
    });
  }

  updateCarousel();
}

/**
 * Slide the carousel to a specific card index.
 * @param {number} index - Target card index (0-based)
 */
function goToCard(index) {
  currentIndex = Math.max(0, Math.min(index, cards.length - 1));
  updateCarousel();
}

/**
 * Apply the transform to the inner div, update dots and arrow states.
 * Uses pixel offset (track.offsetWidth × index) so the math is unambiguous.
 */
function updateCarousel() {
  if (!carouselInner || cards.length === 0) return;

  // Slide the inner div left by one card width per step
  const offset = currentIndex * track.offsetWidth;
  carouselInner.style.transform = 'translateX(-' + offset + 'px)';

  // Update dot active states
  if (dotsContainer) {
    const dots = dotsContainer.querySelectorAll('.carousel-dot');
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  // Disable arrows at the boundaries
  if (prevBtn) prevBtn.disabled = currentIndex === 0;
  if (nextBtn) nextBtn.disabled = currentIndex === cards.length - 1;

  // Update ARIA hidden on cards
  cards.forEach((card, i) => {
    card.setAttribute('aria-hidden', i !== currentIndex ? 'true' : 'false');
  });
}

// Wire up arrow buttons
if (prevBtn) {
  prevBtn.addEventListener('click', () => goToCard(currentIndex - 1));
}
if (nextBtn) {
  nextBtn.addEventListener('click', () => goToCard(currentIndex + 1));
}

// Keyboard navigation — only active when the Projects section is shown
document.addEventListener('keydown', function (event) {
  const projectsSection = document.getElementById('section-projects');
  if (!projectsSection || !projectsSection.classList.contains('active')) return;

  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    goToCard(currentIndex - 1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    goToCard(currentIndex + 1);
  }
});

// Touch / swipe support for mobile
if (track) {
  let touchStartX = 0;

  track.addEventListener('touchstart', function (e) {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', function (e) {
    const delta = touchStartX - e.changedTouches[0].clientX;
    // Only register as a swipe if finger moved more than 50px
    if (Math.abs(delta) > 50) {
      delta > 0 ? goToCard(currentIndex + 1) : goToCard(currentIndex - 1);
    }
  }, { passive: true });
}


// ============================================================
// INITIALIZATION
// Run after the DOM is fully parsed.
// ============================================================
document.addEventListener('DOMContentLoaded', function () {
  initCarousel();

  // Ensure JS state matches the HTML (home section is active by default)
  showSection('home');
});
