/* เริ่มเคสใหม่ / ล้างรายการยา / ผู้ป่วยใหม่ / เปลี่ยนแท็บ → เลื่อนจอขึ้นบนสุดเสมอ (ทั้งหน้าและแผงที่เลื่อนแยก) แล้วโฟกัสช่องวางข้อมูลผู้ป่วย */
function goTop(focus){
  const top=()=>{ try{ window.scrollTo({top:0,left:0,behavior:'instant'}); }catch(_){ window.scrollTo(0,0); }
    document.querySelectorAll('aside,main,section,div,form').forEach(el=>{ if(el.scrollTop>0&&el.scrollHeight>el.clientHeight+2){ const o=getComputedStyle(el).overflowY; if(o==='auto'||o==='scroll') el.scrollTop=0; } });
    if(focus){ const f=$(focus); if(f&&!f.hidden&&f.offsetParent){ try{ f.focus({preventScroll:true}); }catch(_){ f.focus(); } } } };
  top(); requestAnimationFrame(top); setTimeout(top,60); }
(function(){
  const ptBox=()=>{ return 'ptPaste'; };
  const resetSt=all=>{ document.querySelectorAll(all?'.pstate':'#pasteSt').forEach(c=>{ c.hidden=true; }); document.querySelectorAll(all?'textarea.pasted':'#paste.pasted').forEach(t=>t.classList.remove('pasted')); };
  ['clearAll','clearRows'].forEach(id=>{ const b=$(id); if(b) b.addEventListener('click',()=>{ setTimeout(()=>resetSt(id==='clearAll'),0); goTop(id==='clearAll'?ptBox():'paste'); }); });
  if(typeof tab==='function'){ const o=tab; tab=function(n){ const r=o.apply(this,arguments); goTop(); return r; }; }
})();
