"use strict";
/* DANI · gear.js (v304) — در «تنظیمات»، هر کارتِ پرگزینه فقط سرتیتر + یک ⚙ کوچک نشان می‌دهد؛ با لمس ⚙ گزینه‌های همان بخش باز می‌شود.
   هیچ گزینه‌ای حذف نمی‌شود (فقط DOM بعد از رندر). باز/بسته‌بودن هر کارت در window.__gearO می‌ماند. کارت‌هایی که کم‌گزینه‌اند دست‌نخورده‌اند. */
(function(){
if(!document.getElementById('gearcss')){const st=document.createElement('style');st.id='gearcss';st.textContent='.gearhid{display:none!important}';document.head.appendChild(st)}
const T=window.daniT||((a,b)=>a);
window.__gearO=window.__gearO||{};
const CTL='button,input,select,textarea,label,.chip,.sw';
function apply(){
 const pg=document.getElementById('pg');if(!pg)return;
 pg.querySelectorAll(':scope > .c, :scope > div > .c').forEach(c=>{
  if(c.dataset.gear||c.id==='ntvcard'||c.tagName==='DETAILS'||c.closest('details'))return;
  const kids=[...c.children];if(kids.length<3)return;
  const hd=kids[0];if(!/^(H3|H4|DIV)$/.test(hd.tagName)||!(hd.matches('h3,h4')||hd.querySelector('h3,h4')))return;
  const rest=kids.slice(1);if(rest.some(k=>k.classList.contains('gearhid'))||c.querySelectorAll(CTL).length<5)return;
  const key=(hd.innerText||'').trim().slice(0,40);if(!key)return;
  c.dataset.gear='1';
  const open=!!window.__gearO[key];if(!open)rest.forEach(k=>k.classList.add('gearhid'));
  const b=document.createElement('button');b.type='button';b.className='chip gearbtn';b.setAttribute('data-a','gear_t');b.setAttribute('data-k',key);b.title=T('تنظیمات این بخش','Settings of this section');b.textContent='⚙';
  b.style.cssText='float:left;margin:0 6px;padding:2px 10px;min-height:0;font-size:15px;'+(open?'':'opacity:.8');if(open)b.classList.add('on');
  hd.style.overflow='hidden';hd.insertBefore(b,hd.firstChild);
 });
}
H.gear_t=e=>{const k=e.dataset.k,c=e.closest('.c');if(!c)return;const kids=[...c.children].slice(1);const o=kids.some(x=>x.classList.contains('gearhid'));kids.forEach(x=>x.classList.toggle('gearhid',!o));window.__gearO[k]=o?1:0;e.classList.toggle('on',o);e.style.opacity=o?'':'.8'};
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(page==='set')apply()}catch(x){console.error('gear',x)}return r}}
})();
