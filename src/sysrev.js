/* ===== sysrev.js — สรุปการพิจารณาใบสั่งยาอย่างเป็นระบบ (หน้าตรวจใบสั่งยา)
 ลำดับความคิด: สิ่งที่ต้องทำ → ① ผู้ป่วย (ปัจจัยที่มีผลต่อยา) → ② บริบทการรักษา → ③ ทีละยา (ขนาด → ผล → เหตุผลหลัก) → ④ ความปลอดภัยรวมทั้งใบสั่ง
 ไม่สร้างกฎใหม่ของขนาดยา — จัดเรียงผลจาก evaluate() + ตรวจข้ามรายการ (QT, พิษต่อไต, พิษต่อตับ) */
const SR_QT=/levoflox|moxiflox|ciproflox|azithro|clarithro|erythro|fluconaz|voricon|ondansetron|domperid|haloperid|quetiap|amiodaron|methadon|bedaquil|clofazim|hydroxychloro/i;
const SR_NEPH=[[/amikacin|gentamicin|streptomycin|kanamycin/i,'aminoglycoside'],[/vancomycin/i,'vancomycin'],[/colisti|polymyxin/i,'colistin'],[/amphotericin/i,'amphotericin B'],[/ibuprofen|diclofenac|naproxen|ketorolac|celecoxib|etoricox|meloxicam|parecox/i,'NSAID'],[/tenofovir\s*dis|\btdf\b/i,'TDF'],[/acyclovir\s*(inj|iv)|aciclovir.*inj/i,'acyclovir IV']];
const SR_HEP=/isoniazid|rifamp|pyrazin|valpro|methotrex|ketoconaz|amiodaron|statin|nevirap|augmentin|amox.*clav|flucon|voricon/i;
function srTxt(r){ return (r.raw+' '+((typeof masterOf==='function'&&masterOf(r)||[])[1]||'')).replace(/(\w)-(?=\w)/g,'$1'); }
function srRender(evs){ let box=$('sysRev'); const sum=$('sum'); if(!sum) return;
  if(!box){ box=document.createElement('details'); box.id='sysRev'; box.open=true; box.className='panel sec'; box.style.cssText='margin:0 0 10px;padding:10px 12px;border:2px solid #6366f1;border-radius:12px'; sum.before(box); }
  if(!rows.length){ box.hidden=true; box.innerHTML=''; return; } box.hidden=false;
  const pt=getPt(), L=pt.lab||{}, nv=v=>v===''||v==null?null:+v, age=nv(pt.age), bw=nv(pt.bw), K=nv(pt.k), Mg=nv(pt.mgl), uln=41;
  const tag=l=>`<span class="tag ${l}">${LVL_TXT[l]}</span>`, li=(l,t)=>`<li>${tag(l)}<span>${t}</span></li>`;
  const nm=(r,e)=>e.drug?e.drug.name:(e.master?e.master[1]:r.raw.split(/\s+/).slice(0,3).join(' '));
  // ① ผู้ป่วย
  const P=[];
  P.push([age>=65?'warn':'info',`อายุ ${age??'–'} ปี${pt.isPed?' (เด็ก — คิดขนาดตามน้ำหนัก)':age>=65?' (ผู้สูงอายุ — ไวต่อยา, ระวังพิษต่อไต/หู/QT/ล้ม)':''} · น้ำหนัก ${bw??'–'} kg${pt.dw&&bw&&Math.abs(pt.dw-bw)>1?` (ใช้คำนวณ ${fmtN(pt.dw)} kg)`:''}`]);
  const ren=pt.dial||(pt.crcl!=null&&pt.crcl<30)?'flag':pt.crcl!=null&&pt.crcl<60?'warn':pt.crcl!=null?'ok':'warn';
  P.push([ren,`ไต: ${pt.dial?pt.dial:pt.crcl!=null?`CrCl ${fmtN(Math.round(pt.crcl*10)/10)} ml/min`:'ยังไม่มี CrCl/SCr'}${pt.crcl!=null&&!pt.dial?pt.crcl<30?' — ต้องปรับยาที่ขับทางไตหลายตัว':pt.crcl<60?' — ตรวจยาที่ต้องปรับตามไต':' — ยาส่วนใหญ่ไม่ต้องปรับ':''}`]);
  const mx=Math.max(L.alt||0,L.ast||0);
  if(L.alt!=null||L.ast!=null||L.tbil!=null) P.push([mx>5*uln||(mx>3*uln&&L.tbil>=2)?'flag':mx>uln||(L.tbil||0)>1.2?'warn':'ok',`ตับ: AST ${L.ast??'–'}${L.ast?` (${fmtN(Math.round(L.ast/uln*10)/10)}×ULN)`:''} · ALT ${L.alt??'–'}${L.alt?` (${fmtN(Math.round(L.alt/uln*10)/10)}×ULN)`:''} · T.bil ${L.tbil??'–'}${L.alb!=null?` · Alb ${L.alb}`:''}${mx>3*uln?' — หลีกเลี่ยง/ทบทวนยาที่พิษต่อตับ':''}`]);
  const ab=[]; if(K!=null&&(K<3.5||K>5.0)) ab.push(`K ${K}${K<3.5?' ↓':' ↑'}`); if(Mg!=null&&Mg<1.7) ab.push(`Mg ${Mg} ↓`); if(L.na!=null&&(L.na<135||L.na>145)) ab.push(`Na ${L.na}${L.na<135?' ↓':' ↑'}`);
  if(L.hb!=null&&L.hb<8) ab.push(`Hb ${L.hb} ↓`); if(L.plt!=null&&(L.plt<100000||L.plt>450000)) ab.push(`Plt ${fmtN(L.plt)}${L.plt<100000?' ↓':' ↑'}`); if(nv(pt.inr)!=null&&nv(pt.inr)>1.4) ab.push(`INR ${pt.inr} ↑`); if(L.lact!=null&&L.lact>2) ab.push(`Lactate ${L.lact} ↑`);
  if(ab.length) P.push(['warn','Lab ผิดปกติที่มีผลต่อยา: '+ab.join(' · ')]);
  if(pt.allergy) P.push(['warn','แพ้ยา: '+esc(pt.allergy)]);
  if(pt.preg) P.push(['warn','ตั้งครรภ์/ให้นมบุตร — ตรวจ pregnancy category ทุกตัว']);
  // ② บริบทการรักษา
  const C=[], T=rows.map(srTxt), has=re=>T.some(t=>re.test(t));
  const tbFirst=['inh','rifam','pza'].filter(k=>rows.some(r=>r.drugId===k)), tbAny=tbFirst.length||rows.some(r=>r.drugId==='emb');
  if(tbAny){ const spare=!tbFirst.length&&has(/levoflox|moxiflox/i)&&has(/amikacin|streptomycin/i);
    C.push(spare?(mx>3*uln?'วัณโรค: สูตรไม่พิษต่อตับ (E + FQ + aminoglycoside) ระหว่างพักยา H R Z เพราะค่าตับสูง — สอดคล้อง':'วัณโรค: สูตรไม่พิษต่อตับ (E + FQ + aminoglycoside) — ค่าตับยังไม่สูง ยืนยันเหตุผล'):`วัณโรค: ${tbFirst.length===3?'สูตรมาตรฐาน':'สูตรไม่ครบ'} — ดูรายละเอียดแท็บ "ยา TB"`); }
  const had=rows.filter(r=>r.had).length; if(had) C.push(`ยาความเสี่ยงสูง (HAD) ${had} รายการ — ตรวจ dose/conc/rate ซ้ำ (check2)`);
  if(has(/cyclophos|doxorub|carboplat|cisplat|paclitax|vincrist|etoposid|gemcitab|methotrex.*inj|cytarab|fluorouracil/i)) C.push('ยาเคมีบำบัด — ตรวจ regimen/BSA ที่แท็บ "เคมีบำบัด"');
  if(pt.isPed) C.push('ผู้ป่วยเด็ก — ขนาดยาคิด mg/kg');
  if(typeof copdCtx==='function'){ const t=copdCtx(); if(t) C.push(t); }
  if(typeof dmCtx==='function'){ const t=dmCtx(); if(t) C.push(t); }
  // ③ ทีละยา
  const ord={flag:0,warn:1,ok:2,none:3}, idx=rows.map((r,i)=>i).sort((a,b)=>ord[evs[a].status]-ord[evs[b].status]);
  const why=e=>{ const its=e.items.filter(i=>!/^HAD \(/.test(i.txt)); const f=its.find(i=>i.lvl==='flag')||its.find(i=>i.lvl==='warn')||its.find(i=>i.lvl==='ok')||its[0]; return f?f.txt:'—'; };
  const doseOf=(r,e)=>e.hadOut?`${fmtN(e.hadOut.dose)} ${e.hadOut.doseU||''}`:e.D!=null?`${fmtN(e.D)} ${e.drug&&e.drug.unit||'mg'}${e.drug&&e.drug.kgDose&&pt.dw?` (${fmtN(Math.round(e.D/pt.dw*10)/10)}/kg)`:''}${r.weekly&&r.weekly.covered?` · ${r.weekly.covered.length} วัน/สป.`:e.T!=null&&r.F&&r.F!==1?` · ${fmtN(e.T)}/วัน`:''}`:'–';
  // ④ ความปลอดภัยรวม (ข้ามรายการ)
  const S=[], seen=new Set();
  evs.forEach((e,i)=>e.items.forEach(it=>{ if(/ซ้ำซ้อน|อันตรกิริยา|ใช้ร่วม|ร่วมกับ|DDI/i.test(it.txt)&&it.lvl!=='ok'){ const k=it.txt.replace(/:.*$/,'').slice(0,60); if(!seen.has(k)){ seen.add(k); S.push([it.lvl==='flag'?'flag':it.lvl==='warn'?'warn':'info',`<b>${esc(nm(rows[i],e))}</b>: ${esc(it.txt)}`]); } } }));
  const qt=rows.filter(r=>SR_QT.test(srTxt(r))), qtRisk=[age>=65?'อายุ ≥65':'',K!=null&&K<3.5?'K ต่ำ':'',Mg!=null&&Mg<1.7?'Mg ต่ำ':''].filter(Boolean);
  if(qt.length>=2||(qt.length&&qtRisk.length)) S.push([qt.length>=2||qtRisk.length>=2?'warn':'info',`QT ยาว: ${qt.map(r=>esc(nm(r,evs[rows.indexOf(r)]))).join(' + ')}${qtRisk.length?` · ปัจจัยเสี่ยง ${qtRisk.join(', ')}`:''} — ตรวจ EKG (QTc) · แก้ K ≥4, Mg ≥2`]);
  const nep=[...new Set(rows.map(r=>{ const h=SR_NEPH.find(([re])=>re.test(srTxt(r))); return h?h[1]:null; }).filter(Boolean))];
  if(nep.length>=2) S.push(['warn',`พิษต่อไตเสริมกัน: ${nep.join(' + ')} — ตรวจ SCr/ปัสสาวะ ถี่ขึ้น หลีกเลี่ยง NSAID/สารทึบรังสี`]);
  else if(nep.length&&(age>=65||(pt.crcl!=null&&pt.crcl<60))) S.push(['info',`${nep[0]}: ยาพิษต่อไตใน${age>=65?'ผู้สูงอายุ':'ไตเสื่อม'} — ตรวจ SCr สัปดาห์ละ 1–2 ครั้ง`]);
  const ivBP=rows.filter(r=>/nicardip|labetalol|esmolol|nitroprus|hydralazine\s*inj|clevidip|urapidil/i.test(srTxt(r))&&/\b(iv|inj)/i.test(srTxt(r)));
  if(ivBP.length>=2) S.push(['warn',`ยาลดความดันทางหลอดเลือด ${ivBP.length} ตัวพร้อมกัน: ${ivBP.map(r=>esc(nm(r,evs[rows.indexOf(r)]))).join(' + ')} — ยืนยันว่าให้ร่วมกันหรือเปลี่ยนตัว (กัน BP ต่ำเกิน) · ระบุเป้าหมาย BP และลำดับการปรับ/หยุด`]);
  if(rows.some(r=>/nicardip/i.test(srTxt(r)))&&rows.some(r=>/amlodip|nifedip|felodip|manidip|lercanid/i.test(srTxt(r)))) S.push(['info','Nicardipine IV + DHP ชนิดกิน (CCB กลุ่มเดียวกัน) — ใช้ได้ช่วงเปลี่ยนจากยาฉีดเป็นยากิน · ลด/หยุด nicardipine เมื่อ BP ถึงเป้า']);
  const hep=rows.filter(r=>SR_HEP.test(srTxt(r))); if(mx>3*uln&&hep.length) S.push(['warn',`ค่าตับ >3×ULN แต่มียาที่อาจพิษต่อตับ: ${hep.map(r=>esc(nm(r,evs[rows.indexOf(r)]))).join(', ')} — ทบทวนความจำเป็น`]);
  // สิ่งที่ต้องทำ
  // ลำดับความสำคัญ: consult → ขนาดยา/ไต/ตับ/อายุ → พิษเสริม/QT → ยาซ้ำซ้อน → นโยบาย/อื่น ๆ
  const pri=(l,t)=>l==='flag'?0:/mg|ขนาด|dose|CrCl|ไต|ตับ|อายุ|ความถี่/i.test(t)&&!/ซ้ำซ้อน/.test(t)?1:/^QT|พิษต่อไต|ค่าตับ/.test(t)?2:/ซ้ำซ้อน|อันตรกิริยา/.test(t)?3:4;
  const A=[], dk=new Set(); idx.forEach(i=>{ const e=evs[i]; e.items.filter(it=>it.lvl==='flag'||(it.lvl==='warn'&&!/^อ่านคำสั่ง/.test(it.txt))).forEach(it=>{ const t=it.txt.replace(/^TB:\s*/,'');
    if(/ซ้ำซ้อน/.test(t)){ const k=t.replace(/:.*$/,''); if(dk.has(k)) return; dk.add(k); A.push([it.lvl,`<b>${esc(nm(rows[i],e))}</b> + ${esc(t.replace(/^[^:]*:\s*/,''))}: ${esc(k)}`,pri(it.lvl,t)]); return; }
    A.push([it.lvl,`<b>${esc(nm(rows[i],e))}</b>: ${esc(t)}`,pri(it.lvl,t)]); }); });
  S.filter(([l,t])=>l==='warn'&&/^QT|^พิษต่อไต|^ค่าตับ|^ยาลดความดัน/.test(t)).forEach(([l,t])=>A.push([l,t,2]));
  A.sort((a,b)=>a[2]-b[2]);
  const head=A.length?`<div class="band ${A.some(a=>a[0]==='flag')?'f':'w'}" style="margin:6px 0 10px"><b>สิ่งที่ต้องทำ (${A.length}) — เรียงจากสำคัญมากไปน้อย</b><ol style="margin:4px 0 0 18px;padding:0">${A.map(([l,t])=>`<li>${l==='flag'?'<b style="color:#b91c1c">[consult]</b> ':''}${t}</li>`).join('')}</ol></div>`:`<div class="band" style="margin:6px 0 10px;background:#dcfce7;border-color:#16a34a"><b>✓ ไม่พบประเด็นที่ต้อง consult/ทบทวน</b> — ยังต้องตรวจซ้ำโดยเภสัชกร</div>`;
  box.innerHTML=`<summary style="font-weight:700;cursor:pointer">🧭 พิจารณาใบสั่งยาอย่างเป็นระบบ</summary>${head}
   <dl class="rxdl">
    <dt>① ผู้ป่วย</dt><dd><ul class="msgs">${P.map(([l,t])=>li(l,t)).join('')}</ul></dd>
    <dt>② บริบท</dt><dd>${C.length?`<ul class="msgs">${C.map(t=>li('info',esc(t))).join('')}</ul>`:'<span class="hint">ไม่พบบริบทพิเศษ (TB/HAD/เคมีบำบัด/เด็ก)</span>'}</dd>
    <dt>③ ทีละยา</dt><dd><table class="kb" style="width:100%;font-size:13.5px"><thead><tr><th>ผล</th><th>ยา</th><th>ขนาดที่สั่ง</th><th>เหตุผลหลัก</th></tr></thead><tbody>${idx.map(i=>{ const r=rows[i],e=evs[i]; return `<tr><td><span class="pill ${e.status}">${ST_TXT[e.status]}</span></td><td><b>${esc(nm(r,e))}</b></td><td>${esc(doseOf(r,e))}</td><td>${esc(why(e))}</td></tr>`; }).join('')}</tbody></table></dd>
    <dt>④ ความปลอดภัยรวม</dt><dd>${S.length?`<ul class="msgs">${S.map(([l,t])=>li(l,t)).join('')}</ul>`:'<span class="hint">ไม่พบอันตรกิริยา/ยาซ้ำซ้อน/พิษเสริมกันที่โปรแกรมตรวจได้</span>'}</dd>
   </dl><p class="hint" style="margin:4px 0 0">รายละเอียดแต่ละยาอยู่ในการ์ดด้านล่าง</p>`; }
renderRows=(o=>function(){ const r=o.apply(this,arguments); try{ const pt=getPt(); srRender(rows.map(x=>evaluate(x,pt,rows))); }catch(e){ console.error('sysrev',e); } return r; })(renderRows);
// สารน้ำ (IV fluid) ไม่ใช่ "ไม่พบยา"
const SR_FLUID=/^\s*(?:\d+\s*)?(?:D[-\s]?\d+[-\s]?(?:[SWN](?:\/\d)?|S\/\d|N\/\d)|0\.9\s*%?\s*NSS|NSS|NS\/2|0\.45|LRS|ACETAR|RINGER|D\d+W|STERILE WATER|SWFI)\b/i;
evaluate=(o=>function(row,pt,rs){ const r=o.apply(this,arguments); if(r&&!r.drug&&SR_FLUID.test(row.raw||'')){ r.status='none'; r.items=[{lvl:'info',txt:'สารน้ำ (IV fluid) — ตรวจชนิด อัตราหยด และสมดุลเกลือแร่ตามคำสั่ง'}]; r.fluid=true; } return r; })(evaluate);
