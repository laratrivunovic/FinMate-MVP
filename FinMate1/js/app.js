const KEYS = {
  USERS: "finmate_users",
  SESSION: "finmate_session",
  EXPENSES: "finmate_expenses",
  INCOME: "finmate_income",
  GOALS: "finmate_goals",
};

function getJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function fmtMoney(n) {
  const num = Number(n || 0);
  return new Intl.NumberFormat("sr-RS", { style: "currency", currency: "RSD" }).format(num);
}

function toNumber(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function todayISO(){
  return new Date().toISOString().slice(0,10);
}

function monthIndexFromISO(iso){
  if(!iso || typeof iso !== "string") return new Date().getMonth();
  const m = Number(iso.slice(5,7));
  return Number.isFinite(m) ? Math.max(0, Math.min(11, m-1)) : new Date().getMonth();
}


function getSessionEmail(){
  return localStorage.getItem(KEYS.SESSION);
}

function requireAuth(){
  const email = getSessionEmail();
  if(!email){
    window.location.href = "login.html";
  }
}

function logout(){
  localStorage.removeItem(KEYS.SESSION);
  window.location.href = "login.html";
}


function renderLayout(active){
  const email = getSessionEmail() || "";
  const sidebar = `
    <div class="sidebar">
      <div class="brand">
        <div class="brand-badge"></div>
        <div>
          <h1 style="margin:0;font-size:16px;">FinMate</h1>
          <div style="font-size:12px;color:#cbd5e1;">Vaš pametni finansijski savetnik</div>
        </div>
      </div>

      <nav class="nav">
        <a href="dashboard.html" class="${active==="dashboard"?"active":""}">Početna</a>
        <a href="expenses.html" class="${active==="expenses"?"active":""}">Troškovi</a>
        <a href="income.html" class="${active==="income"?"active":""}">Prihodi</a>
        <a href="goals.html" class="${active==="goals"?"active":""}">Ciljevi</a>
        <a href="assistant.html" class="${active==="assistant"?"active":""}">AI Asistent</a>
        <a href="history.html" class="${active==="history"?"active":""}">Istorija</a>
      </nav>

      <div class="spacer"></div>
      <div class="mini">&copy FinMate 2026 Sva prava zadržana.</div>
    </div>
  `;

  const topbar = `
    <div class="topbar">
      <div class="top-left">
        <input class="search" placeholder="Search (demo)" disabled />
      </div>
      <div class="userbox">
        <span class="pill" id="topEmail">${email}</span>
        <button class="btn btn-primary" onclick="logout()">Izloguj se</button>
      </div>
    </div>
  `;

  const mount = document.getElementById("app");
  if(!mount) return;

  mount.innerHTML = `
    <div class="app">
      ${sidebar}
      <div class="main">
        ${topbar}
        <div class="container" id="page"></div>
      </div>
    </div>
  `;
}

function mountPage(html){
  const page = document.getElementById("page");
  if(page) page.innerHTML = html;
}