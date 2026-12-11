const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..','public','portfolio');
function fixture(reduced=false){
 class Element{constructor(){this.attributes={};this.children=[];this.events={};this.classList={toggle(){},contains(){return false;}};}setAttribute(k,v){this.attributes[k]=String(v);}getAttribute(k){return this.attributes[k];}append(el){this.children.push(el);}replaceChildren(...els){this.children=els;}addEventListener(k,fn){this.events[k]=fn;}querySelector(k){return this[k];}}
 const stage=new Element(),play=new Element(),count=new Element(),section=new Element();
 const items=Array.from({length:4},()=>{const el=new Element();el.button=new Element();el.p=new Element();return el;});
 section['.expertise-stage']=stage;section['.expertise-play']=play;section['.expertise-count']=count;section.querySelectorAll=()=>items;
 const document=new Element();document.body=new Element();document.getElementById=()=>section;document.createElementNS=()=>new Element();document.hidden=false;
 const media=new Element();media.matches=reduced;
 let now=0,id=0,observer;const timers=new Map(),frames=new Map();
 const context={document,window:new Element(),matchMedia:()=>media,performance:{now:()=>now},setTimeout:(fn,delay)=>{timers.set(++id,{fn,at:now+delay});return id;},clearTimeout:id=>timers.delete(id),requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:id=>frames.delete(id),IntersectionObserver:class{constructor(fn){observer=fn;}observe(){}}};context.window.IntersectionObserver=context.IntersectionObserver;
 vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(root,'assets/expertise/shapes.js'),'utf8'),context);vm.runInContext(fs.readFileSync(path.join(root,'assets/expertise/section.js'),'utf8'),context);
 return {stage,play,items,count,document,media,timers,shapes:context.window.EXPERTISE_SHAPES,visible:value=>observer([{isIntersecting:value}]),tick(ms){now+=ms;for(const [id,t]of [...timers])if(t.at<=now){timers.delete(id);t.fn();}const work=[...frames];frames.clear();for(const [,fn]of work)fn(now);}};
}
const f=fixture();for(const shape of f.shapes){assert.equal(shape.dots.length,6800);assert(shape.dots.every(p=>p.length===4&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=720&&p[1]>=0&&p[1]<=560));}
assert.equal(f.timers.size,0,'No autoplay before scrolling into view');f.visible(true);f.tick(1999);assert.equal(f.count.textContent,'01 / 04');f.tick(1);f.tick(550);assert.equal(f.count.textContent,'02 / 04','Copy switches at morph midpoint');f.tick(550);assert(f.stage.attributes['aria-label'].startsWith('DNA helix'));assert.equal(f.items[1].p.hidden,false);assert.equal(f.items[0].p.hidden,true);
f.play.events.click();assert.equal(f.timers.size,0,'Pause stops sequence');f.items[3].button.events.click();f.tick(1100);assert.equal(f.count.textContent,'04 / 04');assert.equal(f.timers.size,0,'Manual selection stays paused');f.play.events.click();assert.equal(f.timers.size,1,'Play resumes');f.visible(false);assert.equal(f.timers.size,0,'Leaving viewport stops work');
const r=fixture(true);r.visible(true);assert.equal(r.timers.size,0);assert.equal(r.play.hidden,true);r.items[2].button.events.click();assert.equal(r.count.textContent,'03 / 04','Reduced motion selects instantly');
console.log('PASS: four valid SVG particle sets; 2-second start; synchronized copy; pause/resume; manual selection; offscreen suspension; reduced motion.');
