/* ---------- วัคซีนป้องกันโรคพิษสุนัขบ้า + RIG (แนวทางกรมควบคุมโรค / WHO 2018) ----------
   PEP: IM 1-1-1-1-1 (D0,3,7,14,28) · Modified TRC-ID 2-2-2-0-2 (D0,3,7,28)
   Re-exposure: เข็มสุดท้าย ≤6 เดือน → D0 IM 1 เข็ม หรือ ID 1 จุด · >6 เดือน → D0,3 (IM 1 เข็ม/ID 1 จุด) หรือ ID 4 จุด D0
   PrEP: IM D0,7 · ID 2 จุด D0, 7 หรือ 21
   ระดับ 3: วัคซีน + RIG วันแรก ฉีดเฉพาะรอบแผล ERIG 40 IU/kg · HRIG 20 IU/kg */
const SRC_RAB='แนวทางเวชปฏิบัติโรคพิษสุนัขบ้า กรมควบคุมโรค · WHO position paper 2018 (โปสเตอร์ post/re/pre-exposure vaccination)';
const RAB_SCH={
 pepim:{t:'PEP — IM 1-1-1-1-1',d:[0,3,7,14,28],dose:'IM 1 เข็ม (1 ขวดเต็ม) ต้นแขน (deltoid) · เด็กเล็กที่ต้นขาด้านหน้า ห้ามฉีดสะโพก'},
 pepid:{t:'PEP — Modified TRC-ID 2-2-2-0-2',d:[0,3,7,28],dose:'ID 0.1 ml × 2 จุด (ต้นแขน 2 ข้าง)'},
 re6:{t:'Re-exposure — เข็มสุดท้าย ≤6 เดือน',d:[0],dose:'IM 1 เข็ม หรือ ID 0.1 ml 1 จุด · ไม่ต้องให้ RIG · ต้องเคยได้ ≥3 เข็ม และภูมิคุ้มกันปกติ'},
 re6p:{t:'Re-exposure — เข็มสุดท้าย >6 เดือน (กี่ปีก็ได้)',d:[0,3],dose:'IM 1 เข็ม หรือ ID 0.1 ml 1 จุด (หรือ ID 0.1 ml × 4 จุด ครั้งเดียววันที่ 0) · ไม่ต้องให้ RIG'},
 prepim:{t:'PrEP — IM',d:[0,7],dose:'IM 1 เข็ม'},
 prepid:{t:'PrEP — ID',d:[0,7],dose:'ID 0.1 ml × 2 จุด (เข็มที่ 2 วันที่ 7 หรือ 21)'}};
function rabDate(s){ const m=String(s||'').match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if(!m) return null; let y=+m[3]; if(y<100) y+=2500; if(y>2400) y-=543; return new Date(y,+m[2]-1,+m[1]); }
function rabCalc(){
  const o=$('rabOut'); if(!o) return; const kg=+$('rabKg').value||0, sch=RAB_SCH[$('rabSch').value], d0=rabDate($('rabD0').value);
  const th=d=>`${['อา','จ','อ','พ','พฤ','ศ','ส'][d.getDay()]} ${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()+543}`;
  let h=`<b>${sch.t}</b> — ${sch.dose}<table class="ctbl"><tr><th>เข็ม</th><th>วันที่</th>${d0?'<th>นัด</th>':''}</tr>${sch.d.map((x,i)=>`<tr><td>${i+1}</td><td>Day ${x}</td>${d0?`<td>${th(new Date(d0.getTime()+x*864e5))}</td>`:''}</tr>`).join('')}</table>`;
  if(kg>0&&/^pep/.test($('rabSch').value)){ const e=40*kg, hr=20*kg;
    h+=`<p><b>RIG (เฉพาะสัมผัสระดับ 3 · ให้วันที่ 0 พร้อมวัคซีนเข็มแรก หรือภายใน 7 วันหลังเข็มแรก)</b></p><ul>
     <li>ERIG 40 IU/kg × ${fmtN(kg)} kg = <b>${fmtN(e)} IU</b> = ${fmtN(Math.round(e/200*10)/10)} ml (ที่ 200 IU/ml) ≈ ${Math.ceil(e/1000-1e-9)} ขวด (1,000 IU/5 ml)</li>
     <li>HRIG 20 IU/kg × ${fmtN(kg)} kg = <b>${fmtN(hr)} IU</b> = ${fmtN(Math.round(hr/150*10)/10)} ml (ที่ 150 IU/ml) ≈ ${Math.ceil(hr/300-1e-9)} ขวด (300 IU/2 ml)</li></ul>
     <p class="hint">ตรวจความแรงบนฉลากขวดที่จ่ายจริง · ฉีด RIG รอบแผลให้มากที่สุด ไม่ต้องฉีดส่วนที่เหลือเข้ากล้าม · แผลหลายแห่ง/ปริมาณไม่พอ เจือจางด้วย NSS ให้พอฉีดทุกแผล · ไม่ฉีด RIG กับวัคซีนตำแหน่งเดียวกัน</p>`; }
  o.innerHTML=h; }
REF.unshift({id:'rabies',t:'วัคซีนป้องกันโรคพิษสุนัขบ้า + RIG (Post / Re / Pre-exposure)',src:SRC_RAB,h:`
 <div class="rabcalc" style="border:1px solid var(--line);border-radius:10px;padding:10px;margin-bottom:10px">
  <b>คำนวณนัด + RIG</b>
  <div style="display:flex;flex-wrap:wrap;gap:8px;margin:6px 0">
   <label class="f">สูตร<select id="rabSch" onchange="rabCalc()">${Object.entries(RAB_SCH).map(([k,v])=>`<option value="${k}">${v.t}</option>`).join('')}</select></label>
   <label class="f">วันที่ 0 (dd/mm/yyyy พ.ศ.)<input id="rabD0" placeholder="เช่น 12/12/2569" oninput="rabCalc()"></label>
   <label class="f">น้ำหนัก (kg)<input id="rabKg" type="number" step="any" inputmode="decimal" oninput="rabCalc()"></label>
  </div><div id="rabOut"></div></div>
 <h3>หลังสัมผัสโรค (Post-exposure) — ผู้ไม่เคยได้รับวัคซีนครบชุด</h3>
 <table class="ctbl"><tr><th>สูตร</th><th>Day 0</th><th>3</th><th>7</th><th>14</th><th>28</th></tr>
 <tr><td><b>IM 1-1-1-1-1</b></td><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td></tr>
 <tr><td><b>Modified TRC-ID 2-2-2-0-2</b> (0.1 ml/จุด)</td><td>2 จุด</td><td>2 จุด</td><td>2 จุด</td><td>—</td><td>2 จุด</td></tr></table>
 <ul><li><b>IM 1 เข็ม = 1 dose เต็มขวดตามที่ผู้ผลิตกำหนด</b> มีเท่าไรฉีดหมด: CPRV/PVRV (เช่น SPEEDA ของ รพ.) <b>0.5 ml</b> · PCECV/HDCV <b>1.0 ml</b> — ไม่ต้องปรับให้เท่ากันทุกยี่ห้อ · โปสเตอร์ที่เขียน 1.0 ml หมายถึงวัคซีนชนิด 1 ml</li>
 <li><b>ID 0.1 ml ต่อจุด</b> ทุกยี่ห้อ · จำนวนจุดตามสูตร</li>
 <li>ปริมาตร ≠ ความแรง: วัคซีนมาตรฐาน WHO สำหรับ IM มี potency ≥ 2.5 IU/dose · <b>ไม่ลดขนาดตามอายุหรือน้ำหนัก</b> (เด็กได้เท่าผู้ใหญ่) · ใช้ยี่ห้อใดก็ได้ สำคัญที่ฉีดถูกวิธีและครบ</li>
 <li>ฉีด IM ที่ต้นแขน (deltoid) · เด็กเล็กที่ต้นขาด้านหน้า · ห้ามฉีดสะโพก</li>
 <li>เลื่อนนัดได้เล็กน้อยแต่ให้นับเข็มต่อไปตามระยะห่างเดิม ไม่ต้องเริ่มใหม่</li></ul>
 <h3>สัมผัสโรคระดับ 3 → วัคซีน + RIG ทันทีในวันแรก</h3>
 <ul><li>ระดับ 3: ถูกกัด/ข่วนมีเลือดออกชัดเจน · น้ำลายโดนเยื่อบุหรือแผลเปิด · สัมผัสค้างคาว</li>
 <li>ฉีด RIG เฉพาะบริเวณแผล: <b>ERIG 40 IU/kg</b> · <b>HRIG 20 IU/kg</b> (ใช้เครื่องคำนวณด้านบน)</li>
 <li>ไม่ให้ RIG ในผู้ที่เคยได้วัคซีนครบชุดมาก่อน</li></ul>
 <h3>ผู้เคยได้รับวัคซีนครบชุดมาก่อน (Re-exposure)</h3>
 <table class="ctbl"><tr><th>เข็มสุดท้ายห่างจากวันสัมผัส</th><th>การฉีดกระตุ้น</th></tr>
 <tr><td>≤ 6 เดือน</td><td>Day 0 ครั้งเดียว: IM 1 เข็ม หรือ ID 0.1 ml 1 จุด</td></tr>
 <tr><td>&gt; 6 เดือน</td><td>Day 0 และ 3: IM 1 เข็ม หรือ ID 0.1 ml 1 จุด · <b>หรือ</b> ID 0.1 ml 4 จุด ครั้งเดียวในวันที่ 0</td></tr></table>
 <ul><li><b>เข้าเกณฑ์ฉีดกระตุ้น</b> (booster regimen): ① เคยได้วัคซีนชนิดเพาะเลี้ยงเซลล์ (CCEEVs) ② ได้ PrEP ครบชุด หรือ ③ ได้ PEP ครบชุด<b>หรืออย่างน้อย 3 เข็ม</b> · ได้ไม่ถึง 3 เข็มหรือไม่มีหลักฐาน → ถือว่า<b>ไม่เคยได้</b> ฉีดชุดเต็ม (+ RIG ถ้าระดับ 3)</li>
 <li><b>ไม่ต้องให้ RIG</b> แม้สัมผัสระดับ 3 (มีภูมิความจำแล้ว · RIG อาจกดการกระตุ้นภูมิ)</li>
 <li><b>ภูมิคุ้มกันบกพร่อง</b> (HIV CD4 ต่ำ, เคมีบำบัด, ยากดภูมิขนาดสูง) → รักษา<b>เหมือนไม่เคยได้วัคซีน</b>: ชุดเต็ม + RIG ถ้าระดับ 3</li>
 <li>ใช้วัคซีนต่างยี่ห้อได้ · ทุกรายต้องล้างแผลด้วยน้ำและสบู่ 15 นาที แล้วใส่ยาฆ่าเชื้อ</li>
 <li>ผู้ได้ PrEP: คนทั่วไป<b>ไม่ต้องกระตุ้นตามรอบ</b> (กระตุ้นเมื่อสัมผัสโรค) · กลุ่มเสี่ยงสูง (ห้องแล็บเชื้อพิษสุนัขบ้า สัตวแพทย์) ตรวจระดับภูมิเป็นระยะ ต่ำกว่า 0.5 IU/ml ฉีดกระตุ้น 1 ครั้ง</li></ul>
 <h3>ป้องกันล่วงหน้า (Pre-exposure)</h3>
 <table class="ctbl"><tr><th>วิธี</th><th>นัด</th><th>ขนาด</th></tr>
 <tr><td>IM</td><td>Day 0, 7</td><td>1 เข็มต่อครั้ง (1 จุด)</td></tr>
 <tr><td>ID</td><td>Day 0, 7 หรือ 21</td><td>0.1 ml × 2 จุดต่อครั้ง</td></tr></table>
 <h3>บาดทะยัก (ใช้คู่กับแผลสัตว์กัด)</h3>
 <table class="ctbl"><tr><th>ประวัติวัคซีนบาดทะยัก</th><th>แผลสะอาด แผลเล็ก</th><th>แผลอื่น ๆ (สัตว์กัด แผลสกปรก)</th></tr>
 <tr><td>ไม่ทราบ หรือได้ไม่ถึง 3 เข็ม</td><td>Td ให้ครบชุด</td><td>Td ให้ครบชุด <b>+ TIG</b></td></tr>
 <tr><td>ครบ 3 เข็ม</td><td>Td ถ้าเข็มสุดท้าย &gt;10 ปี</td><td>Td ถ้าเข็มสุดท้าย &gt;5 ปี</td></tr></table>
 <p class="hint">เกณฑ์ฉีดกระตุ้นและขนาด IM/ID ตรงกับโปสเตอร์ ID/IM administration (WHO) · ส่วนภูมิคุ้มกันบกพร่อง/บาดทะยัก สรุปจากความรู้ทั่วไป (WHO 2018) — ตรวจกับแนวทางเวชปฏิบัติโรคพิษสุนัขบ้า กรมควบคุมโรค ฉบับเต็มก่อนใช้เป็นแนวทางห้องยา</p>`});
setTimeout(()=>{ if(typeof renderRef==='function'&&$('refOut')) renderRef(); },0);
document.addEventListener('toggle',e=>{ if(e.target&&e.target.querySelector&&e.target.querySelector('#rabOut')) rabCalc(); },true);

/* หน้าแรก: ERIG/HRIG — ตรวจ IU/kg */
evaluate=(orig=>function(row,pt,rows){
  const r=orig(row,pt,rows); const mm=masterOf(row), nm=(mm?mm[1]+' '+mm[2]:'')+' '+row.raw;
  if(!/\bERIG\b|\bHRIG\b|ANTIRABIES|VINRAB/i.test(nm)||/SKIN\s*TEST/i.test(nm)) return r;
  const isH=/HRIG|HUMAN/i.test(nm), per=isH?20:40, conc=isH?150:200, kg=+pt.bw||0;
  const sr=row.raw.replace(/\([^)]*\)/g,' ');
  r.items=r.items.filter(i=>!/ยังไม่มีกฎในฐาน/.test(i.txt)); if(r.status==='warn'&&!r.items.some(i=>i.lvl==='warn'||i.lvl==='flag')) r.status='none';
  const iu=sr.match(/(\d[\d,]*(?:\.\d+)?)\s*(?:IU|U|unit|ยูนิต)\b/i), ml=sr.match(/(\d+(?:\.\d+)?)\s*(?:ml|cc)\b/i);
  const IU=iu?+iu[1].replace(/,/g,''):ml?+ml[1]*conc:null;
  const add=(l,t)=>r.items.push({lvl:l,txt:t});
  if(!kg) add('warn',`${isH?'HRIG':'ERIG'} ${per} IU/kg — ไม่มีน้ำหนักผู้ป่วย คำนวณไม่ได้`);
  else if(IU==null) add('info',`${isH?'HRIG':'ERIG'} ขนาดที่ควรได้ ${per} IU/kg × ${fmtN(kg)} kg = ${fmtN(per*kg)} IU (${fmtN(Math.round(per*kg/conc*10)/10)} ml ที่ ${conc} IU/ml)`);
  else { const k=IU/kg, ok=Math.abs(k-per)/per<=0.1;
    add(ok?'ok':k>per?'flag':'warn',`${isH?'HRIG':'ERIG'} ${fmtN(IU)} IU${!iu?` (${ml[1]} ml × ${conc} IU/ml)`:''} ÷ ${fmtN(kg)} kg = ${fmtN(Math.round(k*10)/10)} IU/kg → ${ok?'✓ เหมาะสม':'✗ ไม่เหมาะสม'} (มาตรฐาน ${per} IU/kg = ${fmtN(per*kg)} IU${k>per?' · RIG เกินขนาดอาจกดการสร้างภูมิจากวัคซีน':''})`); }
  add('info','RIG: ฉีดรอบแผลให้มากที่สุด ไม่ต้องฉีดส่วนที่เหลือเข้ากล้าม · ให้วันที่ 0 พร้อมวัคซีน (ไม่เกิน 7 วันหลังเข็มแรก) · ไม่ให้ในผู้เคยได้วัคซีนครบชุด — ตารางวัคซีน: คู่มือย่อ › วัคซีนพิษสุนัขบ้า');
  r.status=r.items.some(i=>i.lvl==='flag')?'flag':r.items.some(i=>i.lvl==='warn')?'warn':'ok';
  return r; })(evaluate);
