(()=>{
 'use strict';
 const section=document.getElementById('scene-3');
 const map=section?.querySelector('.orbital-map');
 if(!map)return;
 const svg=map.querySelector('svg'),dots=[...svg.querySelectorAll('.orbital-dot')],tracks=[...svg.querySelectorAll('.orbital-track')];
 const cards=[...map.querySelectorAll('.orbital-caption')];
 const replay=section.querySelector('.orbital-replay'),status=section.querySelector('.orbital-status');
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),phone=matchMedia('(max-width:1020px)');
 let geometry=[],elapsed=0,lastTime=null,frame=0,visible=false,started=false,finished=false;
 const duration=4600;
 const ease=t=>1-Math.pow(1-t,3);
 function point(g,angle){return [g.cx+g.rx*Math.cos(angle),g.cy+g.ry*Math.sin(angle)];}
 function render(time){
  geometry.forEach((g,i)=>{
   const progress=Math.max(0,Math.min(1,(time-i*180)/(duration-720)));
   const angle=g.end-(1-ease(progress))*(Math.PI*1.55+i*.22);
   const [x,y]=point(g,angle);
   dots[i].setAttribute('cx',x.toFixed(2));dots[i].setAttribute('cy',y.toFixed(2));
   dots[i].setAttribute('opacity',String(Math.min(1,progress*12+.15)));
  });
 }
 function layout(){
  const mobile=phone.matches,w=map.clientWidth,h=Math.max(1,map.clientHeight-(mobile?64:0));
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  geometry=dots.map((dot,i)=>mobile?{cx:30,cy:-h/10,rx:100+i*24,ry:(i+1)*h/5,end:Math.PI/2}:{cx:w*80/1280,cy:h*.48,rx:w*(365+i*180)/1280,ry:h*(.31+i*.047),end:0});
  geometry.forEach((g,i)=>{
   const track=tracks[i];['cx','cy','rx','ry'].forEach(key=>track.setAttribute(key,g[key]));
   dots[i].setAttribute('r',mobile?9:Math.max(8,(17-i)*w/1280));
  });
  if(!mobile)cards.forEach((card,i)=>card.style.setProperty('--leader',`${Math.max(0,h*(i%2?.09:.13)-Math.max(8,(17-i)*w/1280))}px`));
  render(finished?duration:elapsed);
 }
 function settle(){
  finished=true;elapsed=duration;cancelAnimationFrame(frame);frame=0;render(duration);
  map.classList.add('is-settled');map.dataset.phase='complete';status.textContent='05 stages / One clear direction';replay.textContent='Replay process';
 }
 function running(){return visible&&!document.hidden&&!document.body.classList.contains('atlas-loading')&&!finished;}
 function tick(now){
  frame=0;if(!running()){lastTime=null;return;}
  if(lastTime!==null)elapsed+=Math.min(now-lastTime,80);lastTime=now;
  render(elapsed);if(elapsed>=duration)settle();else frame=requestAnimationFrame(tick);
 }
 function start(){
  if(motion.matches){settle();return;}
  if(!running()||frame)return;
  started=true;map.dataset.phase='orbiting';status.textContent='Ideas finding their direction';replay.textContent='Show all stages';lastTime=null;frame=requestAnimationFrame(tick);
 }
 function visibility(entry){visible=entry.isIntersecting;if(visible)start();else{cancelAnimationFrame(frame);frame=0;lastTime=null;}}
 replay.addEventListener('click',()=>{
  if(started&&!finished){settle();return;}
  if(motion.matches){settle();return;}
  elapsed=0;finished=false;map.classList.remove('is-settled');render(0);start();
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;lastTime=null;}else start();});
 window.addEventListener('landing-complete',start);
 motion.addEventListener('change',()=>{if(motion.matches)settle();});
 map.classList.add('is-enhanced');map.dataset.phase='ready';layout();
 if('ResizeObserver' in window)new ResizeObserver(layout).observe(map);else window.addEventListener('resize',layout);
 phone.addEventListener('change',layout);
 if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>visibility(entries[0]),{threshold:.16}).observe(map);
  new IntersectionObserver(entries=>document.body.classList.toggle('process-in-view',entries[0].isIntersecting),{rootMargin:'-42% 0px -42% 0px'}).observe(section);
 }else{visible=true;start();}
})();
