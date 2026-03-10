function register(){
  const email = document.getElementById("email").value.trim();
  const pass = document.getElementById("password").value;

  if(!email || !pass){
    alert("Unesi email i lozinku.");
    return;
  }

  const users = getJSON(KEYS.USERS, []);
  const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if(exists){
    alert("Ovaj email je već registrovan. Uloguj se.");
    window.location.href = "login.html";
    return;
  }

  users.push({ email, pass });
  setJSON(KEYS.USERS, users);

  alert("Nalog kreiran! Sada se uloguj.");
  window.location.href = "login.html";
}

function login(){
  const email = document.getElementById("email").value.trim();
  const pass = document.getElementById("password").value;

  const users = getJSON(KEYS.USERS, []);
  const ok = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.pass === pass);

  if(!ok){
    alert("Pogrešan email ili lozinka.");
    return;
  }

  localStorage.setItem(KEYS.SESSION, ok.email);
  window.location.href = "dashboard.html";
}