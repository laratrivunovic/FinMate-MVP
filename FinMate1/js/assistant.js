requireAuth();
renderLayout("assistant");

function escapeHTML(str){
  return String(str ?? "").replace(/[&<>"']/g, s => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[s]));
}

function sumAmounts(items){
  return items.reduce((s,i)=>s+Number(i.amount||0),0);
}

function getTopCategory(expenses){
  const map={};
  expenses.forEach(e=>{
    map[e.category]=(map[e.category]||0)+Number(e.amount||0)
  })

  let max=0
  let name=null

  for(let c in map){
    if(map[c]>max){
      max=map[c]
      name=c
    }
  }

  return {name,amount:max}
}

function largestExpense(expenses){

  let largest=null

  expenses.forEach(e=>{
    if(!largest || Number(e.amount)>Number(largest.amount)){
      largest=e
    }
  })

  return largest
}

function generateAdvice(expenses,income,goals){

  const totalExp=sumAmounts(expenses)
  const totalInc=sumAmounts(income)

  const balance=totalInc-totalExp

  let advice=[]

  if(totalExp>totalInc){
    advice.push("Trošiš više nego što zarađuješ. Pokušaj da smanjiš potrošnju.")
  }

  if(balance>0){
    advice.push("Imaš pozitivan balans. Možeš deo preusmeriti u štednju.")
  }

  const top=getTopCategory(expenses)

  if(top.name){
    advice.push(`Najveći trošak ti je u kategoriji "${top.name}".`)
  }

  if(goals.length>0){
    advice.push("Nastavi da doprinosiš ciljevima kako bi ubrzao napredak.")
  }

  if(advice.length===0){
    advice.push("Tvoje finansije izgledaju stabilno.")
  }

  return advice.join(" ")
}

function buildAssistant(){

mountPage(`

<div class="h1">AI Finansiski Asistent</div>
<div class="sub">Postavi pitanje o svojim finansijama.</div>

<div class="card">

<div id="chatBox" style="
height:420px;
overflow-y:auto;
display:flex;
flex-direction:column;
gap:12px;
padding:10px;
background:#f9fafb;
border-radius:14px;
"></div>

<div class="row" style="margin-top:12px">

<input id="userInput" placeholder="Postavi pitanje..." />

<button class="btn btn-primary" onclick="sendMessage()">Pošalji</button>

<button class="btn btn-ghost" onclick="clearChat()">Izbriši poruke</button>

</div>

<div style="margin-top:12px">

<button class="btn btn-ghost" onclick="quick('Koliko sam potrošio?')">Troškovi</button>

<button class="btn btn-ghost" onclick="quick('Koliki su mi prihodi?')">Prihodi</button>

<button class="btn btn-ghost" onclick="quick('Na šta najviše trošim?')">Top trošak</button>

<button class="btn btn-ghost" onclick="quick('Daj savet')">Savet</button>

</div>

</div>

`)

addBot("Zdravo! Ja sam FinMate AI. Pitaj me o troškovima, prihodima ili ciljevima.")

}

function addUser(text){

const chat=document.getElementById("chatBox")

const div=document.createElement("div")

div.style.alignSelf="flex-end"
div.style.background="#5FE3C3"
div.style.padding="12px"
div.style.borderRadius="14px"
div.style.maxWidth="70%"

div.innerHTML=escapeHTML(text)

chat.appendChild(div)

chat.scrollTop=chat.scrollHeight

}

function addBot(text){

const chat=document.getElementById("chatBox")

const div=document.createElement("div")

div.style.alignSelf="flex-start"
div.style.background="white"
div.style.border="1px solid #e5e7eb"
div.style.padding="12px"
div.style.borderRadius="14px"
div.style.maxWidth="70%"

div.innerHTML=escapeHTML(text)

chat.appendChild(div)

chat.scrollTop=chat.scrollHeight

}

function typing(){

const chat=document.getElementById("chatBox")

const div=document.createElement("div")

div.id="typing"

div.style.alignSelf="flex-start"
div.style.background="#eee"
div.style.padding="10px"
div.style.borderRadius="14px"

div.innerText="FinMate is typing..."

chat.appendChild(div)

chat.scrollTop=chat.scrollHeight

}

function stopTyping(){

const t=document.getElementById("typing")

if(t)t.remove()

}

function getResponse(msg){

const expenses=getJSON(KEYS.EXPENSES,[])
const income=getJSON(KEYS.INCOME,[])
const goals=getJSON(KEYS.GOALS,[])

const text=msg.toLowerCase()

const totalExp=sumAmounts(expenses)
const totalInc=sumAmounts(income)
const balance=totalInc-totalExp

if(text.includes("trošio")||text.includes("potrošio")){
return `Ukupni troškovi su ${fmtMoney(totalExp)}`
}

if(text.includes("prihod")){
return `Ukupni prihodi su ${fmtMoney(totalInc)}`
}

if(text.includes("balans")){
return `Tvoj balans je ${fmtMoney(balance)}`
}

if(text.includes("najviše")){
const top=getTopCategory(expenses)
if(!top.name) return "Nema dovoljno podataka."
return `Najviše trošiš na ${top.name} (${fmtMoney(top.amount)})`
}

if(text.includes("najveći")){
const l=largestExpense(expenses)
if(!l) return "Nema troškova."
return `Najveći trošak je ${l.name} (${fmtMoney(l.amount)})`
}

if(text.includes("savet")){
return generateAdvice(expenses,income,goals)
}

return "Mogu da pomognem sa troškovima, prihodima i ciljevima."

}

function sendMessage(){

const input=document.getElementById("userInput")

const text=input.value.trim()

if(!text)return

addUser(text)

input.value=""

typing()

setTimeout(()=>{

stopTyping()

const r=getResponse(text)

addBot(r)

},800)

}

function quick(q){

document.getElementById("userInput").value=q

sendMessage()

}

function clearChat(){

document.getElementById("chatBox").innerHTML=""

addBot("Chat je obrisan.")

}

document.addEventListener("keydown",e=>{

if(e.key==="Enter"){
sendMessage()
}

})

buildAssistant()