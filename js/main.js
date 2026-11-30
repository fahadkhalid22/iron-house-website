/* ==========================================================================
   IRON HOUSE — Final Production Multi-Page Vanilla JavaScript
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // ========================================================================
  // 1. Sticky Header Scroll Shadow & Subtle Scroll Reveal
  // ========================================================================
  const header = document.getElementById('siteHeader');
  const handleScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  const revealTargets = document.querySelectorAll('[data-reveal]');
  if (revealTargets.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  // ========================================================================
  // 2. Responsive Mobile Navigation Drawer (Accessible & Keyboard-Friendly)
  // ========================================================================
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileNav = document.getElementById('mobileNav');

  const closeMobileMenu = () => {
    if (!mobileToggle || !mobileNav) return;
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileNav.classList.remove('open');
  };

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', () => {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileNav.classList.toggle('open', !isExpanded);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && mobileNav.classList.contains('open')) {
        closeMobileMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileNav.classList.contains('open')) {
        closeMobileMenu();
        mobileToggle.focus();
      }
    });
  }

  // ========================================================================
  // 3. Homepage Watch Video Modal (index.html)
  // ========================================================================
  const watchVideoBtn = document.getElementById('watchVideoBtn');
  const videoModal = document.getElementById('videoModal');
  const closeModalBtn = document.getElementById('closeModalBtn');

  if (watchVideoBtn && videoModal && closeModalBtn) {
    const openVideoModal = () => {
      videoModal.classList.add('active');
      videoModal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      closeModalBtn.focus();
    };

    const closeVideoModal = () => {
      videoModal.classList.remove('active');
      videoModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      watchVideoBtn.focus();
    };

    watchVideoBtn.addEventListener('click', openVideoModal);
    closeModalBtn.addEventListener('click', closeVideoModal);

    videoModal.addEventListener('click', (event) => {
      if (event.target === videoModal) closeVideoModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && videoModal.classList.contains('active')) {
        closeVideoModal();
      }
    });
  }

  // ========================================================================
  // 4. Editable Membership Pricing & Inquiry Form (membership.html)
  // ========================================================================
  const MEMBERSHIP_PRICING = {
    currency: '$',
    period: '/ month',
    plans: {
      basic: { label: 'Basic', price: 49 },
      premium: { label: 'Premium', price: 89 },
      elite: { label: 'Elite', price: 149 }
    }
  };

  const priceValues = document.querySelectorAll('[data-plan-price]');
  if (priceValues.length > 0) {
    priceValues.forEach((el) => {
      const tierKey = el.getAttribute('data-plan-price');
      const planData = MEMBERSHIP_PRICING.plans[tierKey];
      if (planData) el.textContent = String(planData.price);
    });

    document.querySelectorAll('[data-currency]').forEach((el) => {
      el.textContent = MEMBERSHIP_PRICING.currency;
    });

    document.querySelectorAll('[data-period]').forEach((el) => {
      el.textContent = MEMBERSHIP_PRICING.period;
    });
  }

  const planSelectButtons = document.querySelectorAll('[data-select-plan]');
  const planDropdown = document.getElementById('planTier');
  const selectedPlanDisplay = document.getElementById('selectedPlanDisplay');
  const inquirySection = document.getElementById('membershipInquiry');

  const updateSelectedPlanSummary = (tierKey) => {
    const plan = MEMBERSHIP_PRICING.plans[tierKey];
    if (selectedPlanDisplay && plan) {
      selectedPlanDisplay.textContent = `${plan.label} Plan (${MEMBERSHIP_PRICING.currency}${plan.price}${MEMBERSHIP_PRICING.period})`;
    }
  };

  if (planDropdown) {
    const params = new URLSearchParams(window.location.search);
    const requestedPlan = params.get('plan');
    if (requestedPlan && MEMBERSHIP_PRICING.plans[requestedPlan]) {
      planDropdown.value = requestedPlan;
    }
    updateSelectedPlanSummary(planDropdown.value);
    planDropdown.addEventListener('change', (e) => {
      updateSelectedPlanSummary(e.target.value);
    });
  }

  if (planSelectButtons.length > 0 && planDropdown && inquirySection) {
    planSelectButtons.forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        const chosenTier = btn.getAttribute('data-select-plan');
        if (MEMBERSHIP_PRICING.plans[chosenTier]) {
          planDropdown.value = chosenTier;
          updateSelectedPlanSummary(chosenTier);
        }
        inquirySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => {
          const nameInput = document.getElementById('fullName');
          if (nameInput) nameInput.focus();
        }, 450);
      });
    });
  }

  // ------------------------------------------------------------------------
  // Shared Netlify Forms submission helper (membership + contact forms)
  // Posts URL-encoded form data to "/" so Netlify Forms stores the entry.
  // Success is only shown once Netlify responds with an OK status.
  // ------------------------------------------------------------------------
  const submitToNetlify = (form, feedbackEl, messages) => {
    if (form.dataset.submitting === 'true') return;

    const submitBtn = form.querySelector('[type="submit"]');
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';

    form.dataset.submitting = 'true';
    form.setAttribute('aria-busy', 'true');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    const formData = new FormData(form);
    if (!formData.has('form-name')) {
      formData.append('form-name', form.getAttribute('name'));
    }

    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(formData).toString()
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Form submission failed with status ${response.status}`);
        }
        form.reset();
        if (typeof messages.onReset === 'function') messages.onReset();
        feedbackEl.className = 'form-feedback success';
        feedbackEl.textContent = messages.success;
      })
      .catch(() => {
        feedbackEl.className = 'form-feedback error';
        feedbackEl.textContent = messages.error;
      })
      .finally(() => {
        delete form.dataset.submitting;
        form.removeAttribute('aria-busy');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      });
  };

  const inquiryForm = document.getElementById('membershipInquiryForm');
  const formFeedback = document.getElementById('formFeedback');

  if (inquiryForm && formFeedback) {
    const setFieldError = (inputEl, errorId, hasError) => {
      const errorEl = document.getElementById(errorId);
      if (!inputEl || !errorEl) return;
      inputEl.classList.toggle('input-error', hasError);
      errorEl.classList.toggle('visible', hasError);
    };

    const fieldMap = [
      { id: 'fullName', err: 'errFullName' },
      { id: 'emailAddress', err: 'errEmail' },
      { id: 'phoneNumber', err: 'errPhone' },
      { id: 'planTier', err: 'errPlan' }
    ];

    fieldMap.forEach(({ id, err }) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => setFieldError(el, err, false));
        el.addEventListener('change', () => setFieldError(el, err, false));
      }
    });

    inquiryForm.addEventListener('submit', (event) => {
      const fullName = document.getElementById('fullName');
      const email = document.getElementById('emailAddress');
      const phone = document.getElementById('phoneNumber');
      const planTier = document.getElementById('planTier');
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const phoneDigits = phone.value.replace(/\D/g, '');

      const nameInvalid = fullName.value.trim().length < 2;
      const emailInvalid = !emailRegex.test(email.value.trim());
      const phoneInvalid = phoneDigits.length < 7;
      const planInvalid = !planTier.value;

      setFieldError(fullName, 'errFullName', nameInvalid);
      setFieldError(email, 'errEmail', emailInvalid);
      setFieldError(phone, 'errPhone', phoneInvalid);
      setFieldError(planTier, 'errPlan', planInvalid);

      formFeedback.className = 'form-feedback';
      formFeedback.textContent = '';

      if (nameInvalid || emailInvalid || phoneInvalid || planInvalid) {
        event.preventDefault();
        formFeedback.classList.add('error');
        formFeedback.textContent = 'Please correct the highlighted fields above before submitting your membership inquiry.';
        return;
      }

      event.preventDefault();
      submitToNetlify(inquiryForm, formFeedback, {
        success: 'Thank you! Your membership inquiry has been received. Our team will contact you shortly.',
        error: 'Sorry, we could not send your inquiry right now. Please try again in a moment or contact us directly.',
        onReset: () => {
          if (planDropdown) updateSelectedPlanSummary(planDropdown.value);
        }
      });
    });
  }

  // ========================================================================
  // 5. Shared Accessible FAQ Accordions (membership.html, programs.html, contact.html)
  // ========================================================================
  const faqItems = document.querySelectorAll('.faq-item');
  if (faqItems.length > 0) {
    faqItems.forEach((item) => {
      const trigger = item.querySelector('.faq-question');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');

        faqItems.forEach((other) => {
          other.classList.remove('open');
          const otherBtn = other.querySelector('.faq-question');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });

        if (!isOpen) {
          item.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  // ========================================================================
  // 6. Trainer Specialization Filtering & Profile Quick-View (trainers.html)
  // ========================================================================
  const filterButtons = document.querySelectorAll('[data-trainer-filter]');
  const trainerCards = document.querySelectorAll('.trainer-card');

  if (filterButtons.length > 0 && trainerCards.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selectedCategory = btn.getAttribute('data-trainer-filter');

        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        trainerCards.forEach((card) => {
          const cardCategory = card.getAttribute('data-specialization');
          const matches = selectedCategory === 'all' || cardCategory === selectedCategory;
          card.classList.toggle('is-hidden', !matches);
        });
      });
    });
  }

  const trainerProfileModal = document.getElementById('trainerProfileModal');
  const closeTrainerModalBtn = document.getElementById('closeTrainerModalBtn');
  const viewProfileTriggers = document.querySelectorAll('[data-view-trainer]');

  if (trainerProfileModal && closeTrainerModalBtn && viewProfileTriggers.length > 0) {
    const modalPhoto = document.getElementById('modalTrainerPhoto');
    const modalName = document.getElementById('modalTrainerName');
    const modalRole = document.getElementById('modalTrainerRole');
    const modalSpec = document.getElementById('modalTrainerSpec');
    const modalExp = document.getElementById('modalTrainerExp');
    const modalBio = document.getElementById('modalTrainerBio');
    const modalBookLink = document.getElementById('modalTrainerBookLink');
    let lastFocusedTrigger = null;

    const openTrainerModal = (card) => {
      if (!card) return;
      const imgEl = card.querySelector('.trainer-photo-wrap img');
      const nameEl = card.querySelector('.trainer-name');
      const roleEl = card.querySelector('.trainer-role');
      const specEl = card.querySelector('.trainer-spec-tag');
      const expEl = card.querySelector('.trainer-exp-badge');
      const bioEl = card.querySelector('.trainer-bio');

      if (modalPhoto && imgEl) {
        modalPhoto.src = imgEl.getAttribute('src');
        modalPhoto.alt = imgEl.getAttribute('alt');
      }
      if (modalName && nameEl) modalName.textContent = nameEl.textContent;
      if (modalRole && roleEl) modalRole.textContent = roleEl.textContent;
      if (modalSpec && specEl) modalSpec.textContent = specEl.textContent;
      if (modalExp && expEl) modalExp.textContent = expEl.textContent;
      if (modalBio && bioEl) modalBio.textContent = bioEl.textContent;
      if (modalBookLink && nameEl) {
        modalBookLink.href = `contact.html?subject=personal-training&trainer=${encodeURIComponent(nameEl.textContent.trim())}`;
      }

      trainerProfileModal.classList.add('active');
      trainerProfileModal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      closeTrainerModalBtn.focus();
    };

    const closeTrainerModal = () => {
      trainerProfileModal.classList.remove('active');
      trainerProfileModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (lastFocusedTrigger) lastFocusedTrigger.focus();
    };

    viewProfileTriggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        lastFocusedTrigger = btn;
        openTrainerModal(btn.closest('.trainer-card'));
      });
    });

    closeTrainerModalBtn.addEventListener('click', closeTrainerModal);

    trainerProfileModal.addEventListener('click', (event) => {
      if (event.target === trainerProfileModal) closeTrainerModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && trainerProfileModal.classList.contains('active')) {
        closeTrainerModal();
      }
    });
  }

  // ========================================================================
  // 7. Programs Filtering, Quick-View, Training Style Finder & BMI Calculator
  // ========================================================================
  const programFilterBtns = document.querySelectorAll('[data-program-filter]');
  const programCards = document.querySelectorAll('.program-card');

  if (programFilterBtns.length > 0 && programCards.length > 0) {
    programFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filterValue = btn.getAttribute('data-program-filter');

        programFilterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        programCards.forEach((card) => {
          const category = card.getAttribute('data-program-category');
          const show = filterValue === 'all' || category === filterValue;
          card.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  const programModal = document.getElementById('programDetailModal');
  const closeProgramModalBtn = document.getElementById('closeProgramModalBtn');
  const programLearnMoreBtns = document.querySelectorAll('[data-learn-program]');

  if (programModal && closeProgramModalBtn && programLearnMoreBtns.length > 0) {
    const pModalPhoto = document.getElementById('modalProgramPhoto');
    const pModalTitle = document.getElementById('modalProgramTitle');
    const pModalFocus = document.getElementById('modalProgramFocus');
    const pModalLevel = document.getElementById('modalProgramLevel');
    const pModalDesc = document.getElementById('modalProgramDesc');
    const pModalFormat = document.getElementById('modalProgramFormat');
    const pModalBookLink = document.getElementById('modalProgramBookLink');
    let lastProgramTrigger = null;

    const openProgramModal = (card) => {
      if (!card) return;
      const img = card.querySelector('.program-photo-wrap img');
      const title = card.querySelector('.program-title');
      const focus = card.querySelector('.program-focus-tag');
      const level = card.querySelector('.program-level-badge');
      const desc = card.querySelector('.program-desc');
      const format = card.getAttribute('data-session-format') || '45–60 Min Structured Session';

      if (pModalPhoto && img) {
        pModalPhoto.src = img.getAttribute('src');
        pModalPhoto.alt = img.getAttribute('alt');
      }
      if (pModalTitle && title) pModalTitle.textContent = title.textContent;
      if (pModalFocus && focus) pModalFocus.textContent = focus.textContent;
      if (pModalLevel && level) pModalLevel.textContent = level.textContent;
      if (pModalDesc && desc) pModalDesc.textContent = desc.textContent;
      if (pModalFormat) pModalFormat.textContent = format;
      if (pModalBookLink && title) {
        pModalBookLink.href = `contact.html?subject=programs&program=${encodeURIComponent(title.textContent.trim())}`;
      }

      programModal.classList.add('active');
      programModal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      closeProgramModalBtn.focus();
    };

    const closeProgramModal = () => {
      programModal.classList.remove('active');
      programModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (lastProgramTrigger) lastProgramTrigger.focus();
    };

    programLearnMoreBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        lastProgramTrigger = btn;
        openProgramModal(btn.closest('.program-card'));
      });
    });

    closeProgramModalBtn.addEventListener('click', closeProgramModal);

    programModal.addEventListener('click', (event) => {
      if (event.target === programModal) closeProgramModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && programModal.classList.contains('active')) {
        closeProgramModal();
      }
    });
  }

  const TRAINING_STYLES = {
    strength: {
      title: 'Recommended: Strength Training & Muscle Building',
      desc: 'Ideal if your goal is increasing maximal barbell strength, building dense lean muscle mass, and following progressive overload blocks with calibrated free weights.',
      tags: ['Barbell & Dumbbell Focus', '3–4 Days / Week', 'All Levels Supported']
    },
    fatloss: {
      title: 'Recommended: Weight Loss & HIIT Training',
      desc: 'Combines high-output metabolic intervals on our sprint turf with full-body resistance circuits to elevate calorie burn while preserving lean muscle.',
      tags: ['High Calorie Expenditure', '45-Min Conditioning Blocks', 'Coach-Paced Intensity']
    },
    mobility: {
      title: 'Recommended: Functional Fitness',
      desc: 'Designed for everyday athleticism, joint resilience, core stability, and multi-planar movement using kettlebells, sleds, and bodyweight mechanics.',
      tags: ['Joint Mobility & Core', 'Low-Impact Options', 'Real-World Endurance']
    },
    custom: {
      title: 'Recommended: 1-on-1 Personal Training',
      desc: 'Best for members seeking individualized programming, dedicated form coaching, flexible scheduling, and milestone-driven accountability.',
      tags: ['100% Custom Roadmap', '1-on-1 Coach Attention', 'Baseline Assessment Included']
    }
  };

  const styleTabBtns = document.querySelectorAll('[data-style-goal]');
  if (styleTabBtns.length > 0) {
    const styleTitle = document.getElementById('styleResultTitle');
    const styleDesc = document.getElementById('styleResultDesc');
    const styleTags = document.getElementById('styleResultTags');

    styleTabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-style-goal');
        const data = TRAINING_STYLES[key];
        if (!data) return;

        styleTabBtns.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        if (styleTitle) styleTitle.textContent = data.title;
        if (styleDesc) styleDesc.textContent = data.desc;
        if (styleTags) {
          styleTags.innerHTML = data.tags.map((tag) => `<span>${tag}</span>`).join('');
        }
      });
    });
  }

  const bmiForm = document.getElementById('bmiCalculatorForm');
  if (bmiForm) {
    const heightInput = document.getElementById('bmiHeight');
    const weightInput = document.getElementById('bmiWeight');
    const errHeight = document.getElementById('errBmiHeight');
    const errWeight = document.getElementById('errBmiWeight');
    const bmiErrorBanner = document.getElementById('bmiErrorBanner');
    const bmiResultCard = document.getElementById('bmiResultCard');
    const bmiScoreValue = document.getElementById('bmiScoreValue');
    const bmiCategoryBadge = document.getElementById('bmiCategoryBadge');
    const bmiMessage = document.getElementById('bmiMessage');

    heightInput.addEventListener('input', () => {
      heightInput.classList.remove('input-error');
      if (errHeight) errHeight.classList.remove('visible');
    });

    weightInput.addEventListener('input', () => {
      weightInput.classList.remove('input-error');
      if (errWeight) errWeight.classList.remove('visible');
    });

    bmiForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const rawHeight = heightInput.value.trim();
      const rawWeight = weightInput.value.trim();
      const heightCm = Number(rawHeight);
      const weightKg = Number(rawWeight);

      const heightInvalid = rawHeight === '' || Number.isNaN(heightCm) || heightCm < 100 || heightCm > 250;
      const weightInvalid = rawWeight === '' || Number.isNaN(weightKg) || weightKg < 30 || weightKg > 300;

      heightInput.classList.toggle('input-error', heightInvalid);
      weightInput.classList.toggle('input-error', weightInvalid);
      if (errHeight) errHeight.classList.toggle('visible', heightInvalid);
      if (errWeight) errWeight.classList.toggle('visible', weightInvalid);

      if (heightInvalid || weightInvalid) {
        if (bmiErrorBanner) {
          bmiErrorBanner.className = 'form-feedback error';
          bmiErrorBanner.textContent = 'Please enter a valid height (100–250 cm) and weight (30–300 kg) to calculate your BMI.';
        }
        return;
      }

      if (bmiErrorBanner) {
        bmiErrorBanner.className = 'form-feedback';
        bmiErrorBanner.textContent = '';
      }

      const heightMeters = heightCm / 100;
      const bmi = weightKg / (heightMeters * heightMeters);
      const roundedBmi = bmi.toFixed(1);

      let category = '';
      let badgeClass = 'bmi-category-badge';
      let guidance = '';

      if (bmi < 18.5) {
        category = 'Underweight';
        badgeClass += ' cat-underweight';
        guidance = `A BMI of ${roundedBmi} falls in the Underweight range. Pairing progressive Muscle Building and Strength Training with nutrient-dense meals can help build healthy lean mass.`;
      } else if (bmi < 25) {
        category = 'Normal Weight';
        badgeClass += ' cat-normal';
        guidance = `A BMI of ${roundedBmi} falls within the Normal Weight range. Maintain your momentum with balanced Strength Training, Functional Fitness, and consistent weekly conditioning.`;
      } else if (bmi < 30) {
        category = 'Overweight';
        badgeClass += ' cat-overweight';
        guidance = `A BMI of ${roundedBmi} falls in the Overweight range. Combining structured Weight Loss resistance circuits with HIIT Training supports sustainable fat reduction and cardiovascular stamina.`;
      } else {
        category = 'Obesity';
        badgeClass += ' cat-obese';
        guidance = `A BMI of ${roundedBmi} falls in the Obesity range. Starting with a guided fitness assessment and low-impact Personal Training or Functional Fitness helps build safe, steady progress.`;
      }

      if (bmiResultCard) bmiResultCard.classList.add('has-result');
      if (bmiScoreValue) bmiScoreValue.textContent = roundedBmi;
      if (bmiCategoryBadge) {
        bmiCategoryBadge.className = badgeClass;
        bmiCategoryBadge.textContent = category;
      }
      if (bmiMessage) bmiMessage.textContent = guidance;
    });
  }

  // ========================================================================
  // 8. Editable Contact Information, WhatsApp & Contact Form (contact.html)
  // ========================================================================
  const IRON_HOUSE_CONTACT = {
    phoneDisplay: '+1 (555) 010-2400 [Placeholder]',
    phoneHref: 'tel:+15550102400',
    whatsappNumber: '15550102400',
    whatsappPrefill: 'Hello IRON HOUSE! I would like to learn more about memberships and training programs.',
    emailDisplay: 'contact@ironhouse-placeholder.example',
    emailHref: 'mailto:contact@ironhouse-placeholder.example',
    addressLine1: '100 Ironworks Avenue, Suite 200 [Editable Location]',
    addressLine2: 'District Center, City, State 00000',
    mapSearchUrl: 'https://maps.google.com/?q=100+Ironworks+Avenue'
  };

  const contactPhoneDisplay = document.getElementById('contactPhoneDisplay');
  const contactPhoneLink = document.getElementById('contactPhoneLink');
  const contactEmailDisplay = document.getElementById('contactEmailDisplay');
  const contactEmailLink = document.getElementById('contactEmailLink');
  const contactAddressLine1 = document.getElementById('contactAddressLine1');
  const contactAddressLine2 = document.getElementById('contactAddressLine2');
  const mapAddressLabel = document.getElementById('mapAddressLabel');
  const externalMapLink = document.getElementById('externalMapLink');
  const whatsappCtaBtn = document.getElementById('whatsappCtaBtn');

  if (contactPhoneDisplay) contactPhoneDisplay.textContent = IRON_HOUSE_CONTACT.phoneDisplay;
  if (contactPhoneLink) contactPhoneLink.setAttribute('href', IRON_HOUSE_CONTACT.phoneHref);
  if (contactEmailDisplay) contactEmailDisplay.textContent = IRON_HOUSE_CONTACT.emailDisplay;
  if (contactEmailLink) contactEmailLink.setAttribute('href', IRON_HOUSE_CONTACT.emailHref);
  if (contactAddressLine1) contactAddressLine1.textContent = IRON_HOUSE_CONTACT.addressLine1;
  if (contactAddressLine2) contactAddressLine2.textContent = IRON_HOUSE_CONTACT.addressLine2;
  if (mapAddressLabel) mapAddressLabel.textContent = IRON_HOUSE_CONTACT.addressLine1;
  if (externalMapLink) externalMapLink.setAttribute('href', IRON_HOUSE_CONTACT.mapSearchUrl);

  if (whatsappCtaBtn) {
    const cleanWaDigits = IRON_HOUSE_CONTACT.whatsappNumber.replace(/\D/g, '');
    const encodedMsg = encodeURIComponent(IRON_HOUSE_CONTACT.whatsappPrefill);
    whatsappCtaBtn.setAttribute('href', `https://wa.me/${cleanWaDigits}?text=${encodedMsg}`);
  }

  const contactForm = document.getElementById('contactPageForm');
  const contactFeedback = document.getElementById('contactFormFeedback');
  const contactSubjectSelect = document.getElementById('contactSubject');
  const contactMessageField = document.getElementById('contactMessage');

  if (contactSubjectSelect) {
    const params = new URLSearchParams(window.location.search);
    const requestedSubject = params.get('subject');
    const requestedTrainer = params.get('trainer');
    const requestedProgram = params.get('program');

    if (requestedSubject) {
      const matchingOption = contactSubjectSelect.querySelector(`option[value="${requestedSubject}"]`);
      if (matchingOption) contactSubjectSelect.value = requestedSubject;
    }

    if (contactMessageField && !contactMessageField.value.trim()) {
      if (requestedTrainer) {
        contactMessageField.value = `Hello IRON HOUSE team, I would like to book a personal training consultation with ${requestedTrainer}.`;
      } else if (requestedProgram) {
        contactMessageField.value = `Hello IRON HOUSE team, I would like more details and schedule availability for the ${requestedProgram} program.`;
      }
    }
  }

  if (contactForm && contactFeedback) {
    const toggleContactError = (inputEl, errorId, hasError) => {
      const errorEl = document.getElementById(errorId);
      if (!inputEl || !errorEl) return;
      inputEl.classList.toggle('input-error', hasError);
      errorEl.classList.toggle('visible', hasError);
    };

    const contactFieldMap = [
      { id: 'contactName', err: 'errContactName' },
      { id: 'contactEmail', err: 'errContactEmail' },
      { id: 'contactPhone', err: 'errContactPhone' },
      { id: 'contactSubject', err: 'errContactSubject' },
      { id: 'contactMessage', err: 'errContactMessage' }
    ];

    contactFieldMap.forEach(({ id, err }) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => toggleContactError(el, err, false));
        el.addEventListener('change', () => toggleContactError(el, err, false));
      }
    });

    contactForm.addEventListener('submit', (event) => {
      const nameField = document.getElementById('contactName');
      const emailField = document.getElementById('contactEmail');
      const phoneField = document.getElementById('contactPhone');
      const subjectField = document.getElementById('contactSubject');
      const messageField = document.getElementById('contactMessage');

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const digitsCount = phoneField.value.replace(/\D/g, '').length;

      const nameErr = nameField.value.trim().length < 2;
      const emailErr = !emailPattern.test(emailField.value.trim());
      const phoneErr = digitsCount < 7;
      const subjectErr = subjectField.value.trim() === '';
      const messageErr = messageField.value.trim().length < 10;

      toggleContactError(nameField, 'errContactName', nameErr);
      toggleContactError(emailField, 'errContactEmail', emailErr);
      toggleContactError(phoneField, 'errContactPhone', phoneErr);
      toggleContactError(subjectField, 'errContactSubject', subjectErr);
      toggleContactError(messageField, 'errContactMessage', messageErr);

      contactFeedback.className = 'form-feedback';
      contactFeedback.textContent = '';

      if (nameErr || emailErr || phoneErr || subjectErr || messageErr) {
        event.preventDefault();
        contactFeedback.classList.add('error');
        contactFeedback.textContent = 'Please complete all required fields correctly before submitting your message.';
        return;
      }

      event.preventDefault();
      submitToNetlify(contactForm, contactFeedback, {
        success: 'Thank you! Your message has been sent. Our team will get back to you shortly.',
        error: 'Sorry, we could not send your message right now. Please try again in a moment or reach us on WhatsApp.'
      });
    });
  }
});
