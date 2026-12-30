/* ===== copd.js — ยาพ่น COPD ตาม GOLD 2027 (Global Initiative for Chronic Obstructive Lung Disease, Report 2027)
 สาระสำคัญ (เขียนสรุปเอง):
  - เริ่มยา: กลุ่ม A (ไม่กำเริบ อาการน้อย) = LAMA เดี่ยว [เปลี่ยนจากเล่มก่อนที่ใช้ bronchodilator ตัวใดก็ได้] · ไม่มี/ไม่มีเงิน → ยาออกฤทธิ์สั้นแทน
    กลุ่ม B (ไม่กำเริบ อาการมาก) = LABA+LAMA · กลุ่ม E (กำเริบปานกลาง/รุนแรง ≥1 ครั้ง/ปี) = LABA+LAMA, eos ≥300 พิจารณา +ICS ตั้งแต่แรก
  - ยังกำเริบขณะใช้ LABA+LAMA: eos ≥100 → +ICS (3 ตัว) · eos <100 → azithromycin (ผู้ไม่สูบบุหรี่) หรือ roflumilast (FEV1 <50% + chronic bronchitis)
    ใช้ 3 ตัวแล้วยังกำเริบ eos ≥300 → biologic (dupilumab, mepolizumab)
  - ไม่แนะนำเริ่ม LABA+ICS ใน COPD · ถ้าต้องใช้ ICS ให้ใช้ LABA+LAMA+ICS · ทุกคนควรมียาออกฤทธิ์สั้นบรรเทาอาการ
  - กำเริบเฉียบพลัน: SABA ± SAMA · systemic steroid ≤5 วัน (เช่น prednisolone 40 mg) · ยาฆ่าเชื้อ 5 วันเมื่อมีข้อบ่งใช้ · ไม่แนะนำ theophylline */
const SRC_GOLD='GOLD Report 2027 (Global Initiative for Chronic Obstructive Lung Disease)';
const CP_TXT=r=>(r.raw+' '+((typeof masterOf==='function'&&masterOf(r)||[])[1]||'')).replace(/(\w)-(?=\w)/g,'$1');
const CP_CLS={
 lama:/tiotrop|spiriva|umeclidin|glycopyrr|aclidin|spiolto|anoro|ultibro|trelegy|trimbow|breztri/i,
 laba:/olodaterol|vilanterol|indacaterol|salmeterol|formoterol|spiolto|anoro|ultibro|seretide|symbicort|trelegy|trimbow|breztri|foster|relvar/i,
 ics:/fluticason|budesonid|beclomet|ciclesonid|mometason|seretide|symbicort|trelegy|trimbow|breztri|pulmicort|flixotide|foster|relvar|seretide/i,
 sama:/ipratrop|berodual|atrovent|combivent/i,
 saba:/salbutamol|ventolin|fenoterol|berodual|terbutalin|bricanyl|combivent/i};
const CP_THEO=/theophyl|aminophyl|theo-?dur|xanthium/i, CP_STER=/prednisol|methylpred|solu-?medrol|dexameth|hydrocortis/i;
const CP_ABX=/amoxi|augmentin|clavul|doxycyc|azithro|clarithro|ceftriax|cefurox|cefdinir|cefix|levoflox|moxiflox|ciproflox|piperacil|tazocin|ceftazid|cefepim|meropen|sulbact/i;
const CP_NEB=/nebul|respule|\bneb\b|\bnb\b|พ่นฝอย/i;
function cpIsCopd(){ if($('copd')&&$('copd').checked) return true; const t=[$('ptPaste')&&$('ptPaste').value,$('paste')&&$('paste').value].join(' ');
  return /\bcopd\b|emphysema|chronic\s+bronchitis|ถุงลมโป่งพอง|ปอดอุดกั้น/i.test(t); }
function cpEos(pt){ const L=(pt&&pt.lab)||{}; if(L.wbc==null||L.eos==null) return null; const w=+L.wbc<100?+L.wbc*1000:+L.wbc; return Math.round(w*(+L.eos)/100); }
function cpClassOf(r){ const t=CP_TXT(r); return Object.keys(CP_CLS).filter(k=>CP_CLS[k].test(t)); }
function copdChk(row,rows,pt,add){ const t=CP_TXT(row), cls=cpClassOf(row), copd=cpIsCopd(), others=(rows||[]).filter(r=>r!==row);
  if(!cls.length&&!(copd&&(CP_THEO.test(t)||CP_STER.test(t)||CP_ABX.test(t)))) return false;
  const oc=others.map(r=>({r,c:cpClassOf(r),neb:CP_NEB.test(CP_TXT(r))})), nm=r=>((typeof masterOf==='function'&&masterOf(r)||[])[1]||r.raw).replace(/\s+\d.*$/,'').slice(0,30);
  const maint=['lama','laba','ics'];
  // ยาพ่นกลุ่มเดียวกันซ้ำ / LAMA+SAMA ตรวจใน engine อยู่แล้ว (ยาพ่นซ้ำซ้อนกลุ่ม…, Anticholinergic ซ้ำซ้อน)
  if(!copd) return cls.length>0;
  const all=[cls,...oc.map(o=>o.c)].flat(), has=k=>all.includes(k), eos=cpEos(pt), asth=/asthma|หอบหืด|\bacos\b|overlap/i.test([$('ptPaste')&&$('ptPaste').value,$('paste')&&$('paste').value].join(' '));
  // 2) LABA+ICS โดยไม่มี LAMA
  if(cls.includes('ics')&&cls.includes('laba')&&!has('lama')&&!asth) add('warn','COPD (GOLD 2027): ไม่แนะนำเริ่ม LABA+ICS — ถ้าต้องใช้ ICS ให้ใช้ LABA+LAMA+ICS (single inhaler) · ถ้าเป็น asthma ร่วม (ACO) ใช้ได้');
  // 3) ICS กับ eosinophil
  if(cls.includes('ics')&&!CP_NEB.test(t)){ if(eos!=null) add(eos<100?'warn':'info',`COPD: eosinophil ≈${eos} cells/µL — ${eos<100?'<100 ได้ประโยชน์จาก ICS น้อย เสี่ยงปอดอักเสบ ทบทวนความจำเป็น (ทางเลือกเมื่อยังกำเริบ: azithromycin ผู้ไม่สูบบุหรี่ / roflumilast ถ้า FEV1 <50% + chronic bronchitis)':eos<300?'≥100 เพิ่ม ICS ได้เมื่อยังกำเริบขณะใช้ LABA+LAMA':'≥300 ICS ได้ประโยชน์ชัด (กลุ่ม E เริ่ม 3 ตัวได้)'} · ค่าระหว่างกำเริบ/ได้ steroid อาจต่ำกว่าจริง`);
    else add('info','COPD: ICS — ดู eosinophil (WBC × %eos): <100 ประโยชน์น้อย · ≥100 เพิ่มเมื่อยังกำเริบขณะใช้ LABA+LAMA · ≥300 กลุ่ม E เริ่ม 3 ตัวได้'); }
  // 4) LAMA เดี่ยว / LABA เดี่ยว
  if(cls.includes('laba')&&!cls.includes('lama')&&!cls.includes('ics')&&!has('lama')) add('info','COPD (GOLD 2027): กลุ่ม A เริ่ม LAMA เดี่ยว (เล่มใหม่) · B/E เริ่ม LABA+LAMA — LABA เดี่ยวยังใช้ได้ถ้า LAMA ไม่เหมาะ');
  // 6) ยาบรรเทาอาการ
  if(cls.some(k=>maint.includes(k))&&!has('saba')&&!has('sama')) add('info','COPD (GOLD 2027): ทุกคนควรมียาพ่นออกฤทธิ์สั้น (เช่น salbutamol MDI) ไว้บรรเทาอาการ — ใบสั่งนี้ยังไม่พบ');
  // 7) ช่วงกำเริบเฉียบพลัน
  if(CP_THEO.test(t)) add('warn','COPD กำเริบ (GOLD 2027): ไม่แนะนำ theophylline/aminophylline — ประโยชน์น้อย ผลข้างเคียงมาก (คลื่นไส้ หัวใจเต้นผิดจังหวะ ชัก) · ถ้าใช้ต่อ ตรวจระดับยา/ยาที่ยับยั้ง CYP1A2');
  if(CP_STER.test(t)&&!/inhal|พ่น|nebul|respule|mdi/i.test(t)) add('info','COPD กำเริบ (GOLD 2027): systemic steroid ไม่เกิน 5 วัน (เช่น prednisolone 40 mg/วัน × 5 วัน) — ยืนยันวันหยุดยา · ติดตามน้ำตาลในเลือด');
  if(CP_ABX.test(t)&&!cls.length) add('info','COPD กำเริบ (GOLD 2027): ยาฆ่าเชื้อเมื่อมีข้อบ่งใช้ (เสมหะเปลี่ยนเป็นหนอง/ใช้เครื่องช่วยหายใจ) นาน 5 วัน');
  return true; }
evaluate=(o=>function(row,pt,rs){ const r=o.apply(this,arguments); try{ const items=[]; const ok=copdChk(row,rs||rows,pt,(l,t)=>items.push({lvl:l,txt:t}));
  if(ok&&items.length){ const seen=new Set(r.items.map(i=>i.txt)); items.forEach(i=>{ if(!seen.has(i.txt)) r.items.push(i); });
    const LV={info:0,ok:1,warn:2,flag:3}, mx=items.reduce((m,i)=>Math.max(m,LV[i.lvl]),-1);
    if(mx===2&&r.status!=='flag') r.status='warn'; if(mx===3) r.status='flag'; } }catch(e){ console.error('copd',e); } return r; })(evaluate);
function copdCtx(){ if(!cpIsCopd()) return ''; const c=new Set(rows.flatMap(cpClassOf)), pt=getPt(), eos=cpEos(pt);
  const s=['lama','laba','ics'].filter(k=>c.has(k)).map(k=>k.toUpperCase()).join(' + ')||'ไม่มียาพ่นควบคุมอาการ';
  return `COPD (GOLD 2027): ยาพ่นควบคุม ${s}${c.has('saba')||c.has('sama')?' · มียาบรรเทาอาการ':' · ยังไม่มียาบรรเทาอาการ'}${eos!=null?` · eosinophil ≈${eos}/µL`:''} — กลุ่ม A = LAMA · B/E = LABA+LAMA (E + eos ≥300 → +ICS)`; }
{ const c=$('copd'); if(c) c.addEventListener('change',()=>{ try{ renderRows(); }catch(_){} }); }
REF.unshift({id:'copd',t:'COPD — ยาพ่นตาม GOLD 2027',src:SRC_GOLD,h:`
<p><b>สิ่งเดียวที่เปลี่ยนเรื่องยาในเล่ม 2027:</b> กลุ่ม A เริ่มด้วย <b>LAMA</b> (เล่มก่อนใช้ยาขยายหลอดลมตัวใดก็ได้)</p>
<table class="kb"><thead><tr><th>กลุ่ม (ดูการกำเริบใน 1 ปี + อาการ)</th><th>เริ่มยา</th><th>หมายเหตุ</th></tr></thead><tbody>
<tr><td><b>A</b> ไม่กำเริบ · mMRC 0–1 และ CAT &lt;10</td><td><b>LAMA</b> (1 ตัว)</td><td>ถ้าไม่มี/ผู้ป่วยจ่ายไม่ไหว ใช้ยาออกฤทธิ์สั้นแทน</td></tr>
<tr><td><b>B</b> ไม่กำเริบ · mMRC ≥2 หรือ CAT ≥10</td><td><b>LABA + LAMA</b> (2 ตัว)</td><td>ใช้คู่ไม่ได้ → ตัวใดตัวหนึ่ง · ส่งฟื้นฟูสมรรถภาพปอด</td></tr>
<tr><td><b>E</b> กำเริบปานกลาง/รุนแรง ≥1 ครั้ง/ปี</td><td><b>LABA + LAMA</b> (± ICS)</td><td>eos ≥300 → พิจารณา LABA+LAMA+ICS ตั้งแต่แรก</td></tr></tbody></table>
<p style="margin-top:8px"><b>ติดตามแล้วยังไม่ดี</b> (ตรวจเทคนิคพ่นและการใช้ยาก่อนเพิ่มยาทุกครั้ง)</p>
<ul><li><b>ยังเหนื่อย:</b> ตัวเดียว → LABA+LAMA · ใช้คู่แล้วยังเหนื่อย → เปลี่ยนอุปกรณ์/ตัวยา ฟื้นฟูปอด หรือ ensifentrine (ถ้ามี)</li>
<li><b>ยังกำเริบขณะใช้ LABA+LAMA:</b> eos ≥100 → เพิ่ม ICS (3 ตัว) · eos &lt;100 → azithromycin (ผู้ไม่สูบบุหรี่) หรือ roflumilast (FEV1 &lt;50% + chronic bronchitis + เคยกำเริบรุนแรง)</li>
<li><b>ใช้ 3 ตัวแล้วยังกำเริบ + eos ≥300:</b> biologic — dupilumab (มี chronic bronchitis) หรือ mepolizumab</li></ul>
<p><b>กำเริบเฉียบพลัน:</b> SABA ± SAMA · systemic steroid ≤5 วัน · ยาฆ่าเชื้อ 5 วันเมื่อมีข้อบ่งใช้ (เช่น เสมหะเป็นหนอง) · ไม่แนะนำ theophylline</p>
<p><b>ข้อควรจำ:</b> ไม่แนะนำเริ่ม LABA+ICS ใน COPD (ถ้าต้องใช้ ICS ใช้ครบ 3 ตัว) · ทุกคนควรมียาออกฤทธิ์สั้นไว้บรรเทาอาการ · eos = WBC × %eosinophil (cells/µL)</p>
<table class="kb" style="margin-top:6px"><thead><tr><th>กลุ่ม</th><th>ยาในไทย (ตัวอย่าง)</th></tr></thead><tbody>
<tr><td>LAMA (ลงท้าย -ium)</td><td>Spiriva HandiHaler / Respimat (tiotropium)</td></tr>
<tr><td>LABA + LAMA</td><td>Anoro Ellipta (vilanterol + umeclidinium) · Ultibro Breezhaler (indacaterol + glycopyrronium) · Spiolto Respimat (olodaterol + tiotropium)</td></tr>
<tr><td>LABA + LAMA + ICS</td><td>Trelegy Ellipta (vilanterol + umeclidinium + fluticasone furoate) · Trimbow (formoterol + glycopyrronium + beclometasone) · Breztri (formoterol + glycopyrronium + budesonide)</td></tr>
<tr><td>LABA + ICS (ไม่แนะนำเริ่มใน COPD)</td><td>Seretide (salmeterol + fluticasone) · Symbicort (formoterol + budesonide)</td></tr>
<tr><td>ออกฤทธิ์สั้น</td><td>salbutamol (SABA) · Berodual = fenoterol (SABA) + ipratropium (SAMA) — ระวัง: ipratropium ลงท้าย -ium และ fenoterol ลงท้าย -terol แต่ออกฤทธิ์สั้น</td></tr></tbody></table>
<p class="hint">มาตรการยาพ่น รพ.มค. (สิทธิ์การ start ยา, จำนวน reliever) ยังใช้ตามกฎในการ์ดยาเดิม</p>`});
