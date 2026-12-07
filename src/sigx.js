/* ===== sigx.js — รายการเดียวมีวิธีใช้หลายแบบ (เช่น วันละ 1 ครั้ง + วันละ 2 ครั้ง) = คำสั่งซ้ำ/คำสั่งเปลี่ยนที่รวมแถวกัน ===== */
function sigMulti(raw){ const s=String(raw||''), set=new Set(); let m; const re=/วันละ\s*(\d+)\s*ครั้ง|\b(od|bid|tid|qid|hs)\b|\bq\s*(\d+)\s*h/ig;
  while((m=re.exec(s))){ const k=m[1]?m[1]:m[2]?({od:'1',hs:'1',bid:'2',tid:'3',qid:'4'})[m[2].toLowerCase()]:String(Math.round(24/+m[3])); set.add(k); }
  const tk=(s.match(/ครั้งละ\s*([\d.\/]+)\s*(?:เม็ด|แคปซูล|cap|tab|ช้อน|ml|ซีซี)/ig)||[]).map(x=>x.replace(/\s+/g,'')); return {freqs:[...set], doses:[...new Set(tk)]}; }
evaluate=(orig=>function(row,pt,rows){ const r=orig(row,pt,rows); try{ if(!r||!r.items) return r; const add=(l,t)=>{ if(r.items.some(i=>i.txt===t)) return; r.items.push({lvl:l,txt:t}); if(l==='flag') r.status='flag'; else if(l==='warn'&&r.status!=='flag') r.status='warn'; };
  const g=sigMulti(row.raw);
  if(g.freqs.length>1||g.doses.length>1){ add('warn',`รายการนี้มีวิธีใช้มากกว่า 1 แบบ (${g.freqs.length>1?g.freqs.map(f=>'วันละ '+f+' ครั้ง').join(' / '):''}${g.freqs.length>1&&g.doses.length>1?' · ':''}${g.doses.length>1?g.doses.join(' / '):''}) — อาจเป็นคำสั่งซ้ำหรือคำสั่งเปลี่ยนที่ถูกรวมเป็นแถวเดียว · โปรแกรมคำนวณจากวิธีใช้แรกเท่านั้น — ตรวจกับใบสั่งจริงว่าใช้แบบไหน`); }
  // ABC/3TC (600/300) และยาเม็ดรวม ARV วันละครั้ง — ถ้าวันละ 2 ครั้ง = ขนาดซ้ำสองเท่า
  if(/abc\s*600|ala-?co-?vir|kivexa|epzicom|abacavir\s*600/i.test(row.raw)&&(row.F===2||g.freqs.includes('2'))) add('flag',`ABC/3TC (600/300) ให้วันละ 1 ครั้ง — ${row.F===2?'คำสั่งเป็น':'พบ'} "วันละ 2 ครั้ง" = ABC 1,200 mg + 3TC 600 mg/วัน (ซ้ำสองเท่า) · ยืนยันกับแพทย์`);
 }catch(e){} return r; })(evaluate);
// "Augmentin 250 mg iv q 8 hr" — mg ที่ไม่ตรงความแรงขวดใดเลย = ขนาดต่อครั้ง (ไม่ใช่ความแรงผลิตภัณฑ์) → แสดงเป็น 250 mg แทน "1 หน่วย / เลือกความแรง"
parseLine=(orig=>function(line){ const r=orig.apply(this,arguments); try{ if(!r||!r.drugId||r.doseUnit!=='unit'||+r.doseVal!==1||r.strength==null) return r;
  const d=KB.find(k=>k.id===r.drugId); if(!d||!d.forms||!d.forms.length) return r; if(!/\b(iv|im|sc|inj|injection|drip|push)\b|ฉีด/i.test(r.raw)) return r;
  if(d.forms.some(f=>Math.abs(+f[2]-r.strength)<0.01)) return r; if(/(?:ครั้งละ\s*)?\d+(?:\.\d+)?\s*(?:vial|amp|ขวด|เม็ด|tab|cap)/i.test(r.raw)) return r;
  r.doseVal=r.strength; r.doseUnit='mg'; r.strength=null; r.form=null; r.issues=(r.issues||[]).filter(x=>!/สมมุติ 1 หน่วย/.test(x)); r.parsed=true; }catch(e){} return r; })(parseLine);
// คำสั่งเขียนตัวเลขเป็นคำไทย ("ครั้งละ หนึ่งเม็ด", "วันละ สาม ครั้ง") และหมายเหตุเบิกยาใน #...# ("#เบิกยา 10 tab#") ไม่ใช่ขนาดต่อครั้ง
const TH_NUM={'หนึ่ง':1,'สอง':2,'สาม':3,'สี่':4,'ห้า':5,'หก':6};
parseLine=(orig=>function(line){ if(typeof line==='string'){ line=line.replace(/#[^#\n]{0,40}#/g,' ').replace(/(ครั้งละ|วันละ|ทุก)\s*(หนึ่ง|สอง|สาม|สี่|ห้า|หก)(?=\s*(?:เม็ด|แคปซูล|ซอง|ช้อน|ครั้ง|ชั่วโมง|ชม|หยด|ml|cc|$|\s))/g,(m,a,b)=>a+' '+TH_NUM[b]+' '); arguments[0]=line; }
  return orig.apply(this,arguments); })(parseLine);
// ยาที่มีประจุ 2+/3+ (Fe, Ca, Zn, Mg, Al, antacid) + DTG / quinolone → เสนอช่วงเวลากินที่ใช้ได้จริง (DTG: กินก่อน cation ≥2 ชม. หรือหลัง ≥6 ชม.)
function sigHours(raw){ const s=String(raw||''), H=new Set(); let m; const re=/(?:เวลา\.*\s*)?(\d{1,2})(?:[.:](\d{2}))?\s*(?:\.?\s*น\.|นาฬิกา|โมง)/g;
  while((m=re.exec(s))){ let h=+m[1]; if(/โมงเย็น|ทุ่ม/.test(s.slice(m.index,m.index+15))&&h<12) h+=12; if(h>=0&&h<=24) H.add(h%24); }
  (s.match(/\b(\d{1,2})[.:]00\b/g)||[]).forEach(x=>{ const h=+x.split(/[.:]/)[0]; if(h<=24) H.add(h%24); });
  if(!H.size){ if(/ก่อนนอน|hs\b/i.test(s)) H.add(21); if(/เช้า|ac\s*เช้า|morning/i.test(s)) H.add(8); }
  return [...H].sort((a,b)=>a-b); }
const CATION_RE=/ferrous|ferric|iron|ferro|calcium|caco3|calcium\s*carb|zinc|magnesium|mgo|mag\.?\s*oxide|antacid|alum|al\(oh\)|simethicone.*alum|sucralfate|sevelamer|lanthanum|multivit|mtv|obimin|prenatal/i;
evaluate=(orig=>function(row,pt,rows){ const r=orig(row,pt,rows); try{ if(!r||!r.items||!CATION_RE.test(row.raw||'')) return r; const R=rows||[];
  const dtg=R.filter(x=>x!==row&&typeof arvOf==='function'&&arvOf(x).includes('DTG')), q=R.filter(x=>x!==row&&/floxacin|ciproflox|levoflox|moxiflox|ofloxacin|norflox/i.test(x.raw));
  if(!dtg.length&&!q.length) return r; const add=(l,t)=>{ if(!r.items.some(i=>i.txt===t)) r.items.push({lvl:l,txt:t}); };
  const fh=h=>String(((h%24)+24)%24).padStart(2,'0')+'.00';
  if(dtg.length){ const T=[...new Set(dtg.flatMap(x=>sigHours(x.raw)))].sort((a,b)=>a-b);
    if(T.length){ const win=[]; T.forEach((t,i)=>{ const nx=i<T.length-1?T[i+1]:T[0]+24, a=t+6, b=nx-2; if(b>=a) win.push([a,b]); });
      const wk=win.filter(([a,b])=>{ const A=a%24; return A>=6&&A<=21; });
      add('warn',`จัดเวลา: DTG กินเวลา ${T.map(fh).join(' และ ')} น. → ${row.raw.match(/ferr|iron/i)?'ธาตุเหล็ก':'ยานี้'}ต้องกินหลัง DTG ≥6 ชม. และก่อน DTG มื้อถัดไป ≥2 ชม. = ช่วงที่ใช้ได้ ${win.length?win.map(([a,b])=>fh(a)+'–'+fh(b)).join(' / '):'ไม่มี'} น.${wk.length?` → แนะนำเปลี่ยนเป็นวันละครั้ง เวลา ${fh(wk[0][0])} น. (หลังอาหารกลางวัน)`:''}${row.F>1&&wk.length<row.F?` · คำสั่งวันละ ${row.F} ครั้งจัดเวลาไม่ได้ทุกมื้อ`:''} · หรือกิน DTG พร้อม${row.raw.match(/ferr|iron/i)?'ธาตุเหล็ก':'ยานี้'}และอาหารมื้อเดียวกัน (ฉลาก DTG อนุญาตเมื่อกินพร้อมอาหาร)`); } }
  if(q.length){ const qh=[...new Set(q.flatMap(x=>sigHours(x.raw)))]; add('info',`Quinolone (${q.map(x=>(x.raw.match(/\w*floxacin|levo-?flox-?acin/i)||['quinolone'])[0]).join(', ')}) + ประจุบวก — กิน quinolone ก่อน ≥2 ชม. หรือหลัง ≥6 ชม.${qh.length?` (quinolone เวลา ~${qh.map(fh).join('/')} น.)`:''}`); }
 }catch(e){} return r; })(evaluate);
// Azithromycin เด็ก: ตรวจ "ขนาดรวมต่อคอร์ส" จากจำนวนวัน (x N วัน / 7-11/12) — คอร์สมาตรฐานรวม 30 mg/kg (10 mg/kg × 3 วัน หรือ 10 → 5 mg/kg × 4 วัน) · คออักเสบ GAS 12 mg/kg × 5 วัน (60 mg/kg)
evaluate=(orig=>function(row,pt,rows){ const r=orig(row,pt,rows); try{ if(!r||!r.items||!/azithro|zithromax|zmax/i.test(row.raw||'')) return r; const bw=pt&&+pt.bw, age=pt&&pt.age; if(!bw||!(age<18||bw<40)) return r;
  const raw=String(row.raw), days=typeof ivigDays==='function'?ivigDays(raw):((raw.match(/[x×]\s*(\d+)\s*วัน/)||[])[1]|0)||null; if(!days) return r;
  const sm=raw.match(/(\d+)\s*mg\s*\/\s*(\d+(?:\.\d+)?)\s*ml/i), conc=sm?+sm[1]/+sm[2]:null, ml=(raw.match(/ครั้งละ\s*([\d.]+)\s*(?:ซีซี|cc|ml|มล)/i)||[])[1];
  const mgDose=row.doseUnit==='mg'?+row.doseVal:(ml&&conc?+ml*conc:null), F=row.F||1; if(!mgDose) return r;
  const perDay=mgDose*F, tot=perDay*days, tk=tot/bw, f=x=>fmtN(Math.round(x*10)/10), gas=/pharyng|tonsil|คออักเสบ|ทอนซิล|strep/i.test(raw+' '+(rows||[]).map(x=>x.raw).join(' '));
  const lim=gas?60:30, lv=tk>lim*1.1?'warn':'ok';
  if(r.items.some(i=>/ขนาดรวมต่อคอร์ส/.test(i.txt))) return r;
  r.items.push({lvl:lv,txt:`ขนาดรวมต่อคอร์ส: ${f(perDay)} mg/วัน × ${days} วัน = ${f(tot)} mg = ${f(tk)} mg/kg — ${gas?'คออักเสบจาก GAS: 12 mg/kg × 5 วัน (รวม 60 mg/kg)':'มาตรฐานรวม 30 mg/kg/คอร์ส: 10 mg/kg × 3 วัน หรือ 10 mg/kg วันแรก แล้ว 5 mg/kg วันที่ 2–5'}${lv==='warn'?` · เกิน → ถ้าไม่ใช่คออักเสบ GAS ให้ ${f(10*bw)} mg (วันแรก) แล้ว ${f(5*bw)} mg วันที่ 2–5 หรือ ${f(10*bw)} mg × 3 วัน`:''}`});
  if(lv==='warn'&&r.status!=='flag') r.status='warn'; }catch(e){} return r; })(evaluate);
