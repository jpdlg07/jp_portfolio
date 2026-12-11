(()=>{
  'use strict';
  const section=document.getElementById('scene-4'),shapes=window.EXPERTISE_SHAPES;
  if(!section||!shapes)return;
  const stage=section.querySelector('.expertise-stage');
  const items=[...section.querySelectorAll('.expertise-item')];
  const buttons=items.map(item=>item.querySelector('button'));
  const play=section.querySelector('.expertise-play');
  const count=section.querySelector('.expertise-count');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const NS='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(NS,'svg');
  svg.setAttribute('viewBox','0 0 720 560');svg.setAttribute('aria-hidden','true');
  const lines=shapes.map(shape=>{const group=document.createElementNS(NS,'g');group.innerHTML=shape.lines;svg.append(group);return group;});
  const particles=document.createElementNS(NS,'g');particles.setAttribute('fill','#eae8e3');svg.append(particles);
  // Batch equal-sized, equal-opacity dots into SVG paths to keep dense morphs light.
  const dots=Array.from({length:128},(_,i)=>{const el=document.createElementNS(NS,'path');el.setAttribute('opacity',String(.035+(i%16)*.064));particles.append(el);return el;});
  stage.replaceChildren(svg);
  let current=0,target=0,transition=null,frame=0,timer=0,visible=false,paused=media.matches,lastPaint=-Infinity;
  let positions=shapes[0].dots.map(p=>p.slice());
  function draw(points){const buckets=Array.from({length:128},()=>[]);for(const p of points){const size=Math.max(0,Math.min(7,Math.round((p[2]-.35)/.20))),alpha=Math.max(0,Math.min(15,Math.round((p[3]-.035)/.064))),r=(.35+size*.20).toFixed(2),diameter=(2*Number(r)).toFixed(2);buckets[size*16+alpha].push(`M${(p[0]-r).toFixed(1)},${p[1].toFixed(1)}a${r},${r} 0 1 0 ${diameter},0a${r},${r} 0 1 0 -${diameter},0z`);}dots.forEach((el,i)=>el.setAttribute('d',buckets[i].join('')));}
  function copy(index){items.forEach((item,i)=>{item.classList.toggle('is-active',i===index);buttons[i].setAttribute('aria-pressed',String(i===index));item.querySelector('p').hidden=i!==index;});count.textContent=`0${index+1} / 04`;stage.setAttribute('aria-label',shapes[index].label+' in white dotwork');}
  function playing(){return visible&&!document.hidden&&!document.body.classList.contains('atlas-loading')&&!paused&&!media.matches;}
  function schedule(){clearTimeout(timer);if(playing()&&!transition)timer=setTimeout(()=>select((current+1)%4),2000);}
  function controls(){play.textContent=paused?'Play animation':'Pause animation';play.setAttribute('aria-label',paused?'Play illustration sequence':'Pause illustration sequence');play.hidden=media.matches;}
  function finish(){current=target;transition=null;positions=shapes[current].dots.map(p=>p.slice());draw(positions);lines.forEach((line,i)=>line.setAttribute('opacity',i===current?'1':'0'));copy(current);schedule();}
  function tick(now){if(!transition)return;const t=Math.min(1,(now-transition.start)/1100);if(now-lastPaint<32&&t<1){frame=requestAnimationFrame(tick);return;}lastPaint=now;const ease=t*t*(3-2*t);positions=transition.from.map((a,i)=>a.map((v,j)=>v+(shapes[target].dots[i][j]-v)*ease));draw(positions);lines.forEach((line,i)=>line.setAttribute('opacity',i===target?String(Math.max(0,(t-.38)/.62)):String(transition.lineOpacity[i]*Math.max(0,1-t/.48))));if(t>=.5&&!transition.copied){copy(target);transition.copied=true;}if(t<1)frame=requestAnimationFrame(tick);else finish();}
  function select(index){clearTimeout(timer);cancelAnimationFrame(frame);target=index;if(media.matches||!visible){finish();return;}transition={start:performance.now(),from:positions.map(p=>p.slice()),copied:false,lineOpacity:lines.map(g=>Number(g.getAttribute('opacity')))};frame=requestAnimationFrame(tick);}
  function settle(){clearTimeout(timer);cancelAnimationFrame(frame);if(transition)finish();}
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{paused=true;controls();select(i);}));
  buttons.forEach(button=>button.addEventListener('focus',()=>{paused=true;clearTimeout(timer);controls();}));
  play.addEventListener('click',()=>{paused=!paused;controls();if(paused)settle();else schedule();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)settle();else schedule();});
  window.addEventListener('landing-complete',schedule);
  media.addEventListener('change',()=>{paused=media.matches;settle();controls();schedule();});
  copy(0);draw(positions);lines.forEach((line,i)=>line.setAttribute('opacity',i===0?'1':'0'));controls();
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{document.body.classList.toggle('expertise-in-view',entries[0].isIntersecting);},{rootMargin:'-15% 0px -15% 0px'}).observe(section);
  if('IntersectionObserver' in window){new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)schedule();else settle();},{threshold:.35}).observe(stage);}else{visible=true;schedule();}
})();
