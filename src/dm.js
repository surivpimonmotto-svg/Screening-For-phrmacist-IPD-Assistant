/* ===== dm.js — ยาเบาหวานตาม ADA Standards of Care in Diabetes—2027 (สรุปเอง)
 - เลือกยาตามโรคร่วมก่อนดูน้ำตาล: ASCVD/เสี่ยงสูง → GLP-1 RA และ/หรือ SGLT2i ที่มีผลดีต่อหัวใจ · HF → SGLT2i (ไม่ขึ้นกับ A1C; HFpEF+อ้วน → GIP/GLP-1 หรือ GLP-1 RA)
   CKD → SGLT2i เริ่มได้เมื่อ eGFR ≥20 · eGFR <30 คุมน้ำตาลด้วย GLP-1 RA · finerenone เมื่อ eGFR ≥25 + albuminuria (ตรวจ K ก่อนและ 1 เดือน) · MASH → GLP-1 RA (± pioglitazone ระวัง HF)
   มีหรือเสี่ยง ASCVD แม้ยังไม่เป็น CKD → พิจารณา SGLT2i เพื่อป้องกันโรคไต
 - ไม่ใช้ DPP-4i ร่วมกับ GLP-1 RA หรือ GIP/GLP-1 RA · เพิ่มยาใหม่ทุกครั้งทบทวน sulfonylurea/insulin (A1C ≤8% อาจต้องลด)
 - Metformin: eGFR <30 ห้ามใช้ (กฎไตใน kb.js) · SGLT2i: ระวัง euglycemic DKA (คลื่นไส้ อาเจียน หอบ แม้น้ำตาลไม่สูง)
 - A1C >10% หรือน้ำตาล ≥300 mg/dL (โดยเฉพาะมีอาการ/น้ำหนักลด) → พิจารณา insulin · มี basal insulin สัปดาห์ละครั้ง (ระวังผู้ที่น้ำตาลต่ำบ่อย)
 - ความดัน: เริ่มยา 2 ตัวเมื่อ ≥140/90 (เดิม 150/90) · CKD เป้า <130/80 · ถ้าปลอดภัยเป้า SBP <120
 - Statin อายุ 40–75 ทุกคน ใช้ PREVENT เลือกความแรง (≥10% → high-intensity) · เป้า LDL <100 / <70 (เสี่ยงเพิ่ม) / <55 (มี ASCVD) */
const SRC_ADA='ADA Standards of Care in Diabetes—2027 (ออกเมื่อ 14 ธ.ค. 2026)';
const DM_CLS={
 sglt2:/dapagliflo|forxiga|empagliflo|jardiance|canagliflo|invokana|ertugliflo|steglatro|xigduo|synjardy|glyxambi|qtern/i,
 dpp4:/sitaglip|januvia|janumet|vildaglip|galvus|eucreas|linaglip|trajenta|jentadueto|saxaglip|onglyza|alogliptin|nesina|gemiglip|teneligl|glyxambi|qtern/i,
 glp1:/liraglut|victoza|saxenda|semaglut|ozempic|rybelsus|wegovy|dulaglut|trulicity|exenat|byetta|bydureon|lixisenat|xultophy|soliqua/i,
 gipglp1:/tirzepat|mounjaro|zepbound/i,
 su:/glipizid|minidiab|gliclazid|diamicron|glibencl|glyburid|daonil|glimepirid|amaryl/i,
 insulin:/insulin|mixtard|actrapid|humulin|novomix|novorapid|lantus|levemir|tresiba|toujeo|apidra|humalog|basaglar|ryzodeg|\bnph\b|\bri\b(?=.*(?:unit|u\b))|icodec|awiqli|efsitora/i,
 tzd:/pioglit|actos/i, fin:/finerenon|kerendia/i};
const DM_WEEKLY=/icodec|awiqli|efsitora/i, DM_CYP3A=/itracon|ketocon|posacon|voricon|clarithro|ritonavir|lopinavir|cobicist/i;
const dmTxt=r=>(r.raw+' '+((typeof masterOf==='function'&&masterOf(r)||[])[1]||'')).replace(/(\w)-(?=\w)/g,'$1');
const dmCls=r=>{ const t=dmTxt(r); return Object.keys(DM_CLS).filter(k=>DM_CLS[k].test(t)); };
function dmChk(row,rows,pt,add){ const cls=dmCls(row); if(!cls.length) return false;
  const others=(rows||[]).filter(r=>r!==row), oc=others.map(r=>({r,c:dmCls(r)})), nm=r=>((typeof masterOf==='function'&&masterOf(r)||[])[1]||r.raw).replace(/\s+\d.*$/,'').slice(0,30);
  const eg=pt.egfr!=null?+pt.egfr:(pt.crcl!=null?+pt.crcl:null), egT=pt.egfr!=null?'eGFR':'CrCl';
  // 1) DPP-4i ร่วม GLP-1 RA / GIP-GLP-1
  const inc=k=>k==='glp1'||k==='gipglp1';
  if(cls.includes('dpp4')){ const g=oc.filter(o=>o.c.some(inc)); if(g.length) add('warn',`ADA 2027: ไม่ใช้ DPP-4i ร่วมกับ GLP-1 RA/GIP-GLP-1 RA (${g.map(o=>esc(nm(o.r))).join(', ')}) — กลไกเดียวกัน ไม่เพิ่มประโยชน์ · แนะนำหยุด DPP-4i`); }
  if(cls.some(inc)){ const g=oc.filter(o=>o.c.includes('dpp4')); if(g.length) add('warn',`ADA 2027: ไม่ใช้ GLP-1 RA/GIP-GLP-1 RA ร่วมกับ DPP-4i (${g.map(o=>esc(nm(o.r))).join(', ')}) — แนะนำหยุด DPP-4i`); const g2=oc.filter(o=>o.c.some(inc)); if(g2.length) add('warn',`GLP-1 RA/GIP-GLP-1 RA ซ้ำ 2 ตัว (${g2.map(o=>esc(nm(o.r))).join(', ')})`); }
  // 2) SGLT2i
  if(cls.includes('sglt2')){
    if(eg!=null) add(eg<20?'warn':'info',eg<20?`SGLT2i: ${egT} ${Math.round(eg)} (<20) — ไม่เริ่มยาใหม่ (ถ้าใช้อยู่เดิม ใช้ต่อได้จนเริ่มฟอกไต) · ผลลดน้ำตาลน้อย`:`SGLT2i: ${egT} ${Math.round(eg)} — ${eg<45?'ผลลดน้ำตาลน้อยลง แต่ยังได้ประโยชน์ต่อไต/หัวใจ (เริ่มได้เมื่อ ≥20)':'ใช้ได้'}`);
    add('info','SGLT2i ในผู้ป่วยใน: หยุดชั่วคราวเมื่องดอาหาร/ป่วยเฉียบพลัน/ขาดน้ำ และก่อนผ่าตัด 3 วัน — ระวัง euglycemic DKA (คลื่นไส้ อาเจียน หอบ ปวดท้อง แม้น้ำตาลไม่สูง → ตรวจ ketone)'); }
  // 3) เพิ่ม SGLT2i/GLP-1 RA ขณะมี SU หรือ insulin
  if(cls.some(k=>k==='sglt2'||inc(k))){ const h=oc.filter(o=>o.c.includes('su')||o.c.includes('insulin')); if(h.length) add('info',`ADA 2027: มี ${h.map(o=>esc(nm(o.r))).join(', ')} ร่วม — เมื่อเพิ่มยาใหม่ทบทวนขนาด sulfonylurea/insulin (A1C ≤8% อาจต้องลด) เพื่อลดน้ำตาลต่ำ`); }
  // 4) Pioglitazone
  if(cls.includes('tzd')) add('info','Pioglitazone: ห้ามใน HF NYHA III–IV · บวมน้ำ/น้ำหนักขึ้น · ใช้ร่วม insulin เสี่ยงบวมมากขึ้น · ADA 2027: ทางเลือกใน MASH ร่วมกับ GLP-1 RA/SGLT2i');
  // 5) Finerenone
  if(cls.includes('fin')){ const K=pt.k===''||pt.k==null?null:+pt.k;
    if(eg!=null&&eg<25) add('warn',`Finerenone: ${egT} ${Math.round(eg)} (<25) — ไม่เริ่มยา`);
    if(K!=null&&K>5) add(K>5.5?'flag':'warn',`Finerenone: K ${K} — ${K>5.5?'>5.5 หยุดยา':'>5.0 ไม่เริ่มยา'}`); else add('info',`Finerenone: ตรวจ K ก่อนเริ่มและ 1 เดือนหลังเริ่ม${K!=null?` (ล่าสุด ${K})`:''} · ระวังร่วม ACEI/ARB/spironolactone/KCl`);
    const c=others.filter(r=>DM_CYP3A.test(dmTxt(r))); if(c.length) add('flag',`Finerenone + strong CYP3A4 inhibitor (${c.map(r=>esc(nm(r))).join(', ')}) — ห้ามใช้ร่วม`); }
  // 6) Weekly basal insulin
  if(cls.includes('insulin')&&DM_WEEKLY.test(dmTxt(row))) add('info','Basal insulin สัปดาห์ละครั้ง (ADA 2027): ไม่เหมาะกับผู้ที่น้ำตาลต่ำบ่อย/hypoglycemia unawareness · ตรวจวันฉีดในใบสั่ง (1 ครั้ง/สัปดาห์) · ระวังสับสนหน่วย');
  return true; }
evaluate=(o=>function(row,pt,rs){ const r=o.apply(this,arguments); try{ const items=[]; if(dmChk(row,rs||rows,pt,(l,t)=>items.push({lvl:l,txt:t}))&&items.length){ const seen=new Set(r.items.map(i=>i.txt)); items.forEach(i=>{ if(!seen.has(i.txt)) r.items.push(i); });
    const LV={info:0,ok:1,warn:2,flag:3}, mx=items.reduce((m,i)=>Math.max(m,LV[i.lvl]),-1); if(mx===3) r.status='flag'; else if(mx===2&&r.status!=='flag') r.status='warn'; } }catch(e){ console.error('dm',e); } return r; })(evaluate);
function dmCtx(){ const c=new Set(rows.flatMap(dmCls)); const mf=rows.some(r=>/metformin|glucophage/i.test(dmTxt(r))); if(!c.size&&!mf) return '';
  const L={sglt2:'SGLT2i',dpp4:'DPP-4i',glp1:'GLP-1 RA',gipglp1:'GIP/GLP-1 RA',su:'SU',insulin:'insulin',tzd:'pioglitazone',fin:'finerenone'};
  const pt=getPt(), eg=pt.egfr!=null?+pt.egfr:(pt.crcl!=null?+pt.crcl:null);
  return `เบาหวาน (ADA 2027): ${[mf?'metformin':'',...[...c].map(k=>L[k])].filter(Boolean).join(' + ')}${eg!=null?` · ${pt.egfr!=null?'eGFR':'CrCl'} ${Math.round(eg)}${eg<30?' → metformin ห้าม · คุมน้ำตาลด้วย GLP-1 RA':''}${eg>=20&&!c.has('sglt2')?' · พิจารณา SGLT2i ถ้ามี CKD/HF/ASCVD':''}`:''} — เลือกยาตามโรคร่วม (หัวใจ ไต ตับ) ก่อนดูน้ำตาล`; }
REF.unshift({id:'ada',t:'เบาหวานชนิดที่ 2 — ยาตาม ADA 2027',src:SRC_ADA,h:`
<p><b>หลัก:</b> ดูโรคร่วมก่อนเลือกยา (หัวใจ · ไต · ตับ) ประโยชน์ของ SGLT2i/GLP-1 RA ต่ออวัยวะไม่ขึ้นกับค่า A1C</p>
<table class="kb"><thead><tr><th>โรคร่วม</th><th>เลือก</th><th>หมายเหตุ</th></tr></thead><tbody>
<tr><td>ASCVD หรือเสี่ยงสูง (เคย MI/stroke)</td><td>GLP-1 RA และ/หรือ SGLT2i</td><td>ตัวที่พิสูจน์ผลดีต่อหัวใจ · <b>ใหม่:</b> ยังไม่เป็น CKD ก็พิจารณา SGLT2i เพื่อป้องกันโรคไต</td></tr>
<tr><td>หัวใจล้มเหลว (HFrEF/HFpEF)</td><td>SGLT2i</td><td>ลดการนอน รพ. · HFpEF + อ้วน → GIP/GLP-1 RA หรือ GLP-1 RA</td></tr>
<tr><td>CKD</td><td>SGLT2i (เริ่มได้ eGFR ≥20) หรือ GLP-1 RA</td><td>eGFR &lt;30 คุมน้ำตาลด้วย GLP-1 RA · finerenone เมื่อ eGFR ≥25 + albuminuria (ตรวจ K ก่อน/1 เดือน)</td></tr>
<tr><td>ไขมันพอกตับ MASH</td><td>GLP-1 RA</td><td>ทางเลือกเพิ่ม: pioglitazone ร่วม GLP-1 RA/SGLT2i (ระวัง HF)</td></tr></tbody></table>
<ul style="margin-top:8px">
<li><b>ไม่จับคู่</b> DPP-4i กับ GLP-1 RA หรือ GIP/GLP-1 RA</li>
<li><b>เพิ่มยาใหม่ทุกครั้ง</b> ทบทวน sulfonylurea/insulin (A1C ≤8% อาจต้องลด)</li>
<li><b>Metformin:</b> eGFR &lt;30 ห้ามใช้ · 30–45 ไม่เริ่มใหม่ ไม่เกิน 1,000 mg/วัน</li>
<li><b>SGLT2i:</b> คลื่นไส้ อาเจียน หอบ → นึกถึง DKA แม้น้ำตาลไม่สูง · ผู้ป่วยในหยุดเมื่องดอาหาร/ป่วยเฉียบพลัน/ก่อนผ่าตัด 3 วัน</li>
<li><b>Insulin:</b> A1C &gt;10% หรือน้ำตาล ≥300 mg/dL (มีอาการ/น้ำหนักลด) → พิจารณา insulin · <b>ใหม่:</b> basal insulin สัปดาห์ละครั้ง (ไม่เหมาะกับผู้ที่น้ำตาลต่ำบ่อย) · เริ่ม GLP-1 RA แล้วทบทวนขนาด insulin</li>
<li><b>ความดัน (ใหม่):</b> เริ่มยา 2 ตัวเมื่อ ≥140/90 (เดิม 150/90) · CKD เป้า &lt;130/80 · ถ้าปลอดภัย SBP &lt;120</li>
<li><b>Statin (ใหม่):</b> อายุ 40–75 ปีให้ทุกคน ใช้คะแนน PREVENT เลือกความแรง (≥10% → high-intensity) · เป้า LDL &lt;100 (ไม่มีความเสี่ยงเพิ่ม) · &lt;70 (เสี่ยงเพิ่ม/PREVENT ≥10%) · &lt;55 (มี ASCVD) mg/dL</li></ul>
<table class="kb" style="margin-top:6px"><thead><tr><th>กลุ่ม</th><th>ตัวอย่างยา</th></tr></thead><tbody>
<tr><td>SGLT2i (-gliflozin)</td><td>dapagliflozin (Forxiga) · empagliflozin (Jardiance) · canagliflozin</td></tr>
<tr><td>GLP-1 RA (-glutide)</td><td>liraglutide · semaglutide (Ozempic/Rybelsus) · dulaglutide (Trulicity)</td></tr>
<tr><td>GIP/GLP-1 RA</td><td>tirzepatide (Mounjaro)</td></tr>
<tr><td>DPP-4i (-gliptin)</td><td>sitagliptin · vildagliptin · linagliptin · saxagliptin</td></tr></tbody></table>`});
