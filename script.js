// ============================================
// TANATARA — Landing Page Scripts
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // --- Navbar scroll effect ---
  const navbar = document.getElementById('navbar');

  function handleNavScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  // --- Mobile menu toggle ---
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');

  mobileMenuBtn.addEventListener('click', () => {
    mobileMenuBtn.classList.toggle('active');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Close mobile menu when clicking a nav link
  navLinks.querySelectorAll('a[data-nav]').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenuBtn.classList.remove('active');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // --- Smooth scroll for navigation links ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const navHeight = navbar.offsetHeight;
      const targetPos = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;

      window.scrollTo({
        top: targetPos,
        behavior: 'smooth'
      });
    });
  });

  // --- Active nav link highlighting on scroll ---
  const sections = document.querySelectorAll('section[id]');

  function highlightActiveNav() {
    const scrollPos = window.scrollY + navbar.offsetHeight + 100;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      const link = navLinks.querySelector(`a[href="#${id}"]`);
      if (!link) return;

      if (scrollPos >= top && scrollPos < top + height) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  window.addEventListener('scroll', highlightActiveNav, { passive: true });
  highlightActiveNav();

  // --- Scroll-triggered fade-in animations ---
  const fadeElements = document.querySelectorAll(
    '.about-grid, .about-content, .section-header, .gallery-grid, ' +
    '.location-content, .location-map, .contact-info, .contact-form-card, ' +
    '.footer-top, .feature-item, .brochure-inner'
  );

  const observerOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  fadeElements.forEach(el => observer.observe(el));

  // --- Gallery Lightbox ---
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const galleryItems = document.querySelectorAll('.gallery-item[data-gallery]');

  // Collect all gallery image sources (prefer webp)
  const galleryImages = [];
  galleryItems.forEach(item => {
    const source = item.querySelector('source[type="image/webp"]');
    const img = item.querySelector('img');
    galleryImages.push({
      src: source ? source.srcset : img.src,
      alt: img.alt
    });
  });

  let currentIndex = 0;

  function openLightbox(index) {
    currentIndex = index;
    updateLightboxImage();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  function updateLightboxImage() {
    lightboxImg.src = galleryImages[currentIndex].src;
    lightboxImg.alt = galleryImages[currentIndex].alt;
    lightboxCounter.textContent = `${currentIndex + 1} / ${galleryImages.length}`;
  }

  function nextImage() {
    currentIndex = (currentIndex + 1) % galleryImages.length;
    updateLightboxImage();
  }

  function prevImage() {
    currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
    updateLightboxImage();
  }

  // Click gallery items to open
  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const index = parseInt(item.dataset.gallery, 10);
      openLightbox(index);
    });
  });

  // Close, prev, next buttons
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', prevImage);
  lightboxNext.addEventListener('click', nextImage);

  // Click backdrop to close
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
      closeLightbox();
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') nextImage();
    if (e.key === 'ArrowLeft') prevImage();
  });

  // Swipe support for mobile
  let touchStartX = 0;
  let touchEndX = 0;

  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextImage();
      else prevImage();
    }
  }, { passive: true });

  // --- Hero video player with fallback ---
  const heroVideoWrapper = document.getElementById('heroVideo');
  const heroVideo = heroVideoWrapper?.querySelector('.hero-video');
  const videoPlayBtn = document.getElementById('videoPlayBtn');
  const videoPlaceholder = document.getElementById('videoPlaceholder');

  if (heroVideo && videoPlayBtn) {
    // Check if video file exists by trying to load metadata
    heroVideo.addEventListener('loadedmetadata', () => {
      // Video file exists — show video, hide placeholder
      heroVideo.style.display = 'block';
      if (videoPlaceholder) videoPlaceholder.style.display = 'none';
    });

    heroVideo.addEventListener('error', () => {
      // Video file not found — keep placeholder, hide play button
      heroVideo.style.display = 'none';
      if (videoPlaceholder) videoPlaceholder.style.display = 'block';
      videoPlayBtn.style.display = 'none';
    });

    // Trigger load check
    heroVideo.load();

    // Play button — start playback and hide the custom button permanently
    videoPlayBtn.addEventListener('click', () => {
      if (heroVideo.style.display === 'none') return;
      heroVideo.play();
    });

    // Once playback starts, hide the custom button permanently and let
    // the native control bar take over.
    heroVideo.addEventListener('play', () => {
      heroVideoWrapper.classList.add('playing', 'started');
    });

    heroVideo.addEventListener('pause', () => {
      heroVideoWrapper.classList.remove('playing');
    });

    heroVideo.addEventListener('ended', () => {
      heroVideoWrapper.classList.remove('playing');
    });
  }

  // --- Form submission handling ---
  document.querySelectorAll('.lead-form').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const name = form.querySelector('input[type="text"]').value.trim();
      const phone = form.querySelector('input[type="tel"]').value.trim();

      if (!name || !phone) {
        return;
      }

      // Build WhatsApp message with form data
      const message = encodeURIComponent(
        `Hi, I'm ${name}. I'm interested in Tanatara BSD City. Please send me the unit details. My WhatsApp: ${phone}`
      );

      // Open WhatsApp with pre-filled message
      window.open(`https://wa.me/6281234567890?text=${message}`, '_blank');

      // Reset form
      form.reset();

      // Show brief success feedback
      const btn = form.querySelector('.btn-primary');
      const originalText = btn.textContent;
      btn.textContent = 'Sent! Check your WhatsApp';
      btn.style.background = '#00d757';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
      }, 3000);
    });
  });
});


// ============================================
// IMAGE SLIDER
// ============================================
(() => {
  const track = document.getElementById('sliderTrack');
  const dotsContainer = document.getElementById('sliderDots');
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');
  if (!track) return;

  const slides = track.querySelectorAll('.slide');
  const total = slides.length;
  let current = 0;
  let autoTimer = null;

  // Build dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  function goTo(index) {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dotsContainer.querySelectorAll('.slider-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function startAuto() {
    autoTimer = setInterval(() => goTo(current + 1), 4500);
  }

  function stopAuto() {
    clearInterval(autoTimer);
  }

  prevBtn.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });
  nextBtn.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });

  // Pause on hover
  track.parentElement.addEventListener('mouseenter', stopAuto);
  track.parentElement.addEventListener('mouseleave', startAuto);

  // Swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 50) { stopAuto(); goTo(current + (diff > 0 ? 1 : -1)); startAuto(); }
  }, { passive: true });

  startAuto();
})();

// ============================================
// QUIZ MODAL — Lead Qualification Flow
// ============================================
(() => {
  const modal    = document.getElementById('quizModal');
  if (!modal) return;

  const card         = modal.querySelector('.quiz-card');
  const closeBtn     = document.getElementById('quizClose');
  const nextBtn      = document.getElementById('quizNextBtn');
  const progressEl   = document.getElementById('quizProgress');
  const dots         = progressEl.querySelectorAll('.quiz-dot');
  const steps        = modal.querySelectorAll('.quiz-step');
  const leadForm     = document.getElementById('quizLeadForm');

  const LAST_QUESTION_STEP = 4;
  const SUCCESS_STEP = 5;

  let currentStep = 1;
  let dismissed   = false;

  const answers = { gender: null, age: null, industry: null, name: '', phone: '', email: '' };

  // --- Focus trap ---
  const FOCUSABLE = 'a[href],button:not([disabled]),input,textarea,select,[tabindex]:not([tabindex="-1"])';

  function trapFocus(e) {
    const focusable = [...card.querySelectorAll(FOCUSABLE)].filter(
      el => !el.closest('.quiz-step') || el.closest('.quiz-step.active')
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last  = focusable[focusable.length - 1];
    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  // --- Open / close ---
  function openModal() {
    if (dismissed) return;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeydown);
    const firstInput = modal.querySelector('.quiz-step.active input');
    firstInput?.focus({ preventScroll: true });
  }

  function closeModal() {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', handleKeydown);
    dismissed = true;
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') closeModal();
    trapFocus(e);
  }

  // --- Step rendering ---
  function showStep(n) {
    steps.forEach(s => s.classList.toggle('active', Number(s.dataset.step) === n));
    currentStep = n;

    dots.forEach((d, i) => d.classList.toggle('active', i < n));
    progressEl.style.visibility = (n === SUCCESS_STEP) ? 'hidden' : 'visible';

    if (n === SUCCESS_STEP)            nextBtn.textContent = 'Tutup';
    else if (n === LAST_QUESTION_STEP) nextBtn.textContent = 'Kirim detail unit →';
    else                               nextBtn.textContent = 'Lanjut →';

    updateNextEnabled();

    requestAnimationFrame(() => {
      const first = modal.querySelector('.quiz-step.active input, .quiz-step.active button');
      first?.focus({ preventScroll: true });
    });
  }

  // --- Validation ---
  function updateNextEnabled() {
    let enabled = false;

    if (currentStep === SUCCESS_STEP) {
      enabled = true;
    } else if (currentStep === LAST_QUESTION_STEP) {
      const name  = leadForm.querySelector('#quizName').value.trim();
      const phone = leadForm.querySelector('#quizPhone').value.trim();
      const emailEl = leadForm.querySelector('#quizEmail');
      const emailOk = !emailEl.value.trim() || emailEl.validity.valid;
      enabled = !!(name && phone && emailOk);
    } else {
      const fieldName = ['gender', 'age', 'industry'][currentStep - 1];
      enabled = !!answers[fieldName];
    }

    nextBtn.disabled = !enabled;
    nextBtn.setAttribute('aria-disabled', String(!enabled));
  }

  // --- Radio listeners ---
  modal.querySelectorAll('input[type="radio"]').forEach(input => {
    input.addEventListener('change', () => {
      answers[input.name] = input.value;
      updateNextEnabled();
    });
  });

  // --- Lead form listeners ---
  if (leadForm) {
    leadForm.querySelectorAll('input').forEach(input => {
      input.addEventListener('input', () => {
        answers[input.name] = input.value.trim();
        updateNextEnabled();
      });
    });
  }

  // --- Next / submit ---
  nextBtn.addEventListener('click', () => {
    if (currentStep < LAST_QUESTION_STEP) {
      showStep(currentStep + 1);
    } else if (currentStep === LAST_QUESTION_STEP) {
      // Mock submission — swap this console.log for a fetch() POST when backend is ready
      console.log('[Tanatara Quiz] Lead captured (mock):', { ...answers });
      showStep(SUCCESS_STEP);
    } else {
      closeModal();
    }
  });

  // --- Close triggers ---
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  // --- Manual open triggers (navbar + floating buttons) ---
  document.querySelectorAll('[data-open-quiz]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      dismissed = false;        // allow re-opening after a prior dismissal
      showStep(1);              // restart the flow from the first question
      openModal();
    });
  });

  // --- Trigger 600ms after page load ---
  setTimeout(openModal, 600);
})();
