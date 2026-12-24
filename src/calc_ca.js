/* ---------- Calcium IV: gluconate 10% / chloride 10% ----------
   10% Ca gluconate 1 g/10 ml = elemental Ca 93 mg = 4.65 mEq (9.3 mg/ml · 0.465 mEq/ml)
   10% CaCl2 1 g/10 ml = elemental Ca 273 mg = 13.6 mEq (27.3 mg/ml · 1.36 mEq/ml) — ระคายเส้นมาก ควรให้ทาง central
   ขนาด (ผู้ใหญ่, ASHP/Lexicomp): อาการรุนแรง/ชัก/หัวใจ: Ca gluconate 1–2 g IV ใน 10–20 นาที · ไม่มีอาการ ต่ำเล็กน้อย-ปานกลาง: 1–2 g ใน 1–2 ชม.
   ต่ำมาก (corrected <7.5 หรือ iCa <4): 4 g ใน 4 ชม. · อัตราสูงสุด Ca gluconate ~200 mg/min (bolus) · infusion ทั่วไป ≤ 1–2 g/ชม.
   เจือจาง ≤ 50 mg/ml (gluconate) ใน D5W/NSS · ห้ามผสม bicarbonate/phosphate · ระวัง digoxin */
const SRC_CA='Lexicomp/ASHP Calcium gluconate · Calcium chloride';
evaluate=(orig=>function(row,pt,rows){
  const r=orig(row,pt,rows); const nm=((masterOf(row)||[])[1]||'')+' '+row.raw;
  const isG=/calcium\s*gluc|ca\.?\s*gluc/i.test(nm), isC=/calcium\s*chlor|cacl/i.test(nm);
  if(!(isG||isC)||!/inj|amp|vial|iv|drip/i.test(nm)) return r;
  r.items=r.items.filter(i=>!/ยังไม่มีกฎในฐาน|HAD ตามบัญชียา/.test(i.txt));
  r.drug=Object.assign({},r.drug||{},{name:isG?'Calcium gluconate 10% inj':'Calcium chloride 10% inj'});
  const raw=row.raw.replace(/\(\s*\d+\s*ml\s*\)/ig,' '), add=(l,t)=>r.items.push({lvl:l,txt:t}), n1=x=>fmtN(Math.round(x*10)/10), n2=x=>fmtN(Math.round(x*100)/100);
  const elemPerG=isG?93:273, mEqPerG=isG?4.65:13.6, saltNm=isG?'Ca gluconate':'CaCl₂';
  // ปริมาณยา: ml ของยา 10% · amp (10 ml) · g
  let ml=null; const mA=raw.match(/(\d+(?:\.\d+)?)\s*amp/i), mG=raw.match(/(\d+(?:\.\d+)?)\s*(?:g|gm|กรัม)\b(?!\s*\/)/i);
  const mMl=raw.match(/(\d+(?:\.\d+)?)\s*(?:ml|cc|ซีซี)\b(?=\s*(?:\+|ผสม|in|ใน|iv|ทาง|$))/i);
  if(mA) ml=+mA[1]*10; else if(mG) ml=+mG[1]*10; else if(mMl&&!/^(?:d.?5|nss|ns|d5w)/i.test(raw.slice(raw.indexOf(mMl[0])-6))) ml=+mMl[1];
  const dil=raw.match(/(?:d[-\s]?5[-\s]?w|5\s*%\s*dw|nss|0\.9\s*%\s*nacl|ns)\s*(\d+)\s*(?:ml|cc)/i)||raw.match(/\+\s*(?:d[-\s]?5[-\s]?w|nss|ns)[^\d]{0,6}(\d+)/i);
  const vol=dil?+dil[1]:0, tH=raw.match(/(?:in|ใน|นาน)\s*(\d+(?:\.\d+)?)\s*(?:hr?s?|ชม|ชั่วโมง)/i), tM=raw.match(/(?:in|ใน|นาน|over)\s*(\d+)\s*(?:min|นาที)/i);
  const rateM=raw.match(/(\d+(?:\.\d+)?)\s*ml\s*\/\s*(?:hr?|ชม)/i);
  const min=tH?+tH[1]*60:tM?+tM[1]:(rateM&&ml!=null?((ml+vol)/+rateM[1])*60:null);
  const L=pt.lab||{}, ca=L.ca!=null?+L.ca:null, alb=L.alb!=null?+L.alb:null, cc=ca!=null?(alb!=null&&alb<4?ca+0.8*(4-alb):ca):null;
  if(ml==null){ add('warn',`${saltNm}: อ่านปริมาณยาไม่ได้ (ml / amp / g) — ตรวจเอง`); }
  else {
    const g=ml/10, elem=g*elemPerG, meq=g*mEqPerG, conc=vol?g*1000/(ml+vol):null, gph=min?g/(min/60):null, mgmin=min?g*1000/min:null;
    const lines=[`${saltNm} 10%: ${n1(ml)} ml = ${n2(g)} g = Ca elemental ${fmtN(Math.round(elem))} mg = ${n1(meq)} mEq`];
    if(vol) lines.push(`ความเข้มข้น: ${n2(g)} g ÷ ${fmtN(ml+vol)} ml = ${n1(conc)} mg/ml ${conc<=50.5?'✓ (≤ 50 mg/ml)':'✗ เกิน 50 mg/ml — เจือจางเพิ่ม'}`);
    if(min) lines.push(`อัตรา: ${n2(g)} g ใน ${min>=60?n1(min/60)+' ชม.':fmtN(Math.round(min))+' นาที'} = ${n2(gph)} g/ชม. (${n1(mgmin)} mg/min)`);
    let lvl='ok', why=[];
    if(isC) why.push('CaCl₂ มี Ca elemental มากกว่า gluconate ~3 เท่า และระคายเส้นมาก ควรให้ทาง central line');
    if(mgmin!=null&&isG&&mgmin>200*1.02){ lvl='flag'; why.push('เร็วเกิน 200 mg/min — เสี่ยงหัวใจเต้นช้า/หัวใจหยุดเต้น'); }
    else if(gph!=null&&isG&&gph>2.05&&g>2){ lvl='warn'; why.push(`infusion เร็วกว่า 2 g/ชม. — ปกติ 4 g ใน 4 ชม. หรือ 1–2 g ใน 1–2 ชม.`); }
    if(!vol&&!tM&&!tH&&ml<=10) lines.push('ฉีดตรง (bolus): ให้ช้า ๆ อย่างน้อย 10 นาที (≤ 200 mg/min) หรือเจือจางใน D5W/NSS 50–100 ml');
    if(!vol&&!tM&&!tH&&ml>10) { lvl=lvl==='ok'?'warn':lvl; why.push('ไม่ระบุสารละลาย/เวลาให้ — bolus ให้ช้า ≥10 นาที ต่อ 1 g'); }
    if(cc!=null){ const sev=cc<7.5?'ต่ำมาก':cc<8.5?'ต่ำ':'ปกติ'; const rec=cc<7.5?'4 g ใน 4 ชม. (ถ้ามีอาการรุนแรง 1–2 g ใน 10–20 นาทีก่อน)':cc<8.5?'1–2 g ใน 1–2 ชม.':'ไม่จำเป็นต้องให้ — ตรวจ ionized Ca';
      lines.push(`Corrected Ca = ${n1(ca)}${alb!=null&&alb<4?` + 0.8 × (4 − ${n1(alb)})`:''} = ${n1(cc)} mg/dL (${sev}) → ขนาดแนะนำ ${saltNm==='Ca gluconate'?rec:'ตามแพทย์'}`);
      if(cc>=8.5&&isG){ lvl=lvl==='flag'?'flag':'warn'; why.push('corrected Ca ปกติแล้ว — ยืนยันข้อบ่งใช้ (เช่น K สูง, ได้ citrate, Ca channel blocker เกินขนาด)'); }
      else if(isG&&((cc>=7.5&&g>2.05)||(cc<7.5&&g>4.05))){ lvl=lvl==='flag'?'flag':'warn'; why.push(`ขนาด ${n2(g)} g สูงกว่าที่แนะนำสำหรับ corrected Ca ${n1(cc)} (${cc<7.5?'≤4 g':'1–2 g'}) — ยืนยันกับแพทย์ (อาจตั้งใจเพราะ iCa ต่ำจริง/ภาวะด่าง/มีอาการ)`); } }
    else lines.push('ไม่มีค่า Ca/Albumin — วาง Lab เพื่อคำนวณ corrected Ca');
    if(L.ph!=null&&+L.ph>7.45) lines.push(`pH ${L.ph} (ด่าง) — ionized Ca จะต่ำกว่าที่คำนวณ ควรวัด iCa โดยตรง`);
    if(ca!=null&&L.phos!=null){ const cp=ca*L.phos; if(cp>55) { lvl=lvl==='flag'?'flag':'warn'; why.push(`Ca × P = ${n1(cp)} (>55) เสี่ยงตะกอนแคลเซียมฟอสเฟตในเนื้อเยื่อ`); } }
    if(why.length) lines.push(...why.map((w,i)=>`${'①②③④⑤'[i]} ${w}`));
    lines.push('→ ห้ามผสมหรือให้สายเดียวกับ sodium bicarbonate/phosphate · ระวังผู้ป่วยได้ digoxin · ติดตาม Ca/iCa หลังให้ 4–6 ชม.');
    add(lvl,lines.join('\n'));
  }
  if(rows.some(x=>x!==row&&/digoxin|lanoxin/i.test(x.raw))) add('warn','ได้ digoxin ร่วม — Ca IV เพิ่มความเสี่ยงหัวใจเต้นผิดจังหวะ ให้ช้าและติดตาม EKG');
  add('info','ที่มา: '+SRC_CA);
  r.status=r.items.some(i=>i.lvl==='flag')?'flag':r.items.some(i=>i.lvl==='warn')?'warn':'ok';
  return r; })(evaluate);
