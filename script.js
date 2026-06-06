const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

function value(id) {
  return Number(document.getElementById(id).value) || 0;
}

function percent(number) {
  return `${number.toFixed(2)}%`;
}

function renderResult(targetId, rows) {
  document.getElementById(targetId).innerHTML = rows
    .map(([label, amount]) => `<div class="result-row"><span>${label}</span><strong>${amount}</strong></div>`)
    .join('');
}

function calculateGST() {
  const amount = value('gstAmount');
  const rate = value('gstRate');
  const mode = document.getElementById('gstMode').value;
  let base = amount;
  let gst = amount * rate / 100;
  let total = amount + gst;

  if (mode === 'remove') {
    base = amount / (1 + rate / 100);
    gst = amount - base;
    total = amount;
  }

  renderResult('gstResult', [
    ['Base Amount', money.format(base)],
    ['GST Amount', money.format(gst)],
    ['Total Amount', money.format(total)]
  ]);
}

function resetGST() {
  document.getElementById('gstAmount').value = 1000;
  document.getElementById('gstRate').value = 18;
  document.getElementById('gstMode').value = 'add';
  calculateGST();
}

function calculateProfit() {
  const cost = value('costPrice');
  const selling = value('sellingPrice');
  const profit = selling - cost;
  const markup = cost ? profit / cost * 100 : 0;
  const margin = selling ? profit / selling * 100 : 0;

  renderResult('profitResult', [
    ['Profit', money.format(profit)],
    ['Markup', percent(markup)],
    ['Profit Margin', percent(margin)]
  ]);
}

function resetProfit() {
  document.getElementById('costPrice').value = 700;
  document.getElementById('sellingPrice').value = 1000;
  calculateProfit();
}

function calculateSalary() {
  const basic = value('basicSalary');
  const hra = basic * value('hraPercent') / 100;
  const allowances = value('allowances');
  const deductions = value('deductions');
  const gross = basic + hra + allowances;
  const net = gross - deductions;

  renderResult('salaryResult', [
    ['Basic Salary', money.format(basic)],
    ['HRA Amount', money.format(hra)],
    ['Gross Salary', money.format(gross)],
    ['Net Monthly Salary', money.format(net)],
    ['Annual CTC Estimate', money.format(gross * 12)]
  ]);
}

function resetSalary() {
  document.getElementById('basicSalary').value = 30000;
  document.getElementById('hraPercent').value = 40;
  document.getElementById('allowances').value = 5000;
  document.getElementById('deductions').value = 2500;
  calculateSalary();
}

function calculateEMI() {
  const principal = value('loanAmount');
  const monthlyRate = value('interestRate') / 12 / 100;
  const months = value('loanYears') * 12;
  let emi = months ? principal / months : 0;

  if (monthlyRate > 0 && months > 0) {
    const factor = Math.pow(1 + monthlyRate, months);
    emi = principal * monthlyRate * factor / (factor - 1);
  }

  const total = emi * months;
  const interest = total - principal;

  renderResult('emiResult', [
    ['Monthly EMI', money.format(emi)],
    ['Total Interest', money.format(interest)],
    ['Total Payment', money.format(total)]
  ]);
}

function resetEMI() {
  document.getElementById('loanAmount').value = 500000;
  document.getElementById('interestRate').value = 10;
  document.getElementById('loanYears').value = 5;
  calculateEMI();
}

function calculateDiscount() {
  const original = value('originalPrice');
  const discountRate = value('discountPercent');
  const savings = original * discountRate / 100;
  const finalPrice = original - savings;

  renderResult('discountResult', [
    ['Discount Amount', money.format(savings)],
    ['Final Price', money.format(finalPrice)],
    ['You Save', percent(discountRate)]
  ]);
}

function resetDiscount() {
  document.getElementById('originalPrice').value = 2500;
  document.getElementById('discountPercent').value = 15;
  calculateDiscount();
}

function appendCalc(char) {
  const display = document.getElementById('calcDisplay');
  if (display.value === '0' || display.value === 'Error') {
    display.value = char === '%' ? '0%' : char;
    return;
  }
  display.value += char;
}

function clearCalc() {
  document.getElementById('calcDisplay').value = '0';
}

function backspaceCalc() {
  const display = document.getElementById('calcDisplay');
  display.value = display.value.length > 1 ? display.value.slice(0, -1) : '0';
}

function calculateNormal() {
  const display = document.getElementById('calcDisplay');
  const expression = display.value.replace(/%/g, '/100');
  if (!/^[0-9+\-*/.() /]+$/.test(expression)) {
    display.value = 'Error';
    return;
  }

  try {
    const result = Function(`"use strict"; return (${expression})`)();
    display.value = Number.isFinite(result) ? String(Math.round(result * 100000000) / 100000000) : 'Error';
  } catch (error) {
    display.value = 'Error';
  }
}

document.addEventListener('input', (event) => {
  const section = event.target.closest('section');
  if (!section) return;

  const actions = {
    gst: calculateGST,
    profit: calculateProfit,
    salary: calculateSalary,
    emi: calculateEMI,
    discount: calculateDiscount
  };

  if (actions[section.id]) {
    actions[section.id]();
  }
});

calculateGST();
calculateProfit();
calculateSalary();
calculateEMI();
calculateDiscount();
