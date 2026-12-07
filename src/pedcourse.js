/* ===== pedcourse.js — ขนาดรวมต่อคอร์สยาเด็ก (ต่อจาก pedx) ===== */
// Azithromycin เด็ก: ตรวจ "ขนาดรวมต่อคอร์ส" จากจำนวนวัน (x N วัน / 7-11/12) — คอร์สมาตรฐานรวม 30 mg/kg (10 mg/kg × 3 วัน หรือ 10 → 5 mg/kg × 4 วัน) · คออักเสบ GAS 12 mg/kg × 5 วัน (60 mg/kg)
evaluate=(orig=>function(row,pt,rows){ const r=orig(row,pt,rows); try{ if(!r||!r.items||!/azithro|zithromax|zmax/i.test(row.raw||'')) return r; const bw=pt&&+pt.bw, age=pt&&pt.age; if(!bw||!(age<18||bw<40)) return r;
  const raw=String(row.raw), days=typeof ivigDays==='function'?ivigDays(raw):((raw.match(/[x×]\s*(\d+)\s*วัน/)||[])[1]|0)||null; if(!days) return r;
  const sm=raw.match(/(\d+)\s*mg\s*\/\s*(\d+(?:\.\d+)?)\s*ml/i), conc=sm?+sm[1]/+sm[2]:null, ml=(raw.match(/ครั้งละ\s*([\d.]+)\s*(?:ซีซี|cc|ml|มล)/i)||[])[1];
  const mgDose=row.doseUnit==='mg'?+row.doseVal:(ml&&conc?+ml*conc:null), F=row.F||1; if(!mgDose) return r;
  const perDay=mgDose*F, tot=perDay*days, tk=tot/bw, f=x=>fmtN(Math.round(x*10)/10), gas=/pharyng|tonsil|คออักเสบ|ทอนซิล|strep/i.test(raw+' '+(rows||[]).map(x=>x.raw).join(' '));
  const typh=/typhoid|ไทฟอยด์|enteric/i.test(raw+' '+(rows||[]).map(x=>x.raw).join(' ')), maxD=typh?7:5, lv=days>maxD?'warn':'ok';
  if(r.items.some(i=>/ขนาดรวมต่อคอร์ส/.test(i.txt))) return r;
  const blk=r.items.find(i=>/^ผลิตภัณฑ์ :/.test(i.txt));
  if(blk){ const line=`คอร์ส     : ${days} วัน → ${lv==='ok'?`✓ เหมาะสม (ไม่เกิน ${maxD} วัน${typh?' — ไทฟอยด์ 7 วัน':''})`:`✗ ไม่เหมาะสม เพราะ เกิน ${maxD} วัน`} · รวม ${f(perDay)} × ${days} = ${f(tot)} mg = ${f(tk)} mg/kg/คอร์ส (ข้อมูล: ฉลาก FDA — ปอดอักเสบ/หูชั้นกลาง รวม 30 mg/kg, คออักเสบ GAS 12 mg/kg × 5 วัน)`;
    blk.txt=blk.txt.replace(/\nอ้างอิง/,'\n'+line+'\nอ้างอิง'); if(lv==='warn'){ r.items.push({lvl:'warn',txt:`Azithromycin ให้ ${days} วัน เกิน ${maxD} วัน`}); if(r.status!=='flag') r.status='warn'; } return r; }
  r.items.push({lvl:lv,txt:`Azithromycin ${days} วัน ${lv==='ok'?'✓ ไม่เกิน':'✗ เกิน'} ${maxD} วัน · รวม ${f(tk)} mg/kg/คอร์ส` }); return r; r.items.push({lvl:lv,txt:`ขนาดรวมต่อคอร์ส: ${f(perDay)} mg/วัน × ${days} วัน = ${f(tot)} mg = ${f(tk)} mg/kg — ${gas?'คออักเสบจาก GAS: 12 mg/kg × 5 วัน (รวม 60 mg/kg)':'มาตรฐานรวม 30 mg/kg/คอร์ส: 10 mg/kg × 3 วัน หรือ 10 mg/kg วันแรก แล้ว 5 mg/kg วันที่ 2–5'}${lv==='warn'?` · เกิน → ถ้าไม่ใช่คออักเสบ GAS ให้ ${f(10*bw)} mg (วันแรก) แล้ว ${f(5*bw)} mg วันที่ 2–5 หรือ ${f(10*bw)} mg × 3 วัน`:''}`});
  if(lv==='warn'&&r.status!=='flag') r.status='warn'; }catch(e){} return r; })(evaluate);
