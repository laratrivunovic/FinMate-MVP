requireAuth();

const isAddPage = window.location.pathname.endsWith("add-expense.html");
renderLayout("expenses");

function escapeHTML(str){
  return String(str ?? "").replace(/[&<>"']/g, s => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[s]));
}

function getIdFromQuery(){
  const p = new URLSearchParams(window.location.search);
  const id = p.get("id");
  return id !== null ? Number(id) : null;
}

function listPage(){
  const expenses = getJSON(KEYS.EXPENSES, []);
  const rows = expenses.map((e, idx) => `
    <tr>
      <td>${escapeHTML(e.name)}</td>
      <td>${fmtMoney(e.amount)}</td>
      <td><span class="badge">${escapeHTML(e.category)}</span></td>
      <td>${escapeHTML(e.description || "")}</td>
      <td>${escapeHTML(e.date || "")}</td>
      <td>
        <div class="inline-actions">
          <button class="btn btn-ghost" onclick="editExpense(${idx})">Edit</button>
          <button class="btn btn-danger" onclick="deleteExpense(${idx})">Delete</button>
        </div>
      </td>
    </tr>
  `).join("");

  mountPage(`
    <div class="h1">Troškovi</div>
    <div class="sub">Dodaj, uređuj i briši troškove (LocalStorage).</div>

    <div class="card">
      <div class="card-actions">
        <button class="btn btn-primary" onclick="location.href='add-expense.html'">Dodaj novi trošak</button>
        <button class="btn btn-ghost" onclick="alert('Export je demo dugme (ne radi).')">Izvezi</button>
      </div>
    </div>

    <div class="card">
      <table class="table">
        <thead>
          <tr>
            <th>Naziv</th><th>Iznos</th><th>Kategorija</th><th>Opis</th><th>Datum</th><th>Akcije</th>
          </tr>
        </thead>
        <tbody>
          ${rows || `<tr><td colspan="6" class="notice">Nema troškova. Dodaj prvi trošak.</td></tr>`}
        </tbody>
      </table>
    </div>
  `);

  window.editExpense = (i) => {
    location.href = `add-expense.html?id=${i}`;
  };

  window.deleteExpense = (i) => {
    if(!confirm("Obrisati ovaj trošak?")) return;
    const list = getJSON(KEYS.EXPENSES, []);
    list.splice(i, 1);
    setJSON(KEYS.EXPENSES, list);
    location.reload();
  };
}

function addEditPage(){
  const id = getIdFromQuery();
  const expenses = getJSON(KEYS.EXPENSES, []);
  const isEdit = Number.isFinite(id) && expenses[id];

  const data = isEdit ? expenses[id] : {
    name:"",
    amount:"",
    category:"Hrana",
    description:"",
    date: todayISO()
  };

  mountPage(`
    <div class="h1">${isEdit ? "Izmeni trošak" : "Dodaj trošak"}</div>
    <div class="sub">Polja: Iznos, Naziv, Kategorija, Opis (+ datum zbog mesečnih grafikona).</div>

    <div class="card" style="max-width:720px;">
      <div class="row">
        <div class="field">
          <label class="label">Naziv</label>
          <input id="name" placeholder="npr. Maxi" value="${escapeHTML(data.name)}" />
        </div>
        <div class="field">
          <label class="label">Iznos (RSD)</label>
          <input id="amount" type="number" placeholder="npr. 1500" value="${escapeHTML(data.amount)}" />
        </div>
      </div>

      <div class="row">
        <div class="field">
          <label class="label">Kategorija</label>
          <select id="category">
            ${["Hrana","Računi","Prevoz","Kupovina","Zabava","Ostalo"].map(c =>
              `<option ${c===data.category?"selected":""}>${c}</option>`
            ).join("")}
          </select>
        </div>
        <div class="field">
          <label class="label">Datum</label>
          <input id="date" type="date" value="${escapeHTML(data.date || todayISO())}" />
        </div>
      </div>

      <div class="field">
        <label class="label">Opis</label>
        <textarea id="description" placeholder="kratak opis...">${escapeHTML(data.description || "")}</textarea>
      </div>

      <div class="card-actions">
        <button class="btn btn-primary" onclick="saveExpense(${isEdit ? id : "null"})">Sačuvaj</button>
        <button class="btn btn-ghost" onclick="location.href='expenses.html'">Otkaži</button>
      </div>
    </div>
  `);

  window.saveExpense = (idx) => {
    const name = document.getElementById("name").value.trim();
    const amount = toNumber(document.getElementById("amount").value);
    const category = document.getElementById("category").value;
    const description = document.getElementById("description").value.trim();
    const date = document.getElementById("date").value || todayISO();

    if(!name || amount <= 0){
      alert("Unesi naziv i iznos > 0.");
      return;
    }

    const list = getJSON(KEYS.EXPENSES, []);

    const item = { name, amount, category, description, date };

    if(Number.isFinite(idx) && list[idx]){
      list[idx] = item;
    }else{
      list.push(item);
    }

    setJSON(KEYS.EXPENSES, list);
    location.href = "expenses.html";
  };
}

if(isAddPage) addEditPage(); else listPage();