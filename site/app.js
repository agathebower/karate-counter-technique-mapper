{
const $=i=>document.getElementById(i);
const N=s=>s.toLowerCase().replace(/ß/g,"ss").normalize("NFD").replace(/[^a-z]/g,"").replace(/tsuki|tzuki/g,"zuki");
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));p=q}return p[b.length]};
const words=a=>[a.n,a.n.replace(/ (jodan|chudan|Kekomi)$/,""),...a.k.split(",")].map(N);
const search=s=>{const q=N(s);if(!q)return A;
 const all=s.split(/[\s,+-]+/).map(N).filter(Boolean);
 const genau=a=>words(a).includes(q);
 let r=A.filter(a=>words(a).some(w=>w.startsWith(q))).sort((x,y)=>genau(y)-genau(x));
 if(!r.length)r=A.filter(a=>{const w=words(a).join(" ");return all.every(x=>w.includes(x))});
 if(!r.length&&q.length>3)r=A.filter(a=>words(a).some(w=>w.length>3&&lev(q,w)<=(q.length>6?2:1)));
 return r};
const defs=["ageuke","sotoude","sotouke","gedanbarai","uchiuke","uchiude","shutouke","nagashi","moroteuke","block","abwehr"];
let st={a:"mae-geri",b:6};
try{Object.assign(st,JSON.parse(localStorage.konter||"{}"))}catch{}
const ok=id=>A.some(a=>a.id==id);
const fromHash=()=>{const h=location.hash.slice(1);if(ok(h))st.a=h};
const G={zuki:"Stöße",uchi:"Schläge",geri:"Tritte",kombi:"Kombis"};
const nm=x=>`<button type="button" class="t" data-t="${x[0]}">${T[x[0]][0]}${T[x[0]][4]?"*":""}</button>`+(x[1]?{j:" jodan",c:" chudan",g:" gedan"}[x[1]]:"");
const ol=c=>"<ol>"+c.t.map(b=>`<li><span>${b.map(nm).join(" + ")}</span></li>`).join("")+"</ol>";
const gurt=b=>`<span class="gurt"><i style="background:${B[b][2]}"></i>${B[b][0]}</span>`;
const band=b=>`<div class="band" style="--g:${B[b][2]}" aria-hidden="true"><i></i></div>`;
const karte=c=>`<article>${ol(c)}<p>${c.h}</p><footer>${gurt(c.b)}<span>${takt(c)}</span><span>${c.e}</span><button type="button" class="mehr" data-t="${[...new Set(c.t.flat().map(x=>x[0]))].join(" ")}">Details</button></footer></article>`;
const takt=c=>c.t.length+(c.t.length==1?" Takt":" Takte");
const chips=l=>{
 const alle=l==A,g=A.find(a=>a.id==st.a).g;if(alle&&!G[tab])tab=g;
 $("tabs").innerHTML=Object.entries(G).map(([k,n])=>`<button type="button" data-g="${k}" aria-pressed="${alle&&k==tab}">${n}</button>`).join("");
 $("chips").innerHTML=(alle?A.filter(a=>a.g==tab):l).map(a=>`<button type="button" data-a="${a.id}" aria-pressed="${a.id==st.a}">${a.n}</button>`).join("")};
let tab="";
const lexikon=()=>{const l=Object.entries(T).filter(([,t])=>!$("nurStern").checked||t[4]).sort((x,y)=>x[1][1]-y[1][1]);
 $("lex").innerHTML=l.map(([k,t])=>`<div><dt><button type="button" class="t" data-t="${k}">${t[0]}${t[4]?"*":""}</button></dt><dd>${t[3]}</dd><dd class="meta">${gurt(t[1])}<span>${t[2]}</span></dd></div>`).join("")};
function draw(){
 if(!ok(st.a))st.a="mae-geri";if(!B[st.b])st.b=6;
 const a=A.find(x=>x.id==st.a),so=a.c.filter(c=>c.b<=st.b).sort((x,y)=>x.t.length-y.t.length||x.i-y.i),z=so[0];
 $("gurt").value=st.b;
 $("kopf").innerHTML=`<div><h2>${a.n}</h2><p>${a.d}</p></div>`+(z?`<div class="best"><h3>Kürzester Weg: ${takt(z)}, ab ${B[z.b][0]}</h3>${ol(z)}<p>${z.h}</p></div>`:`<div class="best"><p>Mit ${B[st.b][0]}-Techniken gibt es hier keinen passenden Konter. Sicherer ist: Abstand halten und decken.</p></div>`);
 $("liste").innerHTML=z?B.slice(0,st.b+1).map((b,i)=>{
  const neu=so.filter(c=>c.b==i),l=neu.length?neu:so.filter(c=>c.b<i);
  const info=neu.length?"":l.length?"Hier kommt nichts Neues dazu. Diese Konter kennst du schon von den vorherigen Gürteln:":`Hier gibt es noch keinen passenden Konter. Der erste kommt mit dem ${B[Math.min(...a.c.map(c=>c.b))][0]}.`;
  return `<section class="stufe"><h2>${b[0]} <small>${b[1]}</small></h2>${band(i)}`+(info&&`<p class="info">${info}</p>`)+(l.length?`<div class="karten">${l.map(karte).join("")}</div>`:"")+"</section>"}).join(""):"";
 document.querySelectorAll(".row button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.a==st.a));
 try{localStorage.konter=JSON.stringify(st)}catch{}
}
const show=()=>{const r=$("chips"),b=r.querySelector("[aria-pressed=true]");r.scrollLeft=b?b.offsetLeft-r.offsetLeft-16:0};
const zeigen=()=>{const k=$("kopf"),y=k.getBoundingClientRect().top;if(y>innerHeight*.6||y<0)k.scrollIntoView()};
function pick(id){st.a=id;$("suche").value="";$("msg").textContent="";tab="";chips(A);draw();show();if(location.hash.slice(1)!=id)location.hash=id;zeigen()}
$("gurt").innerHTML=B.map((b,i)=>`<option value="${i}">${b[0]}</option>`).join("");
$("gurt").addEventListener("change",e=>{st.b=+e.target.value;draw()});
$("finder").addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(b)pick(b.dataset.a);
 const t=e.target.closest("[data-g]");if(t){tab=t.dataset.g;$("suche").value="";$("msg").textContent="";chips(A);show();$("tabs").querySelector(`[data-g=${tab}]`).focus()}});
const details=keys=>{$("infoInhalt").innerHTML=keys.map((k,i)=>{const t=T[k];
  return `<section><h2${i?"":' id="infoName"'}>${t[0]}${t[4]?"*":""}</h2><p class="meta">${gurt(t[1])}<span>${t[2]}</span></p><p>${t[3]}</p></section>`}).join("");$("info").showModal();$("info").scrollTop=0};
document.querySelector("main").addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(b)details(b.dataset.t.split(" "))});
$("info").addEventListener("click",e=>{if(e.target==$("info"))$("info").close()});
$("nurStern").addEventListener("change",lexikon);
$("lexTitel").textContent=$("alleZeigen").textContent=`Alle ${Object.keys(T).length} Kontertechniken`;lexikon();
const nachschlagen=stern=>{$("nurStern").checked=stern;lexikon();$("lexikon").open=true;$("techniken").scrollIntoView()};
$("alleZeigen").addEventListener("click",()=>nachschlagen(false));
$("sternZeigen").addEventListener("click",()=>nachschlagen(true));
$("zufall").addEventListener("click",()=>{const l=A.filter(a=>a.id!=st.a);pick(l[Math.floor(Math.random()*l.length)].id)});
$("suche").addEventListener("input",e=>{const v=e.target.value,q=N(v),l=search(v);chips(l);
 $("msg").textContent=l.length?"":q.endsWith("uke")||defs.some(d=>q.length>3&&(d.startsWith(q)||q.includes(d)))?"Das ist eine Abwehr. Gib den Angriff ein, den du kontern willst. Erklärungen stehen unten bei den Kontertechniken.":"Kein Angriff gefunden. Versuch es mit dem japanischen oder deutschen Namen."});
$("form").addEventListener("submit",e=>{e.preventDefault();const v=$("suche").value,l=search(v);
 if(v&&l.length){pick(l[0].id);$("suche").blur()}else if(!v)$("kopf").scrollIntoView()});
addEventListener("hashchange",()=>{const o=st.a;fromHash();if(o!=st.a){tab="";chips(A);draw();show()}});
const nav=[...document.querySelectorAll("nav a")];
nav.forEach(l=>l.addEventListener("click",()=>{if(l.hash=="#techniken")$("lexikon").open=true}));
const aktiv=()=>{document.body.classList.toggle("gescrollt",scrollY>8);let n=nav[0];for(const l of nav)if($(l.hash.slice(1)).getBoundingClientRect().top<innerHeight*.4)n=l;
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)n=nav[nav.length-1];
 nav.forEach(l=>l==n?l.setAttribute("aria-current","true"):l.removeAttribute("aria-current"))};
addEventListener("scroll",aktiv,{passive:true});addEventListener("resize",aktiv);
const start=d=>{if(d&&d.a)st={a:d.a,b:d.b};else fromHash();chips(A);draw();show();if(d&&d.q){$("suche").value=d.q;$("suche").dispatchEvent(new Event("input"))}};
const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>({a:st.a,b:st.b,q:$("suche").value}));
hot&&hot.ready?hot.ready(start):start(hot&&hot.data);
aktiv();
}
