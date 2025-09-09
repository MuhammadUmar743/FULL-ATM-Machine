// ATM state
const STORAGE_KEY = 'atm_sim_state_v1';
const defaults = { pin: '1234', balance: 5000, transactions: [] };

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaults };
    return Object.assign({}, defaults, JSON.parse(raw));
  } catch {
    return { ...defaults };
  }
}
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
let state = loadState();

// DOM Elements
const insertCard = document.getElementById('insertCard');
const btnInsertCard = document.getElementById('btnInsertCard');
const pinInput = document.getElementById('pinInput');
const btnEnter = document.getElementById('btnEnter');
const btnReset = document.getElementById('btnReset');
const pinMsg = document.getElementById('pinMsg');
const welcome = document.getElementById('welcome');
const menu = document.getElementById('menu');
const balVal = document.getElementById('balVal');
const actionArea = document.getElementById('actionArea');
const result = document.getElementById('result');
const txList = document.getElementById('txList');
const txBox = document.getElementById('transactionsBox');

function formatAmount(n) {
  return Number(n).toLocaleString('en-US');
}



// Insert Card Step
btnInsertCard.addEventListener('click', () => {
  welcome.classList.remove('hidden');
insertCard.classList.add('hidden');
  pinInput.focus();
});

// Auth
btnEnter.addEventListener('click', () => {
  const p = pinInput.value.trim();
  if (p.length !== 4) {
    pinMsg.textContent = 'PIN must be 4 digits.';
    return;
  }
  if (p === state.pin) {
    pinMsg.textContent = '';
    openMenu();
  } else {
    pinMsg.textContent = 'Incorrect PIN.';
  }
});
btnReset.addEventListener('click', () => {
  pinInput.value = '';
  pinMsg.textContent = '';
});

function openMenu() {
  welcome.classList.add('hidden');
  menu.classList.remove('hidden');
  balVal.textContent = formatAmount(state.balance);
  txBox.classList.add('hidden'); // hide transactions by default
}

// Menu Actions
document.querySelectorAll('#menu button[data-action]').forEach((btn) => {
  btn.addEventListener('click', () => handleAction(btn.dataset.action));
});


function handleAction(action) {
  result.textContent = '';
  actionArea.innerHTML = '';

  if (action === 'withdraw') {
    txBox.classList.add('hidden');
    renderWithdraw();
  }

  if (action === 'deposit') {
    txBox.classList.add('hidden');
    renderDeposit();
  }

  if (action === 'history') {
    // Agar already visible hai to toggle (band kar do)
    if (!txBox.classList.contains('hidden')) {
      txBox.classList.add('hidden');
    } else {
      renderTransactions();
      txBox.classList.remove('hidden');
    }
  }

  if (action === 'changePin') {
    txBox.classList.add('hidden');
    renderChangePin();
  }
}


// Withdraw
function makeNumberInput(ph = 'Amount') {
  return `<input id="numInput" class="input" type="number" min="1" placeholder="${ph}" />`;
}

function renderWithdraw() {
  actionArea.innerHTML = `
    <div class="muted">Enter amount to withdraw</div>
    ${makeNumberInput()}
    <div class="flex">
      <button id="doWithdraw" class="vip-btn">Withdraw</button>
      <button id="quick100" class="vip-btn">₨100</button>
      <button id="quick500" class="vip-btn">₨500</button>
    </div>
  `;
  document.getElementById('doWithdraw').addEventListener('click', doWithdraw);
  document.getElementById('quick100').addEventListener('click', () => {
    document.getElementById('numInput').value = 100;
  });
  document.getElementById('quick500').addEventListener('click', () => {
    document.getElementById('numInput').value = 500;
  });
}



function doWithdraw() {
  const inputEl = document.getElementById('numInput');
  const v = Number(inputEl.value);

  if (!v || v <= 0) {
    result.textContent = 'Enter a valid amount.';
    result.className = 'muted small';
    return;
  }
  if (v % 10 !== 0) {
    result.textContent = 'Enter amount in multiples of 10.';
    result.className = 'danger small';
    return;
  }
  if (v > state.balance) {
    result.textContent = 'Insufficient balance.';
    result.className = 'danger small';
    return;
  }

  state.balance -= v;
  state.transactions.unshift({
    type: 'Withdraw',
    amount: v,
    date: new Date().toISOString(),
  });
  saveState();

  balVal.textContent = formatAmount(state.balance);
  result.textContent = `Withdrawn ₨ ${formatAmount(v)}.`;
  result.className = 'success small';

  // 🟢 Yeh line input clear kar degi
  inputEl.value = "";
}


// Deposit
function renderDeposit() {
  actionArea.innerHTML = `
    <div class="muted">Enter amount to deposit</div>
    ${makeNumberInput()}
    <div class="flex">
      <button id="doDeposit" class="vip-btn">Deposit</button>
      <button id="quick1000" class="vip-btn">₨1,000</button>
    </div>
  `;
  document.getElementById('doDeposit').addEventListener('click', doDeposit);
  document.getElementById('quick1000').addEventListener('click', () => {
    document.getElementById('numInput').value = 1000;
  });
}

function doDeposit() {
  const inputEl = document.getElementById('numInput');
  const v = Number(inputEl.value);

  if (!v || v <= 0) {
    result.textContent = 'Enter a valid amount.';
    result.className = 'muted small';
    return;
  }

  state.balance += v;
  state.transactions.unshift({
    type: 'Deposit',
    amount: v,
    date: new Date().toISOString(),
  });
  saveState();
  balVal.textContent = formatAmount(state.balance);
  result.textContent = `Deposited ₨ ${formatAmount(v)}.`;
  result.className = 'success small';

  // ✅ Deposit ke baad input clear karo
  inputEl.value = "";
}



// Change PIN
function renderChangePin() {
  actionArea.innerHTML = `
    <div class="muted">Change your 4-digit PIN</div>
    <input id="oldPin" class="input" type="password" maxlength="4" placeholder="Current PIN" />
    <input id="newPin" class="input" type="password" maxlength="4" placeholder="New PIN" />
    <div class="flex"><button id="doPinChange" class="vip-btn">Change</button></div>
  `;
  document.getElementById('doPinChange').addEventListener('click', doPinChange);
}

function doPinChange() {
  const oldPinInput = document.getElementById('oldPin');
  const newPinInput = document.getElementById('newPin');
  const oldPin = oldPinInput.value.trim();
  const newPin = newPinInput.value.trim();

  if (oldPin !== state.pin) {
    result.textContent = 'Current PIN is incorrect.';
    result.className = 'danger small';
    return;
  }
  if (newPin.length !== 4 || !/^[0-9]{4}$/.test(newPin)) {
    result.textContent = 'New PIN must be 4 digits.';
    result.className = 'danger small';
    return;
  }

  // Save new PIN
  state.pin = newPin;
  saveState();

  // Clear inputs after success ✅
  oldPinInput.value = "";
  newPinInput.value = "";

  result.textContent = 'PIN changed successfully.';
  result.className = 'success small';
}


// Transactions
function renderTransactions() {
  if (state.transactions.length === 0) {
    txList.innerHTML = '<div class="muted">No transactions yet.</div>';
    return;
  }
  txList.innerHTML = state.transactions
    .map((t) => {
      const d = new Date(t.date);
      return `<div><strong>${t.type}</strong> — ₨ ${formatAmount(
        t.amount
      )} <div class="muted">${d.toLocaleString()}</div></div><hr style="opacity:.2;border:none;height:1px;margin:6px 0;background:#0ff">`;
    })
    .join('');
}
///////////////////// Withdraw back btn

function renderWithdraw() {
  actionArea.innerHTML = `
    <button id="backBtn" class="back-btn">⬅</button>
    <div class="muted">Enter amount to withdraw</div>
    ${makeNumberInput()}
    <div class="flex">
      <button id="doWithdraw" class="vip-btn">Withdraw</button>
      <button id="quick100" class="vip-btn">₨100</button>
      <button id="quick500" class="vip-btn">₨500</button>
    </div>
  `;

  document.getElementById('backBtn').addEventListener('click', goBack);

  document.getElementById('doWithdraw').addEventListener('click', doWithdraw);
  document.getElementById('quick100').addEventListener('click', () => {
    document.getElementById('numInput').value = 100;
  });
  document.getElementById('quick500').addEventListener('click', () => {
    document.getElementById('numInput').value = 500;
  });
}

//Deposit Back

function renderDeposit() {
  actionArea.innerHTML = `
    <button id="backBtn" class="back-btn">⬅</button>
    <div class="muted">Enter amount to deposit</div>
    ${makeNumberInput()}
    <div class="flex">
      <button id="doDeposit" class="vip-btn">Deposit</button>
      <button id="quick1000" class="vip-btn">₨1,000</button>
    </div>
  `;

  document.getElementById('backBtn').addEventListener('click', goBack);

  document.getElementById('doDeposit').addEventListener('click', doDeposit);
  document.getElementById('quick1000').addEventListener('click', () => {
    document.getElementById('numInput').value = 1000;
  });
}

/////////Change PIN

function renderChangePin() {
  actionArea.innerHTML = `
    <button id="backBtn" class="back-btn">⬅</button>
    <div class="muted">Change your 4-digit PIN</div>
    <input id="oldPin" class="input" type="password" maxlength="4" placeholder="Current PIN" />
    <input id="newPin" class="input" type="password" maxlength="4" placeholder="New PIN" />
    <div class="flex"><button id="doPinChange" class="vip-btn">Change</button></div>
  `;

  document.getElementById('backBtn').addEventListener('click', goBack);

  document.getElementById('doPinChange').addEventListener('click', doPinChange);
}
////////
function goBack() {
  actionArea.innerHTML = "";   // jo bhi form hai usko hata do
  result.textContent = "";     // result bhi clear ho jaye
}
/////back btn to enter waly page

const cornerBackBtn = document.getElementById('cornerBackBtn');

// Back button click → PIN screen
cornerBackBtn.addEventListener('click', () => {
  menu.classList.add('hidden');   // menu hide
  actionArea.innerHTML = '';      // jo bhi form hai usko clear
  result.textContent = '';        // result clear
  txBox.classList.add('hidden');  // transactions bhi hide
  welcome.classList.remove('hidden'); // PIN page show
  pinInput.value = '';            // PIN input clear
  cornerBackBtn.classList.add('hidden'); // back button khud bhi hide
});

// Jab menu open hota hai to back button visible karo
function openMenu() {
  welcome.classList.add('hidden');
  menu.classList.remove('hidden');
  balVal.textContent = formatAmount(state.balance);
  txBox.classList.add('hidden');
  cornerBackBtn.classList.remove('hidden'); // 🔥 show back button
}

////back to back btn

const welcomeBackBtn = document.getElementById('welcomeBackBtn');

// Back button click → Insert Card screen
welcomeBackBtn.addEventListener('click', () => {
  welcome.classList.add('hidden');   // PIN page hide
  card.classList.remove('hidden');   // Insert Card page show
  pinInput.value = '';               // PIN input clear
});

// ✅ Sirf start screen me insert card button
function renderStartScreen() {
  const actionArea = document.getElementById('actionArea');
  actionArea.innerHTML = `
    <div class="start-screen">
      <h2>💳 Insert your Card</h2>
      <button class="btn" onclick="renderPinScreen()">Insert Card</button>
    </div>
  `;
}

// ✅ Pin screen ke liye
function renderPinScreen() {
  const actionArea = document.getElementById('actionArea');
  actionArea.innerHTML = `
    <div class="pin-screen">
      <h2>Enter your PIN</h2>
      <input type="password" id="pinInput" maxlength="4" />
      <button class="btn" onclick="checkPin()">Submit</button>
    </div>
  `;
}

// ✅ Main menu ke liye
function renderMainMenu() {
  const actionArea = document.getElementById('actionArea');
  actionArea.innerHTML = `
    <div class="menu">
      <h2>Main Menu</h2>
      <button class="btn" onclick="renderWithdraw()">Withdraw</button>
      <button class="btn" onclick="renderDeposit()">Deposit</button>
      <button class="btn" onclick="toggleTransactions()">Transaction History</button>
      <button class="btn" onclick="renderPinChange()">Change PIN</button>
    </div>
  `;
}


