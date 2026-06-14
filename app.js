/**
 * FitZone Gym - Core Application Logic
 * Implements Theme Toggling, Smooth Scroll Spy, Scroll Reveal, 
 * Statistics Counter, BMI Calculator, Lightbox Gallery, Testimonials Slider, and Contact Form Validation.
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. Theme Toggle (Dark / Light Mode)
  // ==========================================
  const themeToggleBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('theme') || 'dark';

  // Apply initial theme
  if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
  }

  themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const theme = document.body.classList.contains('light-mode') ? 'light' : 'dark';
    localStorage.setItem('theme', theme);
  });


  // ==========================================
  // 2. Mobile Menu Navigation
  // ==========================================
  const mobileToggle = document.getElementById('mobile-toggle');
  const navLinks = document.getElementById('nav-links');
  const allNavLinks = document.querySelectorAll('.nav-link');

  mobileToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    // Change menu icon between bars and times
    const icon = mobileToggle.querySelector('i');
    if (navLinks.classList.contains('active')) {
      icon.className = 'fa-solid fa-xmark';
    } else {
      icon.className = 'fa-solid fa-bars';
    }
  });

  // Close menu when a link is clicked
  allNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
      mobileToggle.querySelector('i').className = 'fa-solid fa-bars';
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!navLinks.contains(e.target) && !mobileToggle.contains(e.target) && navLinks.classList.contains('active')) {
      navLinks.classList.remove('active');
      mobileToggle.querySelector('i').className = 'fa-solid fa-bars';
    }
  });


  // ==========================================
  // 3. Scroll Reveal Animations (Intersection Observer)
  // ==========================================
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target); // Reveal only once
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(element => {
    revealObserver.observe(element);
  });


  // ==========================================
  // 4. Statistics Count-Up Animation
  // ==========================================
  const statsSection = document.querySelector('.stats');
  const statNumbers = document.querySelectorAll('.stat-number');
  let countersAnimated = false;

  const animateCounters = () => {
    statNumbers.forEach(stat => {
      const target = parseInt(stat.getAttribute('data-target'), 10);
      const suffix = stat.id === 'stat-size' ? 'k' : (stat.id === 'stat-members' ? '+' : (stat.id === 'stat-trainers' ? '+' : '%'));
      let count = 0;
      
      // Speed adjustments depending on targets
      const duration = 1500; // ms
      const increment = Math.ceil(target / (duration / 16)); // ~60fps frame rate
      
      const updateCount = () => {
        count += increment;
        if (count >= target) {
          if (stat.id === 'stat-size') {
            // Display formatted 10k style
            stat.textContent = '10k';
          } else {
            stat.textContent = target + suffix;
          }
        } else {
          stat.textContent = count + (stat.id === 'stat-size' ? '' : suffix);
          requestAnimationFrame(updateCount);
        }
      };
      
      updateCount();
    });
  };

  if (statsSection) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !countersAnimated) {
          animateCounters();
          countersAnimated = true;
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    statsObserver.observe(statsSection);
  }


  // ==========================================
  // 5. Active Link Highlight on Scroll (ScrollSpy)
  // ==========================================
  const sections = document.querySelectorAll('section[id]');

  const scrollSpy = () => {
    const scrollY = window.pageYOffset;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120; // Offset for sticky navbar
      const sectionId = current.getAttribute('id');
      const activeLink = document.querySelector(`.nav-links a[href*=${sectionId}]`);

      if (activeLink) {
        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          activeLink.classList.add('active');
        } else {
          activeLink.classList.remove('active');
        }
      }
    });
  };

  window.addEventListener('scroll', scrollSpy);


  // ==========================================
  // 6. BMI Calculator Engine
  // ==========================================
  const bmiBtn = document.getElementById('bmi-btn');
  const heightInput = document.getElementById('bmi-height');
  const weightInput = document.getElementById('bmi-weight');
  const resultPanel = document.getElementById('bmi-result');
  const valueDisplay = document.getElementById('bmi-value');
  const statusDisplay = document.getElementById('bmi-status');
  const meterBar = document.getElementById('bmi-meter');

  // Highlight reference table rows
  const rows = {
    under: document.getElementById('row-under'),
    normal: document.getElementById('row-normal'),
    over: document.getElementById('row-over'),
    obese: document.getElementById('row-obese')
  };

  const clearRowHighlights = () => {
    Object.values(rows).forEach(row => {
      if (row) row.style.backgroundColor = 'transparent';
    });
  };

  const calculateBMI = () => {
    const height = parseFloat(heightInput.value);
    const weight = parseFloat(weightInput.value);

    // Validation
    if (!height || height <= 0 || !weight || weight <= 0) {
      alert('Please enter valid numeric values for height and weight.');
      return;
    }

    const heightM = height / 100;
    const bmi = weight / (heightM * heightM);
    
    // Display values
    valueDisplay.textContent = bmi.toFixed(1);
    resultPanel.style.display = 'block';

    // Calculate Meter percentage (ranges from BMI 15 to 35 for scaling)
    const minBmi = 15;
    const maxBmi = 35;
    const percentage = Math.min(Math.max(((bmi - minBmi) / (maxBmi - minBmi)) * 100, 5), 100);
    meterBar.style.width = `${percentage}%`;

    clearRowHighlights();

    // Determine category status and style
    if (bmi < 18.5) {
      statusDisplay.textContent = 'Underweight';
      statusDisplay.style.color = '#3b82f6'; // Blue
      meterBar.style.backgroundColor = '#3b82f6';
      if (rows.under) rows.under.style.backgroundColor = 'rgba(59, 130, 246, 0.15)';
    } else if (bmi >= 18.5 && bmi < 25) {
      statusDisplay.textContent = 'Normal Weight';
      statusDisplay.style.color = '#10b981'; // Green
      meterBar.style.backgroundColor = '#10b981';
      if (rows.normal) rows.normal.style.backgroundColor = 'rgba(16, 185, 129, 0.15)';
    } else if (bmi >= 25 && bmi < 30) {
      statusDisplay.textContent = 'Overweight';
      statusDisplay.style.color = '#f59e0b'; // Amber
      meterBar.style.backgroundColor = '#f59e0b';
      if (rows.over) rows.over.style.backgroundColor = 'rgba(245, 158, 11, 0.15)';
    } else {
      statusDisplay.textContent = 'Obese';
      statusDisplay.style.color = '#ef4444'; // Red
      meterBar.style.backgroundColor = '#ef4444';
      if (rows.obese) rows.obese.style.backgroundColor = 'rgba(239, 68, 68, 0.15)';
    }
  };

  if (bmiBtn) {
    bmiBtn.addEventListener('click', calculateBMI);
  }


  // ==========================================
  // 7. Lightbox Image Gallery
  // ==========================================
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const src = item.getAttribute('data-src');
      if (src) {
        lightboxImg.setAttribute('src', src);
        lightbox.classList.add('active');
      }
    });
  });

  const closeLightbox = () => {
    lightbox.classList.remove('active');
    setTimeout(() => {
      lightboxImg.setAttribute('src', '');
    }, 300);
  };

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }

  // Escape key support
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });


  // ==========================================
  // 8. Testimonials Carousel
  // ==========================================
  const testimonialWrapper = document.getElementById('testimonial-wrapper');
  const dots = document.querySelectorAll('.testimonial-dot');
  let currentSlide = 0;
  let autoplayInterval;

  const showSlide = (index) => {
    if (!testimonialWrapper) return;
    
    // Clamp indices
    if (index >= dots.length) currentSlide = 0;
    else if (index < 0) currentSlide = dots.length - 1;
    else currentSlide = index;

    // Shift wrapper
    testimonialWrapper.style.transform = `translateX(-${currentSlide * 100}%)`;

    // Toggle dots active class
    dots.forEach((dot, idx) => {
      if (idx === currentSlide) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  };

  // Click on dots
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const index = parseInt(dot.getAttribute('data-index'), 10);
      showSlide(index);
      resetAutoplay();
    });
  });

  // Autoplay functionality
  const startAutoplay = () => {
    autoplayInterval = setInterval(() => {
      showSlide(currentSlide + 1);
    }, 5000);
  };

  const resetAutoplay = () => {
    clearInterval(autoplayInterval);
    startAutoplay();
  };

  if (testimonialWrapper) {
    startAutoplay();
  }


  // ==========================================
  // 9. Contact Form Validation
  // ==========================================
  const contactForm = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const subjectInput = document.getElementById('contact-subject');
  const messageInput = document.getElementById('contact-message');
  const formFeedback = document.getElementById('form-feedback');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Validation function
  const validateField = (input, errorEl, condition) => {
    if (condition) {
      input.classList.remove('invalid');
      errorEl.classList.remove('visible');
      return true;
    } else {
      input.classList.add('invalid');
      errorEl.classList.add('visible');
      return false;
    }
  };

  // Dynamic input triggers to clear errors on typing
  if (nameInput) nameInput.addEventListener('input', () => validateField(nameInput, document.getElementById('name-error'), nameInput.value.trim() !== ''));
  if (emailInput) emailInput.addEventListener('input', () => validateField(emailInput, document.getElementById('email-error'), emailRegex.test(emailInput.value.trim())));
  if (subjectInput) subjectInput.addEventListener('input', () => validateField(subjectInput, document.getElementById('subject-error'), subjectInput.value.trim() !== ''));
  if (messageInput) messageInput.addEventListener('input', () => validateField(messageInput, document.getElementById('message-error'), messageInput.value.trim() !== ''));

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const isNameValid = validateField(nameInput, document.getElementById('name-error'), nameInput.value.trim() !== '');
      const isEmailValid = validateField(emailInput, document.getElementById('email-error'), emailRegex.test(emailInput.value.trim()));
      const isSubjectValid = validateField(subjectInput, document.getElementById('subject-error'), subjectInput.value.trim() !== '');
      const isMessageValid = validateField(messageInput, document.getElementById('message-error'), messageInput.value.trim() !== '');

      if (isNameValid && isEmailValid && isSubjectValid && isMessageValid) {
        // Show success
        formFeedback.className = 'form-feedback success';
        formFeedback.innerHTML = '<i class="fa-solid fa-circle-check"></i> Thank you! Your message has been sent successfully. We will get back to you soon.';
        formFeedback.style.display = 'block';

        // Reset inputs
        contactForm.reset();
        
        // Remove class tags
        [nameInput, emailInput, subjectInput, messageInput].forEach(inp => inp.classList.remove('invalid'));

        // Fade feedback out after 5 seconds
        setTimeout(() => {
          formFeedback.style.display = 'none';
        }, 5000);
      } else {
        // Show error feedback general message
        formFeedback.className = 'form-feedback';
        formFeedback.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Please fill out all required fields correctly.';
        formFeedback.style.display = 'block';
      }
    });
  }

});
