/* ---------- KCl ชนิดกิน (elixir 1 mEq/ml · เม็ด) — ไม่ใช่ HAD ฉีด ----------
   ผู้ใหญ่: ครั้งละ ≤40 mEq (ระคายทางเดินอาหาร) · ทดแทน 40–100 mEq/วัน แบ่งให้ · เด็ก: ≤1 mEq/kg/ครั้ง (max 20) · 1–2 mEq/kg/วัน (ชดเชย) */
const KPO_RE=/elixir|syr|sol(?:ution)?\b|oral|รับประทาน|\bpo\b|กิน|tab|เม็ด|durule|slow-?k/i;
evaluate=(orig=>function(row,pt,rows){
  const r=orig(row,pt,rows); if(row.drugId!=='kcl') return r;
  const nm=((masterOf(row)||[])[1]||'')+' '+row.raw; if(!KPO_RE.test(nm)||/inj|amp|vial|\biv\b|drip|ivdrip|dnss|d5s|nss|nacl|d5w|ml\/h|cc\/h/i.test(row.raw.replace(/elixir.*?\(.*?ml\)/i,''))) return r;
  r.drug=Object.assign({},r.drug,{name:'Potassium chloride ชนิดกิน (elixir 1 mEq/ml)'}); r.hadOut=null;
  r.items=r.items.filter(i=>!/^HAD/.test(i.txt));
  const raw=row.raw, mlM=raw.match(/(?:ครั้งละ)?\s*(\d+(?:\.\d+)?)\s*(?:ซีซี|cc|ml|มล)/i), tabM=raw.match(/ครั้งละ\s*(\d+(?:\.\d+)?)\s*เม็ด/), meqM=raw.match(/(\d+(?:\.\d+)?)\s*meq(?!\s*\/\s*ml)/i);
  const isTab=/tab|เม็ด|durule|slow/i.test(nm)&&!/elixir|syr|sol/i.test(nm);
  const perTab=+((nm.match(/(\d+(?:\.\d+)?)\s*mEq/i)||[])[1]||0)||(/(600|750)\s*mg/i.test(nm)?(+RegExp.$1/74.55):0);
  let dose=null, how='';
  if(!isTab&&mlM&&!/meq\s*\/\s*ml.*?\(\s*\d/.test(raw.slice(0,0))){ const ml=+raw.replace(/\(\s*\d+\s*ml\s*\)/i,'').match(/(\d+(?:\.\d+)?)\s*(?:ซีซี|cc|ml|มล)/i)?.[1]; if(ml>0){ dose=ml*1; how=`${fmtN(ml)} ml × 1 mEq/ml = ${fmtN(dose)} mEq`; } }
  if(dose==null&&tabM&&perTab){ dose=+tabM[1]*perTab; how=`${tabM[1]} เม็ด × ${fmtN(Math.round(perTab*10)/10)} mEq = ${fmtN(Math.round(dose*10)/10)} mEq`; }
  if(dose==null&&meqM){ dose=+meqM[1]; how=`${fmtN(dose)} mEq`; }
  const nDose=+((raw.match(/[x×]\s*(\d+)\s*(?:dose|ครั้ง|มื้อ)/i)||[])[1]||0), F=+((raw.match(/วันละ\s*(\d+)\s*ครั้ง/)||[])[1]||0), q=+((raw.match(/ทุก\s*(\d+)\s*(?:ชั่วโมง|ชม|hr?)/i)||[])[1]||0);
  const kg=+pt.bw||0, child=+pt.age>0&&+pt.age<15, add=(l,t)=>r.items.push({lvl:l,txt:t}), K=pt.lab&&pt.lab.k!=null?+pt.lab.k:(+$('k').value||null);
  if(dose==null){ add('warn','KCl ชนิดกิน: อ่านขนาด mEq ไม่ได้ — ตรวจเอง'); }
  else {
    const total=nDose?dose*nDose:F?dose*F:q&&!nDose?dose*Math.floor(24/q):null;
    const totTxt=nDose?`× ${nDose} ครั้ง = ${fmtN(total)} mEq${q?` ใน ${q*(nDose-1)} ชม.`:''}`:total!=null?`ต่อวัน = ${fmtN(total)} mEq`:'';
    const capDose=child?Math.min(kg?kg*1:20,20):40;
    const lines=[`KCl ชนิดกิน: ${how}/ครั้ง${kg?` (${fmtN(Math.round(dose/kg*100)/100)} mEq/kg)`:''}${totTxt?' · '+totTxt:''}${total!=null&&kg?` (${fmtN(Math.round(total/kg*10)/10)} mEq/kg)`:''}`];
    let lvl='ok';
    if(dose>capDose*1.02){ lvl='warn'; lines.push(`① ขนาดต่อครั้งเกิน ${fmtN(capDose)} mEq${child?' (1 mEq/kg, max 20)':''} — ระคายเคืองทางเดินอาหาร แบ่งให้ถี่ขึ้นแทน`); }
    else lines.push(`✓ ขนาดต่อครั้ง ≤ ${fmtN(capDose)} mEq${child?' (1 mEq/kg/ครั้ง)':''}`);
    if(total!=null){ const capT=child?(kg?kg*2:40):100; if(total>capT*1.05&&!nDose){ lvl='warn'; lines.push(`② ต่อวันเกิน ${fmtN(capT)} mEq${child?' (2 mEq/kg/วัน)':''} — ยืนยันระดับ K และการทำงานของไต`); } }
    if(K!=null){ const est=K<3?'K <3: ขาดประมาณ 200–400 mEq (ผู้ใหญ่) — ทดแทนเป็นรอบ ๆ แล้วเจาะซ้ำ':'K 3–3.5: ขาดประมาณ 100–200 mEq'; lines.push(`K ${K} · ${est} · โดยประมาณ ทุก 10 mEq เพิ่ม K ≈ 0.1 mEq/L`); }
    lines.push('→ ผสมน้ำหรือน้ำผลไม้อย่างน้อย 90–120 ml ต่อ 15 ml ยา · กินหลังอาหาร · เจาะ K ซ้ำหลังให้ครบ · ตรวจ Mg (Mg ต่ำทำให้แก้ K ไม่ขึ้น)');
    add(lvl,lines.join('\n'));
  }
  const cr=+pt.crcl||0; if(cr&&cr<30) add('warn',`KCl: CrCl ${fmtN(Math.round(cr))} ml/min (<30) — เสี่ยง K สูง ลดขนาดและเจาะ K ถี่ขึ้น`);
  r.status=r.items.some(i=>i.lvl==='flag')?'flag':r.items.some(i=>i.lvl==='warn')?'warn':'ok';
  return r; })(evaluate);
