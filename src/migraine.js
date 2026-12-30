/* ===== migraine.js — ไมเกรน: ตรวจใบสั่งยา + การ์ดความรู้ (สรุปเอง)
 แหล่ง: ICHD-3 (IHS 2018) · AAN/AHS migraine prevention guideline update (31 ส.ค. 2026) · ฉลากยา triptan/ergotamine · บทความทบทวน (Ashina 2021, Ferrari 2022, Ayata 2026) */
const SRC_MIG='ICHD-3 (IHS 2018) · IHS acute/preventive recommendations 2024–2025 · AHS ED guideline 2025 · AAN/AHS Prevention Guideline 2026 · ฉลากยา';
const MG_TRIP=/sumatrip|imigran|eletrip|relpax|rizatrip|maxalt|zolmitrip|zomig|naratrip|almotrip|frovatrip/i;
const MG_ERGOT=/ergotamin|cafergot|avamigran|tofago|dihydroergot|\bdhe\b|methylergo|methergin/i;
const MG_3A4=/clarithro|erythromy|itracon|ketocon|voricon|posacon|ritonavir|lopinavir|cobicist|nelfinavir|atazanavir|darunavir/i;
const MG_SERO=/fluoxet|sertral|parox|escitalo|citalo|fluvox|venlafax|desvenla|duloxet|tramadol|linezolid|moclobem|selegil|rasagil/i;
const MG_MAOI=/moclobem|selegil|rasagil|phenelz|tranylcyp|linezolid/i;
const mgTxt=r=>(r.raw+' '+((typeof masterOf==='function'&&masterOf(r)||[])[1]||'')).replace(/(\w)-(?=\w)/g,'$1');
function mgDay(r){ const t=mgTxt(r); const mg=(t.match(/(\d+(?:\.\d+)?)\s*mg(?![^\s]*\/\s*ml)/i)||[])[1]; const n=(t.match(/(?:ครั้งละ|^|\s)(\d+(?:\.\d+)?)\s*(?:เม็ด|tab)/i)||[])[1]; const f=r.F||1; return {mg:mg?+mg:null,n:n?+n:1,f}; }
function mgChk(row,rows,pt,add){ const t=mgTxt(row), oth=(rows||[]).filter(r=>r!==row), ot=oth.map(mgTxt), nm=r=>((typeof masterOf==='function'&&masterOf(r)||[])[1]||r.raw).replace(/\s+\d.*$/,'').slice(0,30);
  const trip=MG_TRIP.test(t), erg=MG_ERGOT.test(t)&&!/methylergo|methergin/i.test(t);
  if(!trip&&!erg&&!/flunariz|sibelium|topiram|topamax|erenumab|aimovig|fremanez|ajovy|galcanez|emgality|eptinez|atogep|rimegep|ubrogep|lasmid/i.test(t)) return false;
  if(erg){ const c=oth.filter(r=>MG_3A4.test(mgTxt(r))); if(c.length) add('flag',`Ergotamine + strong CYP3A4 inhibitor (${c.map(r=>esc(nm(r))).join(', ')}) — ห้ามใช้ร่วม: เสี่ยง ergotism (หลอดเลือดหดตัวรุนแรง แขนขาขาดเลือด)`);
    const tr=oth.filter(r=>MG_TRIP.test(mgTxt(r))); if(tr.length) add('flag',`Ergotamine + triptan (${tr.map(r=>esc(nm(r))).join(', ')}) — ห้ามใช้ภายใน 24 ชม. ของกันและกัน`);
    add('info','Ergotamine (Cafergot = ergotamine 1 mg + caffeine 100 mg): 2 เม็ดเมื่อเริ่มปวด แล้ว 1 เม็ดทุก 30 นาที ไม่เกิน 6 เม็ด/ครั้ง · 10 เม็ด/สัปดาห์ · ห้ามใน: ตั้งครรภ์/ให้นม, โรคหัวใจขาดเลือด, หลอดเลือดส่วนปลาย, ความดันสูงคุมไม่ได้, ตับ/ไตวาย, sepsis · ใช้ ≥10 วัน/เดือน เสี่ยงปวดศีรษะจากยา (MOH) — ยากลุ่มนี้เป็นทางเลือกท้ายๆ');
    if(pt.preg) add('flag','Ergotamine: ห้ามใช้ในหญิงตั้งครรภ์/ให้นมบุตร'); }
  if(trip){ const d=mgDay(row), isS=/sumatrip|imigran/i.test(t), isR=/rizatrip|maxalt/i.test(t), isE=/eletrip|relpax/i.test(t);
    const day=d.mg!=null?d.mg*(/mg\s*\/\s*(?:dose|ครั้ง)/i.test(t)?1:1)*(d.n||1)*(d.f||1):null;
    const mx=isS?200:isR?30:isE?80:null; if(day!=null&&mx&&day>mx) add('warn',`Triptan: ${fmtN(day)} mg/วัน เกินสูงสุด ${mx} mg/วัน`);
    if(isR&&ot.some(x=>/propranol/i.test(x))) add('warn','Rizatriptan + propranolol: ระดับ rizatriptan เพิ่ม ~70% → ใช้ 5 mg/ครั้ง (สูงสุด 15 mg/วัน)');
    const ma=oth.filter(r=>MG_MAOI.test(mgTxt(r))); if(ma.length&&(isS||isR||/zolmitrip|zomig/i.test(t))) add('flag',`Triptan (sumatriptan/rizatriptan/zolmitriptan) + MAOI (${ma.map(r=>esc(nm(r))).join(', ')}) — ห้ามใช้ร่วม (และภายใน 2 สัปดาห์หลังหยุด MAOI)`);
    else { const s=oth.filter(r=>MG_SERO.test(mgTxt(r))); if(s.length) add('info',`Triptan + ${s.map(r=>esc(nm(r))).join(', ')}: มีรายงาน serotonin syndrome แต่พบน้อย — ใช้ร่วมได้ แนะนำอาการ (กระสับกระส่าย สั่น ไข้ เหงื่อออก)`); }
    add('info',`Triptan: ใช้ตอนเริ่มปวด (ไม่ใช่ป้องกัน) · ซ้ำได้หลัง 2 ชม.ถ้าดีขึ้นแล้วกลับมาปวด · ${isS?'sumatriptan 50–100 mg (สูงสุด 200 mg/วัน)':isR?'rizatriptan 10 mg (สูงสุด 30 mg/วัน)':isE?'eletriptan 40 mg (สูงสุด 80 mg/วัน)':''} · ห้ามใน: โรคหัวใจขาดเลือด/stroke/TIA, หลอดเลือดส่วนปลาย, ความดันสูงคุมไม่ได้, hemiplegic/brainstem aura · ใช้ ≥10 วัน/เดือน เสี่ยง MOH`);
    if(+pt.age>=65) add('warn','Triptan ในผู้สูงอายุ ≥65 ปี: ประเมินความเสี่ยงหัวใจและหลอดเลือดก่อนใช้'); }
  if(/flunariz|sibelium/i.test(t)) add('info','Flunarizine (ป้องกันไมเกรน) 5–10 mg ก่อนนอน: ง่วง น้ำหนักขึ้น · ห้ามในผู้มีภาวะซึมเศร้าหรือ parkinsonism · ผู้สูงอายุเสี่ยงอาการ extrapyramidal — หลักฐานต่ำ (AAN/AHS 2026) · ไม่ใช้ระยะยาว เลี่ยงในคนน้ำหนักเกิน · ประเมินผลทุก 2–3 เดือน ถ้าดีขึ้นพิจารณาหยุดหลัง 6 เดือน');
  if(/topiram|topamax/i.test(t)){ add('info','Topiramate (ป้องกันไมเกรน) เริ่ม 25 mg/วัน เพิ่มทีละ 25 mg/สัปดาห์ ถึง 50 mg วันละ 2 ครั้ง: ชาปลายมือเท้า ความคิดช้า เบื่ออาหาร/น้ำหนักลด นิ่วไต ต้อหินมุมปิดเฉียบพลัน · ทำให้พิการแต่กำเนิด — หญิงวัยเจริญพันธุ์ต้องคุมกำเนิด (≥200 mg/วันลดฤทธิ์ยาคุมชนิดฮอร์โมน)'); if(pt.preg) add('warn','Topiramate ในหญิงตั้งครรภ์: เสี่ยงปากแหว่งเพดานโหว่/ทารกตัวเล็ก — หลีกเลี่ยง'); }
  if(/erenumab|aimovig|fremanez|ajovy|galcanez|emgality|eptinez|atogep/i.test(t)) add('info','ยากลุ่ม CGRP (ป้องกันไมเกรน): AAN/AHS 2026 จัดเป็นทางเลือกแรกร่วมกับยาเดิม · ประเมินผลหลัง 3 เดือน · erenumab อาจทำให้ท้องผูก/ความดันสูง');
  return true; }
evaluate=(o=>function(row,pt,rs){ const r=o.apply(this,arguments); try{ const items=[]; if(mgChk(row,rs||rows,pt,(l,t)=>items.push({lvl:l,txt:t}))&&items.length){ const seen=new Set(r.items.map(i=>i.txt)); items.forEach(i=>{ if(!seen.has(i.txt)) r.items.push(i); });
    const LV={info:0,ok:1,warn:2,flag:3}, mx=items.reduce((m,i)=>Math.max(m,LV[i.lvl]),-1); if(mx===3) r.status='flag'; else if(mx===2&&r.status!=='flag') r.status='warn'; } }catch(e){ console.error('mig',e); } return r; })(evaluate);
REF.unshift({id:'migraine',t:'ไมเกรน — วินิจฉัย · สัญญาณอันตราย · ยาระงับปวด · ยาป้องกัน (ใช้ในร้านยาได้)',src:SRC_MIG,h:`
<p><b>ภาพรวม:</b> พบประมาณ 14–15% ของประชากรโลก ผู้หญิงมากกว่าผู้ชาย 2–3 เท่า พบมากช่วงอายุ 35–45 ปี และส่วนใหญ่เริ่มก่อนอายุ 35 · อาการไม่ได้มีแค่ปวดหัว: มีระยะอาการนำ (ง่วง หาว ปวดต้นคอ อยากอาหาร) → aura (ราว 1 ใน 3) → ปวดศีรษะ 4–72 ชม. → ระยะหลังปวด (เพลีย สมาธิลด) รวมได้ถึง 7 วัน</p>
<details open><summary><b>① วินิจฉัย (ICHD-3) — ประวัติสำคัญที่สุด</b></summary>
<ul><li><b>ไม่มี aura:</b> ปวด ≥5 ครั้ง นาน 4–72 ชม. + มีอย่างน้อย 2 ใน 4: ข้างเดียว · ตุบๆ · ปวดปานกลาง-มาก · แย่ลงเมื่อเคลื่อนไหว + มีอย่างน้อย 1: คลื่นไส้/อาเจียน หรือ กลัวแสงและกลัวเสียง (ถ้าไม่คลื่นไส้ต้องมีทั้งคู่) · เด็กปวด 2–72 ชม. มักปวด 2 ข้าง</li>
<li><b>มี aura:</b> ≥2 ครั้ง อาการทางประสาทที่หายสนิท (ส่วนใหญ่ทางตา เช่น แสงซิกแซก ตามัวเป็นจุด; รองลงมาชา/พูดลำบาก) ค่อยๆ ลามใน ≥5 นาที แต่ละอาการนาน 5–60 นาที ตามด้วยปวดศีรษะภายใน 60 นาที</li>
<li><b>Chronic migraine:</b> ปวด ≥15 วัน/เดือน นาน >3 เดือน โดยมีลักษณะไมเกรน ≥8 วัน/เดือน</li>
<li><b>ปวดศีรษะจากใช้ยาเกิน (MOH):</b> ปวด ≥15 วัน/เดือน ร่วมกับใช้ยาเกิน >3 เดือน — <b>triptan, ergot, ยาผสม, opioid ≥10 วัน/เดือน</b> หรือ <b>paracetamol/NSAID ≥15 วัน/เดือน</b> · เป็นปัจจัยเดียวที่แก้ไขได้ชัดเจน → <b>ถามจำนวนวันที่กินยาแก้ปวดทุกครั้ง</b> ให้จดบันทึกอาการ ≥1 เดือน</li>
<li><b>แยกจากโรคอื่น:</b> Tension-type = รัดแน่น 2 ข้าง ไม่คลื่นไส้ ไม่แย่ลงเมื่อเดิน · Cluster = รอบตาข้างเดียว รุนแรงมาก 15–180 นาที น้ำตา/น้ำมูกไหลข้างเดียวกัน กระสับกระส่าย · Aura vs TIA: aura ค่อยๆ ลาม อาการบวก (แสง/เสียวซ่า) ตามด้วยลบ; TIA เกิดทันที อาการลบ (มองไม่เห็น/อ่อนแรง) ไม่ลาม</li></ul></details>
<details open><summary><b>② สัญญาณอันตราย — ส่งพบแพทย์/ไม่จ่ายยาเอง</b></summary>
<ul><li>ปวดรุนแรงทันทีแบบฟ้าผ่า (thunderclap) — เลือดออกใต้เยื่อหุ้มสมอง</li><li>เริ่มปวดครั้งแรกหลังอายุ 50 ปี · รูปแบบปวดเปลี่ยน/แย่ลงเรื่อยๆ</li><li>มีไข้ คอแข็ง น้ำหนักลด · เพิ่งได้รับบาดเจ็บที่ศีรษะ · ภูมิคุ้มกันต่ำ/มะเร็ง · ตั้งครรภ์</li><li>อาการทางระบบประสาทไม่หาย (อ่อนแรง ปากเบี้ยว พูดไม่ชัด สับสน ชัก)</li><li>aura ผิดแบบ: ข้างเดิมทุกครั้ง เริ่มด้วยอาการที่ไม่ใช่ทางตา นาน >60 นาที อ่อนแรงครึ่งซีก ตามองไม่เห็นข้างเดียว เกิด >1 ครั้ง/สัปดาห์ เริ่มหลังอายุ 40 หรือเกิดทันที</li><li>ปวดมากขึ้นเมื่อไอ/เบ่ง/ก้ม หรือปวดตอนตื่นนอนร่วมอาเจียน</li></ul></details>
<details open><summary><b>③ ยาระงับอาการปวด — กินเร็วตั้งแต่เริ่มปวด (IHS 2024–2025)</b></summary>
<table class="kb"><thead><tr><th>ขั้น</th><th>ยา (ผู้ใหญ่)</th><th>ข้อควรรู้</th></tr></thead><tbody>
<tr><td>หลักฐานดี แนะนำแรง</td><td>Paracetamol 1,000 mg · aspirin 1,000 mg · ibuprofen 400–600 mg · diclofenac 50 mg · aspirin 500 + paracetamol 500 + caffeine 130 mg · sumatriptan 50–100 mg · eletriptan 20–40 mg · rizatriptan 5–10 mg · zolmitriptan 2.5 mg · gepant/lasmiditan (ถ้ามี)</td><td>Paracetamol ซ้ำได้หลัง 6 ชม. ไม่เกิน 2 ครั้ง/24 ชม. สำหรับไมเกรน · NSAID ใช้ขนาดต่ำสุดที่ได้ผล เลือก NSAID ก่อน coxib · ยาแก้คลื่นไส้ (metoclopramide/domperidone 10 mg) ใช้ร่วม ไม่ใช้เดี่ยว</td></tr>
<tr><td>ขั้นที่ 1</td><td>ยาแก้ปวด/NSAID ขนาดพอ กินเร็วแล้วไม่ได้ผล</td><td>→ ครั้งต่อไปเปลี่ยนเป็น triptan</td></tr>
<tr><td>ขั้นที่ 2–3</td><td>Triptan ได้ผลบางส่วน</td><td>ใช้ขนาดสูงสุด/เปลี่ยนรูปแบบหรือตัวยา (ประเมิน 3 ครั้งก่อนเปลี่ยน) → ใช้คู่ NSAID เช่น sumatriptan 50–100 mg + naproxen sodium 550 mg · ไม่ได้ผล 3 ตัว = เปลี่ยนกลุ่ม</td></tr>
<tr><td>ขั้นที่ 4</td><td>Triptan ไม่ได้ผล/ทนไม่ได้/มีข้อห้าม</td><td>Gepant หรือ lasmiditan (lasmiditan ห้ามขับรถ 8 ชม.; ≥65 ปีเริ่ม 50 mg)</td></tr>
<tr><td>คลื่นไส้/อาเจียนเร็ว</td><td>เพิ่มยาแก้คลื่นไส้ · ใช้ยาพ่นจมูก/ฉีด/เหน็บ</td><td></td></tr>
<tr><td>ทางเลือกท้าย</td><td>Ergotamine + caffeine (Cafergot) · opioid · ยาผสม codeine/tramadol</td><td>หลักฐานต่ำ เสี่ยง MOH · <b>ergot ห้ามร่วม clarithro/erythro/azole/HIV PI</b> · ห้ามในโรคหลอดเลือด/ตั้งครรภ์</td></tr></tbody></table>
<p><b>เพดานการใช้ (กัน MOH):</b> ยาแก้ปวด/NSAID ≤2–3 วัน/สัปดาห์ และ &lt;10 วัน/เดือน · triptan/ยาผสม ≤2 วัน/สัปดาห์ และ &lt;8 วัน/เดือน · <b>ข้อห้าม triptan:</b> โรคหัวใจขาดเลือด stroke/TIA หลอดเลือดส่วนปลาย ความดันสูงคุมไม่ได้ · hemiplegic/brainstem/aura นาน (มักหลีกเลี่ยง) · ห้ามภายใน 24 ชม. ของ ergot</p>
<table class="kb"><thead><tr><th>กลุ่ม</th><th>ยาระงับปวดที่เหมาะ</th></tr></thead><tbody>
<tr><td>ตั้งครรภ์</td><td>Paracetamol ก่อน · sumatriptan มีข้อมูลมากที่สุด (ใช้ด้วยความระวัง) · NSAID เฉพาะไตรมาส 2 · ± metoclopramide</td></tr>
<tr><td>ให้นมบุตร</td><td>Paracetamol · diclofenac/naproxen/triptan/gepant ใช้ได้ด้วยความระวัง</td></tr>
<tr><td>เด็ก/วัยรุ่น</td><td>Paracetamol 15 mg/kg หรือ ibuprofen 10 mg/kg · วัยรุ่น: rizatriptan หรือ sumatriptan พ่นจมูก 10 mg</td></tr>
<tr><td>อายุ &gt;65 ปี / โรคหลอดเลือด</td><td>Paracetamol ก่อน → aspirin/NSAID (ติดตาม) · มีโรคหลอดเลือด: gepant หรือ lasmiditan · ห้าม ergot</td></tr></tbody></table>
<p class="hint"><b>ห้องฉุกเฉิน (AHS 2025):</b> ควรให้ prochlorperazine 10–12.5 mg IV · metoclopramide 10 mg IV, ketorolac 30–60 mg IV, sumatriptan 3–6 mg SC · ทางเลือก: chlorpromazine, dexamethasone 8–16 mg IV (ลดการกลับมาปวด), valproate 400–1,000 mg IV · <b>ไม่ควรใช้ opioid</b> (hydromorphone ห้าม; morphine ไม่แนะนำ) · ยากลุ่ม dopamine antagonist ระวัง akathisia ง่วง ความดันตกท่ายืน</p></details>
<details open><summary><b>④ ยาป้องกัน (AAN/AHS 2026 · IHS 2025)</b></summary>
<p><b>เมื่อไรควรเริ่ม:</b> ไมเกรน ≥4 วัน/เดือน (หรือปวดปานกลาง-รุนแรง ≥4 วัน/เดือน) หรือกระทบชีวิตมาก · IHS 2025 พิจารณาได้ตั้งแต่ 2–4 วัน/เดือน · มี aura (โดยเฉพาะ hemiplegic/aura นาน) เริ่มเร็วขึ้น · <b>ประเมินผล:</b> ยากิน 8–12 สัปดาห์ที่ขนาดเป้าหมาย · ยาฉีดรายเดือน ≥3 เดือน · ได้ผล = วันปวดลด ≥50% (chronic ≥30%) · พิจารณาหยุดหลัง ≥6 เดือน (ยากิน) / ≥12 เดือน (ยาฉีด) · ยากิน เริ่มต่ำ ค่อยๆ เพิ่ม</p>
<table class="kb"><thead><tr><th>ยา (ขนาด/วัน)</th><th>หลักฐาน AAN/AHS 2026</th><th>เหมาะ</th><th>ระวัง/ห้าม</th></tr></thead><tbody>
<tr><td>CGRP mAb: erenumab 70/140 mg, galcanezumab 120 mg, fremanezumab 225 mg (ฉีดเดือนละครั้ง) · eptinezumab IV ทุก 3 เดือน · atogepant 60 mg กิน</td><td>สูง–ปานกลาง · ทนยาดี</td><td>ทางเลือกแรกได้ · มี MOH · ผู้สูงอายุ (ทดสอบถึง 80 ปี)</td><td>ราคาสูง · ระวังหลัง stroke/MI ไม่นาน, Raynaud, ท้องผูก · erenumab ความดันสูง · ตั้งครรภ์หยุด ≥6 เดือนก่อน</td></tr>
<tr><td>Propranolol 80–160 mg (metoprolol 100–200, bisoprolol 5–10)</td><td>ปานกลาง (propranolol)</td><td>ความดันสูง · ตั้งครรภ์ (ถ้าจำเป็น)</td><td>หอบหืด HF AV block Raynaud ซึมเศร้า · เบาหวานระวัง</td></tr>
<tr><td>Topiramate 50–100 mg (เพิ่มทีละ 25 mg/สัปดาห์)</td><td>ปานกลาง</td><td>น้ำหนักเกิน · chronic · ลมชัก</td><td>นิ่วไต ต้อหิน ตั้งครรภ์/ให้นม ชาปลายมือ ความคิดช้า · &gt;200 mg ลดฤทธิ์ยาคุม</td></tr>
<tr><td>Sodium valproate 500–1,500 mg</td><td>ปานกลาง</td><td>ลมชัก/อารมณ์แปรปรวน</td><td><b>ห้ามหญิงวัยเจริญพันธุ์</b> (ทารกพิการ) · ตับ เกล็ดเลือดต่ำ น้ำหนักขึ้น ผมร่วง · PCOS</td></tr>
<tr><td>Amitriptyline 10–25 mg ก่อนนอน (ถึง 50–100)</td><td>ต่ำ</td><td>นอนไม่หลับ ซึมเศร้า fibromyalgia/ปวดเรื้อรัง TTH ร่วม</td><td>ต้อหิน HF MAOI · ง่วง น้ำหนักขึ้น ท้องผูก · ผู้ชายสูงอายุปัสสาวะคั่ง</td></tr>
<tr><td>Flunarizine 5–10 mg ก่อนนอน</td><td>ต่ำ</td><td>ไมเกรนเป็นพักๆ (มีในไทย) · เด็ก</td><td>ซึมเศร้า parkinsonism · น้ำหนักขึ้น ง่วง · <b>ไม่ใช้ระยะยาว</b> · เลี่ยงในคนน้ำหนักเกิน</td></tr>
<tr><td>ยาความดัน: telmisartan · nifedipine · enalapril/lisinopril · candesartan 16 mg</td><td>ต่ำ–ไม่พอ (candesartan หลักฐานไม่พอใน AAN แต่ IHS ให้ weak/moderate)</td><td>มีความดันสูง</td><td>ARB/ACEI ห้ามตั้งครรภ์ · lisinopril เลี่ยงช่วงให้นม</td></tr>
<tr><td>OnabotulinumtoxinA 155–195 U ทุก 12 สัปดาห์</td><td>สูง (chronic)</td><td>chronic migraine · ตั้งครรภ์/ให้นมได้</td><td>ประเมิน 24 สัปดาห์</td></tr></tbody></table>
<p class="hint">หลักฐานไม่พอ/ต่ำมาก: venlafaxine, verapamil, gabapentin, lamotrigine · หลักฐานแบบเทียบตัวต่อตัวยังน้อย ไม่มียาตัวไหนดีกว่าชัดเจน → เลือกตามโรคร่วม ผลข้างเคียง ความชอบ และราคา (รพ./ร้านยาไทย: propranolol, amitriptyline, flunarizine, topiramate ราคาถูก)</p></details>
<details open><summary><b>⑤ ปวดศีรษะจากใช้ยาเกิน (MOH)</b></summary>
<table class="kb"><thead><tr><th>กลุ่มยา</th><th>เกินเมื่อ (นาน &gt;3 เดือน)</th><th>ปลอดภัย</th></tr></thead><tbody>
<tr><td>Paracetamol, NSAID</td><td>≥15 วัน/เดือน</td><td>&lt;12 วัน/เดือน</td></tr>
<tr><td>Triptan, ergot, opioid, ยาผสม</td><td>≥10 วัน/เดือน</td><td>&lt;10 วัน/เดือน</td></tr></tbody></table>
<p>เสี่ยงสูงสุด: triptan, opioid, barbiturate · NSAID ต่ำกว่า · gepant ดูเหมือนไม่ทำให้เกิด MOH · ลักษณะ: ปวดทุกวันจากการถอนยา หายชั่วคราวเมื่อกินยาแก้ปวด/กาแฟ</p>
<ol><li><b>อธิบายให้เข้าใจ</b> — แรงจูงใจสำคัญที่สุด</li><li><b>หยุดยาที่ใช้เกิน</b> — หยุดทันทีได้ผลและทนได้ (ยกเว้น opioid/barbiturate ค่อยๆ ลดโดยแพทย์)</li><li><b>เริ่มยาป้องกัน</b> — CGRP mAb, onabotulinumtoxinA, topiramate ได้ผลแม้ยังไม่หยุดยา</li><li><b>กันกลับซ้ำ</b> — จำกัดยาแก้ปวดต่อ · mindfulness ช่วย</li></ol></details>
<details><summary><b>⑥ กลุ่มพิเศษ + คำแนะนำในร้านยา</b></summary>
<ul><li><b>ตั้งครรภ์ (ป้องกัน):</b> วิธีไม่ใช้ยาก่อน → propranolol (หยุดช่วงปลายไตรมาส 3) หรือ amitriptyline · AAN: nifedipine → metoprolol/propranolol · onabotulinumtoxinA สำหรับ chronic · <b>เลี่ยง</b> valproate, topiramate, candesartan, lisinopril, CGRP mAb (หยุด ≥6 เดือนก่อนตั้งครรภ์)</li>
<li><b>ให้นมบุตร:</b> propranolol, amitriptyline, onabotulinumtoxinA · CGRP mAb ระวัง (≥2 สัปดาห์หลังคลอด) · เลี่ยง lisinopril · ตรวจ LactMed</li>
<li><b>ไมเกรนช่วงมีประจำเดือน:</b> ป้องกันระยะสั้นด้วย frovatriptan หรือ naratriptan วันที่ −2 ถึง +5 ของรอบเดือน</li>
<li><b>มี aura + ยาคุมที่มี estrogen:</b> เพิ่มความเสี่ยง stroke (สูบบุหรี่/อายุ &gt;35) → แนะนำเลิกบุหรี่ ใช้โปรเจสตินเดี่ยว/ตามเกณฑ์ความเหมาะสมการคุมกำเนิด</li>
<li><b>เด็ก/วัยรุ่น (ป้องกัน):</b> β-blocker ตามน้ำหนัก หรือ flunarizine → topiramate/amitriptyline ขนาดต่ำ · fremanezumab ได้ผล 6–17 ปี · topiramate ในเด็กหญิงต้องคุมกำเนิดที่ได้ผลสูง</li>
<li><b>ผู้สูงอายุ/โรคหลอดเลือด:</b> ห้าม triptan, ergot · ตรวจอันตรกิริยา ไต ตับ เริ่มขนาดต่ำ ระวังความดันต่ำ</li>
<li><b>ซึมเศร้า/วิตกกังวล:</b> เลือกยาที่รักษาได้ทั้งสองโรค · triptan + SSRI/SNRI ใช้ได้แต่อย่าใช้เกิน</li>
<li><b>ตัวกระตุ้น:</b> ฮอร์โมน นอนไม่พอ/มากเกิน เครียด (และช่วงหายเครียด) อดอาหาร คาเฟอีนมาก/หยุดกะทันหัน แสงจ้า กลิ่นแรง</li>
<li><b>คำแนะนำ:</b> กินยาเร็วตั้งแต่เริ่มปวด · จดบันทึกวันปวดและวันกินยา ≥1 เดือน · นอน/กินอาหารตรงเวลา ดื่มน้ำ ออกกำลังกาย · ใช้ยาแก้ปวด &gt;2–3 วัน/สัปดาห์ หรือปวด ≥4 วัน/เดือน → ส่งพบแพทย์เพื่อเริ่มยาป้องกัน · ติดตามผลทุก 2–3 เดือน</li></ul></details>`});
