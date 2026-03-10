requireAuth();

const isAddPage = window.location.pathname.endsWith("add-income.html");
renderLayout("income");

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
  const income = getJSON(KEYS.INCOME, []);
  const rows = income.map((e, idx) => `
    <tr>
      <td>${escapeHTML(e.name)}</td>
      <td>${fmtMoney(e.amount)}</td>
      <td><span class="badge">${escapeHTML(e.category)}</span></td>
      <td>${escapeHTML(e.description || "")}</td>
      <td>${escapeHTML(e.date || "")}</td>
      <td>
        <div class="inline-actions">
          <button class="btn btn-ghost" onclick="editIncome(${idx})">Edit</button>
          <button class="btn btn-danger" onclick="deleteIncome(${idx})">Delete</button>
        </div>
      </td>
    </tr>
  `).join("");

  mountPage(`
    <div class="h1">Prihodi</div>
    <div class="sub">Dodaj, uređuj i briši prihode (LocalStorage).</div>

    <div class="card">
      <div class="card-actions">
        <button class="btn btn-primary" onclick="location.href='add-income.html'">Dodaj novi prihod</button>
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
          ${rows || `<tr><td colspan="6" class="notice">Nema prihoda. Dodaj prvi prihod.</td></tr>`}
        </tbody>
      </table>
    </div>
  `);

  window.editIncome = (i) => {
    location.href = `add-income.html?id=${i}`;
  };

  window.deleteIncome = (i) => {
    if(!confirm("Obrisati ovaj prihod?")) return;
    const list = getJSON(KEYS.INCOME, []);
    list.splice(i, 1);
    setJSON(KEYS.INCOME, list);
    location.reload();
  };
}

function addEditPage(){
  const id = getIdFromQuery();
  const income = getJSON(KEYS.INCOME, []);
  const isEdit = Number.isFinite(id) && income[id];

  const data = isEdit ? income[id] : {
    name:"",
    amount:"",
    category:"Plata",
    description:"",
    date: todayISO()
  };

  mountPage(`
    <div class="h1">${isEdit ? "Izmeni prihod" : "Dodaj prihod"}</div>
    <div class="sub">Polja: Iznos, Naziv, Kategorija, Opis (+ datum zbog mesečnih grafikona).</div>

    <div class="card" style="max-width:720px;">
      <div class="row">
        <div class="field">
          <label class="label">Naziv</label>
          <input id="name" placeholder="npr. Plata" value="${escapeHTML(data.name)}" />
        </div>
        <div class="field">
          <label class="label">Iznos (RSD)</label>
          <input id="amount" type="number" placeholder="npr. 90000" value="${escapeHTML(data.amount)}" />
        </div>
      </div>

      <div class="row">
        <div class="field">
          <label class="label">Kategorija</label>
          <select id="category">
            ${["Plata","Freelance","Investicije","Poklon","Ostalo"].map(c =>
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
        <button class="btn btn-primary" onclick="saveIncome(${isEdit ? id : "null"})">Sačuvaj</button>
        <button class="btn btn-ghost" onclick="location.href='income.html'">Otkaži</button>
      </div>
    </div>
  `);

  window.saveIncome = (idx) => {
    const name = document.getElementById("name").value.trim();
    const amount = toNumber(document.getElementById("amount").value);
    const category = document.getElementById("category").value;
    const description = document.getElementById("description").value.trim();
    const date = document.getElementById("date").value || todayISO();

    if(!name || amount <= 0){
      alert("Unesi naziv i iznos > 0.");
      return;
    }

    const list = getJSON(KEYS.INCOME, []);
    const item = { name, amount, category, description, date };

    if(Number.isFinite(idx) && list[idx]){
      list[idx] = item;
    }else{
      list.push(item);
    }

    setJSON(KEYS.INCOME, list);
    location.href = "income.html";
  };
}

if(isAddPage) addEditPage(); else listPage();