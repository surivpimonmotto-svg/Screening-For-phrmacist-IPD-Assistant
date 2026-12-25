/* อายุ: กรอกเป็น ปี / เดือน / วัน → เก็บเป็นปีใน #age */
function ageSync(){ const v=$('ageIn').value, u=$('ageU').value; $('age').value=v===''?'':+(u==='d'?v/365:u==='m'?v/12:+v).toFixed(5); $('age').dispatchEvent(new Event('input',{bubbles:true})); }
function ageSyncIn(){ const a=$('age').value; if(a===''){ $('ageIn').value=''; return; } const y=+a; if(y<1/12){ $('ageU').value='d'; $('ageIn').value=Math.round(y*365); } else if(y<2&&Math.abs(y*12-Math.round(y*12))<0.01&&y<1){ $('ageU').value='m'; $('ageIn').value=Math.round(y*12); } else { $('ageU').value='y'; $('ageIn').value=+y.toFixed(2); } }
function ageTxt(){ const v=$('ageIn')?$('ageIn').value:$('age').value; if(v==='') return ''; const u=$('ageU')?$('ageU').value:'y'; return `${v} ${u==='d'?'วัน':u==='m'?'เดือน':'ปี'}`; }
/* ===== UI ===== */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LVL_TXT={flag:'ปรับ',warn:'ทบทวน',ok:'OK',info:'ข้อมูล'};
const ST_TXT={flag:'ต้อง consult',warn:'ทบทวน',ok:'OK',none:'ไม่มีกฎ'};
const UNITS=[['mg','mg'],['mcg','mcg'],['mEq','mEq'],['g','g'],['unit','เม็ด/หน่วย'],['ml','ml'],['mgkg','mg/kg']];
const FREQ_OPTS=[['6','q4h'],['4','q6h / QID'],['3','q8h / TID'],['2','q12h / BID'],['1.3333','q18h'],['1','q24h / OD'],['0.6667','q36h'],['0.5','q48h'],['0.3333','q72h'],['0.4286','3 ครั้ง/สัปดาห์'],['0.2857','2 ครั้ง/สัปดาห์'],['0.1429','สัปดาห์ละครั้ง'],['5','วันละ 5 ครั้ง']];
const SORTED=[...KB].sort((a,b)=>a.name.localeCompare(b.name));
let sex='M', rows=[], noteAll=false;

const EX_PT={age:72,bw:55,ht:165,scr:2.0,k:4.1};
const EX_TXT=`CEFIXIME 100 MG CAP. 2x2 pc
FORTUM 1 G. INJ. 2 g iv q 8 hr
SIMVASTATIN 20 MG 1x1 hs
METFORMIN 500 MG 1x2 pc
ETHAMBUTOL 400 MG TAB 2x1
WARFARIN 3 MG TAB 1x1 hs
ENALAPRIL 5 MG TABLET 1x2
LO-SAR-TAN 50 MG TAB. 1x1
AMOXY+CLAVULANATE 1G TAB. 1x2 pc`;

function getPt(){return calcPatient({sex,age:$('age').value,bw:$('bw').value,ht:$('ht').value,scr:$('scr').value,mode:$('mode').value,wbasis:$('wbasis').value==='abw'?'none':$('wbasis').value,
  inr:$('inr').value,k:$('k').value,mgl:$('mgl').value,crclIn:$('crclIn').value,egfrIn:$('egfrIn').value,allergy:$('allergy').value,preg:$('preg').checked,tb:$('tb').checked,melio:!!($('melio')&&$('melio').checked),lab:labRead()});}
function labRead(){const o={};LAB_EXTRA.forEach(([k])=>{const el=$('L_'+k);if(el&&el.value!=='')o[k]=+el.value;});return o;}

function renderCalc(pt){
  const parts=[];
  if(pt.dial){parts.push(`<div class="band w"><b>${pt.dial}</b> — ใช้กฎ ${pt.dial} แทนช่วง CrCl</div>`);}
  if(pt.isPed){
    parts.push(`<div class="big"><span class="n">${pt.schwartz!=null?r0(pt.schwartz):'–'}</span><span class="u">ml/min/1.73m²</span></div><div class="lab hint">eGFR (bedside Schwartz) · ผู้ป่วยเด็ก &lt;15 ปี ใช้กฎขนาดยาตามน้ำหนัก</div>`);
  } else {
    const his=pt.crclSrc==='HIS';
    parts.push(`<div><div class="hint">${his?'CrCl จากหน้าจอ HIS':'CrCl (Cockcroft-Gault)'}</div><div class="big"><span class="n">${pt.crcl!=null?r1(pt.crcl):'–'}</span><span class="u">ml/min</span></div><div class="hint">${his?(pt.crclCalc!=null?`คำนวณเอง (CG) ได้ ${r1(pt.crclCalc)} ml/min`:'ใช้ค่าที่กรอก'):pt.crcl!=null?`ใช้น้ำหนัก ${r1(pt.dw)} kg (${esc(pt.wlab)})`:'ต้องมี อายุ + น้ำหนัก + SCr หรือกรอก CrCl จาก HIS'}</div></div>`);
    if(his&&pt.crclCalc!=null&&Math.abs(pt.crclCalc-pt.crcl)>Math.max(5,0.2*pt.crcl)) parts.push(`<div class="band w">CrCl จาก HIS ต่างจากที่คำนวณเกิน 20% — ตรวจน้ำหนัก/SCr ที่ใช้</div>`);
  }
  const kv=[[pt.egfrSrc==='HIS'?'eGFR (HIS)':'eGFR CKD-EPI 2021',pt.egfr!=null?r0(pt.egfr):'–'],['IBW',pt.ibw?r1(pt.ibw)+' kg':'–'],['AdjBW',pt.adjbw&&pt.obese?r1(pt.adjbw)+' kg':'–'],['BMI',pt.bmi?r1(pt.bmi):'–'],['BSA (Mosteller)',pt.bsa?pt.bsa.toFixed(2)+' m²':'–']];
  parts.push(`<dl class="kv">${kv.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`);
  if(pt.obese&&!pt.isPed) parts.push(`<div class="band w">น้ำหนักเกิน 130% IBW — ใช้ ${esc(pt.wlab)} คำนวณ</div>`);
  if(+pt.age>=65) parts.push(`<div class="band">ผู้สูงอายุ ≥65 ปี — ตรวจยาเฝ้าระวังผู้สูงอายุ</div>`);
  if(+pt.age>=15&&+pt.age<18) parts.push(`<div class="band w">อายุ 15-17 ปี — Cockcroft-Gault ออกแบบสำหรับผู้ใหญ่ ใช้ด้วยดุลยพินิจ</div>`);
  const la=labAlerts(pt.lab||{},pt);
  if(la.length) parts.push(`<div class="labal">${la.map(([l,t])=>`<div class="band ${l==='flag'?'f':l==='warn'?'w':''}">${esc(t)}</div>`).join('')}</div>`);
  const ls=$('labSum'); if(ls){ const L=pt.lab||{}; ls.textContent=[L.anc!=null?'ANC '+fmtN(Math.round(L.anc)):'',L.plt!=null?'Plt '+fmtN(L.plt):'',L.cacorr!=null?'cCa '+(Math.round(L.cacorr*10)/10):''].filter(Boolean).join(' · '); }
  const gs=(id,txt,c)=>{const el=$('gs-'+id); if(el){el.textContent=txt||''; el.className='gs'+(c?' '+c:'');}}; const Lb=pt.lab||{};
  gs('renal',pt.dial?pt.dial:pt.crcl!=null?`CrCl ${r1(pt.crcl)}`:'',pt.dial||(pt.crcl!=null&&pt.crcl<30)?'f':pt.crcl!=null&&pt.crcl<60?'w':'');
  gs('coag',[pt.inr!=null?`INR ${pt.inr}`:'',Lb.plt!=null?`Plt ${fmtN(Math.round(Lb.plt/1000))}k`:''].filter(Boolean).join(' · '),(pt.inr>3||(Lb.plt!=null&&Lb.plt<50000))?'f':(pt.inr>2||(Lb.plt!=null&&Lb.plt<100000))?'w':'');
  { const mx=Math.max(Lb.ast||0,Lb.alt||0); gs('liver',mx?`AST/ALT ${Lb.ast??'–'}/${Lb.alt??'–'}`:Lb.tbil!=null?`T.bil ${Lb.tbil}`:'',mx>200?'f':mx>120||(Lb.tbil>3)?'w':''); }
  gs('lyte',[pt.k!=null?`K ${pt.k}`:'',Lb.na!=null?`Na ${Lb.na}`:''].filter(Boolean).join(' · '),(pt.k!=null&&(pt.k<3||pt.k>=6))||(Lb.na!=null&&(Lb.na<125||Lb.na>155))?'f':(pt.k!=null&&(pt.k<3.5||pt.k>5))||(Lb.na!=null&&(Lb.na<135||Lb.na>145))?'w':'');
  gs('cbc',Lb.anc!=null?`ANC ${fmtN(Math.round(Lb.anc))}`:'',Lb.anc!=null&&Lb.anc<500?'f':Lb.anc!=null&&Lb.anc<1500?'w':'');
  $('calc').innerHTML=parts.join('');
}

function unitOpts(sel){return UNITS.map(([v,l])=>`<option value="${v}"${v===sel?' selected':''}>${l}</option>`).join('')}
function freqOpts(F){const has=FREQ_OPTS.some(([v])=>F!=null&&Math.abs(+v-F)<0.002);
  return (F==null?'<option value="" selected>? ความถี่</option>':'')+(has||F==null?'':`<option value="${F}" selected>${esc(freqLabel(F))}</option>`)+FREQ_OPTS.map(([v,l])=>`<option value="${v}"${F!=null&&Math.abs(+v-F)<0.002?' selected':''}>${l}</option>`).join('');}
function drugOpts(id){return `<option value=""${!id?' selected':''}>— ไม่พบในฐาน —</option>`+SORTED.map(d=>`<option value="${d.id}"${d.id===id?' selected':''}>${esc(d.name)}</option>`).join('')}

// ลำดับข้อความแบบแท็บ HAD: ผลคำนวณ → เหมาะสม → ต้อง consult → ทบทวน → ข้อมูลเพิ่มเติม
const MSG_RANK={ok:1,flag:2,warn:3,info:4};
function msgOrder(items){ return items.map((m,i)=>({m,i,r:m.lvl==='info'&&/^คำนวณได้|^=|^จ่าย/.test(m.txt)?(/^จ่าย/.test(m.txt)?4.5:0):(MSG_RANK[m.lvl]??4)})).sort((a,b)=>a.r-b.r||a.i-b.i).map(x=>x.m); }
// หัวข้อแบ่งกลุ่มแบบแท็บ HAD
const MSG_GRP=[['calc','ผลคำนวณ'],['ok','✓ เหมาะสมเพราะ'],['flag','✗ ต้อง consult เพราะ'],['warn','⚠ ต้องทบทวนเพราะ'],['info','• ข้อมูลเพิ่มเติม']];
function msgGroups(items){ if(!items.length) return '';
  const g={}; msgOrder(items).forEach(m=>{ const k=m.lvl==='info'&&/^คำนวณได้|^=/.test(m.txt)?'calc':m.lvl; const t=m.txt.replace(/^(เหมาะสมเพราะ|ไม่เหมาะสม\/ต้องทบทวนเพราะ)\s*:\s*/,''); (g[k]=g[k]||[]).push({...m,txt:t}); });
  return `<div class="msgs-g">${MSG_GRP.filter(([k])=>g[k]).map(([k,lab])=>`<div class="mg mg-${k}"><div class="mgh">${lab}</div><ul class="msgs">${g[k].map(m=>`<li><span class="tag ${m.lvl}">${LVL_TXT[m.lvl]}</span><span>${esc(m.txt)}</span></li>`).join('')}</ul></div>`).join('')}</div>`; }
// หน้าแรก: ยา HAD → สรุปรูปแบบเดียวกับแท็บ HAD (คำสั่ง/สูตร/Dose/Conc Peripheral-Central/ต่อวัน/จ่าย)
function rowHadNote(r,e,pt){ try{ if(!r.had||!e.hadOut||typeof hadNote!=='function') return ''; const x=r.had, H=HAD[x.key]; if(!H) return '';
  const cu=H.u==='mcg'?'mcg/ml':H.u==='mEq'?'mEq/ml':H.u==='g'?'g/ml':H.u==='unit'?'unit/ml':'mg/ml', ap=x.amp||H.amp, bw=pt.bw||'';
  let t=hadNote(x.key,H,e.hadOut,cu,{seg:x.segN?x:null,raw:r.raw,rateFrom:x.rateFrom||'',amt:x.amt,amp:ap&&x.amt/ap>=0.5?+(x.amt/ap).toFixed(2):'',vol:x.vol,rate:x.rate,bw,line:x.line==='central'?'Central':'Peripheral'});
  const have=new Set(e.hadOut.checks.map(c=>c.txt)), ic={warn:'⚠',flag:'✗'};
  const extra=e.items.filter(m=>(m.lvl==='warn'||m.lvl==='flag')&&!/^ไม่เหมาะสม\/ต้องทบทวนเพราะ/.test(m.txt)&&!have.has(m.txt));
  if(extra.length){ const L=t.split('\n'), at=L.findIndex(l=>/^มาตรฐาน:|^ผู้ตรวจ/.test(l)); const add=extra.map(m=>`  ${ic[m.lvl]} ${m.txt}`); if(!L.some(l=>/^อื่นๆ/.test(l))) add.unshift('อื่นๆ  :'); L.splice(at<0?L.length:at,0,...add); t=L.join('\n'); }
  const st=e.status==='flag'?'ต้อง consult':e.status==='warn'?'ทบทวน':'OK'; t=t.replace(/^(■ .*? — ).*$/m,`$1${st}`);
  return t; }catch(err){ return ''; } }
function renderRows(){
  const pt=getPt(); renderCalc(pt);
  const host=$('rows');
  if(!rows.length){host.innerHTML='<div class="empty">ยังไม่มีรายการยา — วางข้อความคำสั่งใช้ยาแล้วกด "🔍 วิเคราะห์ใบสั่งยา" หรือคีย์จาก scan order</div>';$('sum').innerHTML='';buildNote([],pt);return;}
  const evs=rows.map(r=>evaluate(r,pt,rows));
  const cnt={flag:0,warn:0,ok:0,none:0}; evs.forEach(e=>cnt[e.status]++);
  $('sum').innerHTML=[['flag','ต้อง consult'],['warn','ทบทวน'],['ok','OK'],['none','ไม่มีกฎ']].map(([k,t])=>`<button type="button" class="pill ${k} jp" data-sj="${k}" ${cnt[k]?'title="กดเพื่อไปที่รายการ (กดซ้ำไปรายการถัดไป)"':'disabled'}>${t} ${cnt[k]}</button>`).join('');
  $('sum').querySelectorAll('[data-sj]').forEach(b=>b.onclick=()=>jumpTo(host,'article.row.'+b.dataset.sj,b));
  host.innerHTML=rows.map((r,i)=>{const e=evs[i],d=e.drug;
    const forms=d&&d.forms?`<select class="ctl formsel" data-i="${i}" data-k="formIdx" aria-label="รูปแบบ/ความแรง">${r.formIdx<0?'<option value="-1" selected>เลือกความแรง</option>':''}${d.forms.map((f,j)=>`<option value="${j}"${j===r.formIdx?' selected':''}>${esc(f[1])}</option>`).join('')}</select>`:'<span class="hint formsel">—</span>';
    const calc=e.hadOut?`= ${fmtN(e.hadOut.dose)} ${esc(e.hadOut.doseU||'')} · ${esc(e.hadOut.concTxt||fmtN(e.hadOut.conc)+' '+(d.unit||'mg')+'/ml')} · ${r.had.rate} ml/h`:r.had?'':e.D!=null?`= ${fmtN(e.D)} ${esc(d?d.unit:'mg')}/ครั้ง${e.T!=null?` · ${fmtN(e.T)}/วัน`:''}${d&&d.kgDose&&pt.dw?` · ${fmtN(e.D/pt.dw)} mg/kg/ครั้ง`:''}`:'';
    return `<article class="row ${e.status}">
      <div class="rh"><span class="pill ${e.status}">${ST_TXT[e.status]}</span><span class="nm">${esc(d?d.name:e.master?e.master[1]:'ไม่พบยาในฐาน')}</span>${e.master?`<span class="code" title="รหัสยา HIS">${esc(e.master[0])}</span>`:''}<span class="calcline">${calc}</span></div>
      ${r.raw?`<div class="raw">${esc(r.raw)}</div>`:''}
      ${(()=>{ const rl=relLabs(r,pt); if(!rl.length) return ''; return `<div class="rlab"><b>Lab ที่เกี่ยวข้อง:</b> ${rl.map(x=>`<span class="rl ${x.st}">${esc(x.name)} ${x.v==null?'– (ยังไม่มีค่า)':fmtN(x.v)+(x.st==='low'?' ↓ ต่ำ':x.st==='high'?' ↑ สูง':' ปกติ')}${x.corr!=null?` (corrected ${fmtN(Math.round(x.corr*100)/100)})`:''} <small>[${x.lo}–${x.hi}${x.u?' '+x.u:''}]</small></span>`).join('')}</div>`; })()}
      <div class="ed">
        <select class="ctl drugsel" data-i="${i}" data-k="drugId" aria-label="ยา">${drugOpts(r.drugId)}</select>
        ${forms}
        <input class="ctl" type="number" step="any" value="${esc(r.doseVal)}" data-i="${i}" data-k="doseVal" aria-label="ขนาดต่อครั้ง">
        <select class="ctl" data-i="${i}" data-k="doseUnit" aria-label="หน่วย">${unitOpts(r.doseUnit)}</select>
        <select class="ctl" data-i="${i}" data-k="F" aria-label="ความถี่">${freqOpts(r.F)}</select>
        <button class="x" type="button" data-del="${i}" aria-label="ลบรายการ">✕</button>
      </div>
      ${(()=>{ const hn=rowHadNote(r,e,pt); if(!hn) return msgGroups(e.items);
        return `<div class="hadsum"><div style="display:flex;align-items:center;gap:8px;margin:6px 0 4px"><b>สรุปแบบ HAD</b><button type="button" class="btn sm" data-hcp="${i}">📋 คัดลอก</button><span class="hint" data-hcm="${i}"></span></div><pre class="hadpre" style="white-space:pre-wrap;font:inherit;font-size:.95rem;background:var(--soft,#f6f7fb);border:1px solid var(--line,#ddd);border-radius:8px;padding:10px;margin:0">${esc(hn)}</pre></div><details style="margin-top:6px"><summary class="hint">รายละเอียดผลตรวจทั้งหมด</summary>${msgGroups(e.items)}</details>`; })()}
    </article>`}).join('');
  host.querySelectorAll('[data-hcp]').forEach(b=>b.onclick=()=>{ const t=b.closest('.hadsum').querySelector('.hadpre').textContent, m=host.querySelector(`[data-hcm="${b.dataset.hcp}"]`);
    const ok=()=>{ if(m){ m.textContent='คัดลอกแล้ว'; setTimeout(()=>m.textContent='',1500); } };
    (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(ok,()=>{ const ta=document.createElement('textarea'); ta.value=t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); ok(); }); });
  buildNote(evs,pt);
}

let noteHtml='', noteEdited=false, noteGen='';
function cnPref(k,v){ try{ if(v===undefined) return localStorage.getItem('ipd_cn_'+k)||''; localStorage.setItem('ipd_cn_'+k,v); }catch(e){ return ''; } }
// ปัญหาเรื่องไต → เรียบเรียงแบบ ข้อมูลผู้ป่วย · เหตุผล (กลไก + ขนาดที่เกิน + ความเสี่ยง) · ข้อเสนอเลือกตาม CrCl จริง · การติดตาม
const NR_RISK=[[/cephalosporin|penicillin|carbapenem|blbi|beta/i,'เสี่ยงยาสะสม (ชัก/สับสน — neurotoxicity จาก beta-lactam)','อาการทางระบบประสาท (สับสน ชัก กระตุก)'],[/aminoglycoside|vanco|colist|polymyx/i,'เสี่ยงพิษต่อไต/หูเพิ่ม','ระดับยา (TDM) · ปัสสาวะ · การได้ยิน'],[/quinolone/i,'เสี่ยงยาสะสม (ชัก สับสน QT ยาว)','อาการทางระบบประสาท · ECG ถ้ามียายืด QT ร่วม'],[/metformin/i,'เสี่ยง lactic acidosis','อาการคลื่นไส้ หายใจหอบ · lactate'],[/enoxaparin|lmwh|dabig|rivarox|apix/i,'เสี่ยงเลือดออก','อาการเลือดออก · CBC']];
const gTxt=(v,u)=>u==='mg'&&v>=1000&&Math.abs(v/1000*100-Math.round(v/1000*100))<1e-6?`${fmtN(v/1000)} g`:`${fmtN(v)} ${u}`;
function noteRenal(P,e,r,d,pt,u){ const W=P.why.join(' '); if(!/(CrCl|eGFR|HD|CAPD|CRRT)[^:]{0,12}:/.test(W+' '+(P.rec||''))) return;
  if(P.lvl==='flag') P.req='ขอพิจารณาปรับขนาดยาตามการทำงานของไต'; else if(P.lvl==='warn') P.req='ขอ confirm ขนาดยาตามการทำงานของไต';
  const inj=/\b(iv|im|inj|vial)\b|ฉีด/i.test(r.raw), gT=(v,uu)=>inj?gTxt(v,uu):`${fmtN(v)} ${uu}`;
  if(e.D!=null&&r.F) P.dose=`${gT(e.D,u)} ${r.F>=1&&Number.isInteger(24/r.F)?'q'+(24/r.F)+'h':freqLabel(r.F)} = ${gT(e.T,u)}/วัน`;
  P.ptx=pt.dial?`การบำบัดทดแทนไต ${pt.dial}${$('bw').value?` · BW ${$('bw').value} kg`:''}`:`SCr ${$('scr').value||'...'} mg/dL · BW ${$('bw').value||'...'} kg · ${/^eGFR|\beGFR\s*\d/.test(W)?`eGFR ${pt.egfr!=null?r0(pt.egfr):'...'} ml/min/1.73m² (CKD-EPI)`:`CrCl ${pt.crcl!=null?r1(pt.crcl):'...'} ml/min (${pt.crclSrc==='HIS'?'จาก HIS':'Cockcroft-Gault'})`}`;
  const cls=(d&&(d.fam||d.cls||''))+' '+P.nm, risk=NR_RISK.find(x=>x[0].test(cls));
  const nw=[]; P.why.forEach(w=>{ const m=w.match(/^((?:CrCl|eGFR)\s*[^:]+|HD|CAPD|CRRT):\s*ขนาดต่อ(วัน|ครั้ง)\s*([\d,.]+)(\s*mg\/kg)?\s*>\s*([\d,.]+)/);
    if(m){ const a=+m[3].replace(/,/g,''), b=+m[5].replace(/,/g,''), uu=m[4]?'mg/kg':u;
      const normal=/≥\s*\d+/.test(m[1])&&/ไม่ต้องปรับ/.test(P.rec||W);
      if(normal){ P.req='ขอพิจารณาปรับขนาดยา (เกินขนาดสูงสุด)'; nw.push(`ไตทำงานปกติ (${m[1]}) ไม่ต้องปรับตามไต แต่ขนาดสูงสุดของ ${P.nm.replace(/\s*\(.*\)/,'')} คือ ${uu==='mg/kg'?fmtN(b)+' mg/kg':gT(b,u)}/${m[2]}`); }
      else nw.push(`${P.nm.replace(/\s*\(.*\)/,'')} ขับออกทางไตเป็นหลัก ${m[1]} ขนาดแนะนำไม่เกิน ${uu==='mg/kg'?fmtN(b)+' mg/kg':gT(b,u)}/${m[2]}`);
      nw.push(`ขนาดที่สั่ง ${uu==='mg/kg'?fmtN(a)+' mg/kg':gT(a,u)}/${m[2]} เกิน${risk?' '+risk[1]:' เสี่ยงยาสะสมและอาการไม่พึงประสงค์'}`); }
    else nw.push(w.replace(/\s*→\s*แนะนำ.*$/,'')); });
  P.why=nw;
  // ข้อเสนอ: ช่วง interval (q12-24h) → เลือกตามตำแหน่ง CrCl ในช่วง
  if(P.rec){ let rc=P.rec.replace(/^(?:CrCl|eGFR)[^:]*:\s*/,''); const iv=rc.match(/q\s*(\d+)\s*[-–]\s*(\d+)\s*h/i), bd=(W+' '+P.rec).match(/(?:CrCl|eGFR)\s*(\d+)\s*[–-]\s*(\d+)/);
    if(iv&&bd&&pt.crcl!=null&&!pt.dial){ const lo=+bd[1], hi=+bd[2], mid=(lo+hi)/2, sh=iv[1], lg=iv[2], pick=pt.crcl<mid?lg:sh, other=pick===lg?sh:lg;
      const abx=/cephalo|penic|carbap|blbi|quinol|aminogly|vanco|colist|azole|acyclo|ganci|cillin|cef|penem|mycin|floxacin/i.test(cls);
      rc=rc.replace(iv[0],'q'+pick+'h')+(abx?` (CrCl ${r1(pt.crcl)} อยู่ช่วง${pick===lg?'ล่าง':'บน'}ของ ${lo}–${hi} · หากติดเชื้อรุนแรง เช่น Pseudomonas/febrile neutropenia พิจารณา q${other}h${pick===lg?'':' ตามการทำงานของไต'})`:` (หรือ q${other}h ตามอาการ)`); }
    P.rec=rc.replace(/^(\d+(?:\.\d+)?\s*(?:g|mg))\s+(?!IV|PO|iv|po)/,`$1 ${/\b(iv|inj)\b|ฉีด/i.test(r.raw)?'IV ':''}`); }
  { const tb=W.match(/TB:[^→]*→\s*(ตาราง[^:]*:\s*[\d,]+\s*mg\/วัน)/); if(tb&&/ไม่ต้องปรับ/.test(P.rec||'')){ P.req='ขอ confirm ขนาดยา (ตารางขนาดยา TB)'; P.rec=`${tb[1]} ตามน้ำหนัก (CrCl ${pt.crcl!=null?r1(pt.crcl):'–'} ไม่ต้องปรับตามไต)`; } }
  P.mon=`ติดตาม SCr${risk?' และ'+risk[2]:''} ปรับขนาดเมื่อไตดีขึ้น`; }
function buildNote(evs,pt){
  if(!rows.length){ if(!noteEdited) $('note').value=''; noteHtml=''; noteGen=''; return }
  const n=new Date(), p2=x=>String(x).padStart(2,'0'), dt=`${p2(n.getDate())}/${p2(n.getMonth()+1)}/${n.getFullYear()+543} เวลา ${p2(n.getHours())}:${p2(n.getMinutes())} น.`;
  const ward=$('cnWard').value.trim(), who=`${$('cnTitle').value} ${$('cnName').value.trim()||'..............................'}`, tel=$('cnTel').value.trim();
  const L=pt.lab||{}, fx=v=>fmtN(Math.round(v*100)/100);
  const ptl=[`${sex==='F'?'หญิง':'ชาย'} อายุ ${ageTxt()||'–'} · น้ำหนัก ${$('bw').value||'–'} kg${$('ht').value?` · ส่วนสูง ${$('ht').value} cm`:''}`];
  if(pt.dial) ptl.push(`การบำบัดทดแทนไต: ${pt.dial}`);
  else if(pt.isPed) ptl.push(`eGFR (Schwartz) ${pt.schwartz!=null?r0(pt.schwartz):'–'} ml/min/1.73m²`);
  else ptl.push(`${$('scr').value?`SCr ${$('scr').value} mg/dL → `:''}CrCl ${pt.crcl!=null?r1(pt.crcl):'–'} ml/min (${pt.crclSrc==='HIS'?'จาก HIS':'Cockcroft-Gault'})${pt.egfr!=null?` · eGFR ${r0(pt.egfr)}`:''}`);
  const lb=[pt.k!=null&&`K ${pt.k}${$('k').dataset.dt?` (${$('k').dataset.dt})`:''}`,pt.mg!=null&&`Mg ${pt.mg}`,pt.inr!=null&&`INR ${pt.inr}`,L.anc!=null&&`ANC ${fmtN(Math.round(L.anc))}`,L.plt!=null&&`Plt ${fmtN(L.plt)}`,(L.ast!=null||L.alt!=null)&&`AST/ALT ${L.ast??'–'}/${L.alt??'–'}`,L.tbil!=null&&`T.bil ${L.tbil}`,L.alb!=null&&`Alb ${L.alb}`].filter(Boolean);
  if(lb.length) ptl.push('Lab: '+lb.join(' · '));
  ptl.push(`ประวัติแพ้ยา: ${$('allergy').value.trim()||'ไม่มี/ไม่ทราบ'}${pt.preg?' · ตั้งครรภ์/ให้นมบุตร':''}`);
  const probs=[];
  rows.forEach((r,i)=>{ const e=evs[i]; if(!noteAll&&!['flag','warn'].includes(e.status)) return;
    const d=e.drug, mm=e.master, nm=d?d.name:mm?mm[1]:r.raw.slice(0,50), u=d?unitTxt(d):'mg';
    const req=e.status==='flag'?'ขอพิจารณาปรับ':e.status==='warn'?'ขอ confirm':e.status==='ok'?'เหมาะสม':'ไม่มีกฎในฐาน';
    const dose=e.D!=null&&r.F!=null?`${fmtN(e.D)} ${u}/ครั้ง × ${freqLabel(r.F)} = ${fmtN(e.T)} ${u}/วัน`:e.D!=null?`${fmtN(e.D)} ${u}/ครั้ง`:'';
    const why=e.items.filter(m=>noteAll?m.lvl!=='info':(m.lvl==='flag'||m.lvl==='warn')).map(m=>m.txt);
    const rec=e.sugg&&(e.sugg.rx||e.sugg.txt)?`${e.sugg.where?e.sugg.where.replace(/\s+/g,' ')+': ':''}${e.sugg.rx||e.sugg.txt}`:'';
    const alt=e.items.some(m=>/^ประวัติแพ้/.test(m.txt)&&m.lvl!=='info')&&typeof xaAlt==='function'?xaAlt($('allergy').value,nm+' '+r.raw):null;
    const rl=relLabs(r,pt).filter(x=>x.v!=null).map(x=>`${x.name} ${fmtN(x.v)}${x.st==='low'?' (ต่ำ)':x.st==='high'?' (สูง)':''}${x.corr!=null?` corrected ${fmtN(Math.round(x.corr*100)/100)}`:''} [${x.lo}–${x.hi}]`).join(' · ');
    const P={nm,req,lvl:e.status,raw:r.raw,dose,why,rec,lab:rl,src:d&&d.src?d.src:'',alt:alt&&alt.txt}; noteRenal(P,e,r,d,pt,u);
    { const pb=e.items.find(m=>/^ผลิตภัณฑ์ :/.test(m.txt)); if(pb){ const ls=pb.txt.split('\n'), ref=ls.find(l=>/^อ้างอิง/.test(l)); P.ped=ls.filter(l=>!/^อ้างอิง/.test(l)); if(ref) P.src=ref.replace(/^อ้างอิง\s*:\s*/,''); P.dose=''; P.ptx='';
      P.why=P.why.filter(w=>w!==pb.txt&&!/^Azithromycin ขนาดรวมต่อคอร์ส/.test(w)); if(P.ped.some(l=>/ควรเป็น/.test(l))) P.rec=''; } }
    probs.push(P); });
  // แจ้งเพื่อทราบ: ประวัติแพ้ยาที่ประเมินแล้วใช้ได้ (แพ้ข้ามต่ำ)
  const infos=[]; rows.forEach((r,i)=>{ const e=evs[i]; const al=e.items.filter(m=>m.lvl==='info'&&/^ประวัติแพ้/.test(m.txt)); if(!al.length||['flag'].includes(e.status)) return;
    const d=e.drug, mm=e.master, nm=d?d.name:mm?mm[1]:r.raw.slice(0,50);
    al.forEach(m=>{ const mt=m.txt.match(/^ประวัติแพ้ (.+?) → (.+?): (.*)$/); const BL=d&&typeof XA!=='undefined'&&XA.some(x=>x[2]==='bl'&&x[1].test(nm));
      const alt=typeof xaAlt==='function'?xaAlt($('allergy').value,nm+' '+r.raw):null; infos.push({nm,raw:r.raw,a:mt?mt[1]:'',why:mt?mt[3]:m.txt,bl:BL,alt:alt&&alt.txt}); }); });
  const allergyTxt=$('allergy').value.trim();
  const ask=probs.some(p=>p.lvl==='flag')?'จึงเรียนมาเพื่อโปรดพิจารณาปรับขนาด/ทบทวนคำสั่งใช้ยาตามข้อเสนอข้างต้น':probs.some(p=>p.lvl==='warn')?'จึงเรียนมาเพื่อโปรด confirm คำสั่งใช้ยาดังกล่าว':infos.length?'จึงเรียนมาเพื่อโปรดทราบ':'ทุกรายการผ่านเกณฑ์ในฐานกฎ';
  const LN='━'.repeat(34);
  const T=[LN,'ใบปรึกษาแพทย์เรื่องการใช้ยา (Pharmacist Consult)',`${ward?'หอผู้ป่วย '+ward+' · ':''}วันที่ ${dt}`,LN,'','■ ข้อมูลผู้ป่วย',...ptl.map(x=>'  • '+x),'',`■ ปัญหาที่พบ (${probs.length} รายการ)`];
  probs.forEach((p,i)=>{ T.push('',`${i+1}) ${p.nm} — ${p.req}`); T.push(`   คำสั่งยา   : ${p.raw}`); if(p.ped) p.ped.forEach(l=>T.push('   '+l)); if(p.dose) T.push(`   ขนาดที่สั่ง : ${p.dose}`); if(p.lab) T.push(`   Lab        : ${p.lab}`);
    if(p.ptx) T.push(`   ข้อมูลผู้ป่วย: ${p.ptx}`); p.why.forEach((w,j)=>T.push(`   ${j?'            ':'เหตุผล     : '}${w}`)); if(p.rec) T.push(`   ข้อเสนอ    : ${p.rec}`); if(p.mon) T.push(`                ${p.mon}`); if(p.alt) T.push(`   ทางเลือก   : ${p.alt}`); if(p.src) T.push(`   อ้างอิง     : ${p.src}`); });
  if(!probs.length) T.push(infos.length?'  ไม่พบปัญหาขนาดยา':'  ทุกรายการผ่านเกณฑ์ในฐานกฎ');
  if(infos.length){ T.push('',`■ แจ้งเพื่อทราบ — ประวัติแพ้ยา (${infos.length} รายการ)`);
    infos.forEach((x,i)=>{ T.push('',`${i+1}) ${x.nm} — แจ้งเพื่อทราบ (ไม่ต้องเปลี่ยนยา)`,`   ประวัติแพ้  : ${allergyTxt||x.a}`,`   คำสั่งยา   : ${x.raw}`,`   การประเมิน : ${x.why}`);
      if(x.bl) T.push(`   เหตุผล     : การแพ้ข้ามระหว่าง penicillin กับ cephalosporin ขึ้นกับความคล้ายของ side chain (R1) มากกว่า beta-lactam ring`,`               เมื่อ R1 ต่างกัน อุบัติการณ์แพ้ข้าม <1–2% · ผู้ที่แพ้ penicillin แบบไม่รุนแรง (เช่น MP rash, urticaria`,`               ที่ไม่ใช่ anaphylaxis/SCAR) ใช้ cephalosporin ที่ R1 ต่างได้โดยไม่ต้องทดสอบก่อน`,`               (AAAAI/ACAAI Drug Allergy Practice Parameter 2022)`);
      T.push(`   ข้อเสนอ    : ให้ยาได้ตามคำสั่ง · เฝ้าระวังอาการแพ้หลังให้ยาครั้งแรก (ผื่น คัน บวม หายใจลำบาก) หากเกิดอาการให้หยุดยาและแจ้งแพทย์`); if(x.alt) T.push(`   ทางเลือก   : (หากแพทย์ต้องการเปลี่ยน) ${x.alt}`); }); }
  T.push('',ask,'',`ลงชื่อ ${who}`,`เภสัชกร งานบริการเภสัชกรรมผู้ป่วยใน กลุ่มงานเภสัชกรรม รพ.มหาสารคาม${tel?' · โทร '+tel:''}`,LN);
  noteGen=T.join('\n'); if(!noteEdited) $('note').value=noteGen; else { const st=$('noteEdStale'); if(st) st.textContent=noteGen!==$('note').dataset.base?'· ผลตรวจเปลี่ยนหลังแก้ — กด ↺ เพื่ออัปเดต':''; }
  const C={flag:'#b91c1c',warn:'#b45309',ok:'#15803d',none:'#475569'};
  noteHtml=`<div style="font-family:Sarabun,Tahoma,sans-serif;font-size:15px;line-height:1.55;color:#111">
<div style="font-size:18px;font-weight:700;border-bottom:2px solid #1d4ed8;padding-bottom:4px">ใบปรึกษาแพทย์เรื่องการใช้ยา (Pharmacist Consult)</div>
<div style="color:#475569">${ward?'หอผู้ป่วย '+esc(ward)+' · ':''}วันที่ ${dt}</div>
<div style="font-weight:700;margin-top:10px">ข้อมูลผู้ป่วย</div><ul style="margin:2px 0 6px 18px;padding:0">${ptl.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
<div style="font-weight:700">ปัญหาที่พบ (${probs.length} รายการ)</div>
${probs.map((p,i)=>`<div style="border-left:4px solid ${C[p.lvl]};padding:4px 10px;margin:8px 0;background:#f8fafc"><div><b>${i+1}) ${esc(p.nm)}</b> — <b style="color:${C[p.lvl]}">${esc(p.req)}</b></div>
<table style="border-collapse:collapse;font-size:14px"><tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">คำสั่งยา</td><td>${esc(p.raw)}</td></tr>${p.lab?`<tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">Lab</td><td>${esc(p.lab)}</td></tr>`:''}${p.dose?`<tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">ขนาดที่สั่ง</td><td><b>${esc(p.dose)}</b></td></tr>`:''}${p.ptx?`<tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">ข้อมูลผู้ป่วย</td><td>${esc(p.ptx)}</td></tr>`:''}${p.why.length?`<tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">เหตุผล</td><td>${p.why.map(w=>esc(w)).join('<br>')}</td></tr>`:''}${p.rec?`<tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">ข้อเสนอ</td><td><b style="color:#1d4ed8">${esc(p.rec)}</b>${p.mon?`<br><span style="color:#334155">${esc(p.mon)}</span>`:''}</td></tr>`:''}${p.alt?`<tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">ทางเลือก</td><td><b style="color:#047857">${esc(p.alt)}</b></td></tr>`:''}${p.src?`<tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">อ้างอิง</td><td style="font-size:12.5px">${esc(p.src)}</td></tr>`:''}</table></div>`).join('')}
${infos.length?`<div style="font-weight:700;margin-top:10px">แจ้งเพื่อทราบ — ประวัติแพ้ยา</div>${infos.map((x,i)=>`<div style="border-left:4px solid #1d4ed8;padding:4px 10px;margin:8px 0;background:#eff6ff"><div><b>${i+1}) ${esc(x.nm)}</b> — <b style="color:#1d4ed8">แจ้งเพื่อทราบ (ไม่ต้องเปลี่ยนยา)</b></div><table style="border-collapse:collapse;font-size:14px"><tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">ประวัติแพ้</td><td>${esc(allergyTxt||x.a)}</td></tr><tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">คำสั่งยา</td><td>${esc(x.raw)}</td></tr><tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">การประเมิน</td><td>${esc(x.why)}</td></tr>${x.bl?`<tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">เหตุผล</td><td>การแพ้ข้ามระหว่าง penicillin กับ cephalosporin ขึ้นกับความคล้ายของ side chain (R1) มากกว่า beta-lactam ring เมื่อ R1 ต่างกัน อุบัติการณ์แพ้ข้าม &lt;1–2% · ผู้ที่แพ้ penicillin แบบไม่รุนแรง (ไม่ใช่ anaphylaxis/SCAR) ใช้ cephalosporin ที่ R1 ต่างได้โดยไม่ต้องทดสอบก่อน <span style="font-size:12.5px">(AAAAI/ACAAI Drug Allergy Practice Parameter 2022)</span></td></tr>`:''}<tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">ข้อเสนอ</td><td><b style="color:#1d4ed8">ให้ยาได้ตามคำสั่ง · เฝ้าระวังอาการแพ้หลังให้ยาครั้งแรก (ผื่น คัน บวม หายใจลำบาก) หากเกิดอาการให้หยุดยาและแจ้งแพทย์</b></td></tr>${x.alt?`<tr><td style="vertical-align:top;padding:1px 8px 1px 0;color:#475569;white-space:nowrap">ทางเลือก</td><td><b style="color:#047857">(หากแพทย์ต้องการเปลี่ยน) ${esc(x.alt)}</b></td></tr>`:''}</table></div>`).join('')}`:''}<p style="margin:10px 0">${esc(ask)}</p><div style="text-align:right">ลงชื่อ ${esc(who)}<br><span style="font-size:13px;color:#475569">เภสัชกร งานบริการเภสัชกรรมผู้ป่วยใน กลุ่มงานเภสัชกรรม รพ.มหาสารคาม${tel?' · โทร '+esc(tel):''}</span></div></div>`;
}
function copyRich(html,text,okEl){ const done=m=>{ if(okEl){ okEl.textContent=m; setTimeout(()=>okEl.textContent='',2200);} };
  try{ if(window.ClipboardItem&&navigator.clipboard.write&&html){ navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([text],{type:'text/plain'})})]).then(()=>done('คัดลอกแล้ว'),()=>navigator.clipboard.writeText(text).then(()=>done('คัดลอกแล้ว (ข้อความ)'),()=>done('คัดลอกไม่ได้ — เลือกข้อความแล้วกด Ctrl+C'))); return; }
    navigator.clipboard.writeText(text).then(()=>done('คัดลอกแล้ว'),()=>done('คัดลอกไม่ได้ — กด Ctrl+C')); }catch(e){ done('คัดลอกไม่ได้ — กด Ctrl+C'); } }
function printHtml(html,landscape){ let pa=document.getElementById('printArea'); if(!pa){pa=document.createElement('div');pa.id='printArea';document.body.appendChild(pa);} pa.innerHTML=html;
  if(landscape){ const st=document.createElement('style'); st.id='pgL'; st.textContent='@page{size:A4 landscape;margin:10mm}'; document.head.appendChild(st); const rm=()=>{const s=document.getElementById('pgL'); if(s) s.remove();}; window.addEventListener('afterprint',rm,{once:true}); setTimeout(rm,4000); }
  window.print(); }
/* events: rows */
$('rows').addEventListener('change',ev=>{const t=ev.target,i=+t.dataset.i,k=t.dataset.k; if(k==null||isNaN(i))return; const r=rows[i];
  if(k==='F') r.F=t.value===''?null:+t.value;
  else if(k==='formIdx') r.formIdx=+t.value;
  else if(k==='drugId'){r.drugId=t.value; const d=KB.find(x=>x.id===r.drugId); r.formIdx=d&&d.forms?(d.forms.findIndex(f=>r.strength!=null&&f[2]===r.strength)):-1; if(d&&d.forms&&r.formIdx<0&&d.forms.length===1)r.formIdx=0;}
  else r[k]=t.value;
  if(r.issues) r.issues=r.issues.filter(x=>!(k==='F'&&/ความถี่/.test(x))&&!(k==='doseVal'&&/จำนวน/.test(x)));
  renderRows();});
$('rows').addEventListener('click',ev=>{const b=ev.target.closest('[data-del]'); if(!b)return; rows.splice(+b.dataset.del,1); renderRows();});

/* events: input modes */
function setMode(paste){$('mPaste').setAttribute('aria-pressed',paste);$('mKey').setAttribute('aria-pressed',!paste);$('pasteBox').hidden=!paste;$('keyBox').hidden=paste;}
$('mPaste').onclick=()=>setMode(true); $('mKey').onclick=()=>setMode(false);
function doParse(replace){ if(replace&&noteEdited&&typeof noteResetEd==='function') noteResetEd(); setTimeout(()=>pasteState('paste',`อ่านได้ ${rows.length} รายการ`),0); const tx=$('paste').value; if(tx!==EX_TXT){ demoClear(); kFromText(tx); } const ls=joinLines(labStrip(tx).split(/\n/)).map(parseLine).filter(Boolean); rows=replace?ls:rows.concat(ls); renderRows();}
$('parseRep').onclick=()=>doParse(true); $('parseAdd').onclick=()=>doParse(false);
$('clearRows').onclick=()=>{rows=[];renderRows();};
// เริ่มเคสใหม่: ล้างข้อมูลผู้ป่วย + ข้อความ + รายการยา เพื่อไม่ให้ค่าของผู้ป่วยคนก่อนค้าง
$('clearAll').onclick=()=>{ if(typeof noteResetEd==='function') noteResetEd();
  ['age','ageIn','bw','ht','scr','crclIn','egfrIn','inr','k','mgl','allergy','paste','hBw','lBw'].forEach(id=>{const el=$(id); if(el) el.value='';});
  $('mode').value=''; $('wbasis').value='auto'; $('preg').checked=false; $('tb').checked=false; if($('melio')) $('melio').checked=false;
  sex='M'; $('sexM').setAttribute('aria-pressed',true); $('sexF').setAttribute('aria-pressed',false);
  // ล้าง Lab ทุกช่อง (Lab ในแผงผู้ป่วย + ค่าที่อ่านจาก HIS) ไม่ให้ค่าของผู้ป่วยคนก่อนค้าง
  if(typeof LAB_DEF!=='undefined') LAB_DEF.forEach(([k,,,,fld])=>{ const el=$(fld||('L_'+k)); if(el) el.value=''; });
  if(typeof LAB_EXTRA!=='undefined') LAB_EXTRA.forEach(([k])=>{ const el=$('L_'+k); if(el) el.value=''; });
  ['labPaste','ptPaste','hDoses'].forEach(id=>{ const el=$(id); if(el) el.value=''; }); ['labMsg','ptMsg'].forEach(id=>{ const el=$(id); if(el) el.textContent=''; });
  document.querySelectorAll('aside.pt input:not([type=checkbox]):not([type=radio]), aside.pt textarea').forEach(el=>{ if(!/^cn/.test(el.id)) el.value=''; });
  rows=[]; const ex=document.getElementById('exNote'); if(ex) ex.remove();
  $('ageU').value='y'; renderRows(); renderHad(); renderLiq(); $('ageIn').focus();
};
$('dmList').innerHTML=DM.map(m=>`<option value="${esc(m[0]+' · '+m[1])}">`).join('')+SORTED.filter(d=>!DM.some(m=>m[8]===d.id)).map(d=>`<option value="${esc(d.name)}">`).join('');
$('kUnit').innerHTML=unitOpts('mg'); $('kFreq').innerHTML=FREQ_OPTS.map(([v,l])=>`<option value="${v}"${v==='2'?' selected':''}>${l}</option>`).join('');
$('kAdd').onclick=()=>{const v=$('kDrug').value.trim(); if(!v) return;
  const code=v.split(' · ')[0], m=DM.find(x=>x[0]===code), kd=SORTED.find(d=>d.name===v);
  const base=m?m[1]:kd?kd.name:v; const r=parseLine(base); if(!r) return;
  r.F=+$('kFreq').value; r.issues=[]; r.parsed=true;
  const st=+$('kSt').value, per=$('kStPer').value;
  if(st>0) r.stated={v:st,per,raw:`${st} mg/kg/${per}`};
  if($('kDose').value!==''){ r.doseVal=$('kDose').value; r.doseUnit=$('kUnit').value; }
  else if(st>0){ r.fromStated=true; r.doseUnit='mgkg'; r.doseVal=per==='day'?Math.round(st/r.F*1000)/1000:st; }
  else { r.doseVal=''; }
  const iv=+$('kIvVol').value, im=+$('kIvMin').value; if(iv>0||im>0) r.iv={vol:iv||null,min:im||null,rate:null};
  r.raw=base+' (คีย์จาก scan)'+(st>0?` · ${st} mg/kg/${per}`:'')+(iv>0?` · ผสม ${iv} ml`:'')+(im>0?` นาน ${im} นาที`:'');
  ['kSt','kIvVol','kIvMin'].forEach(id=>$(id).value='');
  if(kd&&!r.drugId) r.drugId=kd.id;
  rows.push(r); $('kDose').value=''; $('kDrug').value=''; renderRows();};
$('kDrug').addEventListener('change',()=>{const m=DM.find(x=>x[0]===$('kDrug').value.split(' · ')[0]); if(m&&m[7]) $('kUnit').value=m[7][0]==='ml'?'ml':'unit';});

/* events: patient */
function setSex(s){sex=s;$('sexM').setAttribute('aria-pressed',s==='M');$('sexF').setAttribute('aria-pressed',s==='F');renderRows();renderHad();}
$('sexM').onclick=()=>setSex('M'); $('sexF').onclick=()=>setSex('F');
['age','bw','ht','scr','crclIn','egfrIn','inr','k','mgl','allergy'].forEach(id=>$(id).addEventListener('input',()=>{renderRows(); if(id==='bw'){ $('hBw').value=$('bw').value; renderHad(); }}));
['mode','wbasis','preg','tb'].forEach(id=>$(id).addEventListener('change',renderRows));

/* note */
function setNote(all){noteAll=all;$('nProb').setAttribute('aria-pressed',!all);$('nAll').setAttribute('aria-pressed',all);renderRows();}
$('nProb').onclick=()=>setNote(false); $('nAll').onclick=()=>setNote(true);
$('copyNote').onclick=()=>copyRich(noteEdited?txtHtml($('note').value):noteHtml,$('note').value,$('toast'));
// ใบ consult แก้ไขได้: พิมพ์แก้ → คัดลอก/พิมพ์ใช้ข้อความที่แก้ · ไม่ถูกทับเมื่อผลตรวจคำนวณใหม่ จนกว่าจะกด ↺
$('note').addEventListener('input',e=>{ if(!e.isTrusted) return; if(!noteEdited){ noteEdited=true; $('note').dataset.base=noteGen; } $('noteEd').hidden=false; });
function noteResetEd(){ noteEdited=false; $('noteEd').hidden=true; $('noteEdStale').textContent=''; $('note').value=noteGen; }
$('noteReset').onclick=()=>{ noteResetEd(); renderRows(); };
$('printNote').onclick=()=>{ if(noteEdited) printHtml(`<pre style="font-family:Sarabun,Tahoma,sans-serif;font-size:15px;line-height:1.55;white-space:pre-wrap">${esc($('note').value)}</pre>`); else if(noteHtml) printHtml(noteHtml); };
[['cnName','name'],['cnTitle','title'],['cnTel','tel'],['cnWard','ward']].forEach(([id,k])=>{ const el=$(id); const v=cnPref(k); if(v&&k!=='ward') el.value=v; el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{ if(k!=='ward') cnPref(k,el.value); renderRows(); }); });

/* tabs */
const TABS=['screen','mr','had','liq','dex','opi','pk','tl','dtl','wf','arv','neo','tbx','iou','cmt','crrt','adr','rash','rca','ref','kb'];
function tab(n){TABS.forEach(t=>{$('t-'+t).setAttribute('aria-selected',t===n);$('p-'+t).hidden=t!==n;});}
TABS.forEach(t=>$('t-'+t).onclick=()=>tab(t));

/* HAD */
$('hDrug').innerHTML=Object.entries(HAD).map(([k,h])=>`<option value="${k}">${h.name} (${h.amps?h.amps.map(a=>a[1]).join(', '):h.ampTxt})</option>`).join('');
// ขนาด amp ที่เลือก (ยาที่มีหลายขนาด เช่น Fentanyl 100 mcg/2 ml · 500 mcg/10 ml)
const hadAmp=k=>{ const h=HAD[k]; if(!h.amps) return {v:h.amp,t:h.ampTxt}; const v=+$('hAmpSz').value||h.amp; return {v,t:(h.amps.find(a=>a[0]===v)||h.amps[0])[1]}; };
function hadAmpSel(k,want){ const h=HAD[k], el=$('hAmpSz'); $('hAmpSzW').hidden=!h.amps; if(!h.amps){ el.innerHTML=''; return; } el.innerHTML=h.amps.map(a=>`<option value="${a[0]}">${a[1]}</option>`).join(''); if(want&&h.amps.some(a=>a[0]===want)) el.value=want; }
$('hInd').innerHTML=HEP_IND.map((x,i)=>`<option value="${i}">${x[0]}</option>`).join('');
const HAD_EX={amio:[900,500,33],ntg:[50,250,6],propofol:[500,50,10],cisatra:[100,50,3],dexmed:[200,100,8.5],ne:[8,125,15],adr:[10,100,10],dopa:[250,250,10],dobu:[250,250,10],nica:[10,100,25],fenta:[500,100,5],kcl:[40,1000,80],mg:[20,460,25],hep:[10000,100,10]};
function loadHadEx(){const k=$('hDrug').value,e=HAD_EX[k]; $('hAmt').value=e[0];$('hVol').value=e[1];$('hRate').value=e[2];$('hAmp').value=+(e[0]/hadAmp(k).v).toFixed(2);}
function hadNote(k,h,o,cu,V){
  const st=o.checks.some(c=>c.lvl==='flag')?'ต้อง consult':o.checks.some(c=>c.lvl==='warn')?'ทบทวน':'OK';
  const lineSel=$('hLine');
  const amt=V?V.amt:$('hAmt').value, amp=V?V.amp:$('hAmp').value, vol=V?V.vol:$('hVol').value, rate=V?V.rate:$('hRate').value, bw=V?V.bw:$('hBw').value;
  const line=V?V.line:(lineSel&&lineSel.value?lineSel.options[lineSel.selectedIndex].text:'');
  const S=(typeof HAD_STD!=='undefined'&&HAD_STD[k])||{}, ic={ok:'✓',warn:'⚠',flag:'✗',info:'•'}, f=x=>fmtN(Math.round(x*1000)/1000);
  const raw=V?V.raw:(hadList[hadSel]&&hadList[hadSel].had&&hadList[hadSel].had.key===k?hadList[hadSel].raw:'');
  const g=V?V.seg:(hadList[hadSel]&&hadList[hadSel].had&&hadList[hadSel].had.key===k?hadList[hadSel].had:null);
  const used=new Set(), pick=re=>{ const c=o.checks.find((c,ix)=>!used.has(ix)&&re.test(c.txt)); if(c) used.add(o.checks.indexOf(c)); return c; };
  const verdict=c=>c?(c.lvl==='ok'?'✓ เหมาะสม':c.lvl==='flag'?'✗ ไม่เหมาะสม':'⚠ ไม่เหมาะสม'):'';
  const L=[`■ ${h.name} — ${st}`];
  if(raw) L.push(`คำสั่ง : ${raw.replace(/\s+/g,' ').trim()}`);
  if(g&&g.segN) L.push(`ชุดที่ใช้ : ${g.segTxt} (ชุด ${g.segNo}/${g.segN}${g.segNo===g.segN?' — ล่าสุด':''})`);
  L.push(h.neat?`สูตร   : ไม่เจือจาง = ${f(o.conc)} ${cu}`:`สูตร   : ${amt} ${h.u}${amp?` (${amp} amp)`:''} ÷ ${vol} ml = ${f(o.conc)} ${cu}`);
  // Dose: สูตร + ความเหมาะสม
  const dc=pick(/^Dose\s/i)||pick(/\d\s*(?:mg|mcg|unit|units|mEq|g)\s*(?:\/\s*kg)?\s*\/\s*(?:h|hr|min)\b/i), du=String(o.doseU||''), mu=du.match(/^(mg|mcg|g|meq|mEq|unit|units)\s*\/\s*(?:(kg)\s*\/\s*)?(min|h|hr)$/i);
  if(+rate>0&&o.perH!=null){ let st2=`${f(o.conc)} ${cu} × ${rate} ml/h = ${f(o.perH)} ${h.u}/h`;
    if(mu&&o.dose!=null&&(mu[2]||/min/i.test(mu[3])||mu[1].toLowerCase()!==h.u.toLowerCase())){ const cv={'mg>mcg':'×1,000','mcg>mg':'÷1,000','g>mg':'×1,000'}[h.u.toLowerCase()+'>'+mu[1].toLowerCase()]; st2+=` → ${[cv,/min/i.test(mu[3])&&'÷60',mu[2]&&bw&&`÷${bw} kg`].filter(Boolean).join(' ')} = ${f(o.dose)} ${du}`; }
    L.push(`Dose   : ${st2}`); }
  else L.push(`Dose   : ${o.dose!=null?f(o.dose)+' '+du:'– (ไม่ระบุ rate)'}`);
  if(dc) L.push(`         ${verdict(dc)}${dc.lvl==='ok'?'':' เพราะ'} ${dc.txt.replace(/^Dose\s*[\d.,]+\s*\S+\s*/i,'')}`);
  // Conc: แยกสาย peripheral / central
  const cc=pick(/^Conc\s/i), mc=String(S.maxConc||'');
  const pm=mc.match(/peripheral\s*≤\s*([\d.]+)\s*([^\s·,]*)/i), cm=mc.match(/central\s*≤\s*([\d.]+)\s*([^\s·,]*)/i);
  if(pm||cm){ L.push('Conc   :');
    const row=(nm,m)=>{ if(!m) return; const lu=m[2]||cu, perL=/\/\s*L\b/i.test(lu)&&/\/\s*ml/i.test(cu), cv=perL?o.conc*1000:o.conc, lim=+m[1], ok=cv<=lim*1.0001, sel=line&&new RegExp(nm,'i').test(line);
      L.push(`  • ${nm==='Peripheral'?'Peripheral':'Central   '} : ${ok?'✓ เหมาะสม':'✗ ไม่เหมาะสม เพราะ'} ${f(cv)} ${ok?'≤':'>'} ${m[1]} ${lu} (มาตรฐานกำหนด ≤ ${m[1]} ${lu})${sel?' ← สายที่สั่ง':''}`); };
    row('Peripheral',pm); row('Central',cm); }
  else if(cc) L.push(`Conc   : ${f(o.conc)} ${cu} ${verdict(cc)} — ${cc.txt}`);
  else L.push(`Conc   : ${o.concTxt||f(o.conc)+' '+cu}${mc?` (มาตรฐาน ${mc})`:''}`);
  if(k==='kcl') L.push(`K      : ${o.k!=null?o.k+' mEq/L'+($('k').dataset.dt?` (${$('k').dataset.dt})`:''):'– (ไม่มีค่า K)'}`);
  // ต่อวัน + จ่าย
  const dd=pick(/ต่อวัน|\/day|mg\/วัน/i);
  if(+rate>0&&o.perDay!=null) L.push(`ต่อวัน : ${rate} ml/h × 24 = ${fmtN(+rate*24)} ml = ${f(o.perDay)} ${h.u}${dd?` ${dd.lvl==='ok'?'✓':ic[dd.lvl]} ${dd.txt.replace(/^ต่อวัน\s*[\d.,]+\s*\S+\s*/,'')}`:''}`);
  L.push(k==='kcl'?`จ่าย   : ${o.ampDispense??'–'} amp (${o.kclDoses||1} ครั้ง × ${o.ampPerDose??'–'} amp${o.kclDefault?' — ไม่ระบุจำนวนครั้ง จ่าย dose เดียว':''})`:`จ่าย   : ${o.ampDispense??'–'} ${h.pack||'amp'}/วัน${h.amps?` (${V&&o.ampTxt?o.ampTxt:hadAmp(k).t})`:''}${o.bottle&&o.bottle[0]?` · ${o.bottle[0]}`:''}`);
  const rest=o.checks.filter((c,ix)=>!used.has(ix)&&c.lvl!=='info'), info=o.checks.filter((c,ix)=>!used.has(ix)&&c.lvl==='info');
  if(rest.length||info.length){ L.push('อื่นๆ  :'); rest.concat(info).forEach(c=>L.push(`  ${ic[c.lvl]||'•'} ${c.txt}`)); }
  if(S.usual||S.maxDose) L.push(`มาตรฐาน: ${[S.usual&&'usual '+S.usual,S.maxDose&&'max '+S.maxDose].filter(Boolean).join(' · ')}`);
  L.push('ผู้ตรวจ ............................ (check2)');
  return L.join('\n'); }
// วิธีคำนวณทีละขั้น (ให้ตรวจย้อนได้)
function hadSteps(k,h,o,cu){ try{
  const amt=+$('hAmt').value, vol=+$('hVol').value, rate=+$('hRate').value, bw=+$('hBw').value, A=hadAmp(k), u=h.u, S=[], f=x=>fmtN(Math.round(x*1000)/1000);
  const am=String(A.t||'').match(/([\d.,]+)\s*(mg|mcg|g|meq|unit|units|iu)\s*\/\s*([\d.]+)\s*ml/i), c0=am?(+am[1].replace(/,/g,''))/(+am[3]):null;
  const cur=hadList[hadSel], g=cur&&cur.had&&cur.had.key===k?cur.had:null, seg=g&&g.segs?g.segs[(g.segNo||g.segs.length)-1]:null;
  let dml=g&&g.segTxt&&/^\s*[\d.]+\s*(ml|cc)\s*:/i.test(g.segTxt)?+g.segTxt.match(/^\s*([\d.]+)/)[1]:null;
  if(dml==null&&g&&!g.segs&&cur&&/([\d.]+)\s*(?:ml|cc)\s*:/i.test(cur.raw)&&c0&&Math.abs(+cur.raw.match(/([\d.]+)\s*(?:ml|cc)\s*:/i)[1]*c0-amt)<0.01) dml=+cur.raw.match(/([\d.]+)\s*(?:ml|cc)\s*:/i)[1];
  if(c0) S.push(`ความแรงยา: ${esc(A.t)} → ${f(+am[1].replace(/,/g,''))} ÷ ${f(+am[3])} = <b>${f(c0)} ${u}/ml</b>`);
  if(dml!=null&&c0) S.push(`ปริมาณยาที่ผสม: ${f(dml)} ml × ${f(c0)} ${u}/ml = <b>${f(amt)} ${u}</b>${A.v?` (= ${f(amt)} ÷ ${f(A.v)} = ${f(amt/A.v)} amp)`:''}`);
  else if(A.v&&amt) S.push(`ปริมาณยา: ${f(amt)} ${u}${A.v?` = ${f(amt)} ÷ ${f(A.v)} ${u}/amp = ${f(amt/A.v)} amp`:''}`);
  if(vol&&!h.neat) S.push(`ความเข้มข้น: ${f(amt)} ${u} ÷ ${f(vol)} ml = <b>${f(o.conc)} ${cu}</b>${dml!=null?` <span class="hint">(ถ้า ${f(vol)} ml เป็นสารน้ำที่เติมเพิ่ม ปริมาตรรวม = ${f(vol+dml)} ml → ${f(amt/(vol+dml))} ${cu})</span>`:''}`);
  if(rate) S.push(`ยาต่อชั่วโมง: ${f(rate)} ml/h × ${f(o.conc)} ${cu} = <b>${f(o.perH)} ${u}/h</b>`);
  const du=String(o.doseU||''); if(o.dose!=null&&rate){ const m=du.match(/^(mg|mcg|g|meq|mEq|unit|units)\s*\/\s*(?:(kg)\s*\/\s*)?(min|h|hr)$/i);
    if(m){ const tu=m[1].toLowerCase(), fu=u.toLowerCase(); let x=o.perH, st=`${f(o.perH)} ${u}/h`;
      const conv={'mg>mcg':1000,'mcg>mg':0.001,'g>mg':1000,'mg>g':0.001}[fu+'>'+tu]; if(conv){ x*=conv; st+=` × ${conv>=1?fmtN(conv):'1/'+fmtN(1/conv)} (${u}→${m[1]})`; }
      if(/min/i.test(m[3])){ x/=60; st+=' ÷ 60 นาที'; } if(m[2]&&bw){ x/=bw; st+=` ÷ ${f(bw)} kg`; }
      S.push(`Dose: ${st} = <b>${f(x)} ${esc(du)}</b>`); }
    else S.push(`Dose: <b>${f(o.dose)} ${esc(du)}</b>`); }
  if(rate) S.push(`ต่อวัน: ${f(rate)} ml/h × 24 = ${f(rate*24)} ml · ยา ${f(o.perH)} × 24 = <b>${f(o.perDay)} ${u}/วัน</b>${A.v?` = ${f(o.perDay/A.v)} amp`:''}`);
  if(o.bottle&&/^ผสม/.test(o.bottle[0])&&A.v) S.push(`จ่าย: "${f(amt)} ${u}/${f(vol)} ml" = ความเข้มข้น ไม่ใช่ปริมาตรเตรียม · ยาต่อวัน ${f(o.perDay)} ${u} ÷ ${f(A.v)} = ${f(o.perDay/A.v)} amp → ปัดขึ้น <b>${o.ampDispense} amp/วัน</b>`);
  else if(o.bottle&&/syringe/.test(o.bottle[0])&&A.v) S.push(`จ่าย: ${esc(o.bottle[0])} — ต่อ syringe ใช้ยา ${f(vol*o.conc)} ${u} = ${f(vol*o.conc/A.v)} amp → ปัดขึ้น ${Math.ceil(vol*o.conc/A.v-1e-9)} amp/syringe → <b>${o.ampDispense} amp/วัน</b>`);
  else if(o.bottle&&A.v) S.push(`จ่าย: เตรียม ${esc(o.bottle[0])} ที่ความเข้มข้น ${f(o.conc)} ${cu} (amp ที่เปิดแล้วไม่แบ่งข้ามถุง ปัดขึ้นต่อถุง) → <b>${o.ampDispense} amp/วัน</b>`);
  if(!S.length) return '';
  return `<details open class="labbox" style="margin:0 0 12px"><summary><b>วิธีคำนวณ (ตรวจย้อนได้)</b></summary><ol style="margin:6px 0 0;padding-left:20px;line-height:1.7">${S.map(x=>`<li>${x}</li>`).join('')}</ol></details>`;
 }catch(e){ return ''; } }
function renderHad(){
  const k=$('hDrug').value,h=HAD[k];
  $('hAmtLab').textContent=`ปริมาณยาในขวด (${h.u})`; $('hInfo').textContent=[hadAmp(k).t,h.dil,h.note].filter(Boolean).join(' · ');
  $('hLineW').hidden=!(k==='kcl'||HAD[k].periph!=null); $('hLine').querySelector('[value=restrict]').hidden=k!=='kcl'; if(k!=='kcl'&&$('hLine').value==='restrict') $('hLine').value='peripheral'; $('hIndW').hidden=k!=='hep';
  const pt=getPt(); if(!$('hBw').value&&$('bw').value) $('hBw').value=$('bw').value;
  $('hDosesW').hidden=k!=='kcl';
  const o=hadCalc(k,{k:k==='kcl'?pt.k:null,doses:k==='kcl'?$('hDoses').value:null,bw:$('hBw').value,amt:$('hAmt').value,vol:$('hVol').value,rate:$('hRate').value,line:$('hLine').value,hepInd:$('hInd').value,crcl:pt.dial?0:pt.crcl,amp:hadAmp(k).v,ampTxt:hadAmp(k).t,dil:hadDil[k]||''});
  if(o.conc==null){$('hOut').innerHTML='<div class="empty">กรอกปริมาณยา ปริมาตร และ rate</div>';return}
  const cu=h.u==='mcg'?'mcg/ml':h.u==='mEq'?'mEq/ml':h.u==='g'?'g/ml':h.u==='unit'?'unit/ml':'mg/ml';
  const kv=[['ความเข้มข้น',o.concTxt||`${fmtN(o.conc)} ${cu}`],['ต่อชั่วโมง',`${fmtN(o.perH)} ${h.u}/h`],['ต่อวัน (24 ชม.)',`${fmtN(o.perDay)} ${h.u}`],['สารน้ำต่อวัน',`${r0(o.volDay)} ml`]];
  if(h.amps&&o.perDay>0){ const big=Math.max(...h.amps.map(a=>a[0])), sm=Math.min(...h.amps.map(a=>a[0])); let best=null;
    for(let nb=0;nb<=Math.ceil(o.perDay/big);nb++){ const ns=Math.max(0,Math.ceil((o.perDay-nb*big)/sm-1e-9)), tot=nb*big+ns*sm, c={nb,ns,tot,waste:tot-o.perDay,n:nb+ns}; if(!best||c.waste<best.waste-1e-9||(Math.abs(c.waste-best.waste)<1e-9&&c.n<best.n)) best=c; }
    if(best) kv.push(['จ่ายแบบผสมขนาด (เหลือทิ้งน้อยสุด)',`${[best.nb?`${big} × ${best.nb}`:'',best.ns?`${sm} × ${best.ns}`:''].filter(Boolean).join(' + ')} = ${fmtN(best.tot)} ${h.u}`]); }
  if(o.maxRate) kv.push([h.dose==='mgmin'?`Rate ที่ ${h.rangeMgMin[1]} mg/min`:h.dose==='mcgmin'?`Rate สูงสุดที่ ${h.rangeMin[1]} mcg/min`:h.dose==='mgkgh'?`Rate สูงสุดที่ ${h.rangeKgH[1]} mg/kg/h`:h.range?`Rate สูงสุดที่ ${h.range[1]} mcg/kg/min`:h.rangeKgH?`Rate สูงสุดที่ ${h.rangeKgH[1]} mcg/kg/h`:'Rate สูงสุด',`${r1(o.maxRate)} ml/h`]);
  if(o.bottle) kv.push(['เตรียมต่อวัน (ประหยัดยาสุด)',o.bottle[0]]);
  if(o.alt) kv.push(['เทียบ',o.alt.txt]);
  if(k==='kcl') kv.push(['จ่ายยา',`${o.ampDispense} amp (${o.kclDoses} ครั้ง × ${o.ampPerDose} amp)${o.kclDefault?' · ไม่ระบุจำนวนครั้ง = 1 dose':''}`]); else kv.push(['จ่ายยาต่อวัน',`${o.ampDispense} ${h.pack||'amp'}${h.amps?` (${hadAmp(k).t})`:''}`]);
  const oth=hadOtherNotes(), allNote=[hadNote(k,h,o,cu),...oth.map(x=>x.txt)].join('\n\n');
  const multi=oth.length?`<div class="band w" style="margin-bottom:10px"><b>คำสั่งนี้มียา HAD ${oth.length+1} รายการ</b> — ด้านล่างแสดงรายละเอียด ${esc(h.name)} · รายการอื่น: ${oth.map(x=>`<button type="button" class="btn sm" data-ho="${x.i}">${esc(x.name)} · ${esc(x.st)}</button>`).join(' ')} · note ด้านล่างรวมทุกรายการแล้ว</div>`:'';
  const cur=hadList[hadSel], hraw=cur&&cur.had&&cur.had.key===k?cur.raw:'', hst=o.checks.some(c=>c.lvl==='flag')?'flag':o.checks.some(c=>c.lvl==='warn')?'warn':'ok', hcnt={}; o.checks.forEach(c=>hcnt[c.lvl]=(hcnt[c.lvl]||0)+1);
  const head=`<div class="ohead"><div class="ohl"><span class="pill ${hst}">${ST_TXT[hst]}</span> <b>${esc(h.name)}</b></div>${hraw?`<div class="raw" style="margin:4px 0">${esc(hraw)}</div>`:'<div class="hint">กรอกเอง (ไม่ได้อ่านจากคำสั่ง)</div>'}<div class="ojump">${['flag','warn','ok','info'].filter(l=>hcnt[l]).map(l=>`<button type="button" class="pill ${l} jp" data-hj="${l}" title="กดเพื่อไปที่รายการ">${LVL_TXT[l]} ${hcnt[l]}</button>`).join(' ')}</div></div>`;
  $('hOut').innerHTML=multi+head+`<h2>ผลคำนวณ</h2>
   <div class="big" style="margin-bottom:12px"><span class="n">${fmtN(o.dose)}</span><span class="u">${esc(o.doseU||'')}</span></div>
   <dl class="kv" style="margin-bottom:12px">${kv.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
   ${hadSteps(k,h,o,cu)}
   <ul class="msgs">${o.checks.map(m=>`<li data-l="${m.lvl}"><span class="tag ${m.lvl}">${LVL_TXT[m.lvl]}</span><span>${esc(m.txt)}</span></li>`).join('')}</ul>
   <p class="hint" style="margin:12px 0 4px">ข้อความ note</p>
   <div class="inrow" style="justify-content:flex-end;margin:-26px 0 4px"><button class="btn sm pri" id="hCopy" type="button">คัดลอก</button><span class="toast" id="hToast"></span></div>
   <div class="note" id="hNote" style="min-height:auto;white-space:pre-wrap;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13.5px;line-height:1.6">${esc(allNote)}</div>`;
  $('hCopy').onclick=()=>copyRich('',allNote,$('hToast'));
  $('hOut').querySelectorAll('[data-hj]').forEach(b=>b.onclick=()=>jumpTo($('hOut'),'li[data-l="'+b.dataset.hj+'"]',b));
  $('hOut').querySelectorAll('[data-ho]').forEach(b=>b.onclick=()=>{ hadSel=+b.dataset.ho; hadFill(hadList[hadSel]); });
}
$('hDrug').addEventListener('change',()=>{hadDil={}; hadList=[]; $('hDoses').value='';hadAmpSel($('hDrug').value);loadHadEx();renderHad();});
$('hAmpSz').addEventListener('change',()=>{const a=+$('hAmt').value;$('hAmp').value=a>0?+(a/hadAmp($('hDrug').value).v).toFixed(2):'';renderHad();});
$('hAmp').addEventListener('input',()=>{const a=+$('hAmp').value;if(a>0)$('hAmt').value=+(a*hadAmp($('hDrug').value).v).toFixed(3);renderHad();});
['hAmt','hVol','hRate','hBw','hDoses'].forEach(id=>$(id).addEventListener('input',()=>{if(id==='hAmt'){const a=+$('hAmt').value;$('hAmp').value=a>0?+(a/hadAmp($('hDrug').value).v).toFixed(2):'';}renderHad();}));
['hLine','hInd'].forEach(id=>$(id).addEventListener('change',renderHad));
// วางคำสั่งยา HAD → เติมช่องอัตโนมัติ (ใช้ตัวอ่านเดียวกับหน้าคัดกรอง)
const hMsg=m=>{ const e=$('hPMsg'); if(e){ e.textContent=m+(hadRateFrom?' · rate จากระยะเวลา: '+hadRateFrom:'')+(hadKMsg||''); e.style.whiteSpace='normal'; } };
var hadDil={};
function hadFill(r){ const h=r.had; hadRateFrom=h.rateFrom||''; hadDil={[h.key]:h.dil||''}; $('hDrug').value=h.key; hadAmpSel(h.key,h.amp||(HAD[h.key].amps&&h.amt>0&&h.amt%500===0&&h.amt>=500?500:null)); $('hAmt').value=h.amt>0?h.amt:''; $('hAmp').value=h.amt>0?+(h.amt/hadAmp(h.key).v).toFixed(2):''; $('hVol').value=h.vol>0?h.vol:''; $('hRate').value=h.rate!=null?h.rate:''; $('hDoses').value=h.doses||'';
  $('hLine').value=h.line||'peripheral'; if(!$('hBw').value&&$('bw').value) $('hBw').value=$('bw').value; renderHad();
  const miss=[!(h.amt>0)&&'ปริมาณยา',!(h.vol>0)&&'สารน้ำ (ml)',h.rate==null&&'rate (ml/h)'].filter(Boolean);
  hMsg(miss.length?`อ่านได้บางส่วน — กรอกเพิ่ม: ${miss.join(', ')}`:`อ่านแล้ว: ${HAD[h.key].name} ${h.amt} ${HAD[h.key].u} / ${h.vol} ml · ${h.rate} ml/h${h.how==='conc'?` (สูตร ${fmtN(h.amt/h.vol)} mg/ml · ใช้ ${fmtN(h.rate*24)} ml/วัน → ถุง ${h.vol} ml${Math.ceil(h.rate*24/h.vol)>1?` × ${Math.ceil(h.rate*24/h.vol)} ถุง/วัน`:''})`:''}${h.line?'':' · ไม่ระบุสาย ตั้งเป็น Peripheral (เปลี่ยนได้)'}`); }
var hadList=[], hadSel=0, hadLastT='', hadKMsg='', hadRateFrom='';
function hadFromText(t){ if(String(t||'').trim()&&t!==hadLastT){ demoClear(); const kg=kFromText(t); hadKMsg=kg.length?' · อ่าน Lab จากข้อความ: '+kg.join(', '):''; } const rs=joinLines(labStrip(String(t||'')).split(/\n/)).map(parseLine).filter(r=>r&&r.had).flatMap(r=>r.had.segs?r.had.segs.map((g,j,A)=>({...r,had:{...r.had,amt:g.amt,vol:g.vol,rate:g.rate!=null?g.rate:r.had.rate,segTxt:g.txt,segNo:j+1,segN:A.length}})):[r]), pk=$('hPick'); const same=t===hadLastT&&hadSel<rs.length; hadLastT=t; hadList=rs; if(!same){ hadSel=0; const lastSeg=rs.findIndex(r=>r.had.segNo&&r.had.segNo===r.had.segN); if(lastSeg>=0) hadSel=lastSeg; }
  if(!rs.length){ pk.innerHTML=''; pasteState('hPaste','<span style="color:#b45309">อ่านไม่พบยา HAD</span>'); hMsg('ไม่พบยา HAD ที่คำนวณได้ในข้อความ (เช่น Norepinephrine, Dopamine, Adrenaline, KCl, MgSO4, Heparin, Insulin)'); return; }
  pk.innerHTML=rs.length>1?'<span class="hint">พบ '+rs.length+' รายการ เลือก:</span>'+rs.map((r,i)=>`<button type="button" class="btn sm${i===hadSel?' pri':''}" data-hp="${i}">${esc(HAD[r.had.key].name)} ${fmtN(r.had.amt||0)}/${r.had.vol||''}${r.had.rate!=null?` · ${r.had.rate} ml/h`:''}${r.had.segN?` (ชุด ${r.had.segNo}/${r.had.segN}${r.had.segNo===r.had.segN?' ล่าสุด':''})`:''}</button>`).join(''):'';
  pasteState('hPaste',`อ่านได้ ${rs.length} รายการ`+(rs.length>1?' (เลือกปุ่มด้านล่าง)':''));
  pk.querySelectorAll('[data-hp]').forEach(b=>b.onclick=()=>{ hadSel=+b.dataset.hp; pk.querySelectorAll('[data-hp]').forEach(x=>x.classList.toggle('pri',x===b)); hadFill(rs[hadSel]); }); hadFill(rs[hadSel]); }
// note ของยา HAD รายการอื่นที่อยู่ในคำสั่งเดียวกัน (คำนวณจากคำสั่ง ไม่ใช่จากช่องกรอก)
function hadOtherNotes(){ if(hadList.length<2) return []; const pt=getPt(), bw=$('hBw').value||$('bw').value;
  return hadList.map((r,i)=>{ if(i===hadSel) return null; const x=r.had, H=HAD[x.key]; const ap=x.amp||H.amp;
    const o=hadCalc(x.key,{k:x.key==='kcl'?pt.k:null,doses:x.doses,bw,amt:x.amt,vol:x.vol,rate:x.rate,line:x.line||'peripheral',crcl:pt.dial?0:pt.crcl,amp:ap,ampTxt:x.ampTxt||H.ampTxt,dil:x.dil||''});
    if(o.conc==null) return {i,name:H.name,st:'อ่านไม่ครบ',txt:`■ ${H.name} — อ่านคำสั่งไม่ครบ (ยา ${x.amt||'–'} ${H.u} · สารน้ำ ${x.vol||'–'} ml · rate ${x.rate??'–'} ml/h) — กดปุ่มชื่อยาเพื่อกรอกเอง`};
    const cu=H.u==='mcg'?'mcg/ml':H.u==='mEq'?'mEq/ml':H.u==='g'?'g/ml':H.u==='unit'?'unit/ml':'mg/ml';
    const st=o.checks.some(c=>c.lvl==='flag')?'ต้อง consult':o.checks.some(c=>c.lvl==='warn')?'ทบทวน':'OK (check2)';
    return {i,name:H.name,st,o,txt:hadNote(x.key,H,o,cu,{seg:x.segN?x:null,raw:r.raw,rateFrom:x.rateFrom||'',amt:x.amt,amp:+(x.amt/ap).toFixed(2),vol:x.vol,rate:x.rate,bw,line:x.line==='central'?'Central':'Peripheral'})}; }).filter(Boolean); }
{ let t=0; $('hPaste').addEventListener('input',()=>{ clearTimeout(t); t=setTimeout(()=>{ if($('hPaste').value.trim()) hadFromText($('hPaste').value); },700); });
  $('hRead').onclick=()=>hadFromText($('hPaste').value); $('hClr').onclick=()=>{ $('hPaste').value=''; $('hPick').innerHTML=''; hadList=[]; hadLastT=''; hadKMsg=''; hadRateFrom=''; ['hAmt','hAmp','hVol','hRate','hDoses'].forEach(id=>{ const e=$(id); if(e) e.value=''; }); hMsg(''); $('hPaste').dispatchEvent(new Event('input')); renderHad(); $('hPaste').focus(); };
  $('hFromScr').onclick=()=>{ const rs=(typeof rows!=='undefined'?rows:[]).filter(r=>r.had); if(!rs.length){ hMsg('หน้าคัดกรองไม่มียา HAD'); return; } $('hPaste').value=rs.map(r=>r.raw).join('\n'); hadFromText($('hPaste').value); }; }


/* ===== ยาน้ำเด็ก: แปลงขนาด ↔ ml และจำนวนขวด ===== */
function bottleOf(name){const ms=[...name.matchAll(/(?<![\/\d.])(\d+(?:\.\d+)?)\s*ML\b(?!\s*\/)/gi)]; return ms.length?+ms[ms.length-1][1]:null;}
const LIQ=DM.map(m=>{let kb=m[8]?KB.find(k=>k.id===m[8]):null; let conc=null,u='mg';
  const looksLiq=/syr|susp|drop|elixir|solution|sus\.|ml/i.test(m[1])&&!/inj|infusion|nss|\bd5|เบอร์|ล้าง/i.test(m[1]+m[4]);
  if(!looksLiq) return null;
  if(!kb) kb=KB.find(k=>k.match&&k.match.test(m[1]+' '+(m[2]||'')))||null;
  if(kb&&kb.forms){const f=kb.noMasterStrength?kb.forms.find(f=>f[3]==='ml'&&f[0].test(m[1])):(m[7]&&m[7][0]==='ml'?null:kb.forms.find(f=>f[3]==='ml'&&f[0].test(m[1]))); if(f){conc=f[2];u=kb.unit||'mg';}}
  if(conc==null&&m[7]&&m[7][0]==='ml'){conc=m[7][1];u='mg';}
  if(conc==null){const iu=m[1].match(/(\d+(?:,\d+)?)\s*IU\s*\/\s*ML/i); if(iu){conc=+iu[1].replace(',','');u='IU';}}
  return {code:m[0],name:m[1],gname:m[2]||'',conc,u:/^mg/.test(u)&&u!=='mg Fe'?'mg':u,bottle:bottleOf(m[1]),kb};}).filter(Boolean);
$('liqList').innerHTML=LIQ.map(x=>`<option value="${esc(x.code+' · '+x.name)}">`).join('');
const LIQ_REG=FREQ_OPTS.map(([v,l])=>[v,l,v]);
const LIQ_PRN=[['6','ทุก 4 ชั่วโมง','4'],['6','ทุก 4-6 ชั่วโมง','4-6'],['4','ทุก 6 ชั่วโมง','6'],['4','ทุก 6-8 ชั่วโมง','6-8'],['3','ทุก 8 ชั่วโมง','8'],['2','ทุก 12 ชั่วโมง','12'],['1','วันละ 1 ครั้ง','24']];
function liqFreqOpts(){ const prn=$('lMode').value==='prn'; const cur=$('lF').value; const L=prn?LIQ_PRN:LIQ_REG;
  $('lF').innerHTML=L.map(([v,l,k],i)=>`<option value="${i}">${l}</option>`).join(''); $('lF').value=prn?'1':String(LIQ_REG.findIndex(x=>x[0]==='1'));
  document.querySelectorAll('[data-prn]').forEach(x=>x.hidden=!prn); if(prn){ const isPara=liqCur&&liqCur.kb&&liqCur.kb.id==='para'; $('lMax').value=isPara?5:Math.floor(+LIQ_PRN[+$('lF').value][0]); } }
const liqF=()=>{ const prn=$('lMode').value==='prn', o=(prn?LIQ_PRN:LIQ_REG)[+$('lF').value]||LIQ_REG[0]; const mx=+$('lMax').value; return {prn,F:prn&&mx>0?Math.min(mx,+o[0]):+o[0],label:o[1],maxCount:prn?(mx>0?Math.min(mx,+o[0]):+o[0]):null}; };
$('lMode').addEventListener('change',()=>{liqFreqOpts();renderLiq();});
$('lF').addEventListener('change',()=>{ if($('lMode').value==='prn'&&!(liqCur&&liqCur.kb&&liqCur.kb.id==='para')) $('lMax').value=Math.floor(+LIQ_PRN[+$('lF').value][0]); });
['lSym','lMax'].forEach(id=>$(id).addEventListener('input',()=>renderLiq()));
liqFreqOpts();
let liqCur=null;
function pickLiq(){const c=$('lDrug').value.split(' · ')[0]; liqCur=LIQ.find(x=>x.code===c)||null;
  if(liqCur){ $('lConc').value=liqCur.conc??''; $('lCU').value=['mg','IU','unit','mg Fe'].includes(liqCur.u)?liqCur.u:'mg'; $('lBottle').value=liqCur.bottle??''; }
  if($('lMode').value==='prn'&&liqCur&&liqCur.kb&&liqCur.kb.id==='para') $('lMax').value=5;
  renderLiq();}
function fmtMl(ml){return ml<1?ml.toFixed(2).replace(/0$/,''):ml<10?(Math.round(ml*10)/10).toString():r1(ml)}
function renderLiq(){
  const conc=+$('lConc').value, cu=$('lCU').value, dose=+$('lDose').value, du=$('lDU').value, days=+$('lDays').value, bottle=+$('lBottle').value; const LF=liqF(), F=LF.F;
  const bw=+$('lBw').value||+$('bw').value||null, age=+$('age').value;
  if($('bw').value&&($('lBw').dataset.manual!=='1'||!$('lBw').value)) $('lBw').value=$('bw').value; // ตามน้ำหนักในแผงผู้ป่วย เว้นแต่ผู้ใช้แก้ช่องนี้เอง
  const out=$('lOut'); window.liqLast=null;
  if(!(conc>0)&&dose>0&&(du==='ml'||du==='tsp')){ // ยาที่ไม่มีความเข้มข้นในบัญชี (เช่น GG syrup) — สั่งเป็น ml/ช้อนชา ใช้ทำแผ่นพับได้
    const ml=du==='tsp'?dose*5:dose, mlDay=ml*F, total=days>0?mlDay*days:null, nb=total&&bottle>0?Math.ceil(total/bottle-1e-9):null, name=liqCur?liqCur.name:'ยาน้ำ';
    window.liqLast={name,ml,amt:null,uu:cu,F,prn:LF.prn,maxCount:LF.maxCount,sym:$('lSym').value,label:LF.label,days,nb,bottle,kb:liqCur&&liqCur.kb?liqCur.kb.id:null};
    out.innerHTML=`<div class="band"><b>${esc(name)}</b> · ครั้งละ <b>${fmtMl(ml)} ml</b> · วันละ ${fmtMl(mlDay)} ml${total?` · ${days} วัน = ${fmtMl(total)} ml${nb?` (${nb} ขวด)`:''}`:''}</div><p class="hint">ไม่มีความเข้มข้นในบัญชียา — คิดเป็นปริมาตรอย่างเดียว (ไม่ตรวจขนาด mg) · กด "+ เพิ่มยานี้ลงแผ่นพับ" ด้านล่างได้</p>`; return; }
  if(!(conc>0&&dose>0)){out.innerHTML='<div class="empty">เลือกยา แล้วกรอกขนาดที่สั่งต่อครั้ง</div>';return}
  let amt, ml; const uu=cu;
  if(du==='amt'){amt=dose; ml=dose/conc;}
  else if(du==='ml'){ml=dose; amt=dose*conc;}
  else if(du==='tsp'){ml=dose*5; amt=ml*conc;}
  else { if(!bw){out.innerHTML='<div class="empty">ใส่น้ำหนักเพื่อคำนวณขนาดต่อ kg</div>';return} amt=dose*bw; ml=amt/conc; }
  const mlDay=ml*F, total=days>0?mlDay*days:null, nb=total&&bottle>0?Math.ceil(total/bottle-1e-9):null, lasts=bottle>0&&mlDay>0?bottle/mlDay:null;
  const name=liqCur?liqCur.name:'ยาน้ำ', fl=LF.prn?`เวลา${$('lSym').value||'มีอาการ'} ${LF.label} (ไม่เกินวันละ ${LF.maxCount} ครั้ง)`:LF.label;
  const tsp=ml>=1.25?` (≈ ${r1(ml/5)} ช้อนชา)`:'';
  const kv=[['ต่อครั้ง',`${fmtN(amt)} ${uu} = ${fmtMl(ml)} ml${tsp}`],[LF.prn?`ต่อวัน (สูงสุด ${LF.maxCount} ครั้ง)`:'ต่อวัน',`${LF.prn?'ไม่เกิน ':''}${fmtN(amt*F)} ${uu} = ${fmtMl(mlDay)} ml`]];
  const ageBased=liqCur&&liqCur.kb&&liqCur.kb.peds&&liqCur.kb.peds.type==='age';
  if(bw&&!ageBased) kv.push(['ต่อ kg',`${fmtN(amt/bw)} ${uu}/kg/ครั้ง · ${fmtN(amt*F/bw)} ${uu}/kg/วัน`]);
  if(ageBased) kv.push(['วิธีคิดขนาด','ตามอายุ เป็น IU/วัน (ไม่คิดต่อ kg)']);
  if(total!=null) kv.push([`รวม ${days} วัน${LF.prn?' (ถ้าใช้สูงสุดทุกวัน)':''}`,`${fmtMl(total)} ml`]);
  if(lasts) kv.push([`1 ขวด ${bottle} ml ใช้ได้`,`${Math.floor(lasts)} วัน`]);
  if(nb) kv.push(['จำนวนขวดที่จ่าย',`${nb} ขวด`]);
  // check via rule engine
  const checks=[];
  if(liqCur&&liqCur.kb){ const pt=getPt(); const row={raw:'',drugId:liqCur.kb.id,formIdx:-1,doseVal:+amt.toFixed(4),doseUnit:'mg',F,issues:[],prn:LF.prn};
    const ev=evaluate(row,{...pt,dw:bw||pt.dw,bw:bw||pt.bw},[row]); ev.items.filter(i=>!/⚑|ไม่ต้องปรับตามไต$|^ใช้เมื่อมีอาการ/.test(i.txt)).forEach(i=>checks.push(i)); }
  if(ageBased&&nb&&nb>3) checks.push({lvl:'warn',txt:`ต้องจ่าย ${nb} ขวด — ขนาดรักษาด้วย D3 drop ${conc} IU/ml ใช้ยามาก พิจารณาปรึกษาแพทย์เรื่องรูปแบบยาที่เหมาะกว่า`});
  if(LF.prn) checks.push({lvl:'info',txt:`ใช้เมื่อมีอาการ (PRN) — ตรวจขนาดที่ความถี่สูงสุด ${LF.maxCount} ครั้ง/วัน · จำนวนขวดคิดแบบใช้สูงสุดทุกวัน อาจจ่ายน้อยกว่านี้ตามดุลยพินิจ`});
  if(ml<0.1) checks.push({lvl:'warn',txt:`ปริมาตร ${fmtMl(ml)} ml น้อยมาก — ตวงด้วย syringe 1 ml ให้แม่นยำ`});
  else if(ml<1) checks.push({lvl:'info',txt:`ตวง ${fmtMl(ml)} ml ด้วย syringe 1 ml หรือหลอดหยดที่มีขีด`});
  const sticker=`${name} ${LF.prn?`กินครั้งละ ${fmtMl(ml)} ml${tsp} ${fl}`:`กิน ${fmtMl(ml)} ml${tsp} ${fl}`} (${fmtN(amt)} ${uu}/ครั้ง)${nb?` · จ่าย ${nb} ขวด`:''}${total!=null?` (${days} วัน ใช้ ${fmtMl(total)} ml)`:''}`;
  out.innerHTML=`<h2>ผลคำนวณ</h2>
   <div class="big" style="margin-bottom:12px"><span class="n">${fmtMl(ml)}</span><span class="u">ml / ครั้ง</span></div>
   <dl class="kv" style="margin-bottom:12px">${kv.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
   ${checks.length?`<ul class="msgs">${checks.map(m=>`<li><span class="tag ${m.lvl}">${LVL_TXT[m.lvl]}</span><span>${esc(m.txt)}</span></li>`).join('')}</ul>`:''}
   <p class="hint" style="margin:12px 0 4px">ข้อความฉลาก/note</p><div class="note" style="min-height:auto">${esc(sticker)}</div>`;
  window.liqLast={name,ml,amt,uu,F,prn:LF.prn,maxCount:LF.maxCount,sym:$('lSym').value,label:LF.label,days,nb,bottle,kb:liqCur&&liqCur.kb?liqCur.kb.id:null};
}
$('lDrug').addEventListener('change',()=>pickLiq());
['lConc','lDose','lDays','lBottle','lBw'].forEach(id=>$(id).addEventListener('input',()=>renderLiq()));
$('lBw').addEventListener('input',e=>{ if(e.isTrusted) $('lBw').dataset.manual=$('lBw').value?'1':''; });
['bw','ageIn','ageU'].forEach(id=>{ const el=$(id); if(el) el.addEventListener('input',()=>{ if(!$('p-liq').hidden) renderLiq(); }); });
['lCU','lDU','lF'].forEach(id=>$(id).addEventListener('change',()=>renderLiq()));


/* KB table */
function bandsTxt(v){const b=(v.bands||[]).map(x=>`<div><span class="calcline">${v.basis==='egfr'?'eGFR':'CrCl'} ${x.hi>=999?'≥'+x.lo:x.lo===0?'<'+x.hi:x.lo+'–'+(x.hi-1)}</span> ${esc(x.txt)}</div>`).join('');
  const m=['HD','CAPD','CRRT'].filter(k=>v[k]).map(k=>`<div><span class="calcline">${k}</span> ${esc(v[k].txt)}</div>`).join(''); return b+m;}
let kbMode='rules';
function setKb(m){kbMode=m;$('kbR').setAttribute('aria-pressed',m==='rules');$('kbG').setAttribute('aria-pressed',m==='gap');renderKB();}
function renderKB(){ const mapped=DM.filter(m=>m[8]).length, peMapped=DM.filter(m=>m[8]).reduce((a,m)=>a+m[9],0), peAll=DM.reduce((a,m)=>a+m[9],0);
  $('kbsum').textContent=`บัญชียา IPD ${DM.length.toLocaleString()} รายการ · เชื่อมกับกฎแล้ว ${mapped} รายการ · ครอบคลุม PE ปี 2569 ที่ชื่อตรงบัญชี ${peMapped}/${peAll} ครั้ง (${Math.round(100*peMapped/peAll)}%)`;
  if(kbMode==='gap') return renderGap();
  renderRules();}
function renderGap(){const q=$('kbq').value.trim().toLowerCase();
  const list=DM.filter(m=>!m[8]&&(!q||(m[0]+' '+m[1]+' '+m[2]+' '+m[6]).toLowerCase().includes(q))).sort((a,b)=>b[9]-a[9]||a[1].localeCompare(b[1])).slice(0,400);
  const fl=f=>[f.includes('H')?'HAD':'',f.includes('C')?'เคมีบำบัด':'',f.includes('N')?'ยาเสพติด':''].filter(Boolean).join(', ');
  $('kbt').innerHTML=`<thead><tr><th>รหัส</th><th>ชื่อยา</th><th>กลุ่ม</th><th>Flag</th><th>PE 2569</th></tr></thead><tbody>${list.map(m=>`<tr><td class="m">${esc(m[0])}</td><td>${esc(m[1])}</td><td class="hint">${esc(m[6])}</td><td class="vf">${fl(m[5])}</td><td class="m">${m[9]||''}</td></tr>`).join('')}</tbody>`;}
function renderRules(){const q=$('kbq').value.trim().toLowerCase();
  const list=SORTED.filter(d=>!q||d.name.toLowerCase().includes(q)||d.id.includes(q));
  $('kbt').innerHTML=`<thead><tr><th>ยา</th><th>กฎ</th><th>แหล่งอ้างอิง</th></tr></thead><tbody>${list.map(d=>{
    let rule='';
    const vs=variantsOf(d); if(vs.length) rule+=vs.map(v=>(v.name?`<div><b>${esc(v.name)}</b></div>`:'')+bandsTxt(v)).join('<hr style="border:0;border-top:1px dashed var(--line);margin:4px 0">');
    if(d.tb){ if(d.tb.adult){const a=d.tb.adult; rule+=`<div><b>TB ผู้ใหญ่</b> ${a.kg?a.kg.join('-')+' mg/kg':''} max ${a.max}${a.bandsWt?' · ตาราง '+a.bandsWt.map(b=>`${b[0]===0?'<'+b[1]:b[1]>=999?'≥'+b[0]:b[0]+'-'+(b[1]-1)} kg: ${b[2]==null?'ตามน้ำหนัก':b[2]+(b[3]?' (หรือตามน้ำหนัก)':'')}`).join(', '):''}${a.renal3x?` · CrCl ${a.renalLt?'<':'≤'}30: ขนาดเดิม 3 ครั้ง/สัปดาห์, HD ให้หลังฟอกเท่านั้น`:''}${a.renalNo?' · CrCl ≤30: ไม่ปรับ':''}</div>`;}
      if(d.tb.ped){const p=d.tb.ped; rule+=`<div><b>TB เด็ก</b> ${p.kg?p.kg.join('-')+' mg/kg/day':''} max ${p.max}</div>`;} }
    if(d.peds) rule+=`<div><b>เด็ก</b> ${esc(d.peds.note)}</div>`;
    if(d.adult) rule+=`<div>${esc(d.adult.txt)}</div>`;
    if(d.warn) rule+=d.warn.map(w=>`<div>${esc(w.msg)}</div>`).join('');
    if(d.elderly) rule+=`<div><b>≥65 ปี</b> ${esc(d.elderly)}</div>`;
    if(d.special&&!rule) rule=`<div>${esc(d.note||'ตรวจเงื่อนไขพิเศษ / ใช้แท็บ HAD')}</div>`;
    return `<tr><td><b>${esc(d.name)}</b>${d.verify?`<div class="vf">⚑ ${esc(d.verify)}</div>`:''}</td><td>${rule}</td><td class="hint">${esc(d.src||'')}</td></tr>`}).join('')}</tbody>`;}
$('kbq').addEventListener('input',renderKB); $('kbR').onclick=()=>setKb('rules'); $('kbG').onclick=()=>setKb('gap');

/* ---- ข้อมูลผู้ป่วยตัวอย่าง: ล้างทันทีเมื่อเริ่มวางคำสั่งของผู้ป่วยจริง (กันค่า K/SCr/น้ำหนักสาธิตค้าง) */
const DEMO_IDS=['age','ageIn','bw','ht','scr','k'];
function demoLive(){ return DEMO_IDS.some(id=>$(id)&&$(id).dataset.demo==='1'); }
function demoBadge(){ const b=$('demoBadge'); if(b) b.hidden=!demoLive(); }
function demoClear(){ if(!demoLive()) return false; DEMO_IDS.forEach(id=>{ const el=$(id); if(el&&el.dataset.demo==='1'){ el.value=''; delete el.dataset.demo; } });
  ['hBw','lBw'].forEach(id=>{ const el=$(id); if(el&&+el.value===EX_PT.bw&&el.dataset.manual!=='1') el.value=''; }); demoBadge(); return true; }
DEMO_IDS.forEach(id=>{ const el=$(id); if(el) el.addEventListener('input',e=>{ if(e.isTrusted){ delete el.dataset.demo; if(id==='k') delete el.dataset.dt; demoBadge(); } }); });
// อ่านค่า K/Mg ที่วางมาพร้อมคำสั่ง เช่น "Potassium 3.3 (04-11-69)"
function labSplit(t){ const ls=String(t||'').split(/\n/), m=[]; // รวม "Potassium" + บรรทัดถัดไป "3.3 (04-11-69)"
  for(let i=0;i<ls.length;i++){ const l=ls[i]; if(/^\s*[A-Za-z][A-Za-z .()]*\s*[:=]?\s*$/.test(l)&&LAB_DEF.some(d=>d[3].test(l))&&i+1<ls.length&&/^\s*-?\d[\d.,]*(\s|$)/.test(ls[i+1])){ m.push(l.trim()+' '+ls[i+1].trim()); i++; } else m.push(l); }
  const lab=[], rest=[]; m.forEach(l=>(/^\s*[A-Za-z][A-Za-z .()]*?\s*[:=]?\s*-?\d[\d.,]*\s*(?:mEq\/L|mg\/dL|mmol\/L|U\/L|%)?\s*(?:\(?\s*\d{1,2}[-\/.]\d{1,2}[-\/.]\d{2,4}\s*\)?)?\s*$/i.test(l)&&Object.keys(labParse(l)).length?lab:rest).push(l)); return {lab,rest}; }
// อ่านค่า K/Mg จากบรรทัดผล Lab ที่วางมาพร้อมคำสั่ง เช่น "Potassium 3.3 (04-11-69)" (ไม่อ่านจากบรรทัดยา KCl)
function kFromText(t,all){ const L=all?String(t||''):labSplit(t).lab.join('\n'), v=labParse(L), got=[]; if(v.k!=null){ const m=L.match(/potassium[^\d\n]{0,25}[\d.]+\s*\(?\s*(\d{1,2}[-\/.]\d{1,2}[-\/.]\d{2,4})/i); $('k').value=v.k; $('k').dataset.dt=m?m[1]:''; delete $('k').dataset.demo; got.push(`K ${v.k}${m?` (${m[1]})`:''}`); }
  if(v.mgl!=null&&$('mgl')){ $('mgl').value=v.mgl; got.push(`Mg ${v.mgl}`); } demoBadge(); return got; }
function labStrip(t){ return labSplit(t).rest.join('\n'); }
// กดปุ่มสถานะ → เลื่อนไปยังรายการนั้น (กดซ้ำ = รายการถัดไป)
function jumpTo(root,sel,btn){ const L=[...root.querySelectorAll(sel)]; if(!L.length) return; const i=((+btn.dataset.ji||0))%L.length; btn.dataset.ji=i+1; const el=L[i];
  el.scrollIntoView({behavior:'smooth',block:'center'}); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); setTimeout(()=>el.classList.remove('hit'),1800); }

/* ---- สถานะช่องวาง: รู้ทันทีว่าวางแล้ว/อ่านแล้ว */
function pasteState(id,info){ const ta=$(id); if(!ta) return; let c=$(id+'St'); if(!c){ ta.insertAdjacentHTML('afterend',`<div class="pstate" id="${id}St" hidden></div>`); c=$(id+'St'); }
  const n=ta.value.split(/\n/).filter(l=>l.trim()).length; ta.classList.toggle('pasted',n>0); c.hidden=!n;
  if(n) c.innerHTML=`<b>✓ วางสำเร็จ ${n} บรรทัด</b>${info?`<span class="ps2"> · ${info}</span>`:'<span class="ps2"> · กดปุ่ม "อ่าน" เพื่อคำนวณ</span>'}`; }
['hPaste','paste','lpPaste','dtPaste','ptPaste','labPaste'].forEach(id=>{ const ta=$(id); if(ta){ ta.addEventListener('input',()=>pasteState(id)); } });

/* boot with marked example */
$('ver').textContent=`ต้นแบบ v0.48.4 · กฎ ${KB.length} รายการ · บัญชียา ${DM.length.toLocaleString()}`;
$('age').value=EX_PT.age;ageSyncIn();$('bw').value=EX_PT.bw;$('ht').value=EX_PT.ht;$('scr').value=EX_PT.scr;$('k').value=EX_PT.k; DEMO_IDS.forEach(id=>{ const el=$(id); if(el) el.dataset.demo='1'; });
$('paste').value=EX_TXT; $('paste').placeholder='📋 Ctrl+V วางรายการยาจากระบบ paperless ที่นี่ — อ่านให้ทันทีเมื่อวาง';
doParse(true); loadHadEx(); renderHad(); renderKB(); demoBadge();
// ยาเริ่มต้นของแท็บยาน้ำเด็ก: Paracetamol syrup (ตั้งใน liqreco.js)
const exNote=document.createElement('p');exNote.id='exNote';exNote.className='hint';exNote.style.margin='0 0 10px';exNote.textContent='ข้อมูลที่แสดงเป็นเคสตัวอย่าง (ชาย 72 ปี SCr 2.0) — กด "เริ่มเคสใหม่" ก่อนกรอกผู้ป่วยจริงทุกครั้ง';
$('sum').before(exNote);

/* ---------- ผสม Dextrose (ชีต น้ำเกลือดูดออก / เติมเข้า) ---------- */
const DEX_BASE=[['NSS',0,[100,250,1000]],['D-5-S',5,[1000]],['D-5-S/2 (D-5-N/2)',5,[1000]],['D-5-S/3 (D-5-N/3)',5,[500]],['D-5-S/4 (D-5-N/4)',5,[500]],['D-5-S/5 (D-5-N/5)',5,[500]],['D-5-W',5,[100,500,1000]],['D-10-S/2 (D-10-N/2)',10,[1000]],['อื่นๆ (กรอก % เอง)',null,[]]];
$('dBase').innerHTML=DEX_BASE.map((b,i)=>`<option value="${i}">${b[0]}${b[2].length?` · ${b[2].join('/')} ml`:''}</option>`).join('');
$('dBase').value='6'; $('dB').value=5;
function renderDex(){
  const V=+$('dVol').value, t=+$('dTgt').value/100, b=+$('dB').value/100, c=+$('dC').value/100;
  if(!(V>0&&$('dTgt').value!==''&&$('dB').value!==''&&c>0)){$('dOut').innerHTML='<div class="empty">กรอกปริมาตร และ % dextrose</div>';return}
  const msgs=[]; let kv=[];
  if(t<=b) msgs.push(['warn',`% ที่ต้องการ (${fmtN(t*100)}%) ไม่สูงกว่าสารน้ำตั้งต้น (${fmtN(b*100)}%) — ไม่ต้องเติม dextrose`]);
  else if(t>=c) msgs.push(['flag',`% ที่ต้องการต้องต่ำกว่าความเข้มข้นที่ใช้เติม (${fmtN(c*100)}%)`]);
  else {
    const X=(t-b)*V/(c-b), Y=(t-b)*V/(c-t), vial=n=>Math.ceil(n/50-1e-9);
    kv=[['วิธีที่ 1: ดูดออกแล้วเติม',`ดูดสารน้ำออก ${r1(X)} ml → เติม ${fmtN(c*100)}% dextrose ${r1(X)} ml`],['ปริมาตรสุดท้าย',`${r0(V)} ml`],['ใช้ 50% Dextrose (50 ml)',`${vial(X)} vial`],
        ['วิธีที่ 2: เติมเข้าโดยไม่ดูดออก',`เติม ${fmtN(c*100)}% dextrose ${r1(Y)} ml`],['ปริมาตรสุดท้าย ',`${r0(V+Y)} ml`],['ใช้ 50% Dextrose (50 ml) ',`${vial(Y)} vial`]];
    if(X>V) msgs.push(['flag','ปริมาตรที่ต้องดูดออกมากกว่าสารน้ำในถุง']);
    msgs.push(['info',`ตรวจกลับ วิธีที่ 1: (${fmtN(b*100)}% × ${r0(V-X)} + ${fmtN(c*100)}% × ${r1(X)}) / ${r0(V)} = ${fmtN(((b*(V-X)+c*X)/V)*100)}%`]);
    msgs.push(['info',`ตรวจกลับ วิธีที่ 2: (${fmtN(b*100)}% × ${r0(V)} + ${fmtN(c*100)}% × ${r1(Y)}) / ${r0(V+Y)} = ${fmtN(((b*V+c*Y)/(V+Y))*100)}%`]);
    if(t>0.125) msgs.push(['warn',`Dextrose ${fmtN(t*100)}% (>12.5%) — ยืนยันว่าให้ทาง central line (ความเข้มข้นสูง เสี่ยง phlebitis ทาง peripheral)`]);
  }
  $('dOut').innerHTML=`<h2>ผลคำนวณ</h2>
   <div class="big" style="margin-bottom:12px"><span class="n">${fmtN(t*100)}%</span><span class="u">dextrose จาก ${esc(DEX_BASE[+$('dBase').value][0])} ${r0(V)} ml</span></div>
   ${kv.length?`<dl class="kv" style="margin-bottom:12px">${kv.map(([a,x])=>`<dt>${a}</dt><dd>${x}</dd>`).join('')}</dl>`:''}
   <ul class="msgs">${msgs.map(([l,m])=>`<li><span class="tag ${l}">${LVL_TXT[l]}</span><span>${esc(m)}</span></li>`).join('')}</ul>`;
}
$('dBase').addEventListener('change',()=>{const b=DEX_BASE[+$('dBase').value]; if(b[1]!=null) $('dB').value=b[1]; if(b[2].length&&!b[2].includes(+$('dVol').value)) $('dVol').value=b[2][b[2].length>1?1:0]; renderDex();});
['dVol','dTgt','dB','dC'].forEach(id=>$(id).addEventListener('input',renderDex));
renderDex();

/* ---------- Opioid OME (ชีต Opioid-คำนวณ dose / ประเมินปรับ dose) ---------- */
const OPI=[['fpatch','Fentanyl patch','mcg/hr',2,'×2'],
 ['finj','Fentanyl inj','mcg/day',0.3,'×0.3'],
 ['methadone','Methadone tab','mg/day',4,'×4'],
 ['minj','Morphine inj','mg/day',3,'×3'],
 ['mpo','Morphine oral (MST, IR, syrup)','mg/day',1,'×1'],
 ['pinj','Pethidine inj','mg/day',0.3,'×0.3']];
$('oTbl').innerHTML=`<table class="otbl" style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr><th style="text-align:left">ยา</th><th>เมื่อวาน</th><th>วันนี้</th></tr></thead><tbody>${OPI.map(o=>`<tr><td style="padding:4px 6px 4px 0">${o[1]}<div class="hint" style="margin:0">${o[2]} · OME ${o[4]}</div></td><td><input id="oy_${o[0]}" type="number" step="any" inputmode="decimal" style="width:100%;min-width:70px;padding:8px;border:1px solid var(--line,#ccd);border-radius:8px;font:inherit;background:transparent;color:inherit"></td><td><input id="ot_${o[0]}" type="number" step="any" inputmode="decimal" style="width:100%;min-width:70px;padding:8px;border:1px solid var(--line,#ccd);border-radius:8px;font:inherit;background:transparent;color:inherit"></td></tr>`).join('')}</tbody></table>`;
function renderOpi(){
  const sum=p=>OPI.reduce((a,o)=>a+(+$(p+o[0]).value||0)*o[3],0), has=p=>OPI.some(o=>$(p+o[0]).value!=='');
  const Y=sum('oy_'), T=sum('ot_'), hy=has('oy_'), ht=has('ot_'), pct=$('oPct').value;
  if(!hy&&!ht){$('oOut').innerHTML='<div class="empty">กรอกขนาดยา opioid ที่ได้รับต่อวัน</div>';return}
  const kv=[], msgs=[];
  if(hy) kv.push(['OME เมื่อวาน',`${fmtN(Y)} mg/day`]);
  if(ht) kv.push(['OME วันนี้ (ตามคำสั่ง)',`${fmtN(T)} mg/day`]);
  let big=ht?T:Y;
  if(hy&&ht&&Y>0){const ch=(T-Y)*100/Y; kv.push(['% เปลี่ยนแปลง',`${ch>=0?'+':''}${fmtN(ch)}%`]);
    msgs.push(ch>30?['flag',`เพิ่มขึ้น ${fmtN(ch)}% (>30% ต่อวัน) — โปรด consult แพทย์`]:['ok',`เปลี่ยนแปลง ${fmtN(ch)}% — ไม่เกิน 30% ต่อวัน`]);}
  if(pct!==''&&hy){const atc=Y*(100+ +pct)/100; big=atc; kv.push([`ATC วันนี้ (ปรับ ${pct}%)`,`${fmtN(atc)} mg/day`]); if(+pct>30) msgs.push(['flag','ปรับเพิ่มเกิน 30% ต่อวัน']);}
  const base=pct!==''&&hy?Y*(100+ +pct)/100:(ht?T:Y);
  kv.push(['Breakthrough pain (10-20% ของ ATC)',`${fmtN(base*0.1)} – ${fmtN(base*0.2)} mg oral morphine/ครั้ง`]);
  kv.push(['เทียบเป็น morphine inj',`${fmtN(base*0.1/3)} – ${fmtN(base*0.2/3)} mg/ครั้ง`]);
  if(['oy_','ot_'].some(p=>+$(p+'methadone').value>0)) msgs.push(['warn','Methadone: อัตราแปลงไม่เป็นเส้นตรง (×4 ใช้ได้ที่ขนาดต่ำ) — ห้ามใช้ตารางนี้คำนวณการเปลี่ยนไปเป็น methadone ปรึกษาแพทย์/แนวทาง palliative']);
  if(['oy_','ot_'].some(p=>+$(p+'fpatch').value>0)) msgs.push(['info','Fentanyl patch: ออกฤทธิ์เต็มที่ 12-24 ชม. หลังติด และยังมีผลต่อ ~17 ชม. หลังลอก — ระวังช่วงเปลี่ยนยา']);
  if(['oy_','ot_'].some(p=>+$(p+'pinj').value>0)) msgs.push(['info','Pethidine inj ใช้ ×0.3 (pethidine 100 mg ฉีด ≈ morphine 10 mg ฉีด) · ชีตห้องยาเดิมใช้ ×0.1 ซึ่งเป็นค่าของ pethidine ชนิดรับประทาน']);
  msgs.push(['info','ใช้เทียบขนาดเท่านั้น — เมื่อเปลี่ยนชนิด opioid ให้ลดขนาดลง 25-50% (incomplete cross-tolerance)']);
  $('oOut').innerHTML=`<h2>ผลคำนวณ</h2>
   <div class="big" style="margin-bottom:12px"><span class="n">${fmtN(big)}</span><span class="u">mg oral morphine/day</span></div>
   <dl class="kv" style="margin-bottom:12px">${kv.map(([a,x])=>`<dt>${a}</dt><dd>${x}</dd>`).join('')}</dl>
   <ul class="msgs">${msgs.map(([l,m])=>`<li><span class="tag ${l}">${LVL_TXT[l]}</span><span>${esc(m)}</span></li>`).join('')}</ul>`;
}
OPI.forEach(o=>['oy_','ot_'].forEach(p=>$(p+o[0]).addEventListener('input',renderOpi))); $('oPct').addEventListener('input',renderOpi);
renderOpi();

/* ---------- Vancomycin PK + Colistin (ชีต Vancomycin / Colistin) ---------- */
function renderPk(){
  const pt=getPt(), bw=+$('bw').value||null, crcl=pt.crcl, out=[], li=(l,m)=>`<li><span class="tag ${l}">${LVL_TXT[l]}</span><span>${esc(m)}</span></li>`;
  let h='<h2>Vancomycin</h2>';
  if(pt.isPed) h+='<div class="empty">สูตร population PK นี้สำหรับผู้ใหญ่</div>';
  else if(pt.dial) h+=`<div class="empty">ผู้ป่วย ${esc(pt.dial)} — ใช้ dosing ตามกฎ ${esc(pt.dial)} และวัดระดับยา (สูตรนี้ใช้ CrCl)</div>`;
  else if(!(bw>0&&crcl>0)) h+='<div class="empty">กรอกอายุ น้ำหนัก SCr (หรือ CrCl จาก HIS)</div>';
  else {
    const CL=0.65*crcl*0.06, Vd=0.7*bw, k=CL/Vd, t12=0.693/k;
    const tauA=[6,8,12,24,36,48,72].reduce((a,b)=>Math.abs(b-t12)<Math.abs(a-t12)?b:a);
    const tau2=+$('vTau2').value||tauA, e2=Math.exp(-k*tau2), dFor=c=>c*Vd*(1-e2)/e2;
    const kv=[['CrCl',`${fmtN(crcl)} ml/min (${pt.crclSrc==='HIS'?'HIS':'CG, '+pt.wlab})`],['CL',`${fmtN(CL)} L/h`],['Vd (0.7 L/kg × TBW)',`${fmtN(Vd)} L`],['Ke',`${fmtN(k)} /h`],['t½',`${fmtN(t12)} h`],
      [`Dose ที่ trough 10 mg/L (q${tau2}h)`,`${r0(dFor(10))} mg`],[`Dose ที่ trough 15 mg/L (q${tau2}h)`,`${r0(dFor(15))} mg`],[`Dose ที่ trough 20 mg/L (q${tau2}h)`,`${r0(dFor(20))} mg`]];
    const D=+$('vDose').value, tau=+$('vTau').value; let big=null;
    if(D>0&&tau>0){ const e=Math.exp(-k*tau), tr=D*e/(Vd*(1-e)), pk=(D/Vd)*Math.exp(-k*2)/(1-e), auc=D*(24/tau)/CL; big=tr;
      kv.push(['Predicted Css trough',`${fmtN(tr)} mg/L`],['Predicted Css max (2 ชม.หลังให้)',`${fmtN(pk)} mg/L`],['AUC24 (ประมาณ)',`${r0(auc)} mg·h/L`]);
      out.push(li(tr>=10&&tr<=20?'ok':'warn',tr<10?`Trough ${fmtN(tr)} mg/L ต่ำกว่า 10 — dose ไม่เหมาะสม`:tr>20?`Trough ${fmtN(tr)} mg/L สูงกว่า 20 — dose ไม่เหมาะสม เสี่ยงพิษต่อไต`:`Trough ${fmtN(tr)} mg/L อยู่ในช่วง 10-20 (UTI/SSTI 10-15 · severe/CNS/endocarditis/osteomyelitis/pneumonia 15-20)`));
      out.push(li(pk>40?'warn':'ok',pk>40?`Css max ${fmtN(pk)} mg/L >40 — ขนาดยาสูง ระวังพิษต่อหู (ototoxicity 1-9%)`:`Css max ${fmtN(pk)} mg/L ≤40`));
      out.push(li('info',`AUC24 ≈ ${r0(auc)} (เป้าหมาย 400-600 ตาม ASHP/IDSA 2020 สำหรับ MRSA รุนแรง) — ค่าประมาณจาก CL ประชากร ควรยืนยันด้วยระดับยาจริง`)); }
    else out.push(li('info','กรอก dose และ interval ที่แพทย์สั่ง เพื่อทำนาย trough/peak'));
    if(pt.obese) out.push(li('warn','ผู้ป่วยอ้วน (>130% IBW): Vd ใช้ TBW ตามชีต — ค่าทำนายคลาดเคลื่อนได้มาก'));
    h+=(big!=null?`<div class="big" style="margin-bottom:12px"><span class="n">${fmtN(big)}</span><span class="u">mg/L predicted trough</span></div>`:'')+`<dl class="kv" style="margin-bottom:12px">${kv.map(([a,x])=>`<dt>${a}</dt><dd>${x}</dd>`).join('')}</dl><ul class="msgs">${out.join('')}</ul>`;
  }
  h+='<h2 style="margin-top:20px">Colistin (mg CBA)</h2>';
  const ht=+$('ht').value||null;
  if(!(bw>0)) h+='<div class="empty">กรอกน้ำหนัก</div>';
  else { const kd=KB.find(x=>x.id==='colistin'), m=[], kv=[];
    let hosp=null; if(kd){ if(pt.dial&&kd.renal[pt.dial]) hosp=kd.renal[pt.dial].txt; else if(crcl>0){const b=kd.renal.bands.find(b=>crcl>=b.lo&&crcl<b.hi); if(b) hosp=b.txt;} }
    kv.push(['Loading dose','300 mg CBA ครั้งเดียว (ไม่ปรับตามไต)']);
    kv.push([`ขนาดตามคู่มือปรับยาตามไต รพ.${pt.dial?` (${pt.dial})`:crcl>0?` (CrCl ${fmtN(crcl)})`:''}`,hosp?esc(hosp):'กรอก CrCl / SCr หรือเลือกการบำบัดทดแทนไต']);
    if(pt.dial==='HD') m.push(li('info','HD: ให้ตามรอบปกติ ถ้าเวลาปกติตรงก่อนฟอก วันฟอกให้เลื่อนมาหลังฟอก'));
    if(!pt.dial&&crcl>0&&ht>0&&pt.bsa){ const crn=crcl*1.73/pt.bsa, md=2.5*(1.5*crn+30);
      kv.push(['อ้างอิงเพิ่ม: Garonzik 2.5 × (1.5 × CrCln + 30)',`${r0(md)} mg CBA/วัน (CrCln ${fmtN(crn)} ml/min/1.73m²)`]);
      m.push(li('info','สูตร Garonzik ใช้ประกอบเท่านั้น — ยึดขนาดตามคู่มือปรับยาตามไตของ รพ. เป็นหลัก'));}
    m.push(li('info',`Loading 300 mg CBA ตามคู่มือ รพ. และ international consensus 2019 (ฉลาก FDA คิดตามน้ำหนัก 5 mg/kg = ${r0(5*bw)} mg)`));
    h+=`<dl class="kv" style="margin-bottom:12px">${kv.map(([a,x])=>`<dt>${a}</dt><dd>${x}</dd>`).join('')}</dl><ul class="msgs">${m.join('')}</ul>`; }
  { const S=typeof PK_SHOW!=='undefined'?PK_SHOW:{v:true,c:true}, i=h.indexOf('<h2 style="margin-top:20px">Colistin'); if(i>0&&!(S.v&&S.c)){ let V=h.slice(0,i), C=h.slice(i);
    if(!S.c) C=`<details style="margin-top:16px"><summary class="hint" style="cursor:pointer">Colistin — ไม่มีในใบสั่ง (กดเพื่อดู)</summary>${C}</details>`;
    if(!S.v) V=`<details><summary class="hint" style="cursor:pointer">Vancomycin — ไม่มีในใบสั่ง (กดเพื่อดู)</summary>${V}</details>`, C=C.replace('margin-top:20px','margin-top:4px');
    h=S.v?V+C:C+V; } }
  $('pkOut').innerHTML=h;
}
['vDose','vTau','vTau2'].forEach(id=>$(id).addEventListener('input',renderPk));
document.addEventListener('input',()=>{if(!$('p-pk').hidden) renderPk();}); document.addEventListener('change',()=>{if(!$('p-pk').hidden) renderPk();});
$('t-pk').addEventListener('click',renderPk);

/* ---------- Timeline ยา + คำนวณจำนวนจ่ายต่อ (refer / ยาครบวัน) ---------- */
const TL=[]; let tlId=0;
const pad2=n=>String(n).padStart(2,'0');
function tlDate(d,t){ const m=(d||'').trim().match(/^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{2,4})$/); if(!m) return null;
  let y=+m[3]; if(y<100) y+=2500; if(y>2400) y-=543;
  const tm=(t||'').trim().match(/^(\d{1,2})(?:\s*[:.]\s*(\d{2}))?/); const hh=tm?+tm[1]:0, mm=tm&&tm[2]?+tm[2]:0;
  const x=new Date(y,+m[2]-1,+m[1],hh,mm); return isNaN(x)?null:x;}
const tlFmt=(x,time=true)=>`${pad2(x.getDate())}/${pad2(x.getMonth()+1)}/${x.getFullYear()+543}${time?' '+pad2(x.getHours())+':'+pad2(x.getMinutes()):''}`;
const tlFmtS=x=>`${x.getDate()}/${x.getMonth()+1}`;
function tlSetNow(){const n=new Date(); $('tlAsD').value=tlFmt(n,false); $('tlAsT').value=pad2(n.getHours())+':'+pad2(n.getMinutes());}
function tlAddRow(pre={}){ const id=++tlId; const r={id,order:'',name:'',dose:'',units:1,ulab:'vial',tau:24,sd:'',st:'08:00',mode:'total',n:'',ud:'',ut:'',...pre}; TL.push(r);
  const el=document.createElement('div'); el.className='tlrow'; el.id='tl'+id;
  el.innerHTML=`<div style="display:flex;gap:8px;align-items:end"><label class="f" style="flex:1">คำสั่งยา (วางจาก paperless ได้)<input data-k="order" placeholder="เช่น CEF-3 (CEFTRIAXONE) 1G. 2 g iv q 12 hr start 5/10/2569 8.00"></label><button class="btn sm" data-del type="button" title="ลบรายการ">✕</button></div>
   <div class="tlg">
    <label class="f">ชื่อยา<input data-k="name"></label>
    <label class="f">ขนาดต่อครั้ง<input data-k="dose" placeholder="2 g"></label>
    <label class="f">จ่ายต่อครั้ง<input data-k="units" type="number" step="any" inputmode="decimal"></label>
    <label class="f">หน่วยจ่าย<input data-k="ulab" placeholder="vial / amp / เม็ด"></label>
    <label class="f">ml ต่อขวด (ยาน้ำ)<input data-k="bottle" type="number" step="any" inputmode="decimal" placeholder="เช่น 60"></label>
    <label class="f">ทุกกี่ชั่วโมง (q h)<input data-k="tau" type="number" step="any" inputmode="decimal"></label>
    <label class="f">วันเริ่ม (dose แรก)<input data-k="sd" placeholder="5/10/2569"></label>
    <label class="f">เวลา dose แรก<input data-k="st" placeholder="08:00"></label>
    <label class="f">ระยะเวลา<select data-k="mode"><option value="total">ครบ N วัน นับจากวันเริ่ม</option><option value="more">ต่ออีก N วัน นับจากวันที่คำนวณ</option><option value="doses">ครบ N ครั้ง (รวมที่ให้แล้ว)</option><option value="until">ให้ถึงวันเวลา (รวม dose นั้น)</option></select></label>
    <label class="f" data-show="n">N<input data-k="n" type="number" step="any" inputmode="decimal"></label>
    <label class="f" data-show="u">ถึงวันที่<input data-k="ud" placeholder="24/10/2569"></label>
    <label class="f" data-show="u">เวลา<input data-k="ut" placeholder="20:00"></label>
   </div><div class="tlres" data-res></div>`;
  $('tlRows').appendChild(el);
  el.querySelectorAll('[data-k]').forEach(i=>{i.value=r[i.dataset.k]??''; i.addEventListener('input',()=>{r[i.dataset.k]=i.value; if(i.dataset.k==='order') tlFromOrder(r,el); renderTl();});
   if(i.dataset.k==='order') i.addEventListener('paste',e=>{ const t=(e.clipboardData||window.clipboardData).getData('text'); if(!t||!/\n/.test(t.trim())) return; e.preventDefault(); const ls=joinLines(t.split(/\n/)).map(parseLine).filter(Boolean); if(ls.length<=1){ i.value=t.replace(/\s*\n\s*/g,' ').trim(); i.dispatchEvent(new Event('input')); return; } i.value=ls[0].raw.replace(/\s+/g,' '); i.dispatchEvent(new Event('input')); tlPull(ls.slice(1)); }); i.addEventListener('change',()=>{r[i.dataset.k]=i.value;renderTl();});});
  el.querySelector('[data-del]').onclick=()=>{TL.splice(TL.indexOf(r),1);el.remove();renderTl();};
  renderTl(); }
const TL_MON={มค:1,กพ:2,มีค:3,เมย:4,พค:5,มิย:6,กค:7,สค:8,กย:9,ตค:10,พย:11,ธค:12};
// "7 ธ.ค.69" / "7 ธค 2569" → "7/12/69"
function tlThDate(L){ return L.replace(/(\d{1,2})\s*(ม\.?\s*ค|ก\.?\s*พ|มี\.?\s*ค|เม\.?\s*ย|พ\.?\s*ค|มิ\.?\s*ย|ก\.?\s*ค|ส\.?\s*ค|ก\.?\s*ย|ต\.?\s*ค|พ\.?\s*ย|ธ\.?\s*ค)\.?\s*(\d{2,4})(?!\d)/g,(m,d,mo,y)=>{ const n=TL_MON[mo.replace(/[\s.]/g,'')]; return n?`${d}/${n}/${y}`:m; }); }
function tlFromOrder(r,el){ const L=tlThDate(r.order||''); if(!L.trim()) return; const p=parseLine(r.order); if(!p) return;
  const mm=masterOf(p), d=KB.find(x=>x.id===p.drugId);
  const set=(k,v)=>{ if(v==null||v==='') return; r[k]=v; const i=el&&el.querySelector(`[data-k="${k}"]`); if(i) i.value=v; };
  set('name',d?d.name:mm?mm[1]:L.split(/\s+/).slice(0,3).join(' '));
  if(p.F) set('tau',+(24/p.F).toFixed(2));
  const D=d?rowDose(p,d,getPt()):null, unitLab=mm?(/^vial$/i.test(mm[3])?'ขวด (vial)':mm[3]):'';
  if(D!=null){ set('dose',`${fmtN(D)} ${d.unit||'mg'}`); const st=p.strength||(mm&&mm[7]&&mm[7][0]==='u'?mm[7][1]:null);
    if(st){ const u=D/st; set('units',/vial|amp|ขวด/i.test(unitLab)?Math.ceil(u-1e-9):+u.toFixed(2)); } }
  if(p.doseUnit==='unit'&&p.doseVal>0&&!/vial|amp|ขวด/i.test(unitLab)) set('units',p.doseVal);
  if(p.doseUnit==='ml'&&p.doseVal){ set('units',p.doseVal); set('ulab','ml'); const bm=(mm?mm[1]:L).match(/[-(]\s*(\d+)\s*ML\)?/i); let bt=bm?+bm[1]:null; if(!bt&&typeof lpFind==='function'){ try{ const x=lpFind(p); if(x&&+x.bottle>0) bt=+x.bottle; }catch(_){} } if(bt) set('bottle',bt); }
  else { if(unitLab) set('ulab',unitLab); }
  const dm=L.match(/(?:start|เริ่ม|st\.?)\s*:?\s*(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4})(?:\s*:?\s*(?:เวลา)?\s*(\d{1,2}[:.]\d{2}))?/i)||L.match(/(\d{1,2}\/\d{1,2}\/\d{2,4})(?:\s*(\d{1,2}[:.]\d{2}))?/);
  if(dm){ set('sd',dm[1]); if(dm[2]) set('st',dm[2].replace('.',':')); else { const sch=L.match(/(?:^|\s)(\d{1,2})(?:[.:]00)?\s*(?:,\s*\d{1,2}(?:[.:]00)?\s*)+น\./); if(sch) set('st',pad2(+sch[1])+':00'); } }
  const nm=L.match(/(?:จนครบ|ให้ครบ|ครบ|ต่ออีก|ต่อ|อีก|x|×|for)\s*(\d+)\s*(?:วัน|days?|d\b)/i); if(nm){ set('n',nm[1]); set('mode',/ครบ/.test(nm[0])?'total':/ต่อ|อีก/.test(nm[0])?'more':'total'); r.det=nm[0]; } else r.det=null;
}
/* ดึงใบสั่งจากหน้าแรก → 1 แถวต่อยา (ข้ามรายการที่มีอยู่แล้ว · ลบแถวว่าง) */
function tlPull(rs){ let n=0;
  TL.filter(r=>!String(r.order||'').trim()&&!String(r.name||'').trim()).forEach(r=>{ const el=$('tl'+r.id); if(el) el.remove(); TL.splice(TL.indexOf(r),1); });
  (rs||[]).forEach(x=>{ const raw=x.raw.replace(/\s+/g,' ').trim(); if(!raw||TL.some(r=>String(r.order).replace(/\s+/g,' ').trim()===raw)) return;
    tlAddRow({order:raw}); const r=TL[TL.length-1], el=$('tl'+r.id); el.querySelector('[data-k="order"]').value=raw; tlFromOrder(r,el); n++; });
  if(!TL.length) tlAddRow(); renderTl(); return n; }
function tlCalc(r,asof){ const s=tlDate(r.sd,r.st), tau=+r.tau, N=+r.n; if(!s||!(tau>0)) return {err:'กรอกวันเริ่มและความถี่'};
  const H=3600e3, t=k=>new Date(s.getTime()+k*tau*H); let end=null, total=null;
  if(r.mode==='total'){ if(!(N>0)) return {err:'กรอกจำนวนวัน'}; end=new Date(s.getTime()+N*24*H); total=Math.ceil(N*24/tau-1e-9); }
  else if(r.mode==='doses'){ if(!(N>0)) return {err:'กรอกจำนวนครั้ง'}; total=Math.round(N); }
  else if(r.mode==='until'){ const u=tlDate(r.ud,r.ut); if(!u) return {err:'กรอกวันสิ้นสุด'}; total=Math.floor((u-s)/(tau*H)+1e-9)+1; }
  else { if(!(N>0)) return {err:'กรอกจำนวนวัน'}; if(!asof) return {err:'กรอกวันที่คำนวณ'}; }
  let given=asof?Math.max(0,Math.ceil((asof-s)/(tau*H)-1e-9)):0;
  if(r.mode==='more'){ const add=Math.ceil(N*24/tau-1e-9); total=given+add; }
  given=Math.min(given,total); const rem=total-given;
  return {s,tau,total,given,rem,first:rem?t(given):null,last:t(total-1),firstDose:s,units:(+r.units||0)*rem,days:rem*tau/24};
}
function renderTl(){
  const asof=tlDate($('tlAsD').value,$('tlAsT').value), notes=[], bars=[];
  for(const r of TL){ const el=$('tl'+r.id); if(!el) continue;
    el.querySelectorAll('[data-show="n"]').forEach(x=>x.hidden=r.mode==='until'); el.querySelectorAll('[data-show="u"]').forEach(x=>x.hidden=r.mode!=='until');
    const c=tlCalc(r,asof), box=el.querySelector('[data-res]');
    if(c.err){ box.innerHTML=`<span class="hint">${esc(c.err)}</span>`; continue; }
    const ul=r.ulab||'หน่วย', nm=r.name||'ยา';
    box.innerHTML=`ทั้งคอร์ส <b>${c.total}</b> ครั้ง (${tlFmt(c.s)} → ${tlFmt(c.last)}) · ให้แล้ว <b>${c.given}</b> ครั้ง${asof?` (ก่อน ${tlFmt(asof)})`:''}<br>
      <span style="font-size:1.05rem">ต้องจ่ายต่อ <b style="font-size:1.25rem;color:var(--accent)">${c.rem}</b> ครั้ง ≈ ${fmtN(c.days)} วัน${r.units?` = <b style="font-size:1.25rem;color:var(--accent)">${fmtN(c.units)}</b> ${esc(ul)}${+r.bottle>0&&/^ml$/i.test(ul)?` → <b style="font-size:1.25rem;color:var(--accent)">${Math.ceil(c.units/r.bottle-1e-9)}</b> ขวด (ขวดละ ${fmtN(+r.bottle)} ml)`:/^ml$/i.test(ul)?' <span class="hint">(ใส่ ml ต่อขวด เพื่อคำนวณจำนวนขวด)</span>':''}`:''}</span>
      ${c.rem?`<br>dose ถัดไป ${tlFmt(c.first)} · dose สุดท้าย ${tlFmt(c.last)}`:'<br>ครบคอร์สแล้ว ไม่ต้องจ่ายต่อ'}
      ${(r.mode==='total'||r.mode==='more')?(()=>{const o=tlCalc({...r,mode:r.mode==='total'?'more':'total'},asof); return o.err?'':`<div class="hint" style="margin-top:4px">${r.det?`อ่านจากคำสั่ง "${esc(r.det)}" → ${r.mode==='total'?'ครบ N วันนับจากวันเริ่ม':'ต่ออีก N วันนับจากวันนี้'} · `:''}ถ้าแพทย์หมายถึง${r.mode==='total'?`ต่ออีก ${r.n} วันนับจากวันนี้`:`ครบ ${r.n} วันนับจากวันเริ่ม`} จะต้องจ่าย ${o.rem} ครั้ง${r.units?` = ${fmtN(o.units)} ${esc(ul)}`:''} (สิ้นสุด ${tlFmt(o.last)}) — ถ้าคำสั่งไม่ชัด ยืนยันกับแพทย์</div>`;})():''}`;
    notes.push(`${nm}${r.dose?' '+r.dose:''} q${fmtN(c.tau)}h เริ่ม ${tlFmt(c.s)} ${r.mode==='more'?`ต่ออีก ${r.n} วัน`:r.mode==='doses'?`ครบ ${r.n} ครั้ง`:r.mode==='until'?'ให้ถึง':`ครบ ${r.n} วัน`} สิ้นสุด ${tlFmt(c.last)} · ให้แล้ว ${c.given} ครั้ง · เหลือ ${c.rem} ครั้ง${c.rem?` (${tlFmt(c.first)} – ${tlFmt(c.last)})`:''}${r.units?` → จ่าย ${fmtN(c.units)} ${ul}${+r.bottle>0&&/^ml$/i.test(ul)?` = ${Math.ceil(c.units/r.bottle-1e-9)} ขวด (ขวดละ ${fmtN(+r.bottle)} ml)`:''}`:''}`);
    bars.push({nm,c}); }
  $('tlNote').value=notes.join('\n');
  if(!bars.length){$('tlChart').innerHTML='<div class="empty">เพิ่มรายการยาเพื่อดู timeline</div>';return}
  const H=3600e3, D=24*H, t0=new Date(Math.min(...bars.map(b=>b.c.s.getTime()),asof?asof.getTime():Infinity)); t0.setHours(0,0,0,0);
  const tEnd=Math.max(...bars.map(b=>b.c.last.getTime()+b.c.tau*H),asof?asof.getTime()+D:0), days=Math.ceil((tEnd-t0)/D);
  const W=1000,L=170,R=70,rowH=34,top=34,Hh=top+bars.length*rowH+10, x=t=>L+(t-t0)/(days*D)*(W-L-R);
  const step=days<=21?1:days<=45?2:days<=100?7:14; let g='';
  for(let i=0;i<=days;i+=step){const tx=x(t0.getTime()+i*D); g+=`<line x1="${tx}" y1="${top-6}" x2="${tx}" y2="${Hh-6}" stroke="var(--line2)"/><text x="${tx}" y="${top-12}" font-size="11" text-anchor="middle">${tlFmtS(new Date(t0.getTime()+i*D))}</text>`;}
  bars.forEach((b,i)=>{ const y=top+i*rowH+8, c=b.c, s=c.s.getTime(), e=c.last.getTime()+c.tau*H, cut=c.first?c.first.getTime():e;
    g+=`<text x="${L-8}" y="${y+12}" font-size="12" text-anchor="end" style="fill:var(--ink)">${esc(b.nm.length>22?b.nm.slice(0,21)+'…':b.nm)}</text>`;
    g+=`<rect x="${x(s)}" y="${y}" width="${Math.max(1,x(cut)-x(s))}" height="16" rx="3" fill="var(--muted)" opacity=".45"><title>ให้แล้ว ${c.given} ครั้ง</title></rect>`;
    if(c.rem) g+=`<rect x="${x(cut)}" y="${y}" width="${Math.max(1,x(e)-x(cut))}" height="16" rx="3" fill="var(--accent)"><title>ต้องจ่ายต่อ ${c.rem} ครั้ง</title></rect>`;
    if(c.total<=150) for(let k=0;k<c.total;k++){const tx=x(s+k*c.tau*H); g+=`<line x1="${tx}" y1="${y+2}" x2="${tx}" y2="${y+14}" stroke="var(--surface)" stroke-width="1"/>`;}
    g+=`<text x="${Math.min(x(e)+4,W-R)}" y="${y+12}" font-size="11">${c.rem?`เหลือ ${c.rem}`:'ครบ'}</text>`; });
  if(asof){const ax=x(asof.getTime()); g+=`<line x1="${ax}" y1="${top-6}" x2="${ax}" y2="${Hh-4}" stroke="var(--flag)" stroke-width="2"/><text x="${ax+4}" y="${Hh-6}" font-size="11" style="fill:var(--flag)">วันที่คำนวณ</text>`;}
  $('tlChart').innerHTML=`<svg class="tlsvg" viewBox="0 0 ${W} ${Hh+6}" role="img" aria-label="Timeline ยา">${g}</svg>
   <p class="hint" style="margin:6px 0 0">แถบเทา = ให้แล้ว · แถบเขียว = ต้องจ่ายต่อ · ขีดในแถบ = เวลาให้ยาแต่ละครั้ง · เส้นแดง = วันเวลาที่คำนวณ</p>`;
}
$('tlNow').onclick=()=>{tlSetNow();renderTl();}; $('tlAdd').onclick=()=>tlAddRow();
['tlAsD','tlAsT'].forEach(id=>$(id).addEventListener('input',renderTl));
tlSetNow(); tlAddRow();

/* ---------- Warfarin weekly + dispensing (ชีต Warfarin V1.3) ---------- */
const WD=['Mo','Tu','We','Th','Fr','Sa','Su'];
$('wTbl').innerHTML=`<thead><tr><th style="text-align:left">สูตร</th><th>ความแรง</th>${WD.map(d=>`<th>${DAY_TH[d]}</th>`).join('')}</tr></thead><tbody>${['old','new'].map(k=>`<tr><td>${k==='old'?'เดิม':'ใหม่'}</td><td><select id="w_${k}_s"><option value="3" selected>3 mg (รพ.มค)</option><option value="5">5 mg (รพ.อื่น)</option><option value="2">2 mg (รพ.อื่น)</option><option value="1">1 mg (รพ.อื่น)</option></select></td>${WD.map(d=>`<td><input id="w_${k}_${d}" type="number" step="0.25" inputmode="decimal" style="width:100%;min-width:44px;padding:8px 2px;text-align:center;border:1px solid var(--line);border-radius:6px;background:var(--surface)"></td>`).join('')}</tr>`).join('')}</tbody>`;
const WF_ADJ={2:[[1.5,'เพิ่มขนาดยาต่อสัปดาห์ 10-20%'],[2.0,'เพิ่มขนาดยาต่อสัปดาห์ 5-10%'],[3.05,'คงขนาดยาเดิม'],[4.0,'ลดขนาดยาต่อสัปดาห์ 5-10%'],[5.0,'หยุดยา 1 วัน และลดขนาดยาต่อสัปดาห์ 10%'],[Infinity,'INR >5: ปรับตามตารางที่ 2 (หยุดยา ± vitamin K1)']],
 2.5:[[1.6,'เพิ่มขนาดยาต่อสัปดาห์ 10-20%'],[2.5,'เพิ่มขนาดยาต่อสัปดาห์ 5-10%'],[3.6,'คงขนาดยาเดิม'],[4.5,'ลดขนาดยาต่อสัปดาห์ 5-10%'],[5.0,'หยุดยา 1 วัน และลดขนาดยาต่อสัปดาห์ 10%'],[Infinity,'INR >5: ปรับตามตารางที่ 2 (หยุดยา ± vitamin K1)']]};

/* ---------- Warfarin: ปรับขนาด % ต่อสัปดาห์ → เสนอสูตรใหม่ · ปฏิทินกินยา (วันที่ 1 = วันเริ่มกิน) ---------- */
const WF_PCTS=[-20,-15,-10,-5,5,10,15,20];
// กระจายจำนวนครึ่งเม็ดให้เท่ากันที่สุดใน 7 วัน (มีขนาดต่างกันไม่เกิน 2 แบบ) — วันที่ได้มากกว่าเว้นระยะห่างเท่า ๆ กัน เริ่มวันจันทร์
function wfSpread(halves){ const b=Math.floor(halves/7), e=halves-b*7, u=Array(7).fill(b/2); const pos=new Set(); for(let i=0;i<e;i++) pos.add(Math.floor(i*7/e)); pos.forEach(i=>u[i]+=0.5); return u; }
const wfDayTxt=x=>x==null||x===0?'หยุด':`${Math.floor(x)>0?Math.floor(x):''}${Math.abs(x-Math.floor(x)-0.5)<1e-9?'½':Math.abs(x-Math.floor(x)-0.25)<1e-9?'¼':Math.abs(x-Math.floor(x)-0.75)<1e-9?'¾':''}`||'0';
function wfPatTxt(u){ const g={}; u.forEach((x,i)=>{ const k=wfDayTxt(x||0); (g[k]=g[k]||[]).push(DAY_TH[WD[i]]); }); const ks=Object.keys(g); if(ks.length===1) return `${ks[0]==='หยุด'?'หยุด':ks[0]+' เม็ด'} ทุกวัน`;
  const main=ks.sort((a,b)=>g[b].length-g[a].length)[0]; return ks.filter(k=>k!==main).map(k=>`${g[k].join(' ')} ${k==='หยุด'?'หยุดยา':k+' เม็ด'}`).join(' · ')+` · วันอื่น ${main==='หยุด'?'หยุดยา':main+' เม็ด'}`; }
function wfPills(x){ if(!x) return '<span style="color:var(--muted)">หยุด</span>'; let h=''; const f=Math.floor(x), r=x-f;
  for(let i=0;i<f;i++) h+='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#f59e0b" stroke="#b45309"/></svg>';
  if(r>1e-9) h+=`<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="#b45309"/><path d="M8,1 A7,7 0 0,0 8,15 Z" fill="#f59e0b"/></svg>`; return h; }
function wfAdjRender(){ const box=$('wAdj'); if(!box) return;
  let recTxt='', recR=null; { const pt=getPt(); let rec=[]; if(pt.inr!=null){ const t=+$('wTgt').value, row=WF_ADJ[t].find(r=>pt.inr<r[0]); recTxt=`INR ${pt.inr} (เป้าหมาย ${t===2?'2.0-3.0':'2.5-3.5'}) → ${row[1]}`; const m=row[1].match(/(เพิ่ม|ลด)ขนาดยาต่อสัปดาห์ (\d+)(?:-(\d+))?%/); if(m){ const a=+m[2], b=+(m[3]||m[2]), sg=m[1]==='เพิ่ม'?1:-1; recR=[sg*a,sg*b].sort((x,y)=>x-y); rec=WF_PCTS.filter(v=>Math.sign(v)===sg&&Math.abs(v)>=a&&Math.abs(v)<=b); } else if(/คงขนาด/.test(row[1])) recR=[0,0]; }
    $('wPctB').querySelectorAll('[data-wp]').forEach(b=>{ const on=rec.includes(+b.dataset.wp); b.style.outline=on?'2px solid var(--accent)':''; b.title=on?`ตามตารางปรับยา (INR ${pt.inr})`:''; }); } const o=wfRead('old'), n=wfRead('new'), base=o.any?o:n.any?n:null;
  // เทียบย้อนกลับ: สูตรเดิม vs สูตรใหม่ที่กรอก → ปรับไปกี่ % · ตรงกับตารางปรับยาตาม INR หรือไม่
  let cmp=''; { const mw=r=>r.u.reduce((a,x)=>a+(x||0)*r.s,0), Wo=mw(o), Wn=mw(n);
    if(o.any&&n.any&&Wo>0){ const ch=(Wn-Wo)*100/Wo, chR=Math.round(ch*10)/10, dir=Math.abs(ch)<0.05?'คงเดิม':ch>0?`เพิ่ม ${fmtN(Math.abs(chR))}%`:`ลด ${fmtN(Math.abs(chR))}%`;
      let ok='', col='var(--ink)'; if(recR){ const lo=recR[0]-0.5, hi=recR[1]+0.5; if(chR>=lo&&chR<=hi){ ok='✓ อยู่ในช่วงที่ตารางแนะนำ'; col='#15803d'; } else { const need=recR[0]===recR[1]?'คงขนาดเดิม':`${recR[0]>0?'เพิ่ม':'ลด'} ${Math.abs(recR[0]<0?recR[1]:recR[0])}-${Math.abs(recR[0]<0?recR[0]:recR[1])}%`; ok=`⚠ ไม่ตรงตารางแนะนำ (ควร${need}) — กดปุ่ม % ด้านบนเพื่อให้ระบบเสนอสูตรใหม่`; col='#b45309'; } }
      else if(Math.abs(ch)>20){ ok='⚠ เกิน 20% ต่อสัปดาห์ ยืนยันกับแพทย์'; col='#b45309'; }
      cmp=`<div style="border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin-bottom:8px;background:var(--sunk)"><div style="font-size:15px">เดิม <b>${fmtN(Wo)}</b> mg/สัปดาห์ → ใหม่ <b>${fmtN(Wn)}</b> mg/สัปดาห์ = <b style="font-size:17px;color:${ch>0?'#2563eb':ch<0?'#dc2626':'inherit'}">${dir}</b> <span class="hint">(${Wn-Wo>=0?'+':''}${fmtN(Wn-Wo)} mg)</span></div>${recTxt?`<div style="font-size:13px;margin-top:3px">${esc(recTxt)}</div>`:'<div class="hint" style="margin-top:3px">ใส่ INR ล่าสุดในแผงข้อมูลผู้ป่วย เพื่อเทียบกับตารางปรับยา</div>'}${ok?`<div style="font-size:13px;font-weight:700;color:${col};margin-top:3px">${ok}</div>`:''}</div>`; }
    else if(recTxt) cmp=`<div style="font-size:13px;margin-bottom:6px">${esc(recTxt)}</div>`; }
  if(!base){ box.innerHTML=cmp+'<span class="hint">กรอกสูตรเดิมก่อน แล้วเลือก % ที่ต้องการปรับ</span>'; return; }
  const W=base.u.reduce((a,x)=>a+(x||0)*base.s,0), pct=+$('wPct').value, s=+$('w_new_s').value||WF_HOSP;
  if(!pct||!(W>0)){ box.innerHTML=cmp+`<span class="hint">สูตร${o.any?'เดิม':'ปัจจุบัน'} ${fmtN(W)} mg/สัปดาห์ — ${n.any&&o.any?'ถ้าสูตรใหม่ยังไม่เหมาะ ':''}เลือก % ที่ต้องการปรับ (คิดจากสูตรเดิม)</span>`; return; }
  const T=W*(1+pct/100), H=Math.round(T/(s/2)); const opts=[H-2,H-1,H,H+1,H+2].filter(h=>h>0).map(h=>{ const u=wfSpread(h), w=u.reduce((a,x)=>a+x*s,0); return {u,w,ch:(w-W)*100/W}; }).filter(x=>Math.sign(x.ch)===Math.sign(pct)&&Math.abs(x.ch)>0.01).sort((a,b)=>Math.abs(a.w-T)-Math.abs(b.w-T)).slice(0,3).sort((a,b)=>a.w-b.w);
  box.innerHTML=cmp+`<div style="margin-bottom:6px">${o.any?'สูตรเดิม':'สูตรปัจจุบัน'} <b>${fmtN(W)}</b> mg/สัปดาห์ ${pct>0?'เพิ่ม':'ลด'} ${Math.abs(pct)}% → เป้าหมาย <b>${fmtN(T)}</b> mg/สัปดาห์ (เม็ด ${s} mg)</div>
   <table class="ctbl" style="width:100%;text-align:center"><thead><tr><th style="text-align:left">ทางเลือก</th>${WD.map(d=>`<th>${DAY_TH[d]}</th>`).join('')}<th>mg/สัปดาห์</th><th>เปลี่ยน</th><th></th></tr></thead><tbody>${opts.map((x,i)=>`<tr${Math.abs(x.w-T)===Math.min(...opts.map(y=>Math.abs(y.w-T)))?' style="font-weight:700"':''}><td style="text-align:left;font-weight:400">${esc(wfPatTxt(x.u))}</td>${x.u.map(v=>`<td>${wfDayTxt(v)}</td>`).join('')}<td>${fmtN(x.w)}</td><td style="color:${Math.abs(x.ch)>20?'var(--flag)':'inherit'}">${x.ch>=0?'+':''}${fmtN(Math.round(x.ch*10)/10)}%</td><td><button type="button" class="btn sm" data-wopt="${i}">ใช้เป็นสูตรใหม่</button></td></tr>`).join('')}</tbody></table>
   <p class="hint" style="margin:6px 0 0">กระจายขนาดให้ใกล้เคียงกันทุกวัน (ต่างกันไม่เกินครึ่งเม็ด) · ตัวหนา = ใกล้เป้าหมายที่สุด · ตรวจสอบกับแพทย์ก่อนใช้</p>`;
  box.querySelectorAll('[data-wopt]').forEach(b=>b.onclick=()=>{ const x=opts[+b.dataset.wopt]; if(!o.any&&n.any){ WD.forEach((d,i)=>$('w_old_'+d).value=n.u[i]??''); $('w_old_s').value=n.s; } WD.forEach((d,i)=>$('w_new_'+d).value=x.u[i]); renderWf(); }); }
const TH_DAYF={Mo:'จันทร์',Tu:'อังคาร',We:'พุธ',Th:'พฤหัสบดี',Fr:'ศุกร์',Sa:'เสาร์',Su:'อาทิตย์'};
const wfTabTh=x=>{ if(!x) return 'งดยา'; const f=Math.floor(x+1e-9), r=x-f; const h=Math.abs(r-0.5)<1e-9, q=Math.abs(r-0.25)<1e-9, q3=Math.abs(r-0.75)<1e-9;
  if(!f) return h?'ครึ่งเม็ด':q?'1/4 เม็ด':q3?'3/4 เม็ด':`${fmtN(x)} เม็ด`; return `${f} เม็ด${h?'ครึ่ง':q?' 1/4':q3?' 3/4':''}`; };
// ข้อความภาษาไทยสำหรับผู้ป่วย: กลุ่มวันที่ขนาดเท่ากัน (ช่วงวันติดกันใช้ "–")
function wfPatThai(u,s){ const g=new Map(); u.forEach((x,i)=>{ const k=String(x||0); if(!g.has(k)) g.set(k,[]); g.get(k).push(i); });
  const runs=ix=>{ const o=[]; let a=ix[0],b=ix[0]; for(let j=1;j<=ix.length;j++){ if(ix[j]===b+1){ b=ix[j]; continue; } o.push(a===b?`วัน${TH_DAYF[WD[a]]}`:`วัน${TH_DAYF[WD[a]]}–วัน${TH_DAYF[WD[b]]}`); a=b=ix[j]; } return o.join(', '); };
  if(g.size===1){ const x=+[...g.keys()][0]; return [x?`ทุกวัน ครั้งละ ${wfTabTh(x)}`:'งดยาทุกวัน']; }
  return [...g.entries()].sort((a,b)=>a[1][0]-b[1][0]).map(([k,ix])=>{ const x=+k; return `${runs(ix)} ${x?`ครั้งละ ${wfTabTh(x)}`:'งดยา'}`; }); }
const TH_MON=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
function wfPillSvg(cx,cy,x){ let g=''; const f=Math.floor(x+1e-9), r=x-f, n=f+(r>1e-9?1:0), gap=22; let px=cx-(n-1)*gap/2;
  for(let i=0;i<f;i++,px+=gap) g+=`<circle cx="${px}" cy="${cy}" r="9" fill="#f59e0b" stroke="#b45309" stroke-width="1.5"/>`;
  if(r>1e-9) g+=`<circle cx="${px}" cy="${cy}" r="9" fill="#fff" stroke="#b45309" stroke-width="1.5"/><path d="M${px},${cy-9} A9,9 0 0,0 ${px},${cy+9} Z" fill="#f59e0b"/>`; return g; }
// ปฏิทินรายเดือน (SVG) ครอบคลุมวันที่ 1 ถึงวันสุดท้ายที่จ่าย + วันนัด — ใช้ทั้งหน้าจอ พิมพ์ คัดลอก/บันทึกรูป
function wfCal(cur,st,days,appt){ const s0=st||(()=>{const d=new Date(); d.setHours(0,0,0,0); return d;})(), N=Math.max(7,Math.min(days||28,186));
  const key=d=>d.getFullYear()*10000+d.getMonth()*100+d.getDate(), info=new Map(); const list=[];
  for(let i=0;i<N;i++){ const d=new Date(s0.getFullYear(),s0.getMonth(),s0.getDate()+i), u=cur.u[(d.getDay()+6)%7]||0; info.set(key(d),{n:i+1,u}); list.push(`วันที่ ${i+1} (${DAY_TH[WD[(d.getDay()+6)%7]]} ${tlFmt(d,false)}) — ${u?`${wfDayTxt(u)} เม็ด (${fmtN(u*cur.s)} mg)`:'หยุดยา'}`); }
  const last=new Date(s0.getFullYear(),s0.getMonth(),s0.getDate()+N-1), ap=appt||new Date(last.getFullYear(),last.getMonth(),last.getDate()+1);
  const svgs=[]; let y0=s0.getFullYear(), m0=s0.getMonth(); const endM=(ap>last?ap:last);
  while(y0*12+m0<=endM.getFullYear()*12+endM.getMonth()){
    const first=new Date(y0,m0,1), dim=new Date(y0,m0+1,0).getDate(), lead=(first.getDay()+6)%7, rows=Math.ceil((lead+dim)/7), W=700, CW=100, CH=70;
    const pl=wfPatThai(cur.u.map(x=>x||0),cur.s), oneLine=pl.join(' · '), lines=oneLine.length<=78?[oneLine]:pl.slice(0,4), tm=(($('wTime')||{}).value||'').trim();
    const head=[`วาร์ฟาริน (Warfarin) เม็ดละ ${fmtN(cur.s)} มิลลิกรัม${tm?` · รับประทาน${tm.replace(/^รับประทาน/,'')}`:''}`,...lines];
    const top=44+head.length*20+30, H=top+rows*CH+8;
    let g=`<rect width="${W}" height="${H}" fill="#fff"/><text x="${W/2}" y="28" font-size="20" font-weight="700" text-anchor="middle" fill="#0f172a">${TH_MON[m0]} ${y0+543}</text>`;
    head.forEach((t,i)=>g+=`<text x="${W/2}" y="${52+i*20}" font-size="${i?14:14.5}" font-weight="${i?600:700}" text-anchor="middle" fill="${i?'#1e293b':'#b45309'}">${esc(t)}</text>`);
    WD.forEach((d,i)=>g+=`<rect x="${i*CW}" y="${top-28}" width="${CW}" height="26" fill="${i>4?'#fef3c7':'#e0e7ff'}"/><text x="${i*CW+CW/2}" y="${top-10}" font-size="14" font-weight="700" text-anchor="middle" fill="#1e293b">${DAY_TH[d]}</text>`);
    for(let k=0;k<rows*7;k++){ const day=k-lead+1, x=(k%7)*CW, y=top+Math.floor(k/7)*CH; if(day<1||day>dim){ g+=`<rect x="${x}" y="${y}" width="${CW}" height="${CH}" fill="#f8fafc" stroke="#cbd5e1"/>`; continue; }
      const dt=new Date(y0,m0,day), c=info.get(key(dt)), isAp=key(dt)===key(ap);
      const fill=isAp?'#fee2e2':c?(c.u?'#fff':'#e2e8f0'):'#f8fafc';
      g+=`<rect x="${x}" y="${y}" width="${CW}" height="${CH}" fill="${fill}" stroke="#94a3b8"/>`;
      g+=`<text x="${x+6}" y="${y+16}" font-size="14" font-weight="700" fill="${c||isAp?'#0f172a':'#94a3b8'}">${day}</text>`;
      if(c){ g+=`<text x="${x+CW-6}" y="${y+15}" font-size="10.5" text-anchor="end" fill="#2563eb" font-weight="700">วันที่ ${c.n}</text>`;
        if(c.u){ g+=wfPillSvg(x+CW/2,y+36,c.u)+`<text x="${x+CW/2}" y="${y+63}" font-size="13" font-weight="700" text-anchor="middle" fill="#0f172a">${wfDayTxt(c.u)} เม็ด</text>`; }
        else g+=`<text x="${x+CW/2}" y="${y+46}" font-size="14" font-weight="700" text-anchor="middle" fill="#64748b">หยุดยา</text>`;
        if(c.n===1) g+=`<rect x="${x+1.5}" y="${y+1.5}" width="${CW-3}" height="${CH-3}" fill="none" stroke="#16a34a" stroke-width="3"/><text x="${x+5}" y="${y+30}" font-size="10" fill="#16a34a" font-weight="700">เริ่ม</text>`;
        if(c.n===N) g+=`<rect x="${x+1.5}" y="${y+1.5}" width="${CW-3}" height="${CH-3}" fill="none" stroke="#d97706" stroke-width="3" stroke-dasharray="6 3"/><text x="${x+4}" y="${y+30}" font-size="9.5" fill="#b45309" font-weight="700">สุดท้าย</text>`; }
      if(isAp) g+=`<text x="${x+CW/2}" y="${y+44}" font-size="13" font-weight="700" text-anchor="middle" fill="#b91c1c">นัด/เจาะ INR</text>`; }
    svgs.push(`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;margin:0 0 10px;border-radius:8px" role="img" aria-label="ปฏิทิน ${TH_MON[m0]}" font-family="Sarabun,Tahoma,sans-serif">${g}</svg>`);
    m0++; if(m0>11){ m0=0; y0++; } }
  return {svgs,html:svgs.join(''),list,s0,N,last,ap,auto:!st}; }


function wfRead(k){const s=+$(`w_${k}_s`).value; const u=WD.map(d=>$(`w_${k}_${d}`).value===''?null:+$(`w_${k}_${d}`).value); return {s,u,any:u.some(x=>x!=null)};}
function renderWf(){
  const o=wfRead('old'), n=wfRead('new'), pt=getPt(), msgs=[], kv=[], li=(l,m)=>`<li><span class="tag ${l}">${LVL_TXT[l]}</span><span>${esc(m)}</span></li>`;
  wfAdjRender();
  if(!n.any&&!o.any){$('wOut').innerHTML='<div class="empty">กรอกจำนวนเม็ดในแต่ละวัน หรือวางคำสั่งยา</div>';return}
  const mgw=r=>r.u.reduce((a,x)=>a+(x||0)*r.s,0), tw=r=>r.u.reduce((a,x)=>a+(x||0),0);
  const cur=n.any?n:o;
  if(o.any) kv.push(['เดิม',`${fmtN(mgw(o))} mg/สัปดาห์ (${fmtN(tw(o))} เม็ด ${o.s} mg)`]);
  if(n.any) kv.push(['ใหม่',`${fmtN(mgw(n))} mg/สัปดาห์ (${fmtN(tw(n))} เม็ด ${n.s} mg)`]);
  if(o.any&&n.any&&mgw(o)>0){const ch=(mgw(n)-mgw(o))*100/mgw(o); kv.push(['เปลี่ยนแปลง',`${ch>=0?'+':''}${fmtN(ch)}%`]); if(Math.abs(ch)>20) msgs.push(li('warn',`ปรับขนาด ${fmtN(ch)}% ต่อสัปดาห์ — มากกว่าช่วงในตารางปรับยา (สูงสุด 20%) ยืนยันกับแพทย์`));}
  const miss=WD.filter((d,i)=>cur.u[i]==null); if(miss.length&&miss.length<7) msgs.push(li('warn',`ไม่ได้ระบุวัน ${miss.map(d=>DAY_TH[d]).join(', ')} — นับเป็นหยุดยา (ใส่ 0 ถ้าตั้งใจหยุด)`));
  const mx=Math.max(...cur.u.map(x=>(x||0)*cur.s)); if(mx>10) msgs.push(li('warn',`วันที่สูงสุด ${fmtN(mx)} mg (>10 mg/วัน) — ยืนยันขนาด`));
  if(cur.u.some(x=>x&&Math.abs(x*2-Math.round(x*2))>1e-9)) msgs.push(li('warn','มีขนาดที่ไม่ใช่ทวีคูณของครึ่งเม็ด — แบ่งเม็ดยาไม่ได้'));
  // dispensing
  const st=tlDate($('wStart').value,'0:00'), wk=+$('wWeeks').value, un=tlDate($('wUntil').value,'0:00');
  let days=null, big=null;
  if(st&&un) days=Math.round((un-st)/864e5); else if(wk>0) days=Math.round(wk*7);
  if(days>0){ let tot=0, cnt={}; if(st){ for(let i=0;i<days;i++){const d=new Date(st.getTime()+i*864e5); const k=WD[(d.getDay()+6)%7]; tot+=cur.u[WD.indexOf(k)]||0; cnt[k]=(cnt[k]||0)+1;} }
    else tot=tw(cur)*days/7;
    big=Math.ceil(tot-1e-9);
    kv.push(['ช่วงที่จ่าย',st?`${tlFmt(st,false)} – ${tlFmt(new Date(st.getTime()+(days-1)*864e5),false)} (${days} วัน)`:`${days} วัน (${fmtN(days/7)} สัปดาห์)`]);
    kv.push(['ต้องกินรวม',`${fmtN(tot)} เม็ด`],['จ่าย',`${big} เม็ด ${cur.s} mg`]);
    if(!st&&days%7) msgs.push(li('info','ไม่ครบสัปดาห์ — กรอกวันเริ่มเพื่อนับตามวันจริง'));
    if(st) msgs.push(li('info',`นับตามวันจริง: ${WD.filter(d=>cnt[d]&&cur.u[WD.indexOf(d)]).map(d=>`${DAY_TH[d]} ${fmtN(cur.u[WD.indexOf(d)])} เม็ด × ${cnt[d]} วัน`).join(' · ')}`)); }
  else kv.push(['จ่าย 1 / 2 / 4 สัปดาห์',`${Math.ceil(tw(cur)-1e-9)} / ${Math.ceil(tw(cur)*2-1e-9)} / ${Math.ceil(tw(cur)*4-1e-9)} เม็ด`]);
  let conv='';
  if(cur.s!==WF_HOSP){ const c=wfTo3(cur.u.map(x=>(x||0)*cur.s)); 
    msgs.push(li(Math.abs(c.pct)>10?'flag':'warn',`สูตรนี้ใช้เม็ด ${cur.s} mg (รพ.อื่น) — รพ.มค มีเฉพาะ ${WF_HOSP} mg: เทียบได้ ${fmtN(c.W3)} mg/สัปดาห์ (เดิม ${fmtN(c.W)} mg, ${c.pct>=0?'+':''}${fmtN(c.pct)}%)${c.exact?' แบ่งได้พอดีทุกวัน':' — บางวันขนาดเปลี่ยน ยืนยันกับแพทย์'}`));
    const st2=tlDate($('wStart').value,'0:00'); let tot3=null; if(days>0){ tot3=0; if(st2){for(let i=0;i<days;i++){const d=new Date(st2.getTime()+i*864e5); tot3+=c.u[(d.getDay()+6)%7];}} else tot3=c.u.reduce((a,x)=>a+x,0)*days/7; }
    conv=`<h2 style="margin-top:16px">เทียบเป็นเม็ด ${WF_HOSP} mg ของ รพ.มค</h2><table style="border-collapse:collapse;width:100%;text-align:center;font-size:14px;margin-bottom:8px"><tr>${WD.map(d=>`<th>${DAY_TH[d]}</th>`).join('')}</tr>
      <tr style="color:var(--muted)">${cur.u.map(x=>`<td>${fmtN((x||0)*cur.s)} mg</td>`).join('')}</tr><tr style="font-weight:600">${c.u.map(x=>`<td>${fmtN(x)} เม็ด</td>`).join('')}</tr></table>
      <dl class="kv"><dt>รวม</dt><dd>${fmtN(c.W3)} mg/สัปดาห์ (${fmtN(c.u.reduce((a,x)=>a+x,0))} เม็ด)</dd>${tot3!=null?`<dt>จ่าย (${days} วัน)</dt><dd><b>${Math.ceil(tot3-1e-9)} เม็ด ${WF_HOSP} mg</b></dd>`:''}</dl>
      <button class="btn sm" id="wUse3" type="button" style="margin-top:8px">ใช้เป็นสูตรใหม่ (${WF_HOSP} mg)</button>`; }
  const cal=cur.any?wfCal(cur,st,days,un):null; let wfCalBox='';
  if(cal){ const pat=wfPatTxt(cur.u.map(x=>x||0)), first=cal.list.slice(0,7);
    wfCalBox=`<h2 style="margin-top:16px">${n.any?'สูตรใหม่':'สูตร'} — วันที่ 1 = ${DAY_TH[WD[(cal.s0.getDay()+6)%7]]} ${tlFmt(cal.s0,false)}</h2>
     ${cal.auto?'<p class="hint" style="margin:0 0 6px">ยังไม่กรอกวันเริ่มกินยาสูตรใหม่ — ใช้วันนี้เป็นวันที่ 1</p>':''}
     <div style="margin-bottom:6px">${esc(pat)} (เม็ด ${cur.s} mg · ${fmtN(mgw(cur))} mg/สัปดาห์)</div>
     <ol style="margin:0 0 10px;padding-left:0;list-style:none;columns:2;font-size:14px">${first.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>
     <h2 style="margin-top:6px">ปฏิทินกินยา Warfarin (${cal.N} วัน · ${tlFmt(cal.s0,false)} – ${tlFmt(cal.last,false)} · ${cal.svgs.length} เดือน)</h2>
     <div style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px"><button class="btn sm pri" id="wCalPr" type="button">พิมพ์ปฏิทิน / บันทึก PDF</button><button class="btn sm" id="wCalPng" type="button">บันทึกรูป PNG</button><button class="btn sm" id="wCalImg" type="button">คัดลอกรูป</button><button class="btn sm" id="wCalCp" type="button">คัดลอกข้อความรายวัน</button><span class="toast" id="wCalMsg"></span></div>
     <div id="wCal">${cal.html}</div>
     <p class="hint" style="margin:4px 0 0">กรอบเขียว = วันที่ 1 (เริ่ม) · กรอบส้มประ = วันสุดท้ายที่มียา · ช่องเทา = หยุดยา · ช่องแดง = วันนัด (ช่อง "ถึงวันนัด" หรือวันถัดจากวันสุดท้าย) · พิมพ์: เลือกเครื่องพิมพ์ หรือ "บันทึกเป็น PDF" ในหน้าต่างพิมพ์ — 2 เดือนต่อหน้า A4</p>`; }
  if(pt.inr!=null){const t=+$('wTgt').value, row=WF_ADJ[t].find(r=>pt.inr<r[0]); msgs.push(li(pt.inr>=(t===2?4:4.5)?'flag':pt.inr>(t===2?3:3.5)||pt.inr<t?'warn':'ok',`INR ${pt.inr} (เป้าหมาย ${t===2?'2.0-3.0':'2.5-3.5'}): ${row[1]}`));}
  else msgs.push(li('info','กรอก INR ในแผงข้อมูลผู้ป่วย เพื่อดูคำแนะนำปรับขนาดตามตาราง'));
  $('wOut').innerHTML=`<h2>ผลคำนวณ</h2>${big!=null?`<div class="big" style="margin-bottom:12px"><span class="n">${big}</span><span class="u">เม็ด ${cur.s} mg ที่ต้องจ่าย</span></div>`:''}
   <dl class="kv" style="margin-bottom:12px">${kv.map(([a,x])=>`<dt>${a}</dt><dd>${x}</dd>`).join('')}</dl><ul class="msgs">${msgs.join('')}</ul>${conv}${wfCalBox}`;
  if(cal&&$('wCalCp')){ const pat=wfPatTxt(cur.u.map(x=>x||0)), txt=`Warfarin ${cur.s} mg — ${pat} (${fmtN(mgw(cur))} mg/สัปดาห์)\nเริ่มวันที่ 1 = ${tlFmt(cal.s0,false)}\n`+cal.list.join('\n');
    $('wCalCp').onclick=()=>copyRich(txtHtml(txt),txt,$('wCalMsg'));
    const hd=`<div class="mkt" style="margin-bottom:2mm">ปฏิทินการกินยา Warfarin (วาร์ฟาริน) เม็ดละ ${cur.s} mg</div><p style="margin:0 0 1mm">${fmtN(mgw(cur))} mg/สัปดาห์ · เริ่มกินวันที่ 1 = ${tlFmt(cal.s0,false)} ถึง ${tlFmt(cal.last,false)} (${cal.N} วัน) · นัดครั้งต่อไป ${tlFmt(cal.ap,false)}</p><p style="margin:0 0 2mm;font-size:12px">🟠 = 1 เม็ด · ◐ = ครึ่งเม็ด · ช่องเทา = หยุดยา · กินเวลาเดิมทุกวัน · ลืมกิน: กินทันทีที่นึกได้ภายในวันเดียวกัน ถ้าข้ามวันแล้วให้ข้ามไป ห้ามกินเพิ่มเป็น 2 เท่า · เลือดออกผิดปกติ/อุจจาระดำ ให้รีบมาโรงพยาบาล</p>`;
    const pages=[]; for(let i=0;i<cal.svgs.length;i+=2) pages.push(cal.svgs.slice(i,i+2).map(x=>x.replace('style="width:100%;','style="width:100%;max-height:118mm;')).join(''));
    $('wCalPr').onclick=()=>printHtml(pages.map((pg,i)=>`<div class="mk" style="${i?'page-break-before:always;':''}">${hd}${pg}${i===pages.length-1?'<p style="margin-top:2mm">ผู้จ่ายยา ............................ โทร ............................</p>':''}</div>`).join(''));
    const svgEls=()=>[...$('wCal').querySelectorAll('svg')];
    $('wCalPng').onclick=()=>saveImg(svgEls(),`warfarin-calendar-${tlFmt(cal.s0,false).replace(/\//g,'')}.png`,$('wCalMsg'));
    $('wCalImg').onclick=()=>copyImg(svgEls(),$('wCalMsg')); }
  if($('wUse3')) $('wUse3').onclick=()=>{const c=wfTo3(cur.u.map(x=>(x||0)*cur.s)); if(n.any&&o.any===false){WD.forEach((d,i)=>$('w_old_'+d).value=n.u[i]??''); $('w_old_s').value=n.s;} else if(n.any){WD.forEach((d,i)=>$('w_old_'+d).value=n.u[i]??''); $('w_old_s').value=n.s;} $('w_new_s').value=String(WF_HOSP); WD.forEach((d,i)=>$('w_new_'+d).value=c.u[i]); renderWf();};
}
// วางคำสั่งยา Warfarin (หลายบรรทัด) → เติมตารางเดิม/ใหม่
function wfRowOf(r,L){ if(!r) return null; const s=(r.weekly&&r.weekly.mgU)||r.strength||(()=>{const m=L.match(/warfarin[^\n]*?(\d+(?:\.\d+)?)\s*mg/i);return m?+m[1]:null;})(); const u=Array(7).fill(null);
  if(r.weekly){ r.weekly.segs.filter(x=>!x.noDays&&x.units!=null).forEach(x=>x.days.forEach(d=>u[WD.indexOf(d)]=x.units*(x.tpd||1))); (r.weekly.off||[]).forEach(d=>u[WD.indexOf(d)]=0); }
  else { let un=r.doseUnit==='unit'?+r.doseVal:(s&&r.doseVal?+r.doseVal/s:null); if(un==null||isNaN(un)||!r.F) return null; const per=un*r.F; if(Math.abs(r.F-1)>0.01&&r.F<1) return null; u.fill(per); }
  return {s,u,disp:dispOf(L)}; }
function wfSet(k,x){ if(x.s&&[...$(`w_${k}_s`).options].some(o=>+o.value===x.s)) $(`w_${k}_s`).value=String(x.s); WD.forEach((d,i)=>$(`w_${k}_${d}`).value=x.u[i]==null?'':x.u[i]); }
// คู่ยา DI ที่พบในข้อความที่วาง → ปุ่มสร้างแบบติดตาม INR
function wfDiChips(di){ const h=$('wDiChips'); if(!h) return; if(!di.length){ h.innerHTML=''; return; }
  h.innerHTML=`<span class="hint">พบคู่ยา DI กับ warfarin:</span> `+di.map(n=>`<button type="button" class="btn sm" data-wdi="${esc(n)}" style="border-color:#f59e0b">⚠ ${esc(n)} → แบบติดตาม INR</button>`).join(' ');
  h.querySelectorAll('[data-wdi]').forEach(b=>b.onclick=()=>{ $('wdDrug').value=b.dataset.wdi; if(!$('wdStart').value) $('wdStart').value=tlFmt(new Date(),false); const inr=$('inr').value; if(inr&&!$('wdInr').value) $('wdInr').value=inr; if(typeof wdiRender==='function') wdiRender(); $('wdDrug').scrollIntoView({behavior:'smooth',block:'center'}); }); }
function wfParse(){ const raw=$('wOrder').value; if(!raw.trim()) return;
  const lines=joinLines(raw.split(/\n/)); const hits=[];
  const di=[]; lines.forEach(L=>{ const k=typeof WARF_DI!=='undefined'&&!/warfarin|orfarin/i.test(L)?WARF_DI.find(x=>x.re.test(L)):null; if(k){ const nm=(typeof WDI_DRUGS!=='undefined'&&WDI_DRUGS.find(x=>new RegExp(x.split(/[ (]/)[0].slice(0,5),'i').test(L)))||k.name; if(!di.includes(nm)) di.push(nm); } });
  wfDiChips(di);
  lines.forEach(L=>{ const r=parseLine(L); if(!r||!(r.drugId==='warfarin'||/warfarin|orfarin|มาร์ฟาริน|วาร์ฟาริน/i.test(L))) return; const x=wfRowOf(r,L); if(x) hits.push({...x,L,tag:/เดิม|\bold\b|ก่อนปรับ/i.test(L)?'old':/ใหม่|\bnew\b|ปรับเป็น/i.test(L)?'new':null}); });
  if(!hits.length){ $('wMsg').textContent='ไม่พบคำสั่ง Warfarin ที่อ่านได้ — ตรวจรูปแบบคำสั่ง หรือกรอกเองในตาราง'+(di.length?` · พบคู่ยา DI: ${di.join(', ')}`:''); return; }
  const to=(document.querySelector('input[name="wTo"]:checked')||{}).value||'auto'; const done=[];
  if(to!=='auto'){ wfSet(to,hits[hits.length-1]); done.push(to==='old'?'เดิม':'ใหม่'); }
  else if(hits.length===1){ const k=hits[0].tag||'new'; wfSet(k,hits[0]); done.push(k==='old'?'เดิม':'ใหม่'); }
  else { const o=hits.find(h=>h.tag==='old')||hits[0], n=hits.find(h=>h.tag==='new')||hits[hits.length-1]; wfSet('old',o); wfSet('new',n); done.push('เดิม','ใหม่'); }
  const dp=hits[hits.length-1].disp; if(dp) $('wWeeks').value=+(dp.days/7).toFixed(2);
  { const L=hits[hits.length-1].L, t=/ก่อนนอน|\bhs\b/i.test(L)?'ก่อนนอน':/หลังอาหารเย็น|\bpc\s*(?:เย็น|dinner)/i.test(L)?'หลังอาหารเย็น':/หลังอาหารเช้า/.test(L)?'หลังอาหารเช้า':/เย็น/.test(L)?'ตอนเย็น':null; if(t) $('wTime').value=`วันละ 1 ครั้ง ${t}`; }
  const miss=hits.some(h=>h.u.some(v=>v==null));
  $('wMsg').textContent=`อ่านได้ ${hits.length} รายการ → แถว${done.join(' + ')}${hits.length>2?' (มีมากกว่า 2 รายการ ใช้รายการแรก/สุดท้าย)':''}${miss?' · บางวันไม่ได้ระบุ (ช่องว่าง)':''} — ตรวจตัวเลขในตารางก่อนใช้`;
  // ไม่ล้างคำสั่งที่อ่านแล้ว (เห็นว่าดึง/วางอะไรไว้) · ไฮไลต์ช่องวันที่ยังว่าง
  const blank=WD.filter((d,i)=>hits[hits.length-1].u[i]==null).map(d=>DAY_TH[d]); if(blank.length) $('wMsg').textContent+=` · ยังไม่ได้ระบุวัน: ${blank.join(' ')} — กรอกในตารางเอง`;
  renderWf(); ['old','new'].forEach(k=>WD.forEach(d=>{ const el=$(`w_${k}_${d}`); if(el) el.classList.toggle('wblank',done.length&&el.value===''&&(k==='new'||done.includes('เดิม'))); })); }
$('wParse').onclick=wfParse; $('wOrder').addEventListener('paste',()=>setTimeout(wfParse,0)); WD.forEach(d=>['old','new'].forEach(k=>{ const el=$(`w_${k}_${d}`); el&&el.addEventListener('input',()=>el.classList.remove('wblank')); }));
$('wClr').onclick=()=>{ ['old','new'].forEach(k=>{ WD.forEach(d=>$(`w_${k}_${d}`).value=''); $(`w_${k}_s`).value=String(WF_HOSP); }); $('wWeeks').value=''; $('wMsg').textContent=''; $('wAdj')&&($('wPct').value=''); renderWf(); };
['wStart','wWeeks','wUntil','wTgt','wTime'].forEach(id=>$(id).addEventListener('input',renderWf)); $('wPct').addEventListener('change',renderWf); $('wPctB').innerHTML=WF_PCTS.map(v=>`<button type="button" class="btn sm" data-wp="${v}">${v>0?'+':''}${v}%</button>`).join(''); $('wPctB').querySelectorAll('[data-wp]').forEach(b=>b.onclick=()=>{ $('wPct').value=b.dataset.wp; renderWf(); }); $('wPct').addEventListener('input',renderWf); $('wTgt').addEventListener('change',renderWf);
['old','new'].forEach(k=>{$(`w_${k}_s`).addEventListener('change',renderWf); WD.forEach(d=>$(`w_${k}_${d}`).addEventListener('input',renderWf));});
$('t-wf').addEventListener('click',renderWf); $('inr').addEventListener('input',()=>{if(!$('p-wf').hidden)renderWf();});
renderWf();

$('ageIn').addEventListener('input',ageSync); $('ageU').addEventListener('change',ageSync);

/* ---------- กล่องผล Lab ---------- */
(function(){ const g=$('labGrid'); if(!g) return;
  const GRP={bun:'renal',uric:'renal',cpk:'liver',alp:'liver',plt:'coag',ast:'liver',alt:'liver',tbil:'liver',dbil:'liver',alb:'liver',na:'lyte',ca:'lyte',phos:'lyte',hco3:'lyte'};
  LAB_EXTRA.forEach(([k,n,un])=>{ const host=$('lg-'+(GRP[k]||'cbc'))||g; host.insertAdjacentHTML('beforeend',`<label class="f"><span>${n}${un?` <small>(${un})</small>`:''}</span><input id="L_${k}" type="number" inputmode="decimal" step="any"></label>`); });
  LAB_EXTRA.forEach(([k])=>$('L_'+k).addEventListener('input',()=>{renderRows(); if(!$('p-cmt').hidden) renderCmt();}));
  $('labParse').onclick=()=>{ const v=labParse($('labPaste').value); let n=0; if(v.k!=null) kFromText($('labPaste').value,true);
    LAB_DEF.forEach(([k,,,,fld])=>{ if(v[k]==null) return; const el=$(fld||('L_'+k)); if(el){ el.value=v[k]; n++; } });
    $('labMsg').textContent=n?`อ่านได้ ${n} ค่า — ตรวจตัวเลขก่อนใช้`:'อ่านค่าไม่ได้ — กรอกเองในช่อง';
    if(v.egfrIn==null&&v.crclIn==null&&v.scr!=null) {} renderRows(); if(!$('p-cmt').hidden) renderCmt(); };
  $('labClear').onclick=()=>{ LAB_EXTRA.forEach(([k])=>$('L_'+k).value=''); $('labPaste').value=''; $('labMsg').textContent=''; renderRows(); };
})();

/* ---------- แท็บเคมีบำบัด ---------- */
let cmtOrd={}, cmtF={}, cmtExtra=[], cmtRaw={};
function renderCmt(){ const pt=getPt(); const r=CHEMO_REG.find(x=>x.id===$('cReg').value)||CHEMO_REG[0];
  const auc=+$('cAuc').value||5, g=carboGfr(pt), L=pt.lab||{};
  const head=[];
  head.push(`<div class="kv2">BSA (Mosteller) <b>${pt.bsa?pt.bsa.toFixed(2)+' m²':'– ใส่ส่วนสูง+น้ำหนัก'}</b> · BW <b>${pt.bw||'–'}</b> kg · CrCl <b>${pt.crcl!=null?r1(pt.crcl):'–'}</b> · ANC <b>${L.anc!=null?fmtN(Math.round(L.anc)):'–'}</b> · Plt <b>${L.plt!=null?fmtN(L.plt):'–'}</b></div>`);
  const al=[]; if(L.anc!=null&&L.anc<1500) al.push(['f',`ANC ${fmtN(Math.round(L.anc))} <1,500 — ตรวจเกณฑ์ก่อนให้ยา ⚑`]); if(L.plt!=null&&L.plt<100000) al.push(['w',`Platelet ${fmtN(L.plt)} <100,000 ⚑`]); if(L.anc==null) al.push(['','ยังไม่มี ANC — ใส่ WBC และ Neutrophil (%) ในกล่องผล Lab (แผงซ้าย)']);
  if(L.tbil!=null&&L.tbil>3) al.push(['w',`Total bilirubin ${L.tbil} — พิจารณาปรับขนาดยาที่ขับทางตับ`]);
  if(r.d.some(x=>x[2]==='auc')){ const f=carboFloor(pt), on=$('cFloor')&&$('cFloor').checked;
    if(f){ const a=auc, d1=a*(Math.min(pt.crcl,125)+25), d2=a*(Math.min(f.c,125)+25);
      al.push(['w',`SCr ${f.sc} ต่ำกว่า 0.7 → CrCl สูงเกินจริงได้ · ใช้ SCr จริง: CrCl ${r1(pt.crcl)} → Carboplatin ${fmtN(Math.round(d1))} mg · ใช้ SCr 0.7: CrCl ${r1(f.c)} → ${fmtN(Math.round(d2))} mg (ต่าง ${Math.round((d1-d2)/d2*100)}%) — ตอนนี้ใช้${on?'ค่า SCr 0.7':'ค่า SCr จริง'} (ติ๊กช่องด้านบนเพื่อเปลี่ยน) · ใช้วิธีเดียวกับรอบก่อน`]); }
    if(pt.crcl!=null&&pt.crcl>125) al.push(['w',`CrCl ${r1(pt.crcl)} >125 → ใช้ 125 (เพดาน Carboplatin AUC ${auc} = ${fmtN(auc*150)} mg)`]);
    if(auc>=4) al.push(['w',`Carboplatin AUC ${auc} (≥4) = ความเสี่ยงอาเจียนสูง (NCCN) → ยากันอาเจียน 5-HT3 + dexamethasone + NK1 (aprepitant) ± olanzapine`]); }
  const rows=r.d.map((x,i)=>{ const [n,v,t,day,note]=x; let calc=null,basis='';
    if(t==='m2'||t==='m2day'){ basis=`${v} mg/m²${t==='m2day'?'/วัน':''}`; if(pt.bsa) calc=v*pt.bsa; }
    else if(t==='kg'){ basis=`${v} mg/kg`; if(+pt.bw>0) calc=v*pt.bw; }
    else if(t==='auc'){ basis=`AUC ${auc} × (GFR+25)`; if(g!=null) calc=auc*(g+25); }
    let cap=''; if(/vincristine/i.test(n)&&calc>2){ cap=' → cap 2 mg'; calc=2; }
    const ord=+(cmtOrd[i]||0), F=t==='m2day'?(+cmtF[i]||2):1, ordCmp=ord*F;
    let st='', back='';
    if(ord>0){ // คำนวณย้อนกลับ
      if(t==='m2'||t==='m2day'){ if(pt.bsa) back=`${fmtN(Math.round(ordCmp/pt.bsa*10)/10)} mg/m²${t==='m2day'?'/วัน':''}`; }
      else if(t==='kg'){ if(+pt.bw>0) back=`${fmtN(Math.round(ord/pt.bw*100)/100)} mg/kg`; }
      else if(t==='auc'){ if(g!=null) back=`AUC ${fmtN(Math.round(ord/(g+25)*10)/10)}`; }
      if(t==='m2day') back+=` (${fmtN(ord)} mg × ${F}/วัน)`; }
    if(calc&&ord>0){ const d=(ordCmp-calc)/calc*100; let lv=Math.abs(d)<=CHEMO_TOL?'ok':Math.abs(d)<=10?'warn':'flag';
      if(/vincristine/i.test(n)&&ord>2) lv='flag';
      st=`<span class="tag ${lv}">${lv==='ok'?'OK':lv==='warn'?'ทบทวน':'ปรับ'}</span> ${d>0?'+':''}${fmtN(Math.round(d*10)/10)}%${/vincristine/i.test(n)&&ord>2?' · เกิน max 2 mg':''}`; }
    return `<tr><td><b>${esc(n)}</b>${note?`<div class="hint">${esc(note)}</div>`:''}${cmtRaw[i]?`<div class="hint mono">${esc(cmtRaw[i])}</div>`:''}</td><td>${basis}</td><td class="num"><b>${calc!=null?fmtN(Math.round(calc*10)/10)+' mg':'–'}</b>${cap}${t==='m2day'&&calc?`<div class="hint">ครั้งละ ${fmtN(Math.round(calc/2))} mg วันละ 2 ครั้ง</div>`:''}</td><td>${esc(day||'')}</td><td><input id="cOrd${i}" data-i="${i}" type="number" inputmode="decimal" step="any" style="width:100px" value="${ord>0?ord:''}">${t==='m2day'?`<div class="hint">ต่อครั้ง</div>`:''}</td><td class="num">${back||'–'}</td><td>${st}</td></tr>`; }).join('');
  const ex=cmtExtra.length?`<div class="band w">ยาเคมีบำบัดในคำสั่งที่ไม่อยู่ในสูตร ${esc(r.name)}: ${cmtExtra.map(x=>esc(x.drug+' '+(x.dose!=null?fmtN(x.dose)+' mg':''))+(pt.bsa&&x.dose?` (= ${fmtN(Math.round(x.dose/pt.bsa*10)/10)} mg/m²)`:'')).join(' · ')} — ตรวจว่าเลือกสูตรถูกหรือไม่</div>`:'';
  $('cOut').innerHTML=head.join('')+al.map(([c,t])=>`<div class="band ${c}">${esc(t)}</div>`).join('')+ex+
   `<div style="overflow-x:auto"><table class="ctbl"><thead><tr><th>ยา</th><th>ขนาดตามสูตร</th><th>คำนวณได้</th><th>วัน</th><th>แพทย์สั่ง (mg)</th><th>คำนวณย้อนกลับ</th><th>ผล (±${CHEMO_TOL}%)</th></tr></thead><tbody>${rows}</tbody></table></div>`+
   (r.note?`<p class="hint">${esc(r.note)}</p>`:'')+`<p class="hint">ที่มา: ${SRC_CMT} · BSA Mosteller = √(ส่วนสูง × น้ำหนัก / 3600) · Carboplatin: Calvert AUC × (GFR + 25) ใช้ CrCl cap 125 ⚑ · เกณฑ์ ANC ≥1,500 / Plt ≥100,000 และ ±${CHEMO_TOL}% เป็นเกณฑ์ทั่วไป ⚑</p>`;
  $('cOut').querySelectorAll('input[id^="cOrd"]').forEach(el=>el.addEventListener('change',()=>{cmtOrd[el.dataset.i]=el.value;renderCmt();}));
}
function cmtParse(){
  const rows=joinLines($('cPaste').value.split(/\n/)).map(parseLine).filter(Boolean);
  const items=[]; rows.forEach(row=>{ const mm=masterOf(row); const s=row.raw+' '+(mm?mm[1]+' '+mm[2]:'');
    const h=CHEMO_MATCH.find(([,re])=>re.test(s)); if(!h) return;
    const cd=chemoDose(row); items.push({drug:h[0],dose:cd.mg??(cd.perM2&&getPt().bsa?Math.round(cd.perM2*getPt().bsa*10)/10:null),F:row.F,raw:row.raw}); });
  // ยาเดียวกันขนาดเดียวกันหลายแถว = แยกตามขนาดขวด (เช่น Gemcitabine 1 g + 200 mg สั่ง 1760 mg ทั้งคู่) → นับเป็นรายการเดียว
  for(let k=items.length-1;k>0;k--){ const j=items.findIndex((x,q)=>q<k&&x.drug===items[k].drug&&x.dose!=null&&x.dose===items[k].dose); if(j>=0){ items[j].raw+=' ‖ '+items[k].raw; items.splice(k,1); } }
  if(!items.length){ $('cMsg').innerHTML='<b style="color:#b91c1c">ไม่พบยาเคมีบำบัดในคำสั่ง</b> — ต้องมีชื่อยา (เช่น GEMCITABINE …) และขนาด mg ในข้อความที่วาง · บรรทัดค่าเตรียมยา/ยาก่อนให้เคมีไม่ใช้คำนวณ'; renderCmt(); return; }
  const names=[...new Set(items.map(x=>x.drug))];
  const score=r=>{const rs=new Set(r.d.map(x=>chemoBase(x[0]))); const hit=names.filter(n=>rs.has(n)).length; return [hit, -(rs.size-hit)];};
  const best=[...CHEMO_REG].sort((a,b)=>{const A=score(a),B=score(b);return B[0]-A[0]||B[1]-A[1];})[0];
  $('cReg').value=best.id; cmtOrd={}; cmtF={}; cmtRaw={};
  const used=new Set();
  best.d.forEach((x,i)=>{ const base=chemoBase(x[0]); const cand=items.filter((it,k)=>it.drug===base&&!used.has(k));
    let pick=cand[0];
    if(cand.length>1){ const bol=/push|bolus/i.test(x[0]), inf=/hr|infus/i.test(x[0]);
      pick=cand.find(it=>bol?/push|bolus/i.test(it.raw):inf?/\d+\s*(hr|h|ชม)|infus|drip/i.test(it.raw)&&!/push|bolus/i.test(it.raw):true)||cand[0]; }
    if(pick){ const k=items.indexOf(pick); used.add(k); if(pick.dose!=null) cmtOrd[i]=pick.dose; if(pick.F) cmtF[i]=pick.F; cmtRaw[i]=pick.raw; } });
  cmtExtra=items.filter((_,k)=>!used.has(k));
  const miss=best.d.filter((x,i)=>cmtOrd[i]==null).map(x=>`${x[0]} (${x[3]||''})`);
  $('cMsg').innerHTML=`<b style="color:#15803d">✓ พบยาเคมีบำบัด ${items.length} รายการ → เลือกสูตร ${esc(best.name)} ให้อัตโนมัติ</b> (เปลี่ยนสูตรได้)${miss.length?`<br>วันนี้ไม่มีคำสั่ง: ${esc(miss.join(', '))} — ถ้าเป็นวันที่สูตรไม่ได้ให้ยานี้ (เช่น Day 8 ของ Cis/Gem ให้เฉพาะ Gemcitabine) ถือว่าถูกต้อง`:''}`;
  renderCmt();
}
(function(){ if(!$('cReg')) return;
  $('cReg').innerHTML=[...new Set(CHEMO_REG.map(r=>r.ca))].map(ca=>`<optgroup label="${ca}">${CHEMO_REG.filter(r=>r.ca===ca).map(r=>`<option value="${r.id}">${r.name}</option>`).join('')}</optgroup>`).join('');
  $('cFloor')&&$('cFloor').addEventListener('change',renderCmt); $('cReg').addEventListener('change',()=>{ cmtOrd={}; cmtF={}; cmtRaw={}; cmtExtra=[]; renderCmt(); }); $('cParse').onclick=cmtParse; $('cPaste').addEventListener('paste',()=>setTimeout(cmtParse,0)); $('cClr').onclick=()=>{$('cPaste').value='';$('cMsg').textContent='';cmtOrd={};cmtF={};cmtRaw={};cmtExtra=[];renderCmt();}; $('cFloor')&&$('cFloor').addEventListener('change',renderCmt); $('cAuc').addEventListener('input',renderCmt);
  $('t-cmt').addEventListener('click',renderCmt);
  ['bw','ht','scr','crclIn','age'].forEach(id=>$(id).addEventListener('input',()=>{ if(!$('p-cmt').hidden) renderCmt(); }));
})();
