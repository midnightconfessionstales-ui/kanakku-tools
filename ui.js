/* Shared interactive layer for every page: theme, sliders, live results, count-up, bar chart, share, search. */
(function(){
const d=document,root=d.documentElement,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
// theme
const saved=localStorage.getItem("theme");if(saved)root.dataset.theme=saved;
const tb=$("#theme");if(tb){const ico=()=>tb.textContent=root.dataset.theme==="dark"?"☀️":"🌙";ico();
 tb.onclick=()=>{root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";localStorage.setItem("theme",root.dataset.theme);ico()}}
// sliders synced with number inputs
const paint=r=>r.style.setProperty("--p",((r.value-r.min)/(r.max-r.min)*100)+"%");
$$("input[data-max]").forEach(n=>{const r=d.createElement("input");r.type="range";r.min=n.dataset.min||0;r.max=n.dataset.max;r.step=n.dataset.step||"any";r.value=n.value;r.setAttribute("aria-label",n.id);
 const w=d.createElement("div");w.className="row";n.parentNode.insertBefore(w,n);w.appendChild(r);w.appendChild(n);paint(r);
 r.oninput=()=>{n.value=r.value;paint(r);n.dispatchEvent(new Event("input",{bubbles:true}))};
 n.addEventListener("input",()=>{if(+n.value>+r.max)r.max=n.value;r.value=n.value;paint(r)})});
// live recalculation
const go=$("#go");let t;$$(".calc input,.calc select").forEach(e=>e.addEventListener("input",()=>{clearTimeout(t);t=setTimeout(()=>go&&go.click(),120)}));
// result enhancement
const out=$("#out"),viz=$("#viz");if(!out)return;
const fmt=(x,dec)=>x.toLocaleString("en-IN",{minimumFractionDigits:dec,maximumFractionDigits:dec});
function countUp(b){const m=b.textContent.match(/^([^\d-]*)(-?[\d,]+(?:\.(\d+))?)(.*)$/);if(!m)return;
 const end=parseFloat(m[2].replace(/,/g,"")),dec=(m[3]||"").length,t0=performance.now();
 const step=n=>{const k=Math.min(1,(n-t0)/600),e=1-Math.pow(1-k,3);b.textContent=m[1]+fmt(end*e,dec)+m[4];if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
const cols=["#7c3aed","#ec4899","#f59e0b","#10b981","#2563eb","#ef4444"];
function bars(){if(!viz)return;const rows=out.innerHTML.split(/<br\s*\/?>/i).map(h=>{const x=d.createElement("div");x.innerHTML=h;return x.textContent})
 .map(s=>s.match(/^(.*?):\s*₹\s?([\d,]+(?:\.\d+)?)/)).filter(Boolean).map(m=>[m[1].trim(),parseFloat(m[2].replace(/,/g,""))]).filter(r=>r[1]>0);
 if(rows.length<2){viz.innerHTML="";return}const mx=Math.max(...rows.map(r=>r[1]));
 viz.innerHTML=rows.map((r,i)=>`<div class="bar"><div class="lab"><span>${r[0]}</span><span>₹${fmt(r[1],0)}</span></div><div class="track"><div class="fill" data-w="${r[1]/mx*100}" style="background:${cols[i%cols.length]}"></div></div></div>`).join("");
 requestAnimationFrame(()=>requestAnimationFrame(()=>viz.querySelectorAll(".fill").forEach(f=>f.style.width=f.dataset.w+"%")))}
let first=true;new MutationObserver(()=>{out.style.animation="none";out.offsetHeight;out.style.animation="";if(first){out.querySelectorAll("b").forEach(countUp);first=false}bars()}).observe(out,{childList:true});
if(out.innerHTML){out.querySelectorAll("b").forEach(countUp);first=false;bars()}
// share
const wa=$("#wa"),cp=$("#cp");const txt=()=>d.title.split(" | ")[0]+": "+out.innerText.replace(/\n+/g," · ")+"\n"+location.href;
if(wa)wa.onclick=e=>{e.preventDefault();window.open("https://wa.me/?text="+encodeURIComponent(txt()),"_blank")};
if(cp)cp.onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(txt());cp.textContent="✅ Copied";setTimeout(()=>cp.textContent="📋 Copy result",1500)};
})();
/* home page search + category chips */
(function(){const q=document.getElementById("q");if(!q)return;const tiles=[...document.querySelectorAll(".tile")];let cat="all";
const apply=()=>{const s=q.value.toLowerCase();tiles.forEach(t=>{t.style.display=(cat==="all"||t.dataset.cat===cat)&&t.textContent.toLowerCase().includes(s)?"":"none"})};
q.oninput=apply;document.querySelectorAll(".chip").forEach(c=>c.onclick=()=>{document.querySelectorAll(".chip").forEach(x=>x.classList.remove("on"));c.classList.add("on");cat=c.dataset.cat;apply()})})();
