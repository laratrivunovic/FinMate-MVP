requireAuth();

const isAddPage = window.location.pathname.endsWith("add-goal.html");
renderLayout("goals");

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
  const goals = getJSON(KEYS.GOALS, []);

  const cards = goals.map((g, idx) => {
    const target = toNumber(g.target);
    const saved = toNumber(g.saved);
    const pct = target > 0 ? Math.min(100, Math.round((saved/target)*100)) : 0;

    return `
      <div class="goal" style="margin-bottom:12px;">
        <div class="goal-top">
          <div>
            <div class="goal-name">${escapeHTML(g.name)}</div>
            <div class="goal-amt">${fmtMoney(saved)} / ${fmtMoney(target)} • ${pct}%</div>
          </div>
          <span class="badge">${escapeHTML(g.type || "Cilj")}</span>
        </div>

        <div class="progress"><div style="width:${pct}%"></div></div>

        <div class="inline-actions">
          <button class="btn btn-primary" onclick="addSaved(${idx})">+ Dodaj ušteđeno</button>
          <button class="btn btn-ghost" onclick="editGoal(${idx})">Edit</button>
          <button class="btn btn-danger" onclick="deleteGoal(${idx})">Delete</button>
        </div>
      </div>
    `;
  }).join("");

  mountPage(`
    <div class="h1">Ciljevi</div>

    <div class="card">
      <div class="card-actions">
        <button class="btn btn-primary" onclick="location.href='add-goal.html'">Dodaj cilj</button>
        <button class="btn btn-ghost" onclick="alert('Export je demo dugme (ne radi).')">Izvezi</button>
      </div>
    </div>

    <div class="card">
      ${cards || `<div class="notice">Nema ciljeva. Klikni “Dodaj cilj”.</div>`}
    </div>
  `);

  window.addSaved = (i) => {
    const list = getJSON(KEYS.GOALS, []);
    const val = prompt("Koliko dodaješ ušteđeno (RSD)?");
    const add = toNumber(val);
    if(add <= 0) return;
    list[i].saved = toNumber(list[i].saved) + add;
    setJSON(KEYS.GOALS, list);
    location.reload();
  };

  window.editGoal = (i) => {
    location.href = `add-goal.html?id=${i}`;
  };

  window.deleteGoal = (i) => {
    if(!confirm("Obrisati ovaj cilj?")) return;
    const list = getJSON(KEYS.GOALS, []);
    list.splice(i, 1);
    setJSON(KEYS.GOALS, list);
    location.reload();
  };
}

function addEditPage(){
  const id = getIdFromQuery();
  const goals = getJSON(KEYS.GOALS, []);
  const isEdit = Number.isFinite(id) && goals[id];

  const data = isEdit ? goals[id] : {
    name:"",
    target:"",
    saved:0,
    type:"Štednja"
  };

  mountPage(`
    <div class="h1">${isEdit ? "Izmeni cilj" : "Dodaj cilj"}</div>
    <div class="sub">Cilj ima naziv, target iznos i ušteđeno (saved).</div>

    <div class="card" style="max-width:720px;">
      <div class="row">
        <div class="field">
          <label class="label">Naziv cilja</label>
          <input id="name" placeholder="npr. Letovanje" value="${escapeHTML(data.name)}" />
        </div>
        <div class="field">
          <label class="label">Tip</label>
          <select id="type">
            ${["Štednja","Putovanje","Auto","Emergency fund","Ostalo"].map(t =>
              `<option ${t===data.type?"selected":""}>${t}</option>`
            ).join("")}
          </select>
        </div>
      </div>

      <div class="row">
        <div class="field">
          <label class="label">Target (RSD)</label>
          <input id="target" type="number" placeholder="npr. 120000" value="${escapeHTML(data.target)}" />
        </div>
        <div class="field">
          <label class="label">Ušteđeno (RSD)</label>
          <input id="saved" type="number" placeholder="npr. 30000" value="${escapeHTML(data.saved)}" />
        </div>
      </div>

      <div class="card-actions">
        <button class="btn btn-primary" onclick="saveGoal(${isEdit ? id : "null"})">Sačuvaj</button>
        <button class="btn btn-ghost" onclick="location.href='goals.html'">Otkaži</button>
      </div>
    </div>
  `);

  window.saveGoal = (idx) => {
    const name = document.getElementById("name").value.trim();
    const type = document.getElementById("type").value;
    const target = toNumber(document.getElementById("target").value);
    const saved = toNumber(document.getElementById("saved").value);

    if(!name || target <= 0){
      alert("Unesi naziv i target > 0.");
      return;
    }

    const list = getJSON(KEYS.GOALS, []);
    const item = { name, type, target, saved };

    if(Number.isFinite(idx) && list[idx]){
      list[idx] = item;
    }else{
      list.push(item);
    }

    setJSON(KEYS.GOALS, list);
    location.href = "goals.html";
  };
}

if(isAddPage) addEditPage(); else listPage();