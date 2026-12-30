/* ===== clozsia.js — น้ำลายไหลจาก clozapine (clozapine-induced sialorrhea, CIS) — ใช้ยานอกข้อบ่งใช้ (off-label)
 สรุปเอง จาก: Chen SY et al. CNS Drugs 2019;33:225-38 (systematic review/meta-analysis) · Gupta S et al. BJPsych Adv 2020;26:106-8 · Arias AW et al. J Ment Health Clin Psychol 2025;9(3):55-60
 - พบบ่อยมาก (สูงสุด ~92%) ส่วนใหญ่ตอนกลางคืน เสี่ยงสำลัก/ปอดอักเสบจากการสำลัก
 - ลำดับ: ยาเฉพาะที่ในช่องปาก (atropine 1% หยดใต้ลิ้น, ipratropium spray ใต้ลิ้น) ก่อน — ดูดซึมทั่วร่างกายน้อย ท้องผูกน้อย (clozapine ทำให้ลำไส้เคลื่อนไหวช้าอยู่แล้ว)
   → ยากิน (หลักฐานดีและผลข้างเคียงน้อย: diphenhydramine, chlorpheniramine; hyoscine) → botulinum toxin ฉีดต่อมน้ำลาย (parotid/submandibular) ได้ผลนาน ~6 เดือน */
const SRC_CIS='Chen SY et al. CNS Drugs 2019 · Gupta S et al. BJPsych Adv 2020 · Arias AW et al. 2025 (off-label)';
const CIS_DRUGS=[
 [/atropine/i,'Atropine 1% eye drop หยดใต้ลิ้น','1–2 หยดใต้ลิ้นก่อนนอน (ได้ถึง 3 ครั้ง/วัน) · อมกลั้วแล้วบ้วนทิ้ง · ระวังรสขม','eye'],
 [/ipratrop|atrovent/i,'Ipratropium 0.03% nasal spray พ่นใต้ลิ้น','พ่นใต้ลิ้น 2 ครั้ง ก่อนนอน หรือวันละ 2 ครั้ง · ใช้ง่ายกว่า atropine drop',''],
 [/hyoscine\s*hydrobrom|scopolamine/i,'Hyoscine hydrobromide','300–900 mcg/วัน (แบ่งให้ได้ถ้าน้ำลายไหลกลางวัน) · เคี้ยว/อมให้ละลาย · ผล anticholinergic',''],
 [/trihexyph|artane|benzhex/i,'Trihexyphenidyl','5–15 mg/วัน · anticholinergic: ง่วง ปากแห้ง สับสน ท้องผูก',''],
 [/diphenhydr|benadryl/i,'Diphenhydramine','100–200 mg ก่อนนอน · ง่วง ปากแห้ง',''],
 [/chlorphen|\bcpm\b/i,'Chlorpheniramine','หลักฐานดี ผลข้างเคียงน้อย (meta-analysis) · ง่วง',''],
 [/clonidine|catapres/i,'Clonidine (alpha-2 agonist)','100–500 mcg/วัน · ง่วง ปากแห้ง ซึมเศร้า ความดันต่ำ (clozapine ทำให้ความดันตกท่ายืนอยู่แล้ว)',''],
 [/botulinum|botox|dysport/i,'Botulinum toxin','ฉีด parotid + submandibular ลดน้ำลายได้ ~6 เดือน — ทางเลือกเมื่อยาอื่นไม่ได้ผล','']];
const CIS_ACH=/atropin|ipratrop|hyoscin|scopolam|trihexyph|artane|benzhex|diphenhydr|benadryl|chlorphen|hydroxyzin|amitrip|nortrip|imipram|oxybutyn|tolterod|solifenac|promethaz|orphenadr/i;
const cisTxt=r=>(r.raw+' '+((typeof masterOf==='function'&&masterOf(r)||[])[1]||'')).replace(/(\w)-(?=\w)/g,'$1');
function cisChk(row,rows,pt,add){ const t=cisTxt(row), oth=(rows||[]).filter(r=>r!==row).map(cisTxt), cloz=r=>/clozap|clozaril/i.test(r);
  if(cloz(t)){ const ach=oth.filter(x=>CIS_ACH.test(x));
    add('info','Clozapine: น้ำลายไหลพบบ่อยมาก (ส่วนใหญ่กลางคืน · เสี่ยงสำลัก) — ถ้ารักษา เริ่มยาเฉพาะที่ในปาก (atropine 1% หยดใต้ลิ้น / ipratropium พ่นใต้ลิ้น) ก่อนยากิน เพราะท้องผูกน้อยกว่า · ดูการ์ดคู่มือย่อ');
    if(ach.length>=2) add('warn',`Clozapine + ยา anticholinergic ${ach.length} ตัว — เสี่ยงท้องผูกรุนแรง/ลำไส้อืด (ileus) ซึ่งอาจถึงชีวิต · ถามการขับถ่ายทุกวัน ให้ยาระบาย`);
    return true; }
  if(!oth.some(cloz)) return false;
  const h=CIS_DRUGS.find(([re])=>re.test(t)); if(!h) return false;
  if(h[3]==='eye'&&!/ใต้ลิ้น|sublingual|\bsl\b|ช่องปาก|อม/i.test(t)&&/eye|ตา/i.test(t)) add('info','Atropine eye drop + clozapine: ถ้าใช้รักษาน้ำลายไหล ต้องเขียนวิธีใช้ "หยดใต้ลิ้น" ให้ชัด (ไม่ใช่หยอดตา) — ตรวจฉลาก/ใบสั่ง');
  add('info',`ใช้ร่วม clozapine — ถ้าเพื่อรักษาน้ำลายไหล (off-label): ${h[1]} ${h[2]} · ระวังท้องผูก (clozapine ทำให้ลำไส้เคลื่อนไหวช้า)`);
  return true; }
evaluate=(o=>function(row,pt,rs){ const r=o.apply(this,arguments); try{ const items=[]; if(cisChk(row,rs||rows,pt,(l,t)=>items.push({lvl:l,txt:t}))&&items.length){ const seen=new Set(r.items.map(i=>i.txt)); items.forEach(i=>{ if(!seen.has(i.txt)) r.items.push(i); }); if(items.some(i=>i.lvl==='warn')&&r.status!=='flag') r.status='warn'; } }catch(e){ console.error('cis',e); } return r; })(evaluate);
REF.unshift({id:'cis',t:'น้ำลายไหลจาก Clozapine (off-label)',src:SRC_CIS,h:`
<p>พบบ่อยมาก (สูงสุดประมาณ 9 ใน 10 ราย) ส่วนใหญ่ช่วงกลางคืน กระทบคุณภาพชีวิตและเสี่ยงปอดอักเสบจากการสำลัก · กลไกยังไม่ชัด (กระตุ้น muscarinic M4/M1 จาก clozapine/norclozapine, ต้าน alpha-2, กลืนช้าลง) · ไม่มียาที่ขึ้นทะเบียนสำหรับข้อนี้</p>
<ol><li><b>เริ่มด้วยยาเฉพาะที่ในช่องปาก</b> — ดูดซึมเข้าร่างกายน้อย ท้องผูกน้อยกว่ายากิน (clozapine ทำให้ท้องผูก/ลำไส้อืดอยู่แล้ว)</li>
<li><b>ยากิน</b> — diphenhydramine, chlorpheniramine หลักฐานดีและผลข้างเคียงน้อย · hyoscine ใช้ได้</li>
<li><b>Botulinum toxin</b> ฉีดต่อมน้ำลาย parotid + submandibular — เมื่อยาอื่นไม่ได้ผล ลดน้ำลายได้นานถึง ~6 เดือน ไม่มีผลทั่วร่างกาย</li></ol>
<table class="kb"><thead><tr><th>ยา</th><th>ขนาด</th><th>ข้อควรทราบ</th></tr></thead><tbody>
${CIS_DRUGS.filter(d=>!/chlorphen|botul/i.test(d[0].source)).map(d=>`<tr><td>${d[1]}</td><td colspan="2">${d[2]}</td></tr>`).join('')}
</tbody></table>
<p class="hint">ยาที่มีฤทธิ์ anticholinergic หลายตัวร่วม clozapine → ถามการขับถ่ายทุกวัน ให้ยาระบายป้องกัน</p>`});
