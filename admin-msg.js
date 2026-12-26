/* لوحة المشرف: رسائل لصاحب الفقرة أو لأي لاعب (26 ديسمبر 2026). تستعمل LADM.rpc من admin.js */
(()=>{
const h=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),MIN=60;
let L=[];
const ERR={no_key:"هاي الفقرة انرسلت من خارج التطبيق، فما نكدر نراسل صاحبها."};
const load=async()=>{try{L=await LADM.rpc("inbox_admin")}catch(e){L=null}};
const when=t=>new Date(t).toLocaleString("ar-IQ",{dateStyle:"medium",timeStyle:"short"});
const li=(m,to)=>`<li>${h(m.body)}<small>${to?`إلى ${h(m.to||"لاعب")}${m.sid?" ("+h(m.sid)+")":m.cat?" (صاحب فقرة)":""} · `:""}${when(m.created)} · ${m.seen?`<span class="y">✓ شافها ${when(m.seen)}</span>`:`بعده ما شافها <button type="button" data-md="${m.id}">احذفها</button>`}</small></li>`;
const log=(a,to)=>a.length?`<ul class="mlog">${a.map(m=>li(m,to)).join("")}</ul>`:"";
/* الجمل الجاهزة بالفصحى لأن اللاعب يقراها */
const tpl=(nm,n)=>[
 ["أضف أسئلة أكثر",`أعجبتنا فقرتك «${nm}»! فيها الآن ${n} سؤالاً. حتى تحصل على 100 دينار، أضف أسئلة ليصبح العدد ${MIN} سؤالاً على الأقل: 20 سهلة، و20 متوسطة، و20 صعبة.`,1],
 ["عدّل الأسئلة",`شكراً على فقرتك «${nm}». نحتاج منك تعديل بعض الأسئلة حتى نوافق عليها: `,1],
 ["احذف أسئلة",`شكراً على فقرتك «${nm}». احذف هذه الأسئلة ثم أرسلها من جديد: `,1],
 ["شكر",`شكراً على فقرتك «${nm}»! أعجبتنا كثيراً.`,0]];
const btn=id=>{const c=LADM.crw&&LADM.crw[id];if(!c)return LADM.crw?"<small>ما نكدر نراسله</small>":"";
  const a=(L||[]).filter(m=>m.cat===id);return `<button type="button" data-mo="${h(id)}">رسالة${a.length?` (${a.length})`:""}</button>`};
const box=(edit)=>`<textarea rows="4" maxlength="500" aria-label="نص الرسالة" placeholder="اكتب الرسالة"></textarea>${edit?`<label><input type="checkbox" data-me checked> ويا الرسالة زر يفتح له أسئلته حتى يكملها</label>`:""}<button type="button" class="go" data-ms>أرسل الرسالة</button><p class="muted" role="status" style="margin:0"></p>`;
document.addEventListener("click",async e=>{
  const b=e.target.closest("[data-mo],[data-mt],[data-ms],[data-md],[data-mp],[data-mf]");if(!b)return;
  const art=b.closest("article"),d=b.dataset;
  if(d.mo){const o=art.querySelector(".mbox");if(o){o.remove();return}
    const nm=art.querySelector("header b").textContent.replace(/^إضافة: /,""),c=LADM.crw[d.mo],can=c.s==="new",x=document.createElement("div");x.className="mbox";x.dataset.cat=d.mo;x.dataset.nm=nm;x._t=tpl(nm,+art.dataset.n);
    x.innerHTML=`<div class="acts">${x._t.map((t,i)=>can||!t[2]?`<button type="button" data-mt="${i}">${t[0]}</button>`:"").join("")}</div>${box(can)}${log((L||[]).filter(m=>m.cat===d.mo))}`;art.append(x);x.querySelector("textarea").focus();return}
  const x=b.closest(".mbox");
  if(d.mt){const t=x._t[d.mt],a=x.querySelector("textarea"),k=x.querySelector("[data-me]");a.value=t[1];if(k)k.checked=!!t[2];a.focus();return}
  if(d.mp){const p=document.querySelector("#mto");p.hidden=false;p.dataset.uid=d.mp;p.dataset.nm=d.nm;p.querySelector("b").textContent="رسالة إلى "+d.nm;p.querySelector("textarea").focus();return}
  if(d.md){if(!confirm("نحذف الرسالة قبل ما يشوفها؟"))return;b.disabled=true;try{const ok=await LADM.rpc("inbox_del",{p_id:+d.md});if(!ok)alert("شافها قبل ما تنحذف.");await load();b.closest("li").remove()}catch(r){alert("ما نجحت: "+r.message);b.disabled=false}return}
  if(d.mf!==undefined){const q=document.querySelector("#mq").value.trim(),o=document.querySelector("#mr");if(q.length<2){o.innerHTML="<p>اكتب حرفين على الأقل.</p>";return}
    b.disabled=true;try{const r=await LADM.rpc("inbox_find",{p_q:q});o.innerHTML=r.length?`<ul class="mlog">${r.map(p=>`<li><b>${h(p.name||"بدون اسم")}</b> <button type="button" data-mp="${h(p.id)}" data-nm="${h(p.name||p.sid)}">رسالة</button><small>ID: ${h(p.sid)} · ${p.played|0} لعبة</small></li>`).join("")}</ul>`:"<p>ما لكينا لاعب بهذا الاسم أو الـID.</p>"}catch(r){o.innerHTML=`<p>ما نجحت: ${h(r.message)}</p>`}b.disabled=false;return}
  if(d.ms!==undefined){const a=x.querySelector("textarea"),s=x.querySelector("[role=status]"),body=a.value.trim(),k=x.querySelector("[data-me]");if(!body){s.textContent="اكتب الرسالة أول.";a.focus();return}
    b.disabled=true;s.textContent="جاري الإرسال…";
    try{await LADM.rpc("inbox_send",{p_cat:x.dataset.cat||null,p_uid:x.dataset.uid||null,p_name:x.dataset.nm||null,p_body:body,p_edit:!!(k&&k.checked)});a.value="";s.textContent="✓ انرسلت. توصله من يفتح اللعبة.";await load();
      const old=x.querySelector(".mlog");if(old)old.remove();if(x.dataset.cat){x.insertAdjacentHTML("beforeend",log((L||[]).filter(m=>m.cat===x.dataset.cat)))}else document.querySelector("#mall").innerHTML=log(L||[],1)}
    catch(r){s.textContent="ما انرسلت: "+(Object.keys(ERR).filter(z=>r.message.includes(z)).map(z=>ERR[z])[0]||r.message)}b.disabled=false}
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="mq")document.querySelector("[data-mf]").click()});
const tab=async n=>{await load();n.innerHTML=`<div class="box wide"><h3>راسل أي لاعب</h3><div class="mbox"><input type="text" id="mq" aria-label="اسم اللاعب أو الـID" placeholder="اسم اللاعب أو الـID"><button type="button" class="go" data-mf>دوّر</button></div><div id="mr"></div><div class="mbox" id="mto" hidden><b></b>${box(0)}</div></div><div class="box wide"><h3>الرسائل المرسلة</h3><div id="mall">${L===null?"<p>ما گدرنا نجيب الرسائل، حدّث الصفحة.</p>":log(L,1)||"<p>بعد ما أرسلت أي رسالة.</p>"}</div></div>`};
window.LMSG={load,btn,tab};
})();
