/* =========================================================
   GILLY'S HAVEN — main.js
   Handles: navbar scroll, mobile menu, scroll animations,
   testimonial carousel, gallery filter + lightbox,
   WhatsApp booking form builder
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. NAVBAR: Scroll shrink ────────────────────────── */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run on load in case page is already scrolled
  }

  /* ── 2. MOBILE MENU toggle ───────────────────────────── */
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded',
        navLinks.classList.contains('open').toString());
    });
    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) {
        navLinks.classList.remove('open');
      }
    });
  }

  /* ── 3. SCROLL ANIMATIONS (Intersection Observer) ───── */
  const animatedEls = document.querySelectorAll('[data-animate]');
  if (animatedEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    animatedEls.forEach(el => observer.observe(el));
  }

  /* ── 4. TESTIMONIAL CAROUSEL ─────────────────────────── */
  const track = document.getElementById('testimonialTrack');
  const dotsContainer = document.getElementById('testimonialDots');
  if (track && dotsContainer) {
    const cards = track.querySelectorAll('.testimonial-card');
    let current = 0;
    let autoPlay;

    // Build dots
    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    });

    function goTo(index) {
      current = (index + cards.length) % cards.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      dotsContainer.querySelectorAll('.dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }

    function startAuto() {
      autoPlay = setInterval(() => goTo(current + 1), 4500);
    }
    function stopAuto() { clearInterval(autoPlay); }

    startAuto();
    track.closest('.testimonial-carousel')
      .addEventListener('mouseenter', stopAuto);
    track.closest('.testimonial-carousel')
      .addEventListener('mouseleave', startAuto);
  }

  /* ── 5. GALLERY FILTER ───────────────────────────────── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  if (filterBtns.length && galleryItems.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        galleryItems.forEach(item => {
          const match = filter === 'all' || item.dataset.category === filter;
          item.classList.toggle('hidden', !match);
          // Re-trigger animation
          if (match) {
            item.classList.remove('visible');
            setTimeout(() => item.classList.add('visible'), 50);
          }
        });
      });
    });
    // Show all on load
    galleryItems.forEach(item => item.classList.add('visible'));
  }

  /* ── 6. GALLERY LIGHTBOX ─────────────────────────────── */
  const lightbox      = document.getElementById('lightbox');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev  = document.getElementById('lightboxPrev');
  const lightboxNext  = document.getElementById('lightboxNext');
  const lightboxContent = document.getElementById('lightboxContent');

  if (lightbox) {
    let lightboxIndex = 0;
    const visibleItems = () =>
      Array.from(document.querySelectorAll('.gallery-item:not(.hidden)'));

    function openLightbox(index) {
      lightboxIndex = index;
      const items = visibleItems();
      const item  = items[lightboxIndex];
      const ph    = item.querySelector('.gallery-ph');
      const label = item.querySelector('.gallery-overlay span');
      lightboxContent.innerHTML = `
        <div style="
          width: min(80vw, 700px);
          height: min(70vh, 500px);
          border-radius: 12px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          background: ${ph ? getComputedStyle(ph).background : '#2C3E2D'};
          font-size: 6rem;
        ">
          ${ph ? ph.textContent.trim() : '🌿'}
        </div>
        <p style="text-align:center; color:#F7F5F0; margin-top:.8rem; font-size:.9rem;">
          ${label ? label.textContent : ''}
          &nbsp;<em style="opacity:.5;">(Replace placeholders with real &lt;img&gt; tags)</em>
        </p>`;
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    }

    galleryItems.forEach((item, i) => {
      item.addEventListener('click', () => {
        const idx = visibleItems().indexOf(item);
        if (idx >= 0) openLightbox(idx);
      });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', e => {
      if (e.target === lightbox) closeLightbox();
    });
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => {
      const len = visibleItems().length;
      openLightbox((lightboxIndex - 1 + len) % len);
    });
    if (lightboxNext) lightboxNext.addEventListener('click', () => {
      openLightbox((lightboxIndex + 1) % visibleItems().length);
    });
    // Keyboard navigation
    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape')     closeLightbox();
      if (e.key === 'ArrowLeft')  lightboxPrev && lightboxPrev.click();
      if (e.key === 'ArrowRight') lightboxNext && lightboxNext.click();
    });
  }

  /* ── 7. WHATSAPP BOOKING FORM ────────────────────────── */
  const sendWhatsAppBtn = document.getElementById('sendWhatsApp');
  const formSuccess     = document.getElementById('formSuccess');

  if (sendWhatsAppBtn) {
    sendWhatsAppBtn.addEventListener('click', () => {
      const fullName   = document.getElementById('fullName');
      const phone      = document.getElementById('phone');
      const email      = document.getElementById('email');
      const eventType  = document.getElementById('eventType');
      const eventDate  = document.getElementById('eventDate');
      const guestCount = document.getElementById('guestCount');
      const bouncy     = document.getElementById('bouncy');
      const message    = document.getElementById('message');

      // Basic validation
      let valid = true;
      [fullName, phone, eventType, eventDate].forEach(field => {
        if (!field.value.trim()) {
          field.style.borderColor = '#E05050';
          valid = false;
          field.addEventListener('input', () => {
            field.style.borderColor = '';
          }, { once: true });
        }
      });

      if (!valid) {
        alert('Please fill in all required fields marked with *');
        return;
      }

      // Format the date nicely
      let dateFormatted = eventDate.value;
      if (eventDate.value) {
        const d = new Date(eventDate.value);
        dateFormatted = d.toLocaleDateString('en-GB', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
      }

      // Build WhatsApp message
      const msg = [
        `Hello Gilly's Haven! 🌿`,
        ``,
        `I would like to make a booking enquiry:`,
        ``,
        `👤 Name: ${fullName.value.trim()}`,
        `📞 Phone: ${phone.value.trim()}`,
        email && email.value ? `✉️ Email: ${email.value.trim()}` : null,
        `🎉 Event Type: ${eventType.value}`,
        `📅 Preferred Date: ${dateFormatted}`,
        guestCount && guestCount.value ? `👥 Guests: ${guestCount.value}` : null,
        bouncy && bouncy.value ? `🎡 Party Equipment: ${bouncy.value}` : null,
        message && message.value.trim()
          ? `\n💬 Message:\n${message.value.trim()}`
          : null,
        ``,
        `Looking forward to hearing from you!`
      ].filter(Boolean).join('\n');

      const encoded = encodeURIComponent(msg);
      const waUrl   = `https://wa.me/233269338464?text=${encoded}`;

      // Show success feedback
      if (formSuccess) {
        formSuccess.style.display = 'block';
        setTimeout(() => { formSuccess.style.display = 'none'; }, 5000);
      }

      // Open WhatsApp
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  /* ── 8. SMOOTH SCROLL for #hash links ───────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80; // navbar height
        const y = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });
  });

  /* ── 9. ACTIVE NAV LINK auto-detect ─────────────────── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href && href.split('#')[0] === currentPage) {
      link.classList.add('active');
    }
  });

});++++++++++++++++++























































































































































































6-

-

+