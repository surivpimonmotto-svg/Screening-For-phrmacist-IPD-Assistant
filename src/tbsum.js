/* ===== tbsum.js — สรุปยาวัณโรคเป็นระบบ (แท็บยา TB)
 ① ผู้ป่วย ② สูตรยา/ระยะ ③ ขนาดยารายตัว ④ Lab baseline/ติดตาม ⑤ อันตรกิริยากับยาอื่นในใบสั่ง (หน้าแรก) ⑥ คำแนะนำ → ข้อความ note
 ที่มา: แนวทางการควบคุมวัณโรคประเทศไทย 2564 · ตาราง TB รพ.มค · Lexicomp/Micromedex (DDI) */
const TBS_ID={inh:/isoniazid|\binh\b/i,rifam:/rifamp|\brif\b/i,pza:/pyrazin|\bpza\b/i,emb:/ethamb|\bemb\b/i,lfx:/levoflox/i,mfx:/moxiflox/i,amk:/amikacin/i,sm:/streptomycin/i,bdq:/bedaquil/i,lzd:/linezol/i,cfz:/clofazim/i,b6:/pyridox|vit(?:amin)?\s*b\s*6|\bb6\b/i};
const TBS_AB={inh:'H',rifam:'R',pza:'Z',emb:'E',lfx:'Lfx',mfx:'Mfx',amk:'Am',sm:'S',bdq:'Bdq',lzd:'Lzd',cfz:'Cfz'};
// อันตรกิริยากับ rifampicin (enzyme inducer) / isoniazid
const TBS_DDI=[
 [/warfarin|orfarin/i,'R','ลดฤทธิ์ warfarin มาก (INR ลด) — มักต้องเพิ่มขนาด 2–3 เท่า · ตรวจ INR ทุก 3–7 วันช่วงเริ่ม/หยุด R','flag'],
 [/rivaroxab|apixab|dabigat|edoxab|xarelto|eliquis|pradaxa/i,'R','ลดระดับ DOAC ชัดเจน — หลีกเลี่ยงร่วมกัน (เปลี่ยนเป็น warfarin/LMWH)','flag'],
 [/lopinav|kaletra|aluvia|atazan|darunav|ritonav/i,'R','ห้ามใช้ร่วม PI — เปลี่ยน R เป็น rifabutin หรือปรับสูตร ARV','flag'],
 [/dolutegr|\bdtg\b|tld\b|acriptega/i,'R','DTG ต้องเพิ่มเป็น 50 mg วันละ 2 ครั้ง ระหว่างใช้ R และต่อ 2 สัปดาห์หลังหยุด R','warn'],
 [/nevirap/i,'R','ไม่แนะนำร่วมกัน (NVP ระดับลด + ตับอักเสบ) — ใช้ EFV แทน','flag'],
 [/tenofovir\s*alafen|\btaf\b|kocitaf/i,'R','TAF ไม่แนะนำร่วม R — ใช้ TDF','warn'],
 [/voricon/i,'R','ห้ามใช้ร่วม (voriconazole ระดับลด >90%)','flag'],
 [/itracon|ketocon|posacon/i,'R','azole ระดับลดมาก — หลีกเลี่ยง/ติดตามผลการรักษา','warn'],
 [/fluconaz/i,'R','fluconazole ระดับลด ~25% — อาจต้องเพิ่มขนาด','info'],
 [/simvast|atorvast|lovast/i,'R','ลดระดับ statin — อาจคุมไขมันไม่ได้ (rosuvastatin/pravastatin ได้รับผลน้อยกว่า)','info'],
 [/amlodip|nifedip|felodip|diltiaz|verapam/i,'R','ลดระดับ CCB — ติดตามความดันโลหิต อาจต้องเพิ่มขนาด','info'],
 [/prednis|dexameth|methylpred|hydrocort/i,'R','ลดฤทธิ์ steroid — มักต้องเพิ่มขนาด ~2 เท่า','warn'],
 [/tacrol|cyclospor|sirolim|everolim/i,'R','ลดระดับยากดภูมิมาก — หลีกเลี่ยง/ตรวจระดับยาใกล้ชิด','flag'],
 [/methadon/i,'R','ลดระดับ methadone — เฝ้าระวังอาการถอนยา อาจต้องเพิ่มขนาด','warn'],
 [/levonorg|ethinyl|desogest|drospir|cyproter|ยาคุม|medroxyprog|etonogest/i,'R','ยาคุมกำเนิดฮอร์โมนไม่ได้ผล — ใช้ถุงยาง/IUD หรือ DMPA','warn'],
 [/levothyrox|euthyrox/i,'R','อาจต้องเพิ่มขนาด levothyroxine — ตรวจ TSH','info'],
 [/glipizid|glibencl|gliclaz|glimepir|pioglit|repaglin/i,'R','ลดระดับยาเบาหวานกลุ่ม SU/TZD — ติดตามน้ำตาล','info'],
 [/digox/i,'R','ลดระดับ digoxin — ติดตามอาการ/ระดับยา','info'],
 [/clarithro/i,'R','ลดระดับ clarithromycin และเพิ่มระดับ rifampicin — พิจารณา azithromycin','warn'],
 [/carbamaz|phenyto|valpro/i,'H','INH เพิ่มระดับ phenytoin/carbamazepine (พิษ) · R ลดระดับยากันชัก — ติดตามระดับยา/อาการ','warn'],
 [/paracet|acetamin|tylenol/i,'H','ใช้ paracetamol ได้ แต่ไม่เกิน 2–3 g/วัน และไม่ใช้ต่อเนื่องนาน ระหว่างยาวัณโรค (เสริมพิษต่อตับ)','info'],
 [/antacid|alum|magnes.*hydrox|sucralf|calcium carb/i,'H','ยาลดกรด/sucralfate ลดการดูดซึม INH/FQ — ให้ห่างกัน ≥2 ชม.','info'],
 [/allopur/i,'Z','PZA เพิ่ม uric acid — allopurinol ไม่ช่วยลด uric acid จาก PZA (pyrazinoic acid) · ติดตามอาการปวดข้อ','info'],
 [/ciproflox|levoflox|moxiflox|ondansetron|domperid|haloper|amiodaron|azithro|quetiap/i,'Bdq/FQ','ระวัง QT ยาวเมื่อใช้ร่วม FQ/Bdq/Cfz — ตรวจ ECG','info'],
];
function tbsRows(){ return joinLines(($('xPaste').value||'').split(/\n/)).map(parseLine).filter(Boolean); }
function tbsIdOf(r){ const t=(r.raw+' '+((masterOf(r)||[])[1]||'')).replace(/(\w)-(?=\w)/g,'$1'); return Object.keys(TBS_ID).find(k=>TBS_ID[k].test(t)); }
function tbsRender(){ const out=$('tbsOut'); if(!out) return; const pt=getPt(), L=pt.lab||{}, R=tbsRows(), have={}; R.forEach(r=>{ const id=tbsIdOf(r); if(id) have[id]=r; });
  const tb=Object.keys(have).filter(k=>k!=='b6'); if(!tb.length){ out.innerHTML='<div class="empty">วางคำสั่งยาวัณโรค (หรือกด ⤓ ดึงใบสั่งจากหน้าแรก) แล้วกด "ตรวจ" — จะสรุปสูตรยา ขนาด Lab อันตรกิริยา และข้อความ note ให้</div>'; $('tbsNote').value=''; return; }
  const fl=['inh','rifam','pza','emb'], first=fl.every(k=>have[k]), cont=have.inh&&have.rifam&&!have.pza&&!have.emb, hre=have.inh&&have.rifam&&have.emb&&!have.pza;
  const uln=41, age=+pt.age||0, bw=+pt.bw||0, mx=Math.max(L.alt||0,L.ast||0), xU=v=>v!=null?Math.round(v/uln*10)/10:null;
  const hepTox=mx>5*uln||(mx>3*uln&&L.tbil!=null&&L.tbil>=2), hepMild=!hepTox&&mx>uln, renalLow=pt.dial||(pt.crcl!=null&&pt.crcl<30);
  const hepDrugs=['inh','rifam','pza'].filter(k=>have[k]), spare=!hepDrugs.length&&have.emb&&(have.lfx||have.mfx)&&(have.amk||have.sm);
  const ab=tb.map(k=>TBS_AB[k]).join(' + ');
  const tag=l=>`<span class="tag ${l}">${LVL_TXT[l]}</span>`, li=(l,t)=>`<li>${tag(l)}<span>${t}</span></li>`, ACT=[];
  // ① ปัจจัยผู้ป่วยที่มีผลต่อการเลือก/ขนาดยา TB
  const F1=[];
  F1.push(['info',`อายุ ${age||'–'} ปี · น้ำหนัก ${bw||'–'} kg${age>=60?' — <b>ผู้สูงอายุ:</b> aminoglycoside ใช้ 10 mg/kg (max 750 mg) · ระวังพิษต่อไต/หู และ QT ยาว':''}`]);
  F1.push([renalLow?'warn':'ok',`ไต: ${pt.dial?pt.dial:pt.crcl!=null?'CrCl '+r1(pt.crcl)+' ml/min':'ยังไม่มี CrCl'} — ${renalLow?'E, Z, aminoglycoside ให้ 3 ครั้ง/สัปดาห์ · Lfx ลดขนาด':pt.crcl!=null?'ไม่ต้องปรับขนาดยา TB':'กรอก SCr/CrCl'}`]);
  F1.push([hepTox?'flag':hepMild?'warn':mx?'ok':'warn',`ตับ: ${L.alt!=null||L.ast!=null?`AST ${L.ast??'–'} (${xU(L.ast)??'–'}×ULN) · ALT ${L.alt??'–'} (${xU(L.alt)??'–'}×ULN) · T.bil ${L.tbil??'–'}`:'ยังไม่มี ALT/AST'} — ${hepTox?'<b>เข้าเกณฑ์ตับอักเสบจากยา</b> (>5×ULN หรือ >3×ULN + bilirubin ≥2)':hepMild?'สูงเล็กน้อย ใช้สูตรเดิมได้ ติดตามใกล้ชิด':mx?'ปกติ':'ส่งตรวจ baseline'}`]);
  const nv=v=>v===''||v==null?null:+v, K=nv(pt.k), Mg=nv(pt.mgl), lowK=K!=null&&K<3.5, lowMg=Mg!=null&&Mg<1.7;
  if(K!=null||Mg!=null) F1.push([lowK||lowMg?'warn':'ok',`เกลือแร่: K ${K??'–'}${lowK?' ↓':''} · Mg ${Mg??'–'}${lowMg?' ↓':''}${L.na!=null?` · Na ${L.na}${L.na<135?' ↓':''}`:''} — มีผลต่อ QT (FQ) และ aminoglycoside ทำให้เสีย K/Mg`]);
  if(pt.preg) F1.push(['warn','ตั้งครรภ์: หลีกเลี่ยง aminoglycoside/streptomycin · ให้ B6']);
  // ② ค่าตับ → สูตรที่ควรเป็น
  const expect=hepTox?'หยุด H R Z ชั่วคราว → ใช้สูตรที่ไม่พิษต่อตับ <b>E + Lfx + Am</b> (หรือ S) จนค่าตับ <2×ULN แล้วค่อยเริ่มยากลับทีละตัว':renalLow?'สูตรมาตรฐาน HRZE โดยปรับ E, Z เป็น 3 ครั้ง/สัปดาห์':'สูตรมาตรฐาน 2HRZE/4HR (เลือกตามระยะ)';
  // ③ สูตรในใบสั่ง เทียบกับที่ควรเป็น
  let regL,regT;
  if(hepTox&&hepDrugs.length){ regL='flag'; regT=`ใบสั่งยังมี ${hepDrugs.map(k=>TBS_AB[k]).join(', ')} ทั้งที่ค่าตับเข้าเกณฑ์หยุดยา — consult แพทย์เพื่อหยุดยาที่พิษต่อตับ`; ACT.push(['flag',`หยุด ${hepDrugs.map(k=>TBS_AB[k]).join(', ')} (ค่าตับเข้าเกณฑ์ตับอักเสบจากยา) → ใช้ E + Lfx + Am`]); }
  else if(hepTox&&spare){ regL='ok'; regT=`ใบสั่ง ${ab} = สูตรไม่พิษต่อตับ <b>สอดคล้องกับค่าตับ</b> (พักยา H R Z ไว้)`; }
  else if(hepTox){ regL='warn'; regT=`ใบสั่ง ${ab} — ค่าตับสูง ควรเป็น E + Lfx + Am ครบ 3 ตัว (ขาด ${['emb','lfx','amk'].filter(k=>!have[k]&&!(k==='lfx'&&have.mfx)&&!(k==='amk'&&have.sm)).map(k=>TBS_AB[k]).join(', ')||'–'})`; ACT.push(['warn',regT]); }
  else if(first){ regL='ok'; regT='HRZE ครบ — ระยะเข้มข้น (2HRZE)'; }
  else if(cont){ regL='ok'; regT='HR — ระยะต่อเนื่อง (4HR)'; }
  else if(hre){ regL='warn'; regT='HRE ไม่มี Z — สูตร 2HRE/7HR (9 เดือน) · ยืนยันเหตุผลที่งด Z'; ACT.push(['warn','ยืนยันเหตุผลที่ไม่มี Z (สูตร 9 เดือน)']); }
  else if(spare){ regL='warn'; regT=`ใบสั่ง ${ab} = สูตรไม่พิษต่อตับ แต่ค่าตับไม่เข้าเกณฑ์ตับอักเสบ — ยืนยันเหตุผล (ตับอักเสบก่อนหน้า/แพ้ยา/ดื้อยา) และแผนเริ่ม H R Z กลับ`; ACT.push(['warn','ยืนยันเหตุผลที่ใช้สูตรไม่พิษต่อตับ และแผนเริ่มยา H R Z กลับ']); }
  else { regL='warn'; regT=`ใบสั่ง ${ab} — ไม่ครบสูตรมาตรฐาน (ไม่มี ${fl.filter(k=>!have[k]).map(k=>TBS_AB[k]).join(', ')}) · ยืนยันเหตุผล (แพ้ยา/ตับ/ไต/ดื้อยา)`; ACT.push(['warn','ยืนยันเหตุผลที่สูตรไม่ครบมาตรฐาน']); }
  // ④ ขนาดยาทีละตัว — คำตัดสินหลัก + เหตุผลทุกข้อที่ไม่ใช่ข้อมูล
  const D=tb.map(k=>{ const r=have[k], e=evaluate(r,pt,R); const its=e.items.filter(i=>i.lvl!=='info'&&!/^HAD/.test(i.txt)); return [k,r,e,its]; });
  D.forEach(([k,r,e,its])=>its.filter(i=>i.lvl==='flag'||i.lvl==='warn').forEach(i=>ACT.push([i.lvl,`${TBS_AB[k]}: ${i.txt.replace(/^TB:\s*/,'')}`])));
  const doseOf=(r,e)=>e.D!=null?`${fmtN(e.D)} mg${bw?` (${fmtN(Math.round(e.D/bw*10)/10)} mg/kg)`:''}${r.weekly&&r.weekly.covered?` · ${r.weekly.covered.length} วัน/สัปดาห์`:''}`:'–';
  // ⑤ ความปลอดภัย/ติดตาม — เฉพาะยาที่มีในใบสั่ง
  const S=[];
  if(have.amk||have.sm){ S.push([lowK||lowMg?'warn':'info',`${have.amk?'Am':'S'}: ตรวจ SCr สัปดาห์ละ 1–2 ครั้ง · การได้ยิน/เสียงในหู/เวียนศีรษะ (audiogram ก่อนเริ่มและทุกเดือน) · K, Mg (ยาทำให้เสียเกลือแร่)${lowK||lowMg?' — <b>ตอนนี้ '+[lowK?'K ต่ำ':'',lowMg?'Mg ต่ำ':''].filter(Boolean).join(', ')+' ให้แก้ไข</b>':''}`]); }
  if(have.lfx||have.mfx){ const qt=age>=65||lowK||lowMg; S.push([qt?'warn':'info',`${have.lfx?'Lfx':'Mfx'}: QT ยาว — ตรวจ EKG (QTc) ก่อนเริ่ม/สัปดาห์แรก${qt?` <b>(ปัจจัยเสี่ยง: ${[age>=65?'อายุ ≥65':'',lowK?'K ต่ำ':'',lowMg?'Mg ต่ำ':''].filter(Boolean).join(', ')})</b> แก้ K ≥4, Mg ≥2`:''} · เอ็นอักเสบ/ฉีกขาด (ผู้สูงอายุ, steroid) · ระวังน้ำตาลผิดปกติ · ให้ห่างยาลดกรด/แคลเซียม/เหล็ก ≥2 ชม.`]); if(qt) ACT.push(['warn',`Lfx + ${[lowK?'K ต่ำ':'',lowMg?'Mg ต่ำ':'',age>=65?'อายุมาก':''].filter(Boolean).join(' + ')}: ตรวจ EKG/QTc และแก้เกลือแร่`]); }
  if(have.emb) S.push(['info','E: ตรวจสายตา/ตาบอดสีแดง-เขียว ก่อนเริ่มและทุกเดือน']);
  if(hepTox) S.push(['warn','ตับ: ตรวจ LFT ทุก 1 สัปดาห์ (หรือทุก 3–7 วัน) ระหว่างพักยา · หลีกเลี่ยงยาพิษต่อตับอื่น (paracetamol >2 g/วัน, สุรา)']);
  else if(hepDrugs.length) S.push([hepMild?'warn':'info','ตับ: LFT ทุก 2 สัปดาห์ช่วง 2 เดือนแรก/เมื่อมีอาการ']);
  if(have.inh&&!have.b6&&!(rows||[]).some(r=>TBS_ID.b6.test(r.raw))) S.push(['info','INH: ยังไม่พบ pyridoxine (B6) — ให้ 10–50 mg/วัน ในกลุ่มเสี่ยง']);
  const others=(rows||[]).filter(r=>!tbsIdOf(r)), dd=[];
  others.forEach(r=>{ const t=r.raw+' '+((masterOf(r)||[])[1]||''); TBS_DDI.forEach(([re,by,msg,l])=>{ if(re.test(t)&&(by.includes('R')&&have.rifam||by==='H'&&have.inh||by==='Z'&&have.pza||by==='Bdq/FQ'&&(have.bdq||have.lfx||have.mfx||have.cfz))&&!dd.some(x=>x[0]===r&&x[2]===msg)) dd.push([r,by,msg,l]); }); });
  const nm=r=>{ const m=masterOf(r); return (m&&m[1]||r.raw).replace(/\s+\d.*$/,'').slice(0,40); };
  dd.forEach(([r,by,msg,l])=>S.push([l,`<b>${esc(nm(r))}</b> + ${by}: ${esc(msg)}`]));
  // ⑥ แผนต่อไป
  const plan=hepTox?'เมื่อ ALT/AST <2×ULN และอาการดีขึ้น → เริ่ม R ก่อน (3–7 วัน ตรวจ LFT) → H → พิจารณา Z (ไม่ใช้ Z ถ้าตับอักเสบรุนแรง) · ใช้ "แผนเริ่มยาวัณโรคกลับ" ด้านล่าง':spare?'กำหนดวันตรวจ LFT และแผนเริ่ม H R Z กลับ (ถ้าไม่มีข้อห้าม)':first?'ครบ 2 เดือน → ส่งเสมหะ แล้วเปลี่ยนเป็น HR (4 เดือน)':'ติดตามผลเสมหะ/อาการตามระยะการรักษา';
  ACT.sort((a,b)=>(b[0]==='flag')-(a[0]==='flag'));
  const head=ACT.length?`<div class="band ${ACT.some(a=>a[0]==='flag')?'f':'w'}" style="margin:0 0 10px"><b>สิ่งที่ต้องทำ (${ACT.length})</b><ol style="margin:4px 0 0 18px;padding:0">${ACT.map(([l,t])=>`<li>${t}</li>`).join('')}</ol></div>`:`<div class="band" style="margin:0 0 10px;background:#dcfce7;border-color:#16a34a"><b>✓ สูตรและขนาดยาเหมาะสม</b> — ติดตามตามข้อ ⑤</div>`;
  out.innerHTML=`<h2>สรุปยาวัณโรค — พิจารณาทีละขั้น</h2>${head}
   <dl class="rxdl">
    <dt>① ผู้ป่วย</dt><dd><ul class="msgs">${F1.map(([l,t])=>li(l,t)).join('')}</ul></dd>
    <dt>② ควรใช้สูตร</dt><dd>${expect}</dd>
    <dt>③ สูตรในใบสั่ง</dt><dd><ul class="msgs">${li(regL,regT)}</ul></dd>
    <dt>④ ขนาดยา</dt><dd><ul class="msgs">${D.map(([k,r,e,its])=>`<li>${tag(e.status==='flag'?'flag':e.status==='warn'?'warn':'ok')}<span><b>${TBS_AB[k]}</b> ${esc(doseOf(r,e))}${its.length?'<br>'+its.map(i=>`${i.lvl==='ok'?'✓':i.lvl==='flag'?'✗':'⚠'} ${esc(i.txt.replace(/^TB:\s*/,''))}`).join('<br>'):''}</span></li>`).join('')}</ul></dd>
    <dt>⑤ ติดตาม/ความปลอดภัย</dt><dd><ul class="msgs">${S.map(([l,t])=>li(l,t)).join('')||'<li class="hint">–</li>'}</ul>${!others.length?'<span class="hint">วางใบสั่งทั้งหมดที่แท็บตรวจใบสั่งยาเพื่อตรวจอันตรกิริยากับยาอื่น</span>':''}</dd>
    <dt>⑥ แผนต่อไป</dt><dd>${plan}</dd>
    <dt>⑦ แนะนำผู้ป่วย</dt><dd>กินยาวันละครั้งพร้อมกันทุกเม็ด ทุกวันไม่ขาด${have.rifam?' · ปัสสาวะ/น้ำตาสีส้มจาก R (ปกติ)':''} · ตัวเหลือง คลื่นไส้ ผื่น ตามัว${have.amk||have.sm?' หูอื้อ เวียนศีรษะ':''}${have.lfx||have.mfx?' ใจสั่น ปวดเอ็น':''} → แจ้งแพทย์/พยาบาล · งดสุรา</dd>
   </dl>`;
  const strip=t=>t.replace(/<[^>]+>/g,'');
  const nl=[`สรุปยาวัณโรค (${ab})`,
   ...(ACT.length?['สิ่งที่ต้องทำ:',...ACT.map(([,t],i)=>`  ${i+1}) ${strip(t)}`)]:['สูตรและขนาดยาเหมาะสม']),
   `① ผู้ป่วย: ${F1.map(([,t])=>strip(t)).join(' | ')}`,
   `② ควรใช้สูตร: ${strip(expect)}`,
   `③ สูตรในใบสั่ง: ${strip(regT)}`,
   '④ ขนาดยา:',...D.map(([k,r,e,its])=>`  ${TBS_AB[k]} ${doseOf(r,e)} → ${e.status==='ok'?'OK':e.status==='flag'?'ต้อง consult':'ทบทวน'}${its.length?' — '+its.map(i=>i.txt.replace(/^TB:\s*/,'')).join(' · '):''}`),
   `⑤ ติดตาม: ${S.map(([,t])=>strip(t)).join(' | ')}`,
   `⑥ แผนต่อไป: ${strip(plan)}`];
  $('tbsNote').value=nl.join('\n'); }
// ---- ล้างแผน rechallenge เมื่อเปลี่ยนผู้ป่วย/วางใบสั่งใหม่
function tbrReset(){ if(!$('tbrBox')) return; TBR_SIGNS.forEach(([k])=>{ const el=$('tbr_'+k); if(el) el.checked=false; }); ['tbrStart','tbrNote'].forEach(id=>$(id).value=''); $('tbrUln').value=41;
  Object.keys(TBR_DRUG).forEach(id=>{ $('tbrD_'+id).value=''; $('tbrU_'+id).checked=true; }); $('tbrOrd').value='hrez'; $('tbrDays').value='3'; const d=$('tbrDet'); if(d) d.open=false; if(typeof tbrEval==='function') tbrEval(); }
(function(){ const box=$('tbsBox'); if(!box) return;
  box.innerHTML=`<div id="tbsOut"></div><label class="f" style="margin-top:8px">ข้อความสรุปสำหรับ Pharmacist note (แก้ไขได้)<textarea id="tbsNote" rows="8" style="font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;color:var(--ink)"></textarea></label>
   <div style="display:flex;gap:6px;margin-top:6px"><button type="button" class="btn sm pri" id="tbsCp">คัดลอกสรุป</button><span class="toast" id="tbsMsg"></span></div>`;
  $('tbsCp').onclick=()=>copyRich(txtHtml($('tbsNote').value),$('tbsNote').value,$('tbsMsg'));
  let lastX=''; const upd=()=>{ if($('p-tbx').hidden) return; const x=$('xPaste').value; if(x!==lastX){ if(lastX&&x.trim()) tbrReset(); lastX=x; } tbsRender(); if(typeof tbrEval==='function') tbrEval(); };
  $('xRun').addEventListener('click',()=>setTimeout(upd,30)); $('t-tbx').addEventListener('click',()=>setTimeout(upd,80));
  ['input','change'].forEach(ev=>document.addEventListener(ev,e=>{ const t=e.target; if(!t||!t.closest||t.closest('#tbsBox')||t.closest('#tbrBox')) return; clearTimeout(window.__tbsT); window.__tbsT=setTimeout(upd,250); }));
  document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('#labParse,#ptParse,#clearAll,[data-pf="read"],[data-pf="reset"],[data-pf="newpt"],[data-pf="pull"]'); if(b){ if(/clearAll|newpt|reset/.test(b.id+(b.dataset.pf||''))) { tbrReset(); lastX=''; } setTimeout(upd,120); } }); })();
