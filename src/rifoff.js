/* ---------- หลังหยุด Rifampicin: de-induction ~2 สัปดาห์ (CYP3A4) · CYP2C9 ช้ากว่า (4–6 สัปดาห์) ----------
   Warfarin: ลดขนาดทันที 15–25% · INR สัปดาห์ละ 1–2 ครั้ง ช่วง 1–2 สัปดาห์แรก · ลดอีก 15–25% ตาม INR · ติดตามต่อ 4–6 สัปดาห์
   ที่มา: Yang CS, Boswell R, Bungard TJ. Eur J Clin Pharmacol 2021;77(3):341-348 · HIV Drug Interactions (Univ. of Liverpool) · US DHHS ARV Guidelines */
const SRC_RIFOFF='Yang CS et al. Eur J Clin Pharmacol 2021;77:341-8 (rifampin–warfarin offset) · Liverpool HIV DDI · US DHHS';
function rifStopDate(rows){
  const src=((($('paste')||{}).value)||'')+' '+rows.map(r=>r.raw).join(' ');
  if(!RIF_STOP.test(src)) return null;
  const m=src.match(/(?:last\s*dose|หยุด|off|stop(?:ped)?)\s*(?:of\s*)?(?:rifampi\w*|rifam\w*|\brif\b|[IH]RZE?|[IH]R|R)\s*(?:เมื่อ|วันที่|on|date)?\s*:?\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{2,4})/i)
        ||src.match(/(?:rifampi\w*|rifam\w*)\s*(?:last\s*dose|หยุด|off)\s*(?:เมื่อ|วันที่|on)?\s*:?\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{2,4})/i);
  if(!m) return {d:null};
  let y=+m[3]; if(y<100) y+=2500; if(y>2400) y-=543; return {d:new Date(y,+m[2]-1,+m[1])}; }
evaluate=(orig=>function(row,pt,rows){
  const r=orig(row,pt,rows);
  if(row.drugId!=='warfarin') return r;
  const st=rifStopDate(rows); if(!st) return r;
  const active=rows.some(x=>x!==row&&RE_RIF.test(x.raw+' '+((masterOf(x)||[])[1]||''))&&!RIF_STOP.test(x.raw));
  if(active) return r;
  const th=d=>`${d.getDate()}/${d.getMonth()+1}/${String(d.getFullYear()+543).slice(-2)}`, add=n=>st.d?th(new Date(st.d.getTime()+n*864e5)):null;
  const when=st.d?` (หยุด ${th(st.d)})`:'';
  r.items.push({lvl:'warn',txt:`Warfarin หลังหยุด Rifampicin${when}: enzyme ยังถูกกระตุ้นต่อ ~2 สัปดาห์ และ CYP2C9 กลับสู่ปกติช้ากว่า → ระดับ warfarin/INR จะค่อย ๆ สูงขึ้น เสี่ยงเลือดออก · แนะนำ ① ลดขนาด warfarin 15–25% ทันที ② ตรวจ INR สัปดาห์ละ 1–2 ครั้งใน 1–2 สัปดาห์แรก${st.d?` (ถึง ${add(14)})`:''} ③ ลดอีก 15–25% ตาม INR ④ ติดตาม INR ต่อเนื่อง 4–6 สัปดาห์${st.d?` (ถึง ${add(42)})`:''} ห้ามหยุดติดตามหลัง 2 สัปดาห์ · แนะนำผู้ป่วยสังเกตจุดเลือดออก เลือดออกตามไรฟัน จ้ำเลือด และมาตามนัด — ${SRC_RIFOFF}`});
  if(r.status==='ok') r.status='warn';
  return r; })(evaluate);
