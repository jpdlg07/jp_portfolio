// Rebuild reference silhouettes as native SVG points and connecting line segments.
// The exported SVGs contain no embedded raster image or image filter.
const fs=require('node:fs'),path=require('node:path');
let sharp;try{sharp=require('sharp');}catch{sharp=require('C:/Users/Acer/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');}
const out=path.join(__dirname,'..','public','portfolio','assets','expertise');
fs.mkdirSync(out,{recursive:true});
const COUNT=6800,INK='#eae8e3';
let seed=7813;
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const f=n=>+n.toFixed(2);
const specs=[
 {name:'eye',label:'Eye — Visual systems',crop:[26,70,688,590],box:[54,20,612,525],mode:'cyan',threshold:.055,spacing:1.6,nodeSpacing:10,reach:38,edges:3,lineOpacity:.30},
 {name:'dna',label:'DNA helix — Image laboratory',crop:[64,25,440,540],box:[155,32,410,496],mode:'dna',threshold:.055,spacing:1.35,nodeSpacing:12,reach:38,edges:3,lineOpacity:.31},
 {name:'globe',label:'Particle sphere — Digital environments',crop:[70,65,605,610],box:[128,43,464,468],mode:'gray',threshold:.022,spacing:1.9,nodeSpacing:17,reach:36,edges:3,lineOpacity:.20},
 {name:'brain',label:'Brain — Creative production',crop:[52,88,470,380],box:[86,65,548,443],mode:'gray',threshold:.06,spacing:1.7,nodeSpacing:15,reach:40,edges:3,lineOpacity:.23}
];
async function build(spec){
 const {data,info}=await sharp(path.join(__dirname,'reference-art',spec.name+'.png')).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const [cx,cy,cw,ch]=spec.crop,[bx,by,bw,bh]=spec.box;
 const field=new Float32Array(cw*ch),cdf=new Float64Array(cw*ch);let total=0;
 for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
   const sx=x+cx,sy=y+cy,k=(sy*info.width+sx)*info.channels,r=data[k],g=data[k+1],b=data[k+2];
   let v=spec.mode==='gray'?Math.max(r,g,b)/255:Math.max((g-.55*b-.45*r)*3.5,(r-110)*1.3)/255;
   if(spec.mode==='dna'){
     // Keep the DNA tube and its disintegrating particles, excluding reference copy.
     const axis=442-.56*sy;
     const width=sy<180?75:sy<350?110:85;
     if(Math.abs(sx-axis)>width||sy>563)v=0;
   }
   v=clamp(v);field[y*cw+x]=v;
   const w=v>spec.threshold?Math.pow(v,1.12):0;total+=w;cdf[y*cw+x]=total;
 }
 const signal=(x,y)=>{const sx=Math.round((x-bx)/bw*cw),sy=Math.round((y-by)/bh*ch);return sx>=0&&sx<cw&&sy>=0&&sy<ch?field[sy*cw+sx]:0;};
 const dots=[],occupied=new Map(),cell=2.5;
 const key=(x,y)=>`${x},${y}`;
 const gap=(x,y,min)=>{const ix=Math.floor(x/cell),iy=Math.floor(y/cell);for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const p of occupied.get(key(ix+dx,iy+dy))||[])if((x-p[0])**2+(y-p[1])**2<min*min)return false;return true;};
 let attempts=0;
 while(dots.length<COUNT){
   const pick=rand()*total;let lo=0,hi=cdf.length-1;while(lo<hi){const mid=(lo+hi)>>>1;if(cdf[mid]<pick)lo=mid+1;else hi=mid;}
   const x=bx+((lo%cw)+rand())/cw*bw,y=by+(Math.floor(lo/cw)+rand())/ch*bh,v=field[lo];
   const spacing=attempts++>COUNT*90?spec.spacing*.57:spec.spacing;
   if(!gap(x,y,spacing))continue;
   const radius=.44+Math.pow(v,.65)*(.48+rand()*.65),alpha=.13+Math.pow(v,.7)*.83;
   const p=[f(x),f(y),f(radius),f(alpha)];dots.push(p);const id=key(Math.floor(x/cell),Math.floor(y/cell));if(!occupied.has(id))occupied.set(id,[]);occupied.get(id).push(p);
 }
 // A secondary network follows the silhouette and leaves deep negative spaces open.
 const nodes=[];
 for(let n=0;n<dots.length;n++){
   const p=dots[n];if(p[3]<.25)continue;
   if(spec.name==='eye'){
     // Preserve the dense iris and dark pupil; mesh belongs to the eyelids and sclera.
     const sx=cx+(p[0]-bx)/bw*cw,sy=cy+(p[1]-by)/bh*ch;
     if(Math.hypot(sx-389,(sy-330)*1.02)<124)continue;
   }
   if(nodes.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>spec.nodeSpacing))nodes.push(p);
 }
 const segments=[];
 for(let i=0;i<nodes.length;i++){
   const a=nodes[i],near=nodes.slice(i+1).map(b=>({b,d:Math.hypot(a[0]-b[0],a[1]-b[1])})).filter(o=>o.d<spec.reach).sort((a,b)=>a.d-b.d).slice(0,spec.edges);
   for(const {b,d}of near){
     let support=0;for(let t=1;t<=4;t++)support+=signal(a[0]+(b[0]-a[0])*t/5,a[1]+(b[1]-a[1])*t/5);
     if(spec.name==='brain'&&support<.055)continue;
     const opacity=f(spec.lineOpacity*(.58+.42*(1-d/spec.reach)));
     segments.push(`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${INK}" stroke-width=".5" opacity="${opacity}" fill="none"/>`);
   }
 }
 // Bright anchors distinguish the network from the finer stipple texture.
 for(let i=0;i<nodes.length;i+=spec.name==='eye'?9:7){const p=nodes[i];p[2]=f(Math.min(1.72,p[2]+.42));p[3]=f(Math.min(.94,p[3]+.12));}
 return{dots,lines:segments.join(''),label:spec.label,name:spec.name};
}
function morton(p){let x=Math.floor(p[0]/720*1023),y=Math.floor(p[1]/560*1023),v=0;for(let i=0;i<10;i++){v|=((x>>i)&1)<<(2*i);v|=((y>>i)&1)<<(2*i+1);}return v;}
(async()=>{
 const shapes=[];for(const spec of specs){const shape=await build(spec);shape.dots.sort((a,b)=>morton(a)-morton(b));shapes.push(shape);
   const circles=shape.dots.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" opacity="${p[3]}"/>`).join('');
   fs.writeFileSync(path.join(out,spec.name+'.svg'),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 560" fill="none" role="img" aria-labelledby="${spec.name}-title"><title id="${spec.name}-title">${shape.label}: dimensional white particles and digital connections</title><g id="connections">${shape.lines}</g><g id="particles" fill="${INK}">${circles}</g></svg>`);
   console.log(`${spec.name}: ${shape.dots.length} native vector dots; ${(shape.lines.match(/<path/g)||[]).length} digital connections`);
 }
 fs.writeFileSync(path.join(out,'shapes.js'),'window.EXPERTISE_SHAPES='+JSON.stringify(shapes)+';\n');
})().catch(error=>{console.error(error);process.exitCode=1;});
