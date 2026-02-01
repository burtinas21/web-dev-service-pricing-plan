// script.js - Pricing Page with Dark Mode, Billing Toggle, Currency, Selection & Modal

// ========================================
// 1. DARK MODE TOGGLE
// ========================================
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
  const icon = themeToggle.querySelector('i');

  // Get saved theme or system preference
  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  let currentTheme = savedTheme || (prefersDark ? 'dark' : 'light');

  // Apply theme immediately
  document.documentElement.setAttribute('data-theme', currentTheme);
  updateThemeIcon(currentTheme);

  // Toggle on click
  themeToggle.addEventListener('click', () => {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);
    updateThemeIcon(currentTheme);
  });

  function updateThemeIcon(theme) {
    if (theme === 'dark') {
      icon.classList.remove('fa-moon');
      icon.classList.add('fa-sun');
    } else {
      icon.classList.remove('fa-sun');
      icon.classList.add('fa-moon');
    }
  }
}

// ========================================
// 2. MONTHLY / YEARLY BILLING TOGGLE
// ========================================
const billingSwitch = document.getElementById('billingSwitch');

// Base prices (monthly)
const plans = {
  basic:      { monthly: 0,   yearly: 0 },
  pro:        { monthly: 19,  yearly: 182 },   // ~20% discount example
  enterprise: { monthly: 99,  yearly: 950 }    // custom discount example
};

function updatePrices(isYearly = billingSwitch.checked) {
  Object.keys(plans).forEach(planKey => {
    const card = document.querySelector(`.card.${planKey}`);
    if (!card) return;

    const priceEl = card.querySelector('.price');
    if (!priceEl) return;

    const amount = isYearly ? plans[planKey].yearly : plans[planKey].monthly;

    // Simple fade animation for price change
    priceEl.style.opacity = '0';
    setTimeout(() => {
      priceEl.innerHTML = `$${amount} <span>/${isYearly ? 'year' : 'month'}</span>`;
      priceEl.style.opacity = '1';
    }, 150);
  });
}

// Initial update
if (billingSwitch) {
  updatePrices(billingSwitch.checked);
  billingSwitch.addEventListener('change', () => updatePrices());
}

// ========================================
// 3. PLAN SELECTION & HIGHLIGHT
// ========================================
function selectPlan(planName) {
  // Remove selection from all
  document.querySelectorAll('.card').forEach(c => c.classList.remove('selected'));
  
  // Add to chosen one
  const selectedCard = document.querySelector(`.card[data-plan="${planName}"]`);
  if (selectedCard) {
    selectedCard.classList.add('selected');
    localStorage.setItem('selectedPlan', planName);
  }
}

// Restore saved selection on load
window.addEventListener('load', () => {
  const savedPlan = localStorage.getItem('selectedPlan');
  if (savedPlan) {
    selectPlan(savedPlan);
  }
});

// Click on card (except button) or button
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('click', (e) => {
    const plan = card.dataset.plan;
    if (plan) {
      selectPlan(plan);
    }
  });
});

// ========================================
// 4. CURRENCY SWITCH (USD ↔ ETB)
// ========================================
const currencySelect = document.getElementById('currencySelect');
const ETB_RATE = 120; // approximate rate 1 USD ≈ 120 ETB (update when needed)

if (currencySelect) {
  currencySelect.addEventListener('change', () => {
    const currency = currencySelect.value;
    document.querySelectorAll('.card').forEach(card => {
      const planKey = card.dataset.plan;
      if (!planKey) return;

      const priceEl = card.querySelector('.price');
      if (!priceEl) return;

      let amount = billingSwitch.checked ? plans[planKey].yearly : plans[planKey].monthly;

      if (currency === 'ETB') {
        amount = Math.round(amount * ETB_RATE);
      }

      priceEl.innerHTML = `${currency === 'ETB' ? 'ብር ' : '$'}${amount} <span>/${billingSwitch.checked ? 'year' : 'month'}</span>`;
    });
  });
}

// ========================================
// 5. MODAL / SIGN-UP FORM
// ========================================
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-plan-title');
const closeBtn = document.querySelector('.close');
const signupForm = document.getElementById('signupForm');
const successMsg = document.getElementById('success-message');

if (modal && closeBtn) {
  // Open modal when clicking "Get Started" / "Contact Us"
  document.querySelectorAll('.get-started').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation(); // prevent card click from interfering
      const plan = btn.dataset.plan;
      if (plan) {
        selectPlan(plan);
        modalTitle.textContent = `Sign up for ${plan.charAt(0).toUpperCase() + plan.slice(1)}`;
        modal.style.display = 'flex';
        successMsg.classList.add('hidden');
        signupForm.reset();
      }
    });
  });

  // Close modal
  closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });

  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });

  // Fake form submission
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      signupForm.style.display = 'none';
      successMsg.classList.remove('hidden');

      // Auto-close after 2.5 seconds
      setTimeout(() => {
        modal.style.display = 'none';
        signupForm.style.display = 'block';
        successMsg.classList.add('hidden');
      }, 2500);
    });
  }
}