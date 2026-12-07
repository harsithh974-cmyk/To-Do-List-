// Wait until the HTML document is fully loaded before accessing DOM elements
document.addEventListener("DOMContentLoaded", () => {
  // Select the billing toggle buttons, price amounts, period labels, and CTA buttons
  const toggleButtons = document.querySelectorAll(".toggle-btn");
  const priceAmounts = document.querySelectorAll(".price-amount");
  const pricePeriods = document.querySelectorAll(".price-period");
  const ctaButtons = document.querySelectorAll(".cta-btn");
  const selectionStatus = document.getElementById("selection-status");

  // Track the currently active billing mode ("monthly" or "yearly")
  let currentBilling = "monthly";

  /**
   * Update all pricing cards and toggle button states for the chosen billing cycle.
   * @param {string} billingCycle - Either "monthly" or "yearly"
   */
  function updatePricing(billingCycle) {
    currentBilling = billingCycle;
    const isYearly = billingCycle === "yearly";

    // 1. Update active styling and aria-pressed on each billing toggle button
    toggleButtons.forEach((button) => {
      const isSelected = button.dataset.billing === billingCycle;
      button.classList.toggle("is-active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    // 2. Read the price directly from HTML data-monthly / data-yearly attributes
    priceAmounts.forEach((priceElement) => {
      const nextPrice = isYearly
        ? priceElement.dataset.yearly
        : priceElement.dataset.monthly;

      priceElement.textContent = nextPrice;

      // Replay the subtle price update animation
      priceElement.classList.remove("is-updating");
      void priceElement.offsetWidth;
      priceElement.classList.add("is-updating");
    });

    // 3. Update the period label ("per month" or "per year") on all three cards
    const periodLabel = isYearly ? "per year" : "per month";
    pricePeriods.forEach((periodElement) => {
      periodElement.textContent = periodLabel;
    });
  }

  // Attach click event listeners to both Monthly and Yearly toggle buttons
  toggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedBilling = button.dataset.billing;
      if (selectedBilling !== currentBilling) {
        updatePricing(selectedBilling);
      }
    });
  });

  // Provide accessible interactive feedback when any plan CTA button is clicked
  ctaButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const planName = button.dataset.plan;
      const card = button.closest(".pricing-card");
      const priceValue = card.querySelector(".price-amount").textContent;
      const periodValue = card.querySelector(".price-period").textContent;

      selectionStatus.textContent =
        planName === "Team"
          ? `Team Plan selected ($${priceValue} ${periodValue}) — Our sales team will reach out shortly.`
          : `You selected the ${planName} Plan at $${priceValue} ${periodValue}.`;
      selectionStatus.hidden = false;
    });
  });
});
