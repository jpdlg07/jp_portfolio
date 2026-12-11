const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
function fixture({reduced=false,mobile=false,loading=false}={}){
 class Element{
  constructor(){this.attributes={};this.events={};this.dataset={};this.clientWidth=mobile?350:1200;this.clientHeight=420;this.style={setProperty(){}};const classes=new Set();this.classList={add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x),toggle:(x,on)=>on?classes.add(x):classes.delete(x)};}
  setAttribute(k,v){this.attributes[k]=String(v);}addEventListener(k,fn){this.events[k]=fn;}querySelector(k){return this[k];}
 }
 const section=new Element(),map=new Element(),svg=new Element(),replay=new Element(),status=new Element();
 const dots=Array.from({length:5},()=>new Element()),tracks=Array.from({length:5},()=>new Element()),cards=Array.from({length:5},()=>new Element());
 section['.orbital-map']=map;section['.orbital-replay']=replay;section['.orbital-status']=status;map.svg=svg;
 map.querySelectorAll=()=>cards;svg.querySelectorAll=s=>s==='.orbital-dot'?dots:tracks;
 const document=new Element();document.getElementById=()=>section;document.body=new Element();document.hidden=false;if(loading)document.body.classList.add('atlas-loading');
 const motion=new Element(),phone=new Element();motion.matches=reduced;phone.matches=mobile;
 let now=0,id=0,resize;const frames=new Map(),observers=[];
 const window=new Element();
 const context={document,window,matchMedia:s=>s.includes('reduce')?motion:phone,requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:id=>frames.delete(id),ResizeObserver:class{constructor(fn){resize=fn;}observe(){}},IntersectionObserver:class{constructor(fn){observers.push(fn);}observe(){}}};
 window.IntersectionObserver=context.IntersectionObserver;window.ResizeObserver=context.ResizeObserver;
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../archive/process-reference/section.js'),'utf8'),context);
 return {map,dots,tracks,replay,document,window,motion,phone,frames,resize,visible:on=>observers[0]([{isIntersecting:on}]),step(ms=16){now+=ms;const batch=[...frames.values()];frames.clear();batch.forEach(fn=>fn(now));},advance(ms){for(let t=0;t<ms;t+=16)this.step();}};
}
const f=fixture();assert.equal(f.frames.size,0,'Wait for scroll entry');f.visible(true);f.advance(1800);
assert.equal(f.map.classList.contains('is-settled'),false,'Keep captions hidden until all circles settle');
f.dots.forEach((dot,i)=>{const p=dot.attributes,g=f.tracks[i].attributes;const ellipse=((p.cx-g.cx)/g.rx)**2+((p.cy-g.cy)/g.ry)**2;assert(Math.abs(ellipse-1)<.0002,'Every animated circle follows its visible ellipse');});
const before=f.dots[0].attributes.cx;f.visible(false);f.advance(1200);assert.equal(f.dots[0].attributes.cx,before,'Suspend animation offscreen');
f.visible(true);f.advance(4000);assert.equal(f.map.dataset.phase,'complete');assert(f.dots.every(d=>d.attributes.cy===f.dots[0].attributes.cy),'Desktop circles finish in one horizontal alignment');
assert.equal(f.frames.size,0,'No animation loop after completion');f.replay.events.click();f.advance(500);assert.equal(f.map.dataset.phase,'orbiting');f.replay.events.click();assert.equal(f.map.dataset.phase,'complete','Show all stages skips motion');
f.phone.matches=true;f.resize();assert(f.dots.every(d=>d.attributes.cx==='30.00'),'Responsive resize preserves vertical alignment');
const r=fixture({reduced:true,mobile:true});r.visible(true);assert.equal(r.map.dataset.phase,'complete');assert.equal(r.frames.size,0,'Reduced motion displays the complete process without movement');
const l=fixture({loading:true});l.visible(true);assert.equal(l.frames.size,0,'Wait for portfolio landing');l.document.body.classList.remove('atlas-loading');l.window.events['landing-complete']();assert.equal(l.frames.size,1);
console.log('PASS: scroll trigger, ellipse tracking, captions after alignment, offscreen suspension, replay/skip, responsive alignment, reduced motion, portfolio landing.');
