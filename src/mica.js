/* ===== mica.js — Micafungin (echinocandin) =====
   Candidemia / invasive candidiasis 100 mg IV q24h (ไม่ต้อง loading) · Esophageal 150 mg q24h · Prophylaxis (HSCT) 50 mg q24h
   ไม่ต้องปรับตามไต / HD / CRRT · ตับบกพร่องรุนแรงข้อมูลจำกัด · เด็ก: ≤40 kg 2 mg/kg/วัน (max 4 mg/kg, ≤100 mg/วัน) · >40 kg ขนาดผู้ใหญ่
   เตรียม: 50 mg/vial ละลาย NSS 5 ml · เจือจางใน NSS/D5W 100 ml (0.5–1.5 mg/ml) · หยดนาน 1 ชม. · ป้องกันแสง · ใช้ได้ 24 ชม.
   ระยะเวลา (IDSA 2016): 14 วันหลังผลเพาะเชื้อในเลือดลบครั้งแรก + อาการหาย · ตรวจตา · ถอด CVC · step-down fluconazole เมื่อเชื้อไว + อาการคงที่ 5–7 วัน
   เกณฑ์ใช้ รพ. (แบบฟอร์มกำกับการใช้ micafungin): invasive candidiasis ที่ดื้อ fluconazole/เสี่ยงดื้อ หรือใช้ amphotericin B ไม่ได้ (eGFR <60, แพ้, ADR ≥3) */
const SRC_MICA='IDSA Candidiasis 2016 · Lexicomp Micafungin · แบบฟอร์มกำกับการใช้ยา micafungin รพ.มหาสารคาม';
if(!KB.some(d=>d.id==='micafungin')) KB.push({id:'micafungin',name:'Micafungin',match:/micafung|mycamine/i,cls:'echinocandin',unit:'mg',forms:[[/50/,'50 mg vial',50,'vial']],
  adult:{d:150,t:150,txt:'Candidemia 100 mg q24h · Esophageal 150 mg q24h · Prophylaxis 50 mg q24h — ไม่ต้องปรับตามไต'},
  peds:{type:'day',kg:[2,4],note:'≤40 kg: 2 mg/kg/วัน (max 4 mg/kg/วัน, ≤100 mg) · >40 kg: 100 mg/วัน',src:SRC_MICA},src:SRC_MICA});
evaluate=(orig=>function(row,pt,rows){
  const r=orig(row,pt,rows); const nm=((masterOf(row)||[])[1]||'')+' '+row.raw; if(!/micafung|mycamine/i.test(nm)) return r;
  r.items=r.items.filter(i=>!/ยังไม่มีกฎในฐาน|^Candidemia 100 mg q24h · Esophageal/.test(i.txt));
  const raw=row.raw.replace(/\([^)]*\)/g,' '), add=(l,t)=>r.items.push({lvl:l,txt:t}), f=x=>fmtN(Math.round(x*100)/100);
  const sig=raw.replace(/^.*?\binj(?:ection)?\.?\s*/i,''), mg=(r.D>0?r.D:0)||+((sig.match(/(\d+(?:\.\d+)?)\s*mg(?!\s*\/\s*kg)/i)||[])[1]||0);
  const q=+((raw.match(/(?:ทุก|q)\s*(\d+)\s*(?:hr?|ชั่วโมง|ชม)/i)||[])[1]||24), perDay=mg*24/q, kg=+pt.bw||0, child=pt.isPed||(+pt.age>0&&+pt.age<15);
  const dM=raw.match(/(\d+)\s*(?:วัน|days?)/i);
  if(!mg){ add('warn','Micafungin: อ่านขนาด mg ไม่ได้ — ตรวจเอง'); }
  else if(child&&kg&&kg<=40){ const mk=perDay/kg; add(mk>4.05||perDay>100.5?'flag':mk<1.95?'warn':'ok',`Micafungin เด็ก: ${f(perDay)} mg/วัน ÷ ${f(kg)} kg = ${f(mk)} mg/kg/วัน → ${mk>4.05||perDay>100.5?'✗ เกิน (max 4 mg/kg/วัน, ≤100 mg)':mk<1.95?'⚠ ต่ำกว่า 2 mg/kg/วัน':'✓ เหมาะสม (2–4 mg/kg/วัน)'}`); }
  else {
    const lines=[`Micafungin ${f(mg)} mg ทุก ${q} ชม. = ${f(perDay)} mg/วัน = ${Math.ceil(perDay/50)} vial (50 mg)/วัน`]; let lvl='ok';
    if(q!==24){ lvl='warn'; lines.push('① ให้วันละครั้ง (ทุก 24 ชม.) — ยามีค่าครึ่งชีวิตยาว ไม่ต้องแบ่งให้'); }
    if(perDay>150.5){ lvl='warn'; lines.push(`② เกินขนาดปกติ (สูงสุด 150 mg/วัน สำหรับ esophageal candidiasis) — ยืนยันข้อบ่งใช้`); }
    else if(Math.abs(perDay-100)<1) lines.push('✓ ขนาดรักษา candidemia / invasive candidiasis (100 mg/วัน) · ไม่ต้อง loading');
    else if(Math.abs(perDay-150)<1) lines.push('✓ ขนาดสำหรับ esophageal candidiasis (150 mg/วัน) — ถ้าเป็น candidemia ใช้ 100 mg');
    else if(Math.abs(perDay-50)<1){ lvl='warn'; lines.push('⚠ 50 mg/วัน = ขนาดป้องกัน (prophylaxis) — ถ้าเป็นการรักษา candidemia ต้องใช้ 100 mg/วัน'); }
    else { lvl='warn'; lines.push('⚠ ไม่ตรงกับขนาดมาตรฐาน (50 / 100 / 150 mg/วัน) — ยืนยันข้อบ่งใช้'); }
    lines.push(`ไต: ไม่ต้องปรับขนาด${pt.crcl!=null?` (CrCl ${fmtN(Math.round(pt.crcl))})`:''} · HD/CRRT ไม่ต้องให้เพิ่ม`);
    add(lvl,lines.join('\n'));
  }
  const L=pt.lab||{}; if((L.ast!=null&&+L.ast>200)||(L.alt!=null&&+L.alt>200)||(L.tbil!=null&&+L.tbil>3)) add('warn',`Micafungin: ค่าตับสูง (AST/ALT ${L.ast??'–'}/${L.alt??'–'} · T.bil ${L.tbil??'–'}) — ยาทำให้เอนไซม์ตับสูงได้ ข้อมูลในตับบกพร่องรุนแรงจำกัด ติดตาม LFT`);
  add('info',`Micafungin: การเตรียม — ละลาย 50 mg ด้วย NSS 5 ml (หมุนเบา ๆ ห้ามเขย่า) · เจือจางใน NSS หรือ D5W 100 ml · หยดนาน 1 ชม. · ป้องกันแสง · ใช้ภายใน 24 ชม.`);
  add('info',`Micafungin: ระยะเวลา 14 วัน นับจากผลเพาะเชื้อในเลือดเป็นลบครั้งแรกและอาการหาย${dM?` (สั่ง ${dM[1]} วัน)`:''} · เพาะเชื้อซ้ำทุก 1–2 วันจนลบ · ตรวจตา · ถอดสายสวนหลอดเลือด · เชื้อไวต่อ fluconazole + อาการคงที่ 5–7 วัน → เปลี่ยนเป็น fluconazole (ปรับตามไต) — ${SRC_MICA}`);
  if(!rows.some(x=>/DUE|ใบขอใช้|แบบฟอร์ม/i.test(x.raw))&&!/DUE|ใบขอ/i.test(row.raw)) add('info','Micafungin: ยาควบคุม — ต้องมีแบบฟอร์มกำกับการใช้ (invasive candidiasis ที่ดื้อ/เสี่ยงดื้อ fluconazole หรือใช้ amphotericin B ไม่ได้: eGFR <60, แพ้, ADR รุนแรง)');
  r.status=r.items.some(i=>i.lvl==='flag')?'flag':r.items.some(i=>i.lvl==='warn')?'warn':'ok';
  return r; })(evaluate);
