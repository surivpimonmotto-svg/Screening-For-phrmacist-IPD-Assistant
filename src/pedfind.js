/* ---------- หาขนาดยาน้ำเด็กจากน้ำหนัก (ใช้บ่อย) — ปัดเป็น 0.5 ml ----------
   per:'day' = mg/kg/วัน แบ่งตามความถี่ · per:'dose' = mg/kg/ครั้ง · ที่มา: ขนาดยาที่ใช้บ่อยในเด็ก DIS 2568 / ฉลากยา */
const PF_DRUGS=[
 {k:'aug457',n:'Augmentin 457 mg/5 ml (amox 400 → 80 mg/ml)',c:80,lo:25,hi:45,per:'day',F:2,u:'amoxicillin',note:'ปกติ 25–45 mg/kg/วัน แบ่ง 2 ครั้ง · ขนาดสูงได้ถึง 70 mg/kg/วัน ใน otitis media, sinusitis, LRTI (clavulanate 10 mg/kg/วัน) · ไม่ใช้ขวดนี้ให้ถึง 90 mg/kg/วัน (clavulanate เกิน ท้องเสีย) · melioidosis ใช้ 156 mg/5 ml'},
 {k:'aug228',n:'Augmentin 228 mg/5 ml (amox 200 → 40 mg/ml)',c:40,lo:25,hi:45,per:'day',F:2,u:'amoxicillin',note:'ปกติ 25–45 mg/kg/วัน แบ่ง 2 ครั้ง'},
 {k:'aug156',n:'Augmentin 156 mg/5 ml (amox 125 → 25 mg/ml)',c:25,lo:20,hi:40,per:'day',F:3,u:'amoxicillin',note:'20–40 mg/kg/วัน แบ่ง 3 ครั้ง · melioidosis 20 mg/kg/ครั้ง ทุก 8 ชม. (max 1,000/250 mg ต่อครั้ง)'},
 {k:'amx250',n:'Amoxicillin 250 mg/5 ml (50 mg/ml)',c:50,lo:25,hi:50,per:'day',F:3,u:'amoxicillin',note:'ปกติ 25–50 mg/kg/วัน แบ่ง 3 ครั้ง · หูชั้นกลางอักเสบ 80–90 mg/kg/วัน แบ่ง 2 ครั้ง'},
 {k:'amx125',n:'Amoxicillin 125 mg/5 ml (25 mg/ml)',c:25,lo:25,hi:50,per:'day',F:3,u:'amoxicillin',note:'ปกติ 25–50 mg/kg/วัน แบ่ง 3 ครั้ง'},
 {k:'dcx62',n:'Dicloxacillin 62.5 mg/5 ml (12.5 mg/ml)',c:12.5,lo:25,hi:50,per:'day',F:4,u:'dicloxacillin',note:'25–50 mg/kg/วัน แบ่ง 4 ครั้ง (ทุก 6 ชม.) · กินตอนท้องว่าง ก่อนอาหาร 1 ชม. หรือหลังอาหาร 2 ชม. · ผสมน้ำแล้วเก็บตู้เย็น ใช้ได้ 14 วัน'},
 {k:'azi200',n:'Azithromycin 200 mg/5 ml (40 mg/ml)',c:40,lo:10,hi:10,per:'day',F:1,u:'azithromycin',note:'10 mg/kg/วัน วันละครั้ง (max 500 mg) 3–5 วัน'},
 {k:'cdn125',n:'Cefdinir 125 mg/5 ml (25 mg/ml)',c:25,lo:14,hi:14,per:'day',F:2,u:'cefdinir',note:'14 mg/kg/วัน แบ่ง 2 ครั้ง หรือวันละครั้ง (max 600 mg/วัน)'},
 {k:'cpx125',n:'Cephalexin 125 mg/5 ml (25 mg/ml)',c:25,lo:25,hi:50,per:'day',F:4,u:'cephalexin',note:'25–50 mg/kg/วัน แบ่ง 4 ครั้ง'},
 {k:'smx',n:'Co-trimoxazole (TMP 40 mg/5 ml → 8 mg/ml)',c:8,lo:8,hi:12,per:'day',F:2,u:'trimethoprim',note:'คิดจาก trimethoprim 8–12 mg/kg/วัน แบ่ง 2 ครั้ง'},
 {k:'para120',n:'Paracetamol 120 mg/5 ml (24 mg/ml)',c:24,lo:10,hi:15,per:'dose',F:'ทุก 4–6 ชม.',u:'paracetamol',note:'10–15 mg/kg/ครั้ง ทุก 4–6 ชม. (ไม่เกิน 5 ครั้ง/วัน · max 75 mg/kg/วัน)'},
 {k:'para250',n:'Paracetamol 250 mg/5 ml (50 mg/ml)',c:50,lo:10,hi:15,per:'dose',F:'ทุก 4–6 ชม.',u:'paracetamol',note:'10–15 mg/kg/ครั้ง ทุก 4–6 ชม.'},
 {k:'ibu100',n:'Ibuprofen 100 mg/5 ml (20 mg/ml)',c:20,lo:5,hi:10,per:'dose',F:'ทุก 6–8 ชม.',u:'ibuprofen',note:'5–10 mg/kg/ครั้ง ทุก 6–8 ชม. (max 40 mg/kg/วัน) · เด็ก ≥ 6 เดือน'}];
const half=x=>Math.round(x*2)/2;
function pfFind(){ const o=$('pfOut'); if(!o) return; const kg=+$('pfKg').value||0, D=PF_DRUGS.find(d=>d.k===$('pfDrug').value); if(!kg||!D){ o.innerHTML='<span class="hint">ใส่น้ำหนักและเลือกยา</span>'; return; }
  const nF=typeof D.F==='number'?D.F:1, fTxt=typeof D.F==='number'?`วันละ ${D.F} ครั้ง`:D.F;
  const row=(mk,hi)=>{ const perDose=D.per==="day"?mk*kg/nF:mk*kg, ml=perDose/D.c, mr=hi?Math.floor(ml*2+1e-9)/2:half(ml), got=mr*D.c, gk=D.per==='day'?got*nF/kg:got/kg;
    return {mk,perDose,ml,mr,got,gk}; };
  const L=[row(D.lo,false)]; if(D.hi!==D.lo) L.push(row(D.hi,true));
  const lab=D.per==='day'?'mg/kg/วัน':'mg/kg/ครั้ง';
  const txt=L.map((x,i)=>`${D.hi!==D.lo?(i?'ขนาดสูง':'ขนาดต่ำ')+' ':''}${fmtN(x.mk)} ${lab}: ${fmtN(x.mk)} × ${fmtN(kg)} kg${D.per==='day'?` = ${fmtN(Math.round(x.mk*kg))} mg/วัน ÷ ${nF}`:''} = ${fmtN(Math.round(x.perDose))} mg/ครั้ง ÷ ${fmtN(D.c)} mg/ml = ${fmtN(Math.round(x.ml*100)/100)} ml → ครั้งละ ${fmtN(x.mr)} ml ${fTxt} (ได้ ${fmtN(Math.round(x.gk*10)/10)} ${lab})`);
  const m10=mk=>Math.round((D.per==='day'?mk*10/nF:mk*10)/D.c*100)/100, perKg=mk=>Math.round(m10(mk)/10*1000)/1000;
  const rule=`สูตรจำ (เทียบ 10 kg): ${[D.lo,D.hi].filter((v,i,a)=>a.indexOf(v)===i).map(mk=>`${fmtN(mk)} ${lab} → 10 kg = ${fmtN(m10(mk))} ml/ครั้ง (= น้ำหนัก × ${fmtN(perKg(mk))} ml)`).join(' · ')}`;
  const copy=`${D.n} · น้ำหนัก ${fmtN(kg)} kg\n${txt.join('\n')}\n${rule}\nหมายเหตุ: ${D.note}`;
  o.innerHTML=`<div style="font-size:1.15rem;margin:6px 0">ครั้งละ <b style="color:var(--accent);font-size:1.4rem">${L.map(x=>fmtN(x.mr)).join(' – ')} ml</b> ${esc(fTxt)}</div><pre style="white-space:pre-wrap;font:inherit;background:var(--soft,#f6f7fb);border:1px solid var(--line,#ddd);border-radius:8px;padding:8px;margin:0">${esc(copy)}</pre><button type="button" class="btn sm" id="pfCp" style="margin-top:6px">📋 คัดลอก</button> <span class="hint" id="pfCpM"></span>`;
  $('pfCp').onclick=()=>{ const ok=()=>{ $('pfCpM').textContent='คัดลอกแล้ว'; setTimeout(()=>$('pfCpM').textContent='',1500); }; (navigator.clipboard?navigator.clipboard.writeText(copy):Promise.reject()).then(ok,()=>{ const ta=document.createElement('textarea'); ta.value=copy; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); ok(); }); }; }
(function(){ const anchor=$('lpPaste'); if(!anchor) return; const card=anchor.closest('.panel')||anchor.parentElement;
  const box=document.createElement('div'); box.className='panel sec'; box.style.cssText='margin:0 0 12px;padding:12px;border:2px solid var(--accent,#6366f1);border-radius:12px';
  box.innerHTML=`<h2 style="margin:0 0 6px">หาขนาดยาน้ำจากน้ำหนัก (ใช้บ่อย)</h2>
   <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:end">
    <label class="f">น้ำหนัก (kg)<input id="pfKg" type="number" step="any" inputmode="decimal" style="width:110px"></label>
    <label class="f" style="flex:1;min-width:260px">ยา<select id="pfDrug"><option value="">— เลือกยา (หรือกด ⤓ ดึงใบสั่งจากหน้าแรก) —</option>${PF_DRUGS.map(d=>`<option value="${d.k}">${d.n}</option>`).join('')}</select></label></div>
   <div id="pfHit" style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;align-items:center"></div><div id="pfOut" style="margin-top:6px"></div><p class="hint" style="margin:6px 0 0">ปัดเป็น 0.5 ml · ตรวจข้อบ่งใช้และขนาดสูงสุดก่อนจ่าย — ขนาดตาม DIS 2568 / ฉลากยา</p>`;
  card.parentNode.insertBefore(box,card);
  const sync=()=>{ const b=$('bw'); if(b&&b.value&&!$('pfKg').value) $('pfKg').value=b.value; pfFind(); };
  $('pfKg').addEventListener('input',e=>{ if(e.isTrusted) $('pfKg').dataset.manual='1'; pfFind(); }); $('pfDrug').addEventListener('change',pfFind); const b=$('bw'); if(b) b.addEventListener('input',()=>{ $('pfKg').value=b.value; pfFind(); }); sync(); })();

/* เชื่อมกับใบสั่ง: เลือกยาให้อัตโนมัติจากรายการยาน้ำ (ช่องยาน้ำเด็ก + ใบสั่งหน้าแรก) และใช้น้ำหนักผู้ป่วยปัจจุบัน — ไม่ค้างยา/น้ำหนักของเคสก่อน */
const PF_MAP=[[/augmentin|amox[a-z]*\s*[+\/&-]?\s*clav|amoxiclav|co-?amoxiclav/i,t=>/457|400/.test(t)?'aug457':/228|200/.test(t)?'aug228':/156|125/.test(t)?'aug156':'aug457'],
 [/amoxi(?:cillin)?(?![^\n]*clav)/i,t=>/125/.test(t)?'amx125':'amx250'],[/dicloxa/i,'dcx62'],[/azith|zithromax/i,'azi200'],[/cefdinir|omnicef/i,'cdn125'],
 [/cephalexin|cefalexin|keflex/i,'cpx125'],[/co-?trimox|bactrim|sulfameth|smx/i,'smx'],[/paracetamol|acetaminophen|tylenol|tempra/i,t=>/250/.test(t)?'para250':'para120'],[/ibuprofen|brufen/i,'ibu100']];
function pfDetect(){ const src=[($('lpPaste')||{}).value||'', ...(typeof rows!=='undefined'?rows:[]).map(r=>r.raw||'')].join('\n').split(/\n/).filter(l=>l.trim());
  const hit=[]; src.forEach(l=>{ for(const [re,k] of PF_MAP){ if(re.test(l)){ const key=typeof k==='function'?k(l):k; if(!hit.some(h=>h.k===key)) hit.push({k:key,l:l.trim()}); break; } } }); return hit; }
function pfSync(force){ const kg=$('pfKg'), bw=$('bw'); if(!kg) return;
  if(bw&&(force||kg.dataset.manual!=='1')){ kg.value=bw.value||''; if(force) delete kg.dataset.manual; }
  const hit=pfDetect(), sel=$('pfDrug'), box=$('pfHit');
  if(hit.length&&(force||!hit.some(h=>h.k===sel.value))) sel.value=hit[0].k; else if(!hit.length&&force) sel.value='';
  box.innerHTML=hit.length?'<span class="hint">ยาน้ำในใบสั่ง:</span>'+hit.map(h=>`<button type="button" class="btn sm${h.k===sel.value?' pri':''}" data-k="${h.k}" title="${esc(h.l)}">${esc(PF_DRUGS.find(d=>d.k===h.k).n.split(' (')[0])}</button>`).join(''):'';
  box.querySelectorAll('button').forEach(b=>b.onclick=()=>{ sel.value=b.dataset.k; pfSync(false); });
  pfFind(); }
setTimeout(function(){ if(!$('pfDrug')) return; $('pfDrug').value='';
  const lp=$('lpPaste'); if(lp) lp.addEventListener('input',()=>pfSync(false));
  if(typeof pfPull==='function') pfPull=(o=>function(t,m){ const r=o.apply(this,arguments); if(t==='liq') setTimeout(()=>pfSync(true),0); return r; })(pfPull);
  if(typeof tab==='function') tab=(o=>function(n){ o.apply(this,arguments); if(n==='liq') setTimeout(()=>pfSync(false),0); })(tab);
  const ca=$('clearAll'); if(ca) ca.addEventListener('click',()=>setTimeout(()=>{ delete $('pfKg').dataset.manual; pfSync(true); },0));
  pfSync(true); },0);
