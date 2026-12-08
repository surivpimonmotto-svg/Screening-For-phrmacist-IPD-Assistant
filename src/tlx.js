/* หน้าแรก: คำสั่งที่มีวันเริ่ม + ระยะเวลา (ครบ N วัน / ต่ออีก N วัน / ครบ N ครั้ง) → คำนวณจำนวนที่ต้องจ่ายต่อ ณ เวลาปัจจุบัน */
function tlQuick(raw,asof){
  const L=tlThDate(raw||''); if(!/(?:start|เริ่ม|\d{1,2}\/\d{1,2}\/\d{2,4})/i.test(L)||!/(?:ครบ|ต่ออีก|อีก|ต่อ|x|×|for)\s*\d+\s*(?:วัน|days?|d\b)/i.test(L)) return null;
  const r={order:raw,name:'',dose:'',units:1,ulab:'',tau:24,sd:'',st:'08:00',mode:'total',n:'',ud:'',ut:''};
  try{ tlFromOrder(r,null); }catch(e){ return null; }
  if(!r.sd||!r.n) return null; const c=tlCalc(r,asof); if(c.err) return null; return {r,c}; }
evaluate=(orig=>function(row,pt,rows){
  const res=orig(row,pt,rows);
  try{ const now=new Date(), q=tlQuick(row.raw,now); if(q){ const {r,c}=q, ul=(r.ulab||'หน่วย').replace(/^VIAL$/i,'ขวด (vial)'), u=+r.units||0;
      const bt=+r.bottle>0&&/^ml$/i.test(ul)?` = ${Math.ceil(c.units/r.bottle-1e-9)} ขวด (ขวดละ ${fmtN(+r.bottle)} ml)`:'';
      let t=`จ่ายต่อ (ณ ${tlFmt(now)}): ทั้งคอร์ส ${c.total} ครั้ง (${tlFmt(c.s)} → ${tlFmt(c.last)}) · ให้แล้ว ${c.given} · เหลือ ${c.rem} ครั้ง${u?` = ${fmtN(c.units)} ${ul}${bt}`:''}${c.rem?` · dose ถัดไป ${tlFmt(c.first)}`:' · ครบคอร์สแล้ว'}`;
      const hm=row.raw.match(/(\d+)\s*(?:home\s*med|hm\b|กลับบ้าน)/i);
      if(hm&&u){ const want=+hm[1], got=c.units; if(Math.abs(want-got)>1e-9) t+=` · แพทย์ระบุ ${want} (Home Med) ≠ คำนวณ ${fmtN(got)} — ต่างกัน ${fmtN(Math.abs(want-got))} ${ul}${want>got?' (อาจนับ dose ที่ให้ไปแล้ววันนี้รวมด้วย หรือสั่งเกิน)':' (อาจไม่พอครบคอร์ส)'} ตรวจเวลาที่ให้ dose ล่าสุด`; else t+=` · ตรงกับที่แพทย์ระบุ ${want} (Home Med)`; }
      t+=' — ละเอียด/ปรับวันเวลาในแท็บ Timeline ยา';
      res.items.push({lvl:'info',txt:t}); } }catch(e){}
  return res; })(evaluate);
