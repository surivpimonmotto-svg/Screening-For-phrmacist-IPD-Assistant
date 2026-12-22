/* ---------- Methotrexate ชนิดกิน: ต้องเป็นสัปดาห์ละครั้ง (High-alert · ISMP) ----------
   กินทุกวันโดยไม่ตั้งใจ → กดไขกระดูก แผลในปาก ตับ/ไตวาย เสียชีวิตได้ */
const MTX_WEEKLY=/สัปดาห์ละ|อาทิตย์ละ|ต่อสัปดาห์|\/\s*(?:wk|week|สัปดาห์)|weekly|q\s*(?:1\s*)?wk|once\s*a\s*week|ทุก\s*(?:วัน)?\s*(?:จันทร์|อังคาร|พุธ|พฤหัส|ศุกร์|เสาร์|อาทิตย์)|(?:^|\s)(?:จ|อ|พ|พฤ|ศ|ส|อา)\.?\s*$|\b(?:mon|tue|wed|thu|fri|sat|sun)(?:day)?\b/i;
evaluate=(orig=>function(row,pt,rows){
  const r=orig(row,pt,rows); const nm=((masterOf(row)||[])[1]||'')+' '+row.raw;
  if(!/methotrexate|\bmtx\b/i.test(nm)||/inj|amp|vial|iv\b|im\b|intrathecal|\bIT\b/i.test(nm)) return r;
  const raw=row.raw, mT=raw.match(/(?:ครั้งละ|take)\s*(\d+(?:\.\d+)?)\s*(?:เม็ด|tab)/i)||raw.match(/(\d+(?:\.\d+)?)\s*(?:เม็ด|tab)/i), tabs=mT?+mT[1]:null;
  const mF=raw.match(/วันละ\s*(\d+)\s*ครั้ง/)||raw.match(/\b(\d)\s*[x×]\s*(\d)\b/), F=mF?(+mF[2]||+mF[1]):/\b(?:od|qd|daily)\b|ทุกวัน(?!\s*(?:จันทร์|อังคาร|พุธ|พฤหัส|ศุกร์|เสาร์|อาทิตย์))/i.test(raw)?1:/\bbid\b/i.test(raw)?2:null;
  const per=(raw.match(/(\d+(?:\.\d+)?)\s*mg/i)||nm.match(/\(\s*(\d+(?:\.\d+)?)\s*MG\s*\)/i)||[])[1]||2.5, mg=tabs?tabs*per:null;
  const weekly=MTX_WEEKLY.test(raw), daily=!weekly&&(F!=null||/วันละ|ทุกวัน|\bod\b|\bbid\b|หลังอาหาร(?:เช้า|เย็น)/.test(raw));
  const add=(l,t)=>r.items.push({lvl:l,txt:t}); r.items=r.items.filter(i=>!/ยังไม่มีกฎในฐาน/.test(i.txt)&&!/^เคมีบำบัด: ใส่/.test(i.txt));
  if(daily){
    const wk=mg!=null?mg*(F||1)*7:null;
    add('flag',`Methotrexate ชนิดกิน สั่งทุกวัน — อันตรายถึงชีวิต (High-alert)\n`+
      `① ขนาดปกติ: โรคข้อ/SLE/สะเก็ดเงิน ให้ สัปดาห์ละ 1 ครั้ง 7.5–25 mg/สัปดาห์ (ไม่ใช่ทุกวัน)\n`+
      `② ที่สั่ง: ${tabs??'?'} เม็ด × ${fmtN(+per)} mg = ${mg!=null?fmtN(mg):'?'} mg วันละ ${F||1} ครั้ง${wk!=null?` → ได้ ${fmtN(wk)} mg/สัปดาห์ (${fmtN(Math.round(wk/(mg*(F||1))))} เท่าของขนาดรายสัปดาห์)`:''}\n`+
      `③ ผลที่อาจเกิด: กดไขกระดูก (เม็ดเลือดขาว/เกล็ดเลือดต่ำ) แผลในปาก ตับอักเสบ ไตวาย — มีรายงานเสียชีวิตจากการกินทุกวันโดยไม่ตั้งใจ\n`+
      `→ แนะนำ: consult แพทย์ยืนยัน · ถ้าเป็นรายสัปดาห์ ให้แก้ฉลากเป็น "สัปดาห์ละ 1 ครั้ง ทุกวัน…" ระบุวันในสัปดาห์ · จ่ายเท่าที่ใช้ 1 สัปดาห์ · แยกวันกับ folic acid`);
  } else if(weekly){
    if(mg!=null&&mg>25) add('warn',`Methotrexate ${fmtN(mg)} mg/สัปดาห์ เกิน 25 mg/สัปดาห์ (ขนาดสูงสุดทั่วไปในโรคข้อ) — ยืนยันข้อบ่งใช้`);
    else add('ok',`Methotrexate ✓ สัปดาห์ละ 1 ครั้ง${mg!=null?` ${fmtN(mg)} mg/สัปดาห์ อยู่ในช่วง 7.5–25 mg`:''}`);
  } else add('warn','Methotrexate ชนิดกิน: คำสั่งไม่ระบุความถี่ — ต้องเป็นสัปดาห์ละ 1 ครั้ง ระบุวันในสัปดาห์ให้ชัด');
  const fol=rows.some(x=>/folic|folate/i.test(x.raw+' '+((masterOf(x)||[])[1]||'')));
  add(fol?'info':'warn',fol?'Methotrexate: มี folic acid ร่วมด้วย ✓ (ปกติ 5 mg สัปดาห์ละ 1–6 ครั้ง ไม่กินวันเดียวกับ MTX)':'Methotrexate: ไม่พบ folic acid ในใบสั่ง — ปกติให้ folic acid 5 mg ร่วมด้วย เพื่อลดแผลในปาก/ตับ/เม็ดเลือดต่ำ');
  const cr=+pt.crcl||0; if(cr&&cr<30) add('flag',`Methotrexate: CrCl ${fmtN(Math.round(cr))} ml/min (<30) — หลีกเลี่ยง · ยาสะสมเป็นพิษ`); else if(cr&&cr<60) add('warn',`Methotrexate: CrCl ${fmtN(Math.round(cr))} ml/min (30–59) — ลดขนาดประมาณ 50%`);
  add('info','Methotrexate: ติดตาม CBC, LFT, SCr ทุก 1–3 เดือน · เลี่ยง NSAIDs ขนาดสูง, co-trimoxazole (กดไขกระดูกเสริมกัน)');
  r.status=r.items.some(i=>i.lvl==='flag')?'flag':r.items.some(i=>i.lvl==='warn')?'warn':'ok';
  return r; })(evaluate);
