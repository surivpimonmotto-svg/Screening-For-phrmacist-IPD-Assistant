/* ---------- Augmentin (amoxicillin/clavulanate) PO ----------
   ① 1 g (875/125) วันละ 3 ครั้ง = นอกฉลาก (ฉลาก: 1 g bid หรือ 625 mg tid)
   ② Melioidosis (eradication): 20/5 mg/kg ทุก 8 ชม. ต้องใช้เม็ด 500/125 · <60 kg 2 เม็ด · >60 kg 3 เม็ด · เด็ก max 1000/250 ต่อครั้ง · ≥12–20 สัปดาห์
   ที่มา: Cheng AC et al. Am J Trop Med Hyg 2008;78:208-9 · Lipsitz R et al. Emerg Infect Dis 2012;18(12) */
const SRC_MEL='Cheng AC et al. Consensus guidelines for dosing of amoxicillin-clavulanate in melioidosis. Am J Trop Med Hyg 2008;78:208-9';
const MEL_RE=/melioid|pseudomallei|เมลิออย/i;
function isMelio(pt,rows){ return !!pt.melio||MEL_RE.test(((($('paste')||{}).value)||'')+' '+rows.map(r=>r.raw).join(' ')); }
evaluate=(orig=>function(row,pt,rows){
  const r=orig(row,pt,rows);
  if(row.drugId!=='augpo') return r;
  const d=r.drug||{}, f=d.forms&&row.formIdx>=0?d.forms[row.formIdx]:null; if(!f) return r;
  if(f[3]==='ml'){   // ยาน้ำ: ตรวจ clavulanate mg/kg/วัน (7:1 ≤10 · 4:1 ≤15)
    const p=pedsOf(d,row), bw=+pt.dw||+pt.bw||0; if(!p||!p.clavMl||!(r.D>0)||!(row.F>0)||!(bw>0)) return r;
    const ml=r.D/f[2], clavDay=ml*p.clavMl*row.F, ck=clavDay/bw, ak=r.D*row.F/bw, r1=x=>fmtN(Math.round(x*10)/10);
    const over=ck>p.clavMax*1.05;
    r.items.push({lvl:over?'flag':'info',txt:`Augmentin ยาน้ำ — clavulanate ${r1(ml)} ml × ${p.clavMl} mg/ml × ${row.F} ครั้ง = ${r1(clavDay)} mg/วัน = ${r1(ck)} mg/kg/วัน (เพดาน ${p.clavMax}) · amoxicillin ${r1(ak)} mg/kg/วัน`+
      (over?`\n→ clavulanate เกินเพดาน เสี่ยงท้องเสีย · ถ้าต้องการ amoxicillin ขนาดสูง (80–90 mg/kg/วัน) ให้คง Augmentin ที่ ≤45 mg/kg/วัน แล้วเสริม amoxicillin เดี่ยว`:'')+
      `\nยาผสมน้ำแล้วเก็บตู้เย็น ใช้ภายใน 7 วัน`});
    r.status=r.items.some(i=>i.lvl==='flag')?'flag':r.items.some(i=>i.lvl==='warn')?'warn':r.status==='none'?'ok':r.status;
    return r; }
  const per=+f[2], clavTab=125, D=r.D, T=r.T; if(!(D>0)) return r;
  const tabs=Math.round(D/per*100)/100, F=T>0?Math.round(T/D):null, clav=tabs*clavTab, kg=+pt.bw||0;
  const tabNm=per===875?'1 g (875/125)':'625 mg (500/125)', add=(l,t)=>r.items.push({lvl:l,txt:t}), n=x=>fmtN(Math.round(x));
  if(isMelio(pt,rows)){
    const child=+pt.age>0&&+pt.age<15;
    if(!kg){ add('warn','Melioidosis: ไม่มีน้ำหนักผู้ป่วย — กรอกน้ำหนักเพื่อคำนวณขนาด Augmentin (20/5 mg/kg ทุก 8 ชม.)'); return r; }
    const nT=child?null:(kg>60?3:2), wA=child?Math.min(20*kg,1000):nT*500, wC=child?Math.min(5*kg,250):nT*125;
    const ok=per===500&&F===3&&(child?Math.abs(D-wA)/wA<=0.15:Math.abs(tabs-nT)<0.01);
    const want=child?`amoxicillin ${n(wA)} mg + clavulanate ${n(wC)} mg ต่อครั้ง วันละ 3 ครั้ง (ยาน้ำสัดส่วน 4:1)`:`เม็ด 625 mg (500/125) ครั้งละ ${nT} เม็ด วันละ 3 ครั้ง (amoxicillin ${n(wA)} + clavulanate ${n(wC)} mg ต่อครั้ง)`;
    if(ok){ add('ok',`Melioidosis: ✓ เหมาะสม เพราะสั่ง ${want} ตรงตามเกณฑ์ 20/5 mg/kg ทุก 8 ชม. ของผู้ป่วย ${fmtN(kg)} kg`); }
    else {
      const why=[];
      if(per===875) why.push(`เม็ด 1 g มี clavulanate เพียง 125 mg ต่อ amoxicillin 875 mg (สัดส่วน 7:1) จึงได้ clavulanate ${n(clav)} mg ต่อครั้ง ขณะที่ต้องการ ${n(wC)} mg${clav<wC?` (ได้เพียง ${Math.round(clav/wC*100)}%)`:''} · จะเพิ่มเป็นหลายเม็ดก็ไม่ได้ เพราะ amoxicillin จะสูงเกิน (${n(Math.ceil(wC/125)*875)} mg ต่อครั้ง) — ต้องใช้เม็ด 625 mg (สัดส่วน 4:1) เท่านั้น`);
      else if(!child&&Math.abs(tabs-nT)>=0.01) why.push(`ได้ครั้งละ ${fmtN(tabs)} เม็ด (amoxicillin ${n(D)} + clavulanate ${n(clav)} mg) แต่ผู้ป่วย ${fmtN(kg)} kg ต้องได้ ${nT} เม็ด`);
      if(F!==3) why.push(`สั่งวันละ ${F??'?'} ครั้ง แต่ต้องให้ทุก 8 ชม. (วันละ 3 ครั้ง)`);
      add(per===875||clav<wC?'flag':'warn',
        `Melioidosis: ✗ ขนาด Augmentin ไม่เหมาะสม\n`+
        `① ขนาดที่ผู้ป่วยต้องได้: amoxicillin 20 mg/kg + clavulanate 5 mg/kg ทุก 8 ชม. → ผู้ป่วย ${fmtN(kg)} kg = ${want}\n`+
        `② ที่แพทย์สั่ง: ${tabNm} ครั้งละ ${fmtN(tabs)} เม็ด วันละ ${F??'?'} ครั้ง = amoxicillin ${n(D)} + clavulanate ${n(clav)} mg ต่อครั้ง\n`+
        `③ ปัญหา: ${why.join(' · ')}\n`+
        `④ ผลที่อาจเกิด: clavulanate เป็นส่วนที่ยับยั้งเอนไซม์ทำลายยาของเชื้อ B. pseudomallei ถ้าได้น้อยเกิน ยาจะออกฤทธิ์ไม่เต็มที่ เสี่ยงรักษาไม่หายหรือกลับเป็นซ้ำ\n`+
        `→ แนะนำ: ${child?want:`Augmentin 625 mg ครั้งละ ${nT} เม็ด วันละ 3 ครั้ง หลังอาหาร`} นานอย่างน้อย 12–20 สัปดาห์`);
    }
    { const pk=x=>fmtN(Math.round(x/kg*10)/10);
      add('info',`Melioidosis: เทียบขนาดต่อครั้ง (น้ำหนัก ${fmtN(kg)} kg)\n`+
        `• เป้าหมาย 20/5 mg/kg : amoxicillin ${n(child?wA:20*kg)} mg · clavulanate ${n(child?wC:5*kg)} mg\n`+
        `• ที่สั่ง ${tabNm} × ${fmtN(tabs)} : amoxicillin ${n(D)} mg (${pk(D)} mg/kg) · clavulanate ${n(clav)} mg (${pk(clav)} mg/kg)`+(ok?'':`\n• ที่แนะนำ : ${want}`)); }
    add('info',`Melioidosis: ประเด็นที่ควรถามแพทย์\n① อยู่ระยะไหนของการรักษา — ได้ยาฉีด (ceftazidime/meropenem) ครบระยะแรกแล้วหรือยัง · ถ้าติดเชื้อที่ข้อ/กระดูก ระยะเวลาอาจต้องนานขึ้น\n② ทำไมไม่ใช้ co-trimoxazole (ยาหลัก) — แพ้ sulfa, ทนยาไม่ได้ หรือมีเหตุผลอื่น\n③ ผลเพาะเชื้อและความไวต่อ amoxicillin/clavulanate\n④ ติดตาม LFT เป็นระยะ เพราะใช้ยานานหลายสัปดาห์ (amoxicillin/clavulanate ทำให้ตับอักเสบแบบน้ำดีคั่งได้)`);
    if(!child) add('info',`Melioidosis: จ่ายยา 625 mg วันละ ${nT*3} เม็ด = ${nT*3*7} เม็ด/สัปดาห์ · ${nT*3*28} เม็ด/4 สัปดาห์`);
    add('info',`Melioidosis: ยาหลักในระยะกำจัดเชื้อคือ co-trimoxazole · Augmentin เป็นยาทางเลือกเมื่อแพ้ sulfa หรือทนยาไม่ได้ (ยืนยันเหตุผลกับแพทย์) · ทานพร้อมอาหารเพื่อลดท้องเสีย — ${SRC_MEL}`);
  } else if(per===875&&F===3&&Math.abs(tabs-1)<0.01){
    add('warn',`Augmentin 1 g วันละ 3 ครั้ง — ใช้นอกฉลาก\n`+
      `① ขนาดตามฉลาก: 1 g (875/125) วันละ 2 ครั้ง หรือ 625 mg (500/125) วันละ 3 ครั้ง\n`+
      `② ที่สั่งได้ต่อวัน: amoxicillin 2,625 mg + clavulanate 375 mg (มากกว่าสูตร 1 g วันละ 2 ครั้ง ที่ได้ clavulanate 250 mg)\n`+
      `③ ผลที่อาจเกิด: clavulanate ยิ่งมากยิ่งท้องเสีย\n`+
      `→ แนะนำ: ถ้าไม่ได้ตั้งใจให้ amoxicillin ขนาดสูง เปลี่ยนเป็น 1 g วันละ 2 ครั้ง หรือ 625 mg วันละ 3 ครั้ง · ถ้าเป็นผู้ป่วย melioidosis ให้ติ๊กช่อง Melioidosis ที่แผงผู้ป่วย`);
  }
  r.status=r.items.some(i=>i.lvl==='flag')?'flag':r.items.some(i=>i.lvl==='warn')?'warn':r.status==='none'?'ok':r.status;
  return r; })(evaluate);
/* Tramadol + ประวัติชัก/ได้ยากันชัก → ลดเกณฑ์การชัก */
const AED_RE=/phenytoin|dilantin|valpro|depakin|carbamazepin|tegretol|levetiracetam|keppra|phenobarb|lamotrigin|topiramat|oxcarbazepin|lacosamid/i;
evaluate=(orig=>function(row,pt,rows){
  const r=orig(row,pt,rows); if(row.drugId!=='tramadol') return r;
  const src=[pt.allergy||'',...rows.filter(x=>x!==row).map(x=>x.raw+' '+((masterOf(x)||[])[1]||''))].join(' ');
  const m=src.match(AED_RE); if(!m) return r;
  const fromAlg=AED_RE.test(pt.allergy||'');
  r.items.push({lvl:'warn',txt:`Tramadol + ${fromAlg?'มีประวัติใช้':'ได้'}ยากันชัก (${m[0]})\n① Tramadol ลดเกณฑ์การชัก (seizure threshold) เสี่ยงชักได้แม้ขนาดปกติ\n② ผู้ป่วยมีประวัติใช้ยากันชัก${fromAlg?' (พบในประวัติแพ้ยา)':''} อาจมีโรคลมชักหรือเคยชัก\n→ แนะนำ: ถามประวัติการชัก · ถ้าเคยชัก เลี่ยง tramadol ใช้ยาแก้ปวดอื่นแทน · ถ้าจำเป็นต้องใช้ ใช้ขนาดต่ำสุด และไม่เกิน 400 mg/วัน`});
  if(r.status==='ok'||r.status==='none') r.status='warn'; return r; })(evaluate);
{ const m=$('melio'); if(m) m.addEventListener('change',()=>{ try{ renderRows(); }catch(_){} }); }
