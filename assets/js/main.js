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
    const closeMobileDrawer = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileDrawer.classList.remove('is-open');
      mobileDrawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      const nextExpanded = !isExpanded;
      menuToggle.setAttribute('aria-expanded', String(nextExpanded));
      mobileDrawer.classList.toggle('is-open', nextExpanded);
      mobileDrawer.setAttribute('aria-hidden', String(!nextExpanded));
      document.body.style.overflow = nextExpanded ? 'hidden' : '';
    });

    mobileDrawer.querySelectorAll('a, [data-open-booking]').forEach((item) => {
      item.addEventListener('click', () => closeMobileDrawer());
    });

    // Close on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        closeMobileDrawer();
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
        spec.classList.toggle('is-hidden', spec.getAttribute('data-model-spec') !== target);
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
        panel.classList.toggle('is-hidden', panel.getAttribute('data-tab-panel') !== target);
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
        window.location.href = (modal && modal.getAttribute('data-fallback-url')) || '/contact/';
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

  // 10. Assessment Forms Progressive Handler (mailto + copy + Cal.com shortcut)
  const assessmentForms = document.querySelectorAll('form[data-assessment-form]');
  assessmentForms.forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const title = form.getAttribute('data-form-title') || 'Infrastructure Assessment Request';
      const org = (formData.get('organization') || '').toString().trim();
      const name = (formData.get('name') || '').toString().trim();

      const lines = [];
      formData.forEach((value, key) => {
        const cleanVal = String(value || '').trim();
        if (cleanVal) {
          const label = key.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
          lines.push(label + ': ' + cleanVal);
        }
      });

      const bodyText = lines.join('\n');
      const subject = title + (org ? ' — ' + org : (name ? ' — ' + name : ''));
      const mailtoHref = 'mailto:advisory@julzinsight.com?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(bodyText);

      let statusBox = form.querySelector('.form-submit-status');
      if (!statusBox) {
        statusBox = document.createElement('div');
        statusBox.className = 'form-submit-status';
        statusBox.setAttribute('role', 'status');
        statusBox.setAttribute('aria-live', 'polite');
        form.appendChild(statusBox);
      }

      statusBox.textContent = '';

      const heading = document.createElement('div');
      heading.className = 'form-status-heading';
      heading.textContent = 'Specification Ready for Advisory Dispatch';

      const desc = document.createElement('p');
      desc.className = 'form-status-desc';
      desc.textContent = 'Send this formatted brief directly via your corporate email client, copy it, or choose a live session time right away.';

      const actions = document.createElement('div');
      actions.className = 'form-status-actions';

      const mailBtn = document.createElement('a');
      mailBtn.href = mailtoHref;
      mailBtn.className = 'btn btn-primary';
      mailBtn.textContent = 'Send via Email Client';
      actions.appendChild(mailBtn);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-outline';
      copyBtn.textContent = 'Copy Brief';
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(subject + '\n\n' + bodyText).then(() => {
            copyBtn.textContent = 'Copied';
            setTimeout(() => { copyBtn.textContent = 'Copy Brief'; }, 2500);
          }).catch(() => {});
        }
      });
      actions.appendChild(copyBtn);

      const calTabBtn = modal ? modal.querySelector('[data-dialog-tab="calendar"]') : null;
      if (form.closest('#booking-modal') && calTabBtn) {
        const calBtn = document.createElement('button');
        calBtn.type = 'button';
        calBtn.className = 'btn btn-outline';
        calBtn.textContent = 'Switch to Live Calendar';
        calBtn.addEventListener('click', () => calTabBtn.click());
        actions.appendChild(calBtn);
      }

      statusBox.appendChild(heading);
      statusBox.appendChild(desc);
      statusBox.appendChild(actions);

      window.location.href = mailtoHref;
    });
  });

  // 11. Business Infrastructure Health Check (8-Area Interactive Scorecard)
  const hcConfigEl = document.getElementById('health-check-config');
  const hcIntro = document.getElementById('hc-intro');
  const hcWizard = document.getElementById('hc-wizard');
  const hcReport = document.getElementById('hc-report');
  const hcLaunchBtn = document.getElementById('hc-launch-btn');

  if (hcConfigEl && hcIntro && hcWizard && hcReport && hcLaunchBtn) {
    let hcData = null;
    try {
      hcData = JSON.parse(hcConfigEl.textContent);
    } catch (err) {
      console.warn('Health check config parse error:', err);
    }

    if (hcData && Array.isArray(hcData.areas) && hcData.areas.length > 0) {
      const areas = hcData.areas;
      const answers = new Array(areas.length).fill(null);
      let stepIndex = 0;

      const stepTitle = document.getElementById('hc-step-title');
      const stepCounter = document.getElementById('hc-step-counter');
      const progressFill = document.getElementById('hc-progress-fill');
      const questionStage = document.getElementById('hc-question-stage');
      const questionText = document.getElementById('hc-question-text');
      const optionsList = document.getElementById('hc-options-list');
      const prevBtn = document.getElementById('hc-prev-btn');
      const nextBtn = document.getElementById('hc-next-btn');
      const closeBtn = document.getElementById('hc-close-btn');
      const leadStage = document.getElementById('hc-lead-stage');
      const backToQ8Btn = document.getElementById('hc-back-to-q8');
      const leadError = document.getElementById('hc-lead-error');
      const printBtn = document.getElementById('hc-print-btn');
      const retakeBtn = document.getElementById('hc-retake-btn');
      const bookQualifiedBtn = document.getElementById('hc-book-qualified-btn');

      const renderStep = () => {
        const area = areas[stepIndex];
        stepTitle.textContent = area.label;
        stepCounter.textContent = 'Area ' + (stepIndex + 1) + ' of ' + areas.length;
        progressFill.style.width = (((stepIndex + 1) / (areas.length + 1)) * 100).toFixed(1) + '%';
        questionText.textContent = area.question;
        optionsList.textContent = '';

        area.options.forEach((opt, optIdx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'hc-option-btn' + (answers[stepIndex] === optIdx ? ' is-selected' : '');
          btn.setAttribute('role', 'radio');
          btn.setAttribute('aria-checked', answers[stepIndex] === optIdx ? 'true' : 'false');

          const marker = document.createElement('span');
          marker.className = 'hc-option-marker';
          marker.setAttribute('aria-hidden', 'true');

          const labelSpan = document.createElement('span');
          labelSpan.textContent = opt.label;

          btn.appendChild(marker);
          btn.appendChild(labelSpan);

          btn.addEventListener('click', () => {
            answers[stepIndex] = optIdx;
            optionsList.querySelectorAll('.hc-option-btn').forEach((other, idx) => {
              const selected = idx === optIdx;
              other.classList.toggle('is-selected', selected);
              other.setAttribute('aria-checked', selected ? 'true' : 'false');
            });
            nextBtn.disabled = false;
          });

          optionsList.appendChild(btn);
        });

        prevBtn.disabled = stepIndex === 0;
        nextBtn.disabled = answers[stepIndex] === null;
        nextBtn.textContent = stepIndex === areas.length - 1 ? 'Continue to Results →' : 'Next Area →';
      };

      const openLeadStage = () => {
        questionStage.classList.add('is-hidden');
        leadStage.classList.remove('is-hidden');
        stepTitle.textContent = 'Unlock Your Personalised Report';
        stepCounter.textContent = 'Final Step';
        progressFill.style.width = '100%';
      };

      const renderReport = (leadInfo) => {
        const results = areas.map((area, idx) => {
          const optIdx = answers[idx] !== null ? answers[idx] : 0;
          const opt = area.options[optIdx] || { score: 0, label: '' };
          return {
            label: area.label,
            short: area.short || area.label,
            score: Number(opt.score) || 0,
            riskNote: area.risk_note,
            quickWin: area.quick_win
          };
        });

        const totalScore = Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length);
        let stageKey = 'growth';
        if (totalScore < 42 && leadInfo.teamSize === '1-15') {
          stageKey = 'core';
        } else if (totalScore < 40) {
          stageKey = 'core';
        } else if (totalScore >= 74 || (leadInfo.teamSize === '150+' && totalScore >= 60)) {
          stageKey = 'enterprise';
        }

        const stageObj = (hcData.stages && hcData.stages[stageKey]) || {
          name: 'Insight Growth',
          badge: 'OPERATIONS & WORKFLOW STAGE',
          summary: '',
          url: '/solution/#models'
        };

        let maturityBand = 'DEVELOPING';
        if (totalScore < 42) maturityBand = 'AT RISK · FRAGMENTED';
        else if (totalScore >= 74) maturityBand = 'RESILIENT · OPTIMISING';

        document.getElementById('hc-report-org').textContent =
          (leadInfo.org ? leadInfo.org + ' — ' : '') + (leadInfo.name ? 'Prepared for ' + leadInfo.name : 'Executive Scorecard');
        document.getElementById('hc-report-maturity-badge').textContent = maturityBand;
        document.getElementById('hc-report-score').textContent = totalScore + '/100';
        document.getElementById('hc-report-stage').textContent = stageObj.name;
        document.getElementById('hc-report-stage-desc').textContent = stageObj.summary || '';

        const stageLink = document.getElementById('hc-stage-link');
        if (stageLink && stageObj.url) {
          stageLink.setAttribute('href', stageObj.url);
        }

        const barsList = document.getElementById('hc-bars-list');
        barsList.textContent = '';
        results.forEach((r) => {
          const row = document.createElement('div');
          const head = document.createElement('div');
          head.className = 'hc-bar-head';
          const lbl = document.createElement('span');
          lbl.textContent = r.short;
          const val = document.createElement('span');
          val.textContent = r.score + '/100';
          head.appendChild(lbl);
          head.appendChild(val);

          const track = document.createElement('div');
          track.className = 'hc-bar-track';
          const fill = document.createElement('div');
          const tierClass = r.score >= 75 ? 'is-high' : (r.score >= 45 ? 'is-mid' : 'is-low');
          fill.className = 'hc-bar-fill ' + tierClass;
          fill.style.width = Math.max(8, Math.min(100, r.score)) + '%';
          track.appendChild(fill);

          row.appendChild(head);
          row.appendChild(track);
          barsList.appendChild(row);
        });

        const lowestAreas = results.slice().sort((a, b) => a.score - b.score).slice(0, 3);
        const riskList = document.getElementById('hc-risk-list');
        const winsList = document.getElementById('hc-wins-list');
        riskList.textContent = '';
        winsList.textContent = '';

        lowestAreas.forEach((item) => {
          const rLi = document.createElement('li');
          rLi.className = 'feature-list-item';
          const rIcon = document.createElement('span');
          rIcon.className = 'check-icon eyebrow-danger';
          rIcon.textContent = '!';
          const rTxt = document.createElement('span');
          const rStrong = document.createElement('strong');
          rStrong.textContent = item.label + ' (' + item.score + '/100): ';
          rTxt.appendChild(rStrong);
          rTxt.appendChild(document.createTextNode(item.riskNote));
          rLi.appendChild(rIcon);
          rLi.appendChild(rTxt);
          riskList.appendChild(rLi);

          const wLi = document.createElement('li');
          wLi.className = 'feature-list-item';
          const wIcon = document.createElement('span');
          wIcon.className = 'check-icon eyebrow-emerald';
          wIcon.textContent = '✓';
          const wTxt = document.createElement('span');
          const wStrong = document.createElement('strong');
          wStrong.textContent = item.short + ': ';
          wTxt.appendChild(wStrong);
          wTxt.appendChild(document.createTextNode(item.quickWin));
          wLi.appendChild(wIcon);
          wLi.appendChild(wTxt);
          winsList.appendChild(wLi);
        });

        const summaryLines = [
          'Business Infrastructure Health Check™ Report',
          'Name: ' + (leadInfo.name || 'Executive Contact'),
          'Organisation: ' + (leadInfo.org || 'Unspecified') + ' (' + leadInfo.teamSize + ')',
          'Work Email: ' + (leadInfo.email || 'Unspecified'),
          'Infrastructure Score: ' + totalScore + '/100 (' + maturityBand + ')',
          'Recommended Path: ' + stageObj.name,
          '',
          'Top Areas Requiring Attention:',
          ...lowestAreas.map((i) => '- ' + i.label + ' (' + i.score + '/100): ' + i.riskNote),
          '',
          'Immediate Quick Wins:',
          ...lowestAreas.map((i) => '- ' + i.quickWin)
        ];
        const summaryBody = summaryLines.join('\n');

        const emailReportBtn = document.getElementById('hc-email-report-btn');
        if (emailReportBtn) {
          emailReportBtn.href = 'mailto:advisory@julzinsight.com?subject=' +
            encodeURIComponent('Health Check Report (' + totalScore + '/100 · ' + stageObj.name + ') — ' + (leadInfo.org || leadInfo.name)) +
            '&body=' + encodeURIComponent(summaryBody);
        }

        // Pre-populate booking dialog intake fields for qualified call handoff
        const intakeName = document.getElementById('intake-name');
        const intakeOrg = document.getElementById('intake-org');
        const intakeBottleneck = document.getElementById('intake-bottleneck');
        if (intakeName && leadInfo.name) intakeName.value = leadInfo.name;
        if (intakeOrg && leadInfo.org) intakeOrg.value = leadInfo.org;
        if (intakeBottleneck) {
          intakeBottleneck.value =
            'Infrastructure Score: ' + totalScore + '/100 | Recommended Path: ' + stageObj.name +
            ' | Priority Gaps: ' + lowestAreas.map((i) => i.short + ' (' + i.score + ')').join(', ');
        }

        hcWizard.classList.add('is-hidden');
        hcReport.classList.remove('is-hidden');
        hcReport.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };

      hcLaunchBtn.addEventListener('click', () => {
        hcIntro.classList.add('is-hidden');
        hcReport.classList.add('is-hidden');
        hcWizard.classList.remove('is-hidden');
        questionStage.classList.remove('is-hidden');
        leadStage.classList.add('is-hidden');
        renderStep();
        hcWizard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });

      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          hcWizard.classList.add('is-hidden');
          hcIntro.classList.remove('is-hidden');
        });
      }

      prevBtn.addEventListener('click', () => {
        if (stepIndex > 0) {
          stepIndex -= 1;
          renderStep();
        }
      });

      nextBtn.addEventListener('click', () => {
        if (answers[stepIndex] === null) return;
        if (stepIndex < areas.length - 1) {
          stepIndex += 1;
          renderStep();
        } else {
          openLeadStage();
        }
      });

      if (backToQ8Btn) {
        backToQ8Btn.addEventListener('click', () => {
          leadStage.classList.add('is-hidden');
          questionStage.classList.remove('is-hidden');
          stepIndex = areas.length - 1;
          renderStep();
        });
      }

      leadStage.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameVal = (document.getElementById('hc-user-name').value || '').trim();
        const orgVal = (document.getElementById('hc-user-org').value || '').trim();
        const emailVal = (document.getElementById('hc-user-email').value || '').trim();
        const sizeVal = document.getElementById('hc-user-size').value || '16-50';

        if (!nameVal || !orgVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
          leadError.classList.remove('is-hidden');
          return;
        }
        leadError.classList.add('is-hidden');
        renderReport({ name: nameVal, org: orgVal, email: emailVal, teamSize: sizeVal });
      });

      if (printBtn) {
        printBtn.addEventListener('click', () => window.print());
      }

      if (retakeBtn) {
        retakeBtn.addEventListener('click', () => {
          answers.fill(null);
          stepIndex = 0;
          hcReport.classList.add('is-hidden');
          hcWizard.classList.remove('is-hidden');
          questionStage.classList.remove('is-hidden');
          leadStage.classList.add('is-hidden');
          renderStep();
        });
      }

      if (bookQualifiedBtn && modal) {
        bookQualifiedBtn.addEventListener('click', () => {
          const calTab = modal.querySelector('[data-dialog-tab="calendar"]');
          if (calTab) calTab.click();
        });
      }
    }
  }

})();
