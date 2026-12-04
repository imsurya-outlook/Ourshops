(() => {
  const form = document.getElementById("gstCalculatorForm");

  if (!form) {
    return;
  }

  const amountInput = document.getElementById("gstAmount");
  const rateSelect = document.getElementById("gstRate");
  const customRateField = document.getElementById("customRateField");
  const customRateInput = document.getElementById("customRate");
  const errorMessage = document.getElementById("gstError");
  const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const roundCurrency = (amount) => Math.round((amount + Number.EPSILON) * 100) / 100;
  const formatCurrency = (amount) => currency.format(amount);

  const getRate = () => {
    if (rateSelect.value === "custom") {
      return Number(customRateInput.value);
    }

    return Number(rateSelect.value);
  };

  const setText = (id, value) => {
    document.getElementById(id).textContent = value;
  };

  const resetResults = () => {
    setText("totalAmount", "₹ —");
    setText("taxableAmount", "₹ —");
    setText("gstAmountResult", "₹ —");
    setText("cgstAmount", "₹ —");
    setText("sgstAmount", "₹ —");
    setText("igstAmount", "₹ —");
    setText("appliedRate", "—");
    document.getElementById("cgstRow").hidden = true;
    document.getElementById("sgstRow").hidden = true;
    document.getElementById("igstRow").hidden = true;
  };

  const updateCustomRate = () => {
    const isCustomRate = rateSelect.value === "custom";
    customRateField.hidden = !isCustomRate;
    customRateInput.disabled = !isCustomRate;
    customRateInput.required = isCustomRate;

    if (!isCustomRate) {
      customRateInput.value = "";
    }
  };

  const calculate = () => {
    const amount = Number(amountInput.value);
    const rate = getRate();
    const isCustomRate = rateSelect.value === "custom";
    const hasAmount = amountInput.value.trim() !== "";
    const isValidAmount = hasAmount && Number.isFinite(amount) && amount >= 0 && amount <= 999999999999.99;
    const isValidRate = Number.isFinite(rate) && rate >= 0 && rate <= 100;

    errorMessage.hidden = true;
    errorMessage.textContent = "";
    resetResults();

    if (!isValidAmount || !isValidRate || (isCustomRate && customRateInput.value.trim() === "")) {
      errorMessage.textContent = !isValidAmount
        ? "Enter an amount between ₹0 and ₹999,999,999,999.99."
        : "Enter a custom GST rate between 0% and 100%.";
      errorMessage.hidden = false;
      return;
    }

    const priceType = form.querySelector('input[name="priceType"]:checked').value;
    const supplyType = form.querySelector('input[name="supplyType"]:checked').value;
    let taxableAmount;
    let gstAmount;
    let totalAmount;

    if (priceType === "inclusive") {
      totalAmount = roundCurrency(amount);
      taxableAmount = rate === 0 ? totalAmount : roundCurrency(totalAmount / (1 + rate / 100));
      gstAmount = roundCurrency(totalAmount - taxableAmount);
    } else {
      taxableAmount = roundCurrency(amount);
      gstAmount = roundCurrency(taxableAmount * rate / 100);
      totalAmount = roundCurrency(taxableAmount + gstAmount);
    }

    setText("totalAmount", formatCurrency(totalAmount));
    setText("taxableAmount", formatCurrency(taxableAmount));
    setText("gstAmountResult", formatCurrency(gstAmount));
    setText("appliedRate", `${rate}%`);
    setText("gstAmountLabel", `GST amount (${rate}%)`);

    if (supplyType === "intra") {
      const cgst = roundCurrency(gstAmount / 2);
      const sgst = roundCurrency(gstAmount - cgst);
      setText("cgstAmount", formatCurrency(cgst));
      setText("sgstAmount", formatCurrency(sgst));
      document.getElementById("cgstRow").hidden = false;
      document.getElementById("sgstRow").hidden = false;
    } else {
      setText("igstAmount", formatCurrency(gstAmount));
      document.getElementById("igstRow").hidden = false;
    }
  };

  rateSelect.addEventListener("change", updateCustomRate);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    calculate();
  });
  form.addEventListener("reset", () => {
    window.setTimeout(() => {
      updateCustomRate();
      errorMessage.hidden = true;
      errorMessage.textContent = "";
      resetResults();
    }, 0);
  });

  updateCustomRate();
})();
