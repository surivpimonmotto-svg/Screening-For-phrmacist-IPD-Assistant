/* ---------- Dexmedetomidine — เกณฑ์ใบ DUE รพ.มหาสารคาม ----------
   ข้อบ่งใช้ 1) sedation ลด agitation ในผู้ป่วยใส่ ventilator: เริ่ม 0.2 mcg/kg/h ปรับเพิ่ม 0.1 ทุก 30 นาที ช่วง 0.2–1.5 (ไม่มี loading)
             2) sedation ในผู้ป่วยทำหัตถการ: loading 1 mcg/kg slow push นาน 10 นาที แล้ว 0.2–0.7 mcg/kg/h
   ผสม: 2 mcg/ml (NSS/D5W 100 ml ดูดออก 2 ml + ยา 1 amp 200 mcg) · จำกัดน้ำใช้ 4 mcg/ml ได้ · ยาผสมแล้วใช้ได้ 24 ชม.
   ปรับขนาด: ไตบกพร่องไม่ต้องปรับ · ตับบกพร่อง consider ลดทั้ง loading และ maintenance
   ติดตาม: SBP <90 / HR <60 แจ้งแพทย์ · RASS ทุก 1 ชม. เป้า −2 ถึง +1 */
const SRC_DEX='ใบประกอบการสั่งใช้ยา Dexmedetomidine (DUE) รพ.มหาสารคาม';
Object.assign(HAD.dexmed,{rangeKgH:[0.2,1.5],max:1.5,maxConcMcg:4,
  maxConcTxt:'ใบ DUE: มาตรฐาน 2 mcg/ml (200 mcg ใน 100 ml) · จำกัดน้ำได้ถึง 4 mcg/ml',
  dil:'NSS หรือ D5W 100 ml ดูดออก 2 ml แล้วใส่ยา 1 amp (200 mcg) = 2 mcg/ml · จำกัดน้ำ 4 mcg/ml · ยาผสมแล้วใช้ได้ 24 ชม.',
  note:'ventilator: เริ่ม 0.2 mcg/kg/h ปรับเพิ่ม 0.1 ทุก 30 นาที (0.2–1.5) ไม่ต้อง loading · หัตถการ: loading 1 mcg/kg slow push 10 นาที แล้ว 0.2–0.7 mcg/kg/h · SBP <90 / HR <60 แจ้งแพทย์ · RASS ทุก 1 ชม. เป้า −2 ถึง +1'});
HAD_STD.dexmed={usual:'ventilator: เริ่ม 0.2 mcg/kg/h ปรับเพิ่ม 0.1 ทุก 30 นาที ช่วง 0.2–1.5 mcg/kg/h · หัตถการ: 0.2–0.7 mcg/kg/h (หลัง loading 1 mcg/kg ใน 10 นาที)',
  maxDose:'1.5 mcg/kg/h',maxConc:'มาตรฐาน 2 mcg/ml · จำกัดน้ำ ≤4 mcg/ml',src:SRC_DEX};
const DEX_TAB={doses:[0.2,0.4,0.6,0.8,1,1.2,1.5],wts:[30,40,50,60,70,80,90,100],conc:2};

function dexBolus(raw,conc){
  const s=raw.replace(/\d+(?:\.\d+)?\s*(?:ml|cc)\s*\/\s*(?:hr?|ชม|ชั่วโมง)/ig,' ');
  const s2=s.replace(/(?:\+|in|ผสม(?:ใน)?)\s*(?:0\.9\s*%?\s*|5\s*%\s*)?(?:nss|ns|d5w|dw|d5|น้ำเกลือ)\s*\d+(?:\.\d+)?\s*(?:ml|cc)/ig,' ');
  let m=s2.match(/(?:loading|load|bolus)\s*(?:dose)?\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(ml|cc|mcg)/i)
      ||s2.match(/(\d+(?:\.\d+)?)\s*(ml|cc|mcg)\s*(?:iv\s*p?|ivp|ทาง\s*iv)?\s*(?:stat|push|bolus)/i);
  if(!m) return null;
  const v=+m[1], u=m[2].toLowerCase(), mcg=u==='mcg'?v:(conc>0?v*conc:null);
  const t=s.match(/(?:in|over|นาน|ใน)\s*(\d+)\s*(?:min|นาที)/i);
  return {txt:m[0].trim(),v,u,mcg,min:t?+t[1]:null};
}

evaluate=(orig=>function(row,pt,rows){
  const r=orig(row,pt,rows);
  if(row.drugId!=='dexmed') return r;
  const add=(lvl,txt)=>r.items.push({lvl,txt});
  const h=row.had||{}, conc=h.amt>0&&h.vol>0?h.amt/h.vol:null, bw=+pt.bw||null, rate=h.rate;
  // 1) อัตราตรงกับคอลัมน์น้ำหนักอื่นในตาราง DUE
  if(bw&&rate>0&&conc&&Math.abs(conc-DEX_TAB.conc)<0.01){
    const hit=[]; DEX_TAB.doses.forEach(d=>DEX_TAB.wts.forEach(w=>{ if(Math.abs(d*w/DEX_TAB.conc-rate)<0.01) hit.push([d,w]); }));
    const own=hit.some(([d,w])=>Math.abs(w-bw)<=5);
    const kh=rate*conc/bw; if(hit.length&&!own&&(kh<0.2*0.98||kh>1.5*1.02)){ const [d,w]=hit[0];
      add('warn',`ตาราง DUE: rate ${fmtN(rate)} ml/h ตรงกับช่อง ${d} mcg/kg/h ของคอลัมน์ ${w} kg แต่ผู้ป่วยหนัก ${fmtN(bw)} kg → ได้จริง ${fmtN(rate*conc/bw)} mcg/kg/h · ถ้าต้องการ ${d} mcg/kg/h ควรเป็น ${fmtN(Math.round(d*bw/conc*10)/10)} ml/h — ยืนยันน้ำหนักและอัตรากับแพทย์`); }
  }
  // 2) bolus / loading
  const b=dexBolus(row.raw,conc);
  if(b){
    if(b.mcg==null) add('warn',`Bolus "${b.txt}": ไม่ทราบความเข้มข้น คำนวณ mcg ไม่ได้`);
    else { const kg=bw?b.mcg/bw:null, base=`Bolus "${b.txt}" = ${fmtN(b.mcg)} mcg${kg!=null?` (${fmtN(kg)} mcg/kg)`:''}`;
      if(kg!=null&&kg>1.05) add('flag',`${base} เกิน loading ตามใบ DUE (1 mcg/kg = ${fmtN(bw)} mcg)`);
      else add('info',`${base} · ใบ DUE: loading 1 mcg/kg${bw?` (= ${fmtN(bw)} mcg)`:''} ใช้เฉพาะ sedation ทำหัตถการ — กรณีใส่ ventilator เริ่ม 0.2 mcg/kg/h ไม่ต้อง loading`);
      if(!(b.min>=10)) add('warn',`Bolus: ใบ DUE กำหนด slow push นาน 10 นาที — คำสั่งไม่ระบุเวลา${b.min?`/ระบุ ${b.min} นาที`:''} ห้ามฉีดเร็ว (หัวใจเต้นช้า/ความดันต่ำ/ความดันสูงชั่วคราว)`); }
  }
  // 3) ปรับขนาด
  const L=pt.lab||{}, mx=Math.max(L.ast||0,L.alt||0);
  if(mx>120||L.tbil>3) add('warn',`ตับบกพร่อง (${mx?`AST/ALT ${L.ast??'–'}/${L.alt??'–'}`:''}${L.tbil>3?` T.bil ${L.tbil}`:''}) — ใบ DUE: consider ลดขนาดทั้ง loading และ maintenance`);
  else add('ok','ไตบกพร่องไม่ต้องปรับขนาด · ตับบกพร่องเท่านั้นที่ consider ลดขนาด (ใบ DUE)');
  if(L.lact>=4) add('warn',`Lactate ${L.lact} — ถ้าอยู่ในภาวะ shock/ได้ vasopressor ระวัง Dexmedetomidine ทำให้ความดันต่ำและหัวใจเต้นช้า ติดตาม BP/HR ใกล้ชิด`);
  // 4) ติดตาม
  add('info',`ติดตามตามใบ DUE: SBP <90 mmHg หรือ HR <60 bpm แจ้งแพทย์ · RASS อย่างน้อยทุก 1 ชม. เป้า −2 ถึง +1 · ยาผสมแล้วใช้ได้ 24 ชม. — ที่มา: ${SRC_DEX}`);
  if(r.status!=='flag'&&r.items.some(i=>i.lvl==='flag')) r.status='flag';
  else if(r.status==='ok'&&r.items.some(i=>i.lvl==='warn')) r.status='warn';
  return r;
})(evaluate);

/* loading/bolus ที่เขียนเป็น mcg (เช่น "loading 85 mcg iv in 10 min then 8.5 ml/hr") ไม่ใช่ปริมาณยาในถุง → ตัดออกก่อนอ่าน HAD แล้วคืน raw เดิม */
parseLine=(orig=>function(line){
  if(typeof line!=='string'||!/dexmedetomidine|dexdor|precedex|hydex/i.test(line)) return orig.apply(this,arguments);
  const cut=line.replace(/(?:loading|load|bolus)\s*(?:dose)?\s*[:=]?\s*\d+(?:\.\d+)?\s*mcg(?:\s*\/\s*kg)?[^,;]*?(?=then|แล้ว|ต่อด้วย|$)/i,' ')
                .replace(/\d+(?:\.\d+)?\s*mcg\s*(?:iv\s*p?|ivp)?\s*(?:stat|push|bolus)[^,;]*?(?=then|แล้ว|ต่อด้วย|$)/i,' ');
  if(cut===line) return orig.apply(this,arguments);
  const r=orig.call(this,cut); if(r&&typeof r==='object') r.raw=line; return r;
})(parseLine);
