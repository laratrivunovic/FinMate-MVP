requireAuth();
renderLayout("dashboard");

function sumAmounts(items){
  return items.reduce((s, it) => s + toNumber(it.amount), 0);
}

function getAll(){
  const expenses = getJSON(KEYS.EXPENSES, []);
  const income = getJSON(KEYS.INCOME, []);
  const goals = getJSON(KEYS.GOALS, []);
  return { expenses, income, goals };
}

function buildDashboard(){
  const { expenses, income, goals } = getAll();
  const totalExp = sumAmounts(expenses);
  const totalInc = sumAmounts(income);
  const balance = totalInc - totalExp;

  const topGoals = goals.slice(0,5).map(g => {
    const target = toNumber(g.target);
    const saved = toNumber(g.saved);
    const pct = target > 0 ? Math.min(100, Math.round((saved/target)*100)) : 0;
    return `
      <div class="goal">
        <div class="goal-top">
          <div>
            <div class="goal-name">${escapeHTML(g.name)}</div>
            <div class="goal-amt">${fmtMoney(saved)} / ${fmtMoney(target)} • ${pct}%</div>
          </div>
          <span class="badge">${escapeHTML(g.type || "Cilj")}</span>
        </div>
        <div class="progress"><div style="width:${pct}%"></div></div>
        <div class="inline-actions">
          <button class="btn btn-ghost" onclick="location.href='goals.html'">Pogledaj ciljeve</button>
          <button class="btn btn-primary" onclick="location.href='add-goal.html'">Dodaj cilj</button>
        </div>
      </div>
    `;
  }).join("");

  const recentExpenses = expenses.slice(-5).reverse().map(e => `
    <tr>
      <td>${escapeHTML(e.name)}</td>
      <td>${fmtMoney(e.amount)}</td>
      <td><span class="badge">${escapeHTML(e.category)}</span></td>
      <td>${escapeHTML(e.description || "")}</td>
      <td>${escapeHTML(e.date || "")}</td>
    </tr>
  `).join("");

  mountPage(`
    <div class="h1">Početna</div>
    <div class="sub">Brz pregled troškova, prihoda i ciljeva.</div>

    <div class="grid-3">
      <div class="card">
        <h3>Ukupni prihodi</h3>
        <p class="big">${fmtMoney(totalInc)}</p>
        <div class="card-actions">
          <button class="btn btn-primary" onclick="location.href='add-income.html'">Dodaj prihod</button>
          <button class="btn btn-ghost" onclick="location.href='income.html'">Pogledaj sve prihode</button>
        </div>
      </div>

      <div class="card">
        <h3>Ukupni troškovi</h3>
        <p class="big">${fmtMoney(totalExp)}</p>
        <div class="card-actions">
          <button class="btn btn-primary" onclick="location.href='add-expense.html'">Dodaj trošak</button>
          <button class="btn btn-ghost" onclick="location.href='expenses.html'">Pogledaj sve troškove</button>
        </div>
      </div>

      <div class="card">
        <h3>Balans</h3>
        <p class="big">${fmtMoney(balance)}</p>
        <p class="small">Balans = prihodi − troškovi.</p>
        <div class="card-actions">
          <button class="btn btn-ghost" onclick="location.href='history.html'">Istorija</button>
          <button class="btn btn-ghost" onclick="alert('Export je demo dugme (ne radi).')">Izvezi</button>
        </div>
      </div>
    </div>

    <div class="split" style="margin-top:14px;">
<div class="card pie-card">
  <h3>Grafikon troškova po kategorijama</h3>
  <div class="pie-wrap">
    <canvas id="pieExpenses"></canvas>
  </div>
</div>

      <div class="card">
        <h3>Ciljevi (pregled)</h3>
        ${topGoals || `<div class="notice">Nema ciljeva još. Klikni “Dodaj cilj”.</div>
          <div class="card-actions">
            <button class="btn btn-primary" onclick="location.href='add-goal.html'">Dodaj cilj</button>
            <button class="btn btn-ghost" onclick="location.href='goals.html'">Pogledaj ciljeve</button>
          </div>`}
      </div>
    </div>

    <div class="card" style="margin-top:14px;">
      <h3>Prihodi vs Troškovi po mesecima</h3>
      <canvas id="barMonth" height="90"></canvas>
    </div>

    <div class="card" style="margin-top:14px;">
      <div class="kpi-row">
        <h3>Poslednjih 5 troškova</h3>
        <div class="delta">Klikni “Pogledaj sve troškove” za listu</div>
      </div>
      <table class="table">
        <thead>
          <tr><th>Naziv</th><th>Iznos</th><th>Kategorija</th><th>Opis</th><th>Datum</th></tr>
        </thead>
        <tbody>
          ${recentExpenses || `<tr><td colspan="5" class="notice">Nema troškova.</td></tr>`}
        </tbody>
      </table>
    </div>
  `);

  renderCharts(expenses, income);
}

function escapeHTML(str){
  return String(str ?? "").replace(/[&<>"']/g, s => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[s]));
}

function renderCharts(expenses, income){
  const cat = {};
  expenses.forEach(e => {
    const c = e.category || "Ostalo";
    cat[c] = (cat[c] || 0) + toNumber(e.amount);
  });

  const pieLabels = Object.keys(cat);
  const pieData = Object.values(cat);

  const pieCtx = document.getElementById("pieExpenses");
  if(pieCtx){
    new Chart(pieCtx, {
      type: "pie",
      data: {
        labels: pieLabels.length ? pieLabels : ["Nema podataka"],
        datasets: [{
          data: pieData.length ? pieData : [1],
          backgroundColor: pieData.length
            ? ["#5FE3C3","#a7ffe9","#60a5fa","#fbbf24","#f87171","#c084fc","#34d399"]
            : ["#e5e7eb"],
          borderColor: "#ffffff",
          borderWidth: 2
        }]
      },
      options: {
        plugins: { legend: { position: "bottom" } }
      }
    });
  }


  const months = ["Jan","Feb","Mar","Apr","Maj","Jun","Jul","Avg","Sep","Okt","Nov","Dec"];
  const expByM = Array(12).fill(0);
  const incByM = Array(12).fill(0);

  expenses.forEach(e => {
    const m = monthIndexFromISO(e.date);
    expByM[m] += toNumber(e.amount);
  });
  income.forEach(i => {
    const m = monthIndexFromISO(i.date);
    incByM[m] += toNumber(i.amount);
  });

  const barCtx = document.getElementById("barMonth");
  if(barCtx){
    new Chart(barCtx, {
      type: "bar",
      data: {
        labels: months,
        datasets: [
          { label: "Prihodi", data: incByM, backgroundColor: "#5FE3C3" },
          { label: "Troškovi", data: expByM, backgroundColor: "#1f2937" }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: "bottom" } },
        scales: {
          x: { stacked: false },
          y: { beginAtZero: true }
        }
      }
    });
  }
}

buildDashboard();