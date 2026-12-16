// editor.js — website par hi edit karein (admin page par jaane ki zaroorat nahi).
// index.html mein sab scripts ke baad lagayein: <script type="module" src="editor.js"></script>
// Pehli baar admin.html se ek dafa login kar lein; phir site par ✏️ buttons nazar aayenge.
import {ready,db,auth,collection,getDocs,doc,setDoc,deleteDoc,onAuthStateChanged} from "./fb.js";
const $=s=>document.querySelector(s);
let ON=false;
// 1) Admin button (header mein) -> admin page kholta hai
const a=document.createElement("a");a.id="adm";a.href="admin.html";a.textContent="⚙️ Admin";$(".bar").appendChild(a);
// 2) Har product card par Edit/Delete (sirf login ke baad)
const baseCard=window.card;
window.card=p=>{const h=baseCard(p);return ON?h.replace(/<\/div>$/,`<div class="ed-bar"><button onclick="event.stopPropagation();EDIT('${p.id}')">✏️ Edit</button><button class="del" onclick="event.stopPropagation();DEL('${p.id}')">🗑</button></div></div>`):h};
const fab=document.createElement("button");fab.id="addfab";fab.textContent="+";fab.setAttribute("aria-label","Add product");fab.onclick=()=>EDIT();document.body.appendChild(fab);
if(ready)onAuthStateChanged(auth,u=>{ON=!!u;document.body.classList.toggle("editmode",ON);render()});
const clean=x=>({id:x.id,c:x.c,en:x.en,ur:x.ur,pr:x.pr,was:x.was||0,br:x.br||"",bd:x.bd||"",rt:x.rt||0,rn:x.rn||0,col:x.col,sz:x.sz,img:x.img||""});
// Agar database khali ho to pehle maujooda products wahan save kar do (warna sirf ek product bachta)
async function seed(){if((await getDocs(collection(db,"products"))).empty)await Promise.all(P.map(x=>setDoc(doc(db,"products",x.id),clean(x))))}
window.DEL=async id=>{if(!confirm("Delete this product?"))return;try{await seed();await deleteDoc(doc(db,"products",id));P=P.filter(x=>x.id!=id);sel=null;render();toast("Deleted ✓")}catch(e){toast("Error: "+(e.code||e.message))}};
window.EDIT=id=>{
 const n=!id,p=n?{id:"",c:CATS[0].id,en:"",ur:"",pr:"",was:"",br:"",bd:"",col:[],sz:[],img:""}:P.find(x=>x.id==id);let img=p.img||"";
 const m=document.createElement("div");m.id="edm";
 m.innerHTML=`<div class="edbox glass"><h3>${n?"Add product":"Edit product"}</h3>
 <input id="e_en" placeholder="Name (English) *" value="${esc(p.en)}"><input id="e_ur" dir="rtl" placeholder="Urdu name" value="${esc(p.ur)}">
 <select id="e_c">${CATS.map(c=>`<option value="${c.id}" ${c.id==p.c?"selected":""}>${c.e} ${c.en}</option>`).join("")}</select>
 <input id="e_br" placeholder="Brand" value="${esc(p.br)}"><input id="e_pr" type="number" placeholder="Price PKR *" value="${p.pr}"><input id="e_was" type="number" placeholder="Old price (optional)" value="${p.was||""}"><input id="e_bd" placeholder="Badge: New / Hot" value="${esc(p.bd)}">
 <div>${Object.keys(COLORS).map(c=>`<label><input type="checkbox" class="cl" value="${c}" ${p.col.includes(c)?"checked":""}> ${c}</label>`).join("")}</div>
 <input id="e_sz" placeholder="Sizes: S,M,L" value="${p.sz.join(",")}">
 <input id="e_ph" type="file" accept="image/*"><small id="e_ps">${img?"Photo ready":"No photo"}</small>
 <button class="btn" id="e_ok">Save</button><button class="btn" id="e_no" style="background:#fff;color:var(--plum)">Cancel</button></div>`;
 document.body.appendChild(m);const g=k=>m.querySelector("#e_"+k).value.trim();
 m.querySelector("#e_no").onclick=()=>m.remove();
 m.querySelector("#e_ph").onchange=e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{const k=Math.min(1,800/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);img=c.toDataURL("image/jpeg",.75);m.querySelector("#e_ps").textContent="Photo ready ✓"};im.src=URL.createObjectURL(f)};
 m.querySelector("#e_ok").onclick=async()=>{
  if(!g("en")||!g("pr"))return toast("Name and price needed");
  const d={...clean(p),c:g("c"),en:g("en"),ur:g("ur")||g("en"),pr:+g("pr"),was:+g("was")||0,br:g("br"),bd:g("bd"),img,
   col:[...m.querySelectorAll(".cl:checked")].map(i=>i.value),sz:g("sz").split(",").map(s=>s.trim()).filter(Boolean)};
  if(!d.col.length)d.col=["Pink"];if(!d.sz.length)d.sz=["Free"];
  if(n){const pre=d.c[0].toUpperCase();d.id=pre+String(Math.max(0,...P.filter(x=>x.id[0]==pre).map(x=>+x.id.slice(1)||0))+1).padStart(3,"0")}
  try{await seed();await setDoc(doc(db,"products",d.id),d);const i=P.findIndex(x=>x.id==d.id);i<0?P.push(d):P[i]=d;sel=null;m.remove();render();toast("Saved ✓")}catch(e){toast("Error: "+(e.code||e.message))}};
};
