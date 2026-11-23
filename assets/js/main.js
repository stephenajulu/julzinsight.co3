/**
 * JULZ INSIGHT — Client Runtime Engine
 * Pure Vanilla JS, WCAG 2.2 Compliant, PWA Ready, Offline Capable
 */

(function () {
  'use strict';

  // 1. PWA Service Worker Registration
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.warn('SW registration skipped:', err);
      });
    });
  }

  // 2. Mobile Menu Toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileDrawer.classList.toggle('is-open', !isExpanded);
      if (!isExpanded) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.classList.remove('is-open');
        document.body.style.overflow = '';
        menuToggle.focus();
      }
    });
  }

  // 3. Desktop Section Rail Observer (Sysfacts-Inspired)
  const railLinks = document.querySelectorAll('.rail-link');
  const sections = document.querySelectorAll('section[data-sec]');

  if (railLinks.length > 0 && sections.length > 0) {
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const secId = entry.target.getAttribute('data-sec');
          railLinks.forEach((link) => {
            const isCurrent = link.getAttribute('data-rail-sec') === secId;
            link.classList.toggle('is-active', isCurrent);
            if (isCurrent) {
              link.setAttribute('aria-current', 'location');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        }
      });
    }, observerOptions);

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // 4. Live Interactive ROI & SaaS Waste Calculator
  const slider = document.getElementById('roi-team-slider');
  const teamValDisplay = document.getElementById('roi-team-val');
  const currencyToggle = document.getElementById('roi-currency-toggle');

  const metricSaasSpend = document.getElementById('metric-saas-spend');
  const metricJulzCost = document.getElementById('metric-julz-cost');
  const metricSavingsAnnual = document.getElementById('metric-savings-annual');
  const metricSavingsThreeYear = document.getElementById('metric-savings-3yr');

  let currentCurrency = localStorage.getItem('julz_currency') || 'KES';
  const USD_RATE = 130.0;

  function formatMoney(amountKes, currency) {
    if (currency === 'USD') {
      const usd = Math.round(amountKes / USD_RATE);
      return '$' + usd.toLocaleString();
    }
    return 'KES ' + Math.round(amountKes).toLocaleString();
  }

  function updateRoiCalculations() {
    if (!slider || !metricSaasSpend) return;

    const teamSize = parseInt(slider.value, 10);
    if (teamValDisplay) teamValDisplay.textContent = teamSize + ' Team Members';

    // Standard African SME SaaS waste model per employee/month:
    // M365/Google ($15) + Slack ($8) + Cloud Storage ($12) + Miscellaneous Zapier/QuickBooks ($15) = ~$50 / KES 6,500
    const monthlySaaSPerUser = 6500;
    const annualSaaSTotal = teamSize * monthlySaaSPerUser * 12;

    // Julz Insight flat managed model:
    // 1-15 employees: Core Workplace (KES 22,000/mo) = KES 264,000/yr
    // 16-50 employees: Growth Operations (KES 48,000/mo) = KES 576,000/yr
    // 51+ employees: Enterprise Intelligence (KES 85,000/mo) = KES 1,020,000/yr
    let annualJulzCost = 264000;
    if (teamSize > 15 && teamSize <= 50) {
      annualJulzCost = 576000;
    } else if (teamSize > 50) {
      annualJulzCost = 1020000;
    }

    const annualNetSavings = Math.max(annualSaaSTotal - annualJulzCost, 120000);
    const threeYearNetSavings = annualNetSavings * 3;

    metricSaasSpend.textContent = formatMoney(annualSaaSTotal, currentCurrency);
    metricJulzCost.textContent = formatMoney(annualJulzCost, currentCurrency);
    metricSavingsAnnual.textContent = formatMoney(annualNetSavings, currentCurrency);
    metricSavingsThreeYear.textContent = formatMoney(threeYearNetSavings, currentCurrency);
  }

  if (slider) {
    slider.addEventListener('input', updateRoiCalculations);
    updateRoiCalculations();
  }

  if (currencyToggle) {
    currencyToggle.addEventListener('click', () => {
      currentCurrency = currentCurrency === 'KES' ? 'USD' : 'KES';
      localStorage.setItem('julz_currency', currentCurrency);
      currencyToggle.textContent = 'Switch to ' + (currentCurrency === 'KES' ? 'USD ($)' : 'KES');
      updateRoiCalculations();
    });
  }

  // 5. Accessible FAQ Accordions
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

      // Optional: close other open accordions in the same group
      const parent = item.parentElement;
      if (parent) {
        parent.querySelectorAll('.faq-item.is-open').forEach((openItem) => {
          if (openItem !== item) {
            openItem.classList.remove('is-open');
            openItem.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
          }
        });
      }

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      item.classList.toggle('is-open', !isExpanded);
    });
  });

  // 6. InsightBox Appliance Tab Selector
  const modelButtons = document.querySelectorAll('[data-model-target]');
  const specDisplays = document.querySelectorAll('[data-model-spec]');

  modelButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-model-target');
      modelButtons.forEach((b) => b.classList.remove('btn-primary', 'is-active'));
      modelButtons.forEach((b) => b.classList.add('btn-outline'));
      btn.classList.add('btn-primary', 'is-active');
      btn.classList.remove('btn-outline');

      specDisplays.forEach((spec) => {
        if (spec.getAttribute('data-model-spec') === target) {
          spec.style.display = 'block';
        } else {
          spec.style.display = 'none';
        }
      });
    });
  });

  // 7. Generic Platform Tour Tabs
  const tabButtons = document.querySelectorAll('[data-tab-target]');
  const tabPanels = document.querySelectorAll('[data-tab-panel]');

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab-target');
      tabButtons.forEach((b) => {
        b.classList.remove('is-active', 'btn-primary');
        b.classList.add('btn-outline');
      });
      btn.classList.add('is-active', 'btn-primary');
      btn.classList.remove('btn-outline');

      tabPanels.forEach((panel) => {
        if (panel.getAttribute('data-tab-panel') === target) {
          panel.style.display = 'block';
        } else {
          panel.style.display = 'none';
        }
      });
    });
  });

  // 8. Native Booking Modal Controller
  const modal = document.getElementById('booking-modal');
  const openButtons = document.querySelectorAll('[data-open-booking]');
  const closeButtons = document.querySelectorAll('[data-close-booking]');

  openButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (modal && typeof modal.showModal === 'function') {
        modal.showModal();
        document.body.style.overflow = 'hidden';
      } else {
        // Fallback for older browsers
        window.location.href = '/bottleneck-call/';
      }
    });
  });

  closeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (modal) {
        modal.close();
        document.body.style.overflow = '';
      }
    });
  });

  if (modal) {
    modal.addEventListener('click', (e) => {
      // Close on backdrop click
      const rect = modal.getBoundingClientRect();
      const isInDialog = (
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width
      );
      if (!isInDialog) {
        modal.close();
        document.body.style.overflow = '';
      }
    });

    modal.addEventListener('close', () => {
      document.body.style.overflow = '';
    });
  }

  // 9. Booking Modal Internal Tabs Switcher (Cal.com vs Form)
  const dialogTabBtns = document.querySelectorAll('[data-dialog-tab]');
  const dialogPanels = document.querySelectorAll('[data-dialog-panel]');
  dialogTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-dialog-tab');
      dialogTabBtns.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      dialogPanels.forEach((panel) => {
        if (panel.getAttribute('data-dialog-panel') === target) {
          panel.style.display = 'block';
        } else {
          panel.style.display = 'none';
        }
      });
    });
  });

})();
