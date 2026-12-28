/* ===== tloff.js — ⚡ คิดเร็ว: off ยาเมื่อครบ N วัน / ต้องจ่ายต่ออีกเท่าไร (แท็บ Timeline / จ่ายต่อ)
 นับแบบวันปฏิทิน: วันเริ่ม = วันที่ 1 → ครบ N วัน = วันเริ่ม + (N−1) → off วันถัดไป (หลังโดสสุดท้ายของวันครบ)
 "นับต่อจากยาเดิม" = วันที่ 1 คือวันเริ่มยาตัวก่อน (เช่น meropenem ให้ครบ 21 วัน นับจาก ampicillin)
 อ่านจากคำสั่ง: "x 7 days start 23 - 29/12/69", "DUE start 24/12/69-14/1/70", "DUE- 21/12 ถึง 30/12", "เริ่มใช้..25/12/69", "**27-28/12/69" */
const TO=[]; let toId=0;
const toDay=x=>{ const d=new Date(x); d.setHours(0,0,0,0); return d; }, toAdd=(d,n)=>{ const x=new Date(d); x.setDate(x.getDate()+n); return x; };
const toDiff=(a,b)=>Math.round((toDay(a)-toDay(b))/864e5);
const toF=x=>`${x.getDate()}/${x.getMonth()+1}/${String((x.getFullYear()+543)%100).padStart(2,'0')}`;
function toParseD(s,yHint){ const m=String(s||'').trim().match(/^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})(?:\s*[\/\-.]\s*(\d{2,4}))?$/); if(!m) return null;
  let y=m[3]?+m[3]:yHint; if(y==null){ y=new Date().getFullYear(); } else { if(y<100) y+=2500; if(y>2400) y-=543; }
  const d=new Date(y,+m[2]-1,+m[1]); return isNaN(d)?null:d; }
// อ่านช่วงวันที่จากคำสั่ง → {start,end,n}
function toRange(raw){ const L=(typeof tlThDate==='function'?tlThDate(raw):raw).replace(/\s+/g,' '); let start=null,end=null,n=null;
  const D='(\\d{1,2}\\s*[\\/.]\\s*\\d{1,2}(?:\\s*[\\/.]\\s*\\d{2,4})?)';
  // "23 - 29/12/69" (วันเริ่มเขียนแค่วัน)
  let m=L.match(/(?:start|เริ่ม(?:ใช้)?|due|\*\*)\s*[.:\-]*\s*(\d{1,2})\s*(?:-|–|ถึง|to)\s*(\d{1,2})\s*[\/.]\s*(\d{1,2})\s*[\/.]\s*(\d{2,4})/i)||L.match(/(?:^|\s)(\d{1,2})\s*(?:-|–)\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{2,4})/);
  if(m){ end=toParseD(`${m[2]}/${m[3]}/${m[4]}`); start=toParseD(`${m[1]}/${m[3]}/${m[4]}`); if(start&&end&&start>end) start=new Date(start.getFullYear(),start.getMonth()-1,start.getDate()); }
  if(!start){ m=L.match(new RegExp(`(?:start|เริ่ม(?:ใช้)?|due|\\*\\*)?\\s*[.:\\-]*\\s*${D}\\s*(?:-|–|ถึง|to)\\s*${D}`,'i'));
    if(m){ const e=toParseD(m[2]); const noY=m[1].split(/[\/.]/).length<3; start=toParseD(m[1],noY&&e?e.getFullYear():null); end=e; if(start&&end&&start>end&&noY) start=new Date(start.getFullYear()-1,start.getMonth(),start.getDate()); } }
  if(!start){ m=L.match(new RegExp(`(?:start|เริ่ม(?:ใช้)?|st\\.?)\\s*[.:\\-]*\\s*${D}`,'i')); if(m) start=toParseD(m[1]); }
  const nm=L.match(/(?:x|×|ครบ|จนครบ|ให้ครบ|for|นาน)\s*(\d+)\s*(?:วัน|days?|d\b)/i)||L.match(/(\d+)\s*(?:days?|วัน)(?!\s*(?:\/|ต่อ))/i); if(nm) n=+nm[1];
  if(start&&end&&!n) n=toDiff(end,start)+1; if(start&&n&&!end) end=toAdd(start,n-1);
  return {start,end,n}; }
function toFromOrder(r){ const p=parseLine(r.order||''); r.order=String(r.order||'').replace(/\s+/g,' ').trim();
  const tmp={order:r.order,name:'',dose:'',units:1,ulab:'',tau:24,sd:'',st:'08:00',mode:'total',n:'',ud:'',ut:''}; try{ tlFromOrder(tmp,null); }catch(e){}
  r.name=r.name||tmp.name||r.order.split(/\s+/).slice(0,2).join(' '); r.tau=+tmp.tau||24; r.units=+tmp.units||1; r.ulab=(tmp.ulab||'vial').replace(/^VIAL$/i,'vial');
  const g=toRange(r.order); if(g.start) r.sd=toF(g.start); if(g.n) r.n=g.n; r.det=g; }
function toCalc(r,today){ const s=toParseD(r.sd), from=r.from?toParseD(r.from):null, N=+r.n; if(!s) return {err:'ใส่วันเริ่ม'}; if(!(N>0)) return {err:'ใส่จำนวนวันที่ต้องครบ'};
  const d1=from&&from<s?from:s, end=toAdd(d1,N-1), off=toAdd(end,1), dayNo=toDiff(today,d1)+1, remDays=Math.max(0,toDiff(end,today)+1), perDay=24/(+r.tau||24), u=+r.units||0;
  const before=from&&from<s?toDiff(s,from):0, thisDrug=toDiff(end,s)+1;
  return {d1,s,end,off,dayNo,remDays,perDay,u,before,thisDrug,remAfterToday:Math.max(0,remDays-1)}; }
function toRender(){ const today=toParseD($('toToday').value)||toDay(new Date()), out=[], txt=[];
  TO.forEach(r=>{ const el=$('to'+r.id); if(!el) return; const c=toCalc(r,today), box=el.querySelector('[data-res]');
    if(c.err){ box.innerHTML=`<span class="hint">${c.err}</span>`; return; }
    const ul=r.ulab||'หน่วย', perU=c.perDay*c.u, st=c.remDays===0?['flag',`ครบแล้ว — off ได้เลย`]:c.remDays===1?['warn','วันนี้เป็นวันสุดท้าย']:['ok',`เหลือ ${c.remDays} วัน`];
    const late=c.remDays===0&&c.dayNo>(+r.n)+0?` (วันนี้เป็นวันที่ ${c.dayNo} — เกินมา ${c.dayNo-(+r.n)} วัน)`:'';
    box.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:6px"><span class="pill ${st[0]}" style="font-size:15px">${st[1]}</span><b style="font-size:1.1rem">${esc(r.name||'ยา')}</b></div>
     <div style="font-size:1.05rem;line-height:1.7">
      วันที่ 1 = <b>${toF(c.d1)}</b>${c.before?` <span class="hint">(นับรวมยาเดิม ${c.before} วัน ก่อนเริ่มยานี้ ${toF(c.s)})</span>`:''} → ครบ ${r.n} วัน = <b>${toF(c.end)}</b><br>
      วันนี้ ${toF(today)} = <b>วันที่ ${c.dayNo}</b>/${r.n}${late}<br>
      ${c.remDays?`ให้ถึง <b>${toF(c.end)}</b> แล้ว <b style="color:#b91c1c">off วันที่ ${toF(c.off)}</b> (หลังโดสสุดท้ายของวันที่ ${toF(c.end)})`:`<b style="color:#b91c1c">off วันนี้</b> — ครบตั้งแต่ ${toF(c.end)}`}<br>
      ${c.remDays&&c.u?`จ่ายต่อ: วันละ ${fmtN(perU)} ${esc(ul)} × ${c.remDays} วัน (รวมวันนี้) = <b style="font-size:1.2rem;color:var(--accent)">${fmtN(perU*c.remDays)} ${esc(ul)}</b> · ถ้าวันนี้จ่ายแล้ว เหลือ <b>${fmtN(perU*c.remAfterToday)} ${esc(ul)}</b>`:''}
     </div>`;
    txt.push(`${r.name||'ยา'}: วันที่ 1 = ${toF(c.d1)}${c.before?` (นับต่อจากยาเดิม ${c.before} วัน, เริ่มยานี้ ${toF(c.s)})`:''} → ครบ ${r.n} วัน = ${toF(c.end)} · วันนี้ (${toF(today)}) = วันที่ ${c.dayNo}/${r.n} → ${c.remDays?`ให้ถึง ${toF(c.end)} แล้ว off ${toF(c.off)}${c.u?` · จ่ายต่ออีก ${fmtN(perU*c.remDays)} ${ul} (รวมวันนี้)`:''}`:`ครบแล้วตั้งแต่ ${toF(c.end)} → off ได้ทันที`}`); });
  $('toNote').value=txt.join('\n'); }
function toAddRow(pre={}){ const id=++toId, r={id,order:'',name:'',sd:'',from:'',n:'',tau:24,units:1,ulab:'vial',...pre}; TO.push(r);
  const el=document.createElement('div'); el.id='to'+id; el.style.cssText='border:1px solid var(--line,#e5e7eb);border-radius:12px;padding:10px;background:var(--card,#fff)';
  el.innerHTML=`<div style="display:flex;gap:6px;align-items:end"><label class="f" style="flex:1">คำสั่งยา (วางได้ — อ่านวันเริ่ม/จำนวนวัน/ความถี่ให้)<input data-k="order" placeholder="เช่น SULPERA_ZON 1 G IV INFUSION 4 กรัม ทุก 6 ชั่วโมง x 7 days start 23 - 29/12/69"></label><button class="btn sm" type="button" data-del title="ลบ">✕</button></div>
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-top:6px">
    <label class="f">ยา<input data-k="name"></label>
    <label class="f">วันเริ่มยานี้<input data-k="sd" placeholder="23/12/69"></label>
    <label class="f" title="ใส่เมื่อแพทย์ให้นับรวมยาตัวก่อน เช่น นับจาก ampicillin">นับต่อจากยาเดิม เริ่ม<input data-k="from" placeholder="(ว่างได้)"></label>
    <label class="f">ครบกี่วัน<input data-k="n" type="number" inputmode="numeric" placeholder="7"></label>
    <label class="f">ทุกกี่ชม.<input data-k="tau" type="number" step="any" inputmode="decimal"></label>
    <label class="f">จ่าย/ครั้ง<input data-k="units" type="number" step="any" inputmode="decimal"></label>
    <label class="f">หน่วย<input data-k="ulab"></label></div>
   <div data-res style="margin-top:8px"></div>`;
  $('toRows').appendChild(el);
  const fill=()=>el.querySelectorAll('[data-k]').forEach(i=>{ if(document.activeElement!==i) i.value=r[i.dataset.k]??''; });
  el.querySelectorAll('[data-k]').forEach(i=>{ i.value=r[i.dataset.k]??''; i.addEventListener('input',()=>{ r[i.dataset.k]=i.value; if(i.dataset.k==='order'){ r.name=''; toFromOrder(r); fill(); } toRender(); }); });
  el.querySelector('[data-del]').onclick=()=>{ TO.splice(TO.indexOf(r),1); el.remove(); toRender(); };
  if(r.order){ toFromOrder(r); fill(); } toRender(); return r; }
function toPaste(text){ const ls=joinLines(String(text||'').split(/\n/)).map(x=>x.replace(/\s+/g,' ').trim()).filter(x=>x&&/[A-Za-z]/.test(x));
  TO.filter(r=>!r.order&&!r.sd).forEach(r=>{ $('to'+r.id).remove(); TO.splice(TO.indexOf(r),1); });
  ls.forEach(l=>{ if(!TO.some(r=>r.order===l)){ const r=toAddRow({order:l}); const n=$('toAllN')&&$('toAllN').value; if(n){ r.n=n; $('to'+r.id).querySelector('[data-k="n"]').value=n; } } }); if(!TO.length) toAddRow(); toRender(); }
(function(){ const sec=$('p-tl'); if(!sec) return; const box=document.createElement('div'); box.className='panel sec'; box.style.cssText='margin:0 0 14px;border:2px solid #16a34a';
  box.innerHTML=`<h2 style="margin:0 0 4px">⚡ off ยาเมื่อครบกี่วัน / จ่ายต่ออีกเท่าไร</h2>
   <p class="hint" style="margin:0 0 8px">วันเริ่ม = วันที่ 1 · ครบ N วัน = วันเริ่ม + N − 1 · off วันถัดไป · ถ้าแพทย์ให้ "นับต่อจากยาเดิม" ใส่วันเริ่มของยาเดิม</p>
   <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin-bottom:8px">
    <label class="f" style="width:150px">วันนี้<input id="toToday"></label>
    <label class="f" style="width:170px" title="เช่น แพทย์สั่ง off ทุกตัวหลังครบ 7 วัน">ครบกี่วัน (ทุกรายการ)<input id="toAllN" type="number" inputmode="numeric" placeholder="เช่น 7"></label>
    <button class="btn sm pri" type="button" id="toPull">⤓ ดึงยาที่มีวันเริ่ม/DUE จากหน้าแรก</button>
    <button class="btn sm" type="button" id="toAdd">+ เพิ่มยา</button>
    <button class="btn sm" type="button" id="toClr">ล้าง</button></div>
   <textarea id="toPaste" rows="2" placeholder="วางคำสั่งยาหลายบรรทัดได้ (จาก paperless / Medication Profile) — 1 รายการต่อ 1 แถวด้านล่าง"></textarea>
   <div id="toRows" style="display:grid;gap:10px;margin-top:8px"></div>
   <p class="hint" style="margin:10px 0 4px">ข้อความ (คัดลอกวาง note / consult)</p>
   <textarea class="note" id="toNote" readonly style="width:100%;min-height:70px"></textarea>
   <div style="margin-top:6px"><button class="btn sm pri" type="button" id="toCp">คัดลอก</button> <span class="toast" id="toMsg"></span></div>`;
  sec.insertBefore(box,sec.firstElementChild);
  $('toToday').value=toF(new Date()); $('toToday').addEventListener('input',toRender);
  $('toAllN').addEventListener('input',()=>{ const n=$('toAllN').value; TO.forEach(r=>{ r.n=n; const i=$('to'+r.id).querySelector('[data-k="n"]'); if(i) i.value=n; }); toRender(); });
  $('toAdd').onclick=()=>toAddRow(); $('toClr').onclick=()=>{ TO.slice().forEach(r=>{ const e=$('to'+r.id); if(e) e.remove(); }); TO.length=0; $('toPaste').value=''; toAddRow(); };
  $('toPaste').addEventListener('input',()=>{ const v=$('toPaste').value; if(v.trim()) { toPaste(v); $('toPaste').value=''; } });
  $('toPull').onclick=()=>{ const rs=(typeof rows!=='undefined'?rows:[]).filter(x=>{ const g=toRange(x.raw); return g.start; }); if(!rs.length){ cpMsg($('toMsg'),'หน้าแรกไม่มียาที่ระบุวันเริ่ม/DUE'); return; } toPaste(rs.map(x=>x.raw).join('\n')); cpMsg($('toMsg'),`ดึง ${rs.length} รายการ`); };
  $('toCp').onclick=()=>copyRich(txtHtml($('toNote').value),$('toNote').value,$('toMsg'));
  const ca=$('clearAll'); if(ca) ca.addEventListener('click',()=>$('toClr').click());
  toAddRow(); })();
