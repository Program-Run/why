const CW=3,CH=4,PI=Math.PI;
const stage=document.getElementById('stage');let vis=true,lw=0,lh=0;
const art=document.getElementById('art'),stars=document.getElementById('stars'),wrap=document.getElementById('wrap');
const artC=art.getContext('2d',{alpha:false}),starC=stars.getContext('2d');
const PAL=[
 {th:'#fff2a8',b:'#ff8fb8',e:'#ffc6dc',d:'#ffffff',b2:'#ffb3d0',d2:'#ff4f8f',v:'#c2356f'},
 {th:'#e4f08a',b:'#fff1e2',e:'#ffd9c2',d:'#ff7ba6',b2:'#ffe3cf',d2:'#ff8e6b',v:'#c9906a'},
 {th:'#fff0a0',b:'#a48cff',e:'#d9ccff',d:'#ffffff',b2:'#cbb9ff',d2:'#6d49de',v:'#5a3fc0'},
 {th:'#fff29a',b:'#ff9a6b',e:'#ffd2b4',d:'#fff6ec',b2:'#ffbf9a',d2:'#ff5a2e',v:'#c4501f'},
 {th:'#fff0a0',b:'#ff4b93',e:'#ff9cc4',d:'#ffe0ee',b2:'#ff7db4',d2:'#ffffff',v:'#b01d5c'}
];
const HEADS=[
 {x:200,y:150,r:80,rot:-6,sy:.78,pal:2,d:.1},{x:108,y:228,r:74,rot:-28,sy:.7,pal:0,d:.3},
 {x:294,y:222,r:74,rot:30,sy:.72,pal:3,d:.2},{x:200,y:282,r:88,rot:10,sy:.9,pal:1,d:.55},
 {x:96,y:344,r:64,rot:38,sy:.66,pal:4,d:.75},{x:306,y:338,r:66,rot:-34,sy:.68,pal:2,d:.85},
 {x:150,y:380,r:68,rot:-12,sy:.8,pal:3,d:.95},{x:250,y:390,r:68,rot:14,sy:.82,pal:0,d:1}
].sort((a,b)=>a.y-b.y);
HEADS.forEach((h,i)=>h.ph=i*1.9+.4);
const LEAVES=[[-80,95],[-62,120],[-45,110],[-28,130],[-12,105],[8,120],[24,125],[42,110],[60,120],[78,95],[-70,80],[-35,85],[18,80],[52,85]];
let W,H,PW,PH,dpr,k,ox,oy,src,sctx,tile,SL,st=[],t0,lastF=0,lastStar=0;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),eo=x=>1-Math.pow(1-x,3),sm=u=>u*u*u*(u*(u*6-15)+10);

function mix(a,b,t){const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),f=(sh)=>Math.round(((A>>sh)&255)*(1-t)+((B>>sh)&255)*t);return '#'+((1<<24)|(f(16)<<16)|(f(8)<<8)|f(0)).toString(16).slice(1)}
function mk(w,h){const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c}
// long lanceolate lily tepal: widest near 40% of length, pointed tip that curls sideways, softly wavy edge
function pet(c,L,w,ct,ph){
  const N=36,A=[],B=[];
  for(let n=1;n<=N;n++){const s=n/N,bw=w*Math.pow(Math.sin(PI*Math.pow(s,.75)),.9)*(1-.35*Math.pow(cl((s-.65)/.35),1.5)),r=Math.pow(s,.7)*.1,sx=ct*Math.pow(s,2.2),sy=-L*s*(1-.05*s*s);
    A.push([sx-bw*(1+r*Math.sin(s*19+ph)),sy]);B.push([sx+bw*(1+r*Math.sin(s*19+ph+1.9)),sy])}
  c.beginPath();c.moveTo(0,0);A.forEach(p=>c.lineTo(p[0],p[1]));for(let n=N-2;n>=0;n--)c.lineTo(B[n][0],B[n][1]);c.closePath();
}
function tepal(c,P,inner,L,w,ct,ph){
  const X=(w+Math.abs(ct))*1.4;
  c.save();pet(c,L,w,ct,ph);c.save();c.clip();
  let g=c.createLinearGradient(0,0,0,-L);const bc=inner?P.b2:P.b;
  g.addColorStop(0,P.th);g.addColorStop(.22,bc);g.addColorStop(.82,bc);g.addColorStop(1,P.e);
  c.fillStyle=g;c.fillRect(-X,-L*1.05,X*2,L*1.1);
  c.fillStyle=inner?P.d2:P.d;const s=L*.17;
  for(let r=0,y=-s*.8;y>-L*.94;y-=s*.87,r++){const f=.6+.55*(-y/L);
    for(let x=-Math.ceil(X/s)*s+(r%2?s/2:0);x<X;x+=s){c.beginPath();c.arc(x,y,L*.05*f,0,6.283);c.fill()}}
  g=c.createLinearGradient(-w,0,w,0);g.addColorStop(0,'rgba(0,0,0,.34)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.25)');
  c.fillStyle=g;c.fillRect(-X,-L*1.05,X*2,L*1.1);
  c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=4;c.stroke();c.restore();
  c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=1.2;c.stroke();
  c.beginPath();for(let n=2;n<=34;n++){const s=n/36;c.lineTo(ct*Math.pow(s,2.2),-L*s*.97)}
  c.strokeStyle=P.v;c.globalAlpha=.55;c.lineWidth=1.7;c.stroke();
  c.strokeStyle='#fff';c.globalAlpha=.18;c.lineWidth=1.2;c.translate(-w*.16,0);c.stroke();
  c.restore();
}
function center(c,h){
  const r=h.r,u=r/60;
  let g=c.createRadialGradient(0,0,0,0,0,r*.36);g.addColorStop(0,'rgba(110,150,40,.95)');g.addColorStop(.45,'rgba(236,228,100,.9)');g.addColorStop(1,'rgba(236,228,100,0)');
  c.fillStyle=g;c.beginPath();c.arc(0,0,r*.36,0,6.283);c.fill();
  for(let i=0;i<6;i++){const a=(14+i*60+(i%2)*10)*PI/180,l=r*(.78+.1*(i%2)),ex=Math.sin(a)*l,ey=-Math.cos(a)*l;
    c.strokeStyle='#f6f2b8';c.lineWidth=2.2*u;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(ex*.45+Math.cos(a)*l*.16,ey*.45+Math.sin(a)*l*.16+l*.05,ex,ey);c.stroke();
    c.save();c.translate(ex,ey);c.rotate(a+.3);
    c.fillStyle='#9a3a18';c.beginPath();c.ellipse(0,0,3.8*u,9.5*u,0,0,6.283);c.fill();
    c.fillStyle='#e8812f';c.beginPath();c.ellipse(-.9*u,-1.2*u,1.4*u,5*u,0,0,6.283);c.fill();c.restore();}
  c.strokeStyle='#d4e88e';c.lineWidth=2.6*u;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.05,-r*.5,r*.26,-r*.98);c.stroke();
  c.fillStyle='#a8d85f';[[0,0],[-3.4,1.5],[3.4,1.5]].forEach(q=>{c.beginPath();c.arc(r*.26+q[0]*u,-r*.98+q[1]*u,3.4*u,0,6.283);c.fill()});
}
function leafShape(c,L,w){
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(w*1.1,-L*.25,w*.9,-L*.7,0,-L);c.bezierCurveTo(-w*.7,-L*.65,-w*1.0,-L*.25,0,0);
  c.save();c.clip();
  let gr=c.createLinearGradient(-w,0,w,0);gr.addColorStop(0,'#1c6b3c');gr.addColorStop(.45,'#52d47c');gr.addColorStop(1,'#2a9556');
  c.fillStyle=gr;c.fillRect(-w*1.2,-L,w*2.4,L);c.fillStyle='rgba(235,255,240,.85)';
  for(let r=0,y=-8;y>-L;y-=9.5,r++)for(let x=-w+(r%2?5.5:0);x<w*1.2;x+=11){c.beginPath();c.arc(x,y,2.2,0,6.283);c.fill()}
  c.restore();c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=1.2;c.stroke();
  c.strokeStyle='#1f7a42';c.lineWidth=1.6;c.beginPath();c.moveTo(0,0);c.lineTo(0,-L*.9);c.stroke();
}
// everything heavy is drawn once into sprites; each frame only moves/scales them
function sprite(wd,ht,ox_,oy_,fn){
  const cv=mk(wd*k+8,ht*k+8),c=cv.getContext('2d'),cx=ox_*k+4,cy=oy_*k+4;
  c.setTransform(k,0,0,k,cx,cy);c.lineCap='round';c.lineJoin='round';fn(c);return{cv,cx,cy};
}
function build(){
  HEADS.forEach((h,hi)=>{
    const P=PAL[h.pal];
    const CP={th:'#6fc27c',b:mix(P.b,'#8fd694',.5),e:mix(P.e,'#a9e0ac',.45),d:P.d,b2:mix(P.b2,'#8fd694',.5),d2:P.d2,v:'#2f7a47'};
    const mkp=(Q,inner)=>{const L=h.r*(inner?1:1.12),w=L*(inner?.33:.26),ct=L*.22,X=(w+ct)*1.4;
      return sprite(X*2,L*1.05,X,L*1.02,c=>tepal(c,Q,inner,L,w,ct,hi+inner))};
    h.sp=[0,1].map(i=>mkp(P,i));h.cp=[0,1].map(i=>mkp(CP,i));
    const R=h.r*1.1;h.ctr=sprite(R*2,R*2,R,R,c=>center(c,h));
  });
  LEAVES.forEach(l=>{const L=l[1],w=17;l.sp=sprite(w*2.6,L,w*1.3,L,c=>leafShape(c,L,w))});
  SL=sprite(24,64,12,62,c=>leafShape(c,60,7));
}
function setup(){
  dpr=Math.min(devicePixelRatio||1,1.5);
  lw=stage.clientWidth||innerWidth;lh=stage.clientHeight||innerHeight;
  W=Math.floor(Math.min(lw,lh*.667));H=lh;PW=Math.floor(W*dpr);PH=Math.floor(H*dpr);
  wrap.style.width=W+'px';wrap.style.height=H+'px';
  [art,stars].forEach(c=>{c.width=PW;c.height=PH;c.style.width=W+'px';c.style.height=H+'px'});
  src=mk(PW,PH);sctx=src.getContext('2d',{alpha:false});
  k=Math.min(PW/400,PH/600);ox=(PW-400*k)/2;oy=(PH-600*k)/2;
  tile=mk(PW,PH);
  const t=tile.getContext('2d'),G='o0e8as&c';t.fillStyle='#363636';t.fillRect(0,0,PW,PH);t.fillStyle='#fff';
  t.font='bold '+(5*dpr)+'px monospace';t.textBaseline='top';
  for(let y=0;y<PH;y+=CH*dpr)for(let x=0;x<PW;x+=CW*dpr)t.fillText(G[(Math.random()*G.length)|0],x,y);
  if(!st.length)for(let i=0;i<80;i++)st.push({x:Math.random(),y:Math.random(),s:1+Math.random()*2.5,p:Math.random()*6.28,z:.7+Math.random()*1.3});
  build();
}
function spr(c,s,sx,sy,a){c.globalAlpha=a;c.save();c.scale(sx,sy);c.drawImage(s.cv,-s.cx/k,-s.cy/k,s.cv.width/k,s.cv.height/k);c.restore();c.globalAlpha=1}
function lily(c,h,t){
  const t1=2.3+h.d*.3;if(t<t1)return;
  const tt=t-(2.9+h.d*2.3),sw=.35+.65*eo(cl((t-t1)/.8)),nod=Math.sin(.9*t+h.ph),fl=sm(cl((tt-1)/2));
  c.save();c.translate(h.hx,h.hy);c.rotate((h.rot+3.5*nod*fl)*PI/180);c.scale(sw,sw*h.sy*(1+.03*Math.sin(1.1*t+h.ph)*fl));
  for(let pass=0;pass<2;pass++)for(let i=0;i<3;i++){
    const u=cl((tt-(pass?.45:0)-i*.14)/2.1),q=sm(u),al=.35+(PI/2-.35)*q,f=sm(cl((u-.1)/.45)),sx=.62+.38*q,sy=Math.sin(al);
    c.save();c.rotate(((pass?60:0)+i*120+2.6*Math.sin(1.7*t+pass*1.3+i*2.1+h.ph)*fl)*PI/180+(1-q)*.25);if(i%2)c.scale(-1,1);
    if(f<1)spr(c,h.cp[pass],sx,sy,1);
    if(f>0)spr(c,h.sp[pass],sx,sy,f);
    c.restore();
  }
  const pc=sm(cl((tt-1)/2));if(pc>0){c.rotate(.05*Math.sin(1.3*t+h.ph)*fl);spr(c,h.ctr,.4+.6*pc,.4+.6*pc,pc)}
  c.restore();
}
function scene(t){
  const c=sctx;c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,PW,PH);
  c.setTransform(k,0,0,k,ox,oy);c.lineCap='round';c.lineJoin='round';
  const env=sm(cl((t-.8)/2.5));
  HEADS.forEach((h,i)=>{
    const hf=(578-h.y)/430,a=Math.sin(.8*t+h.ph)*.7+Math.sin(1.9*t+h.ph*2.3)*.3;
    h.hx=h.x+a*13*hf*env;h.hy=h.y+Math.cos(.8*t+h.ph)*2*hf*env;
    const g=eo(cl((t-.06*i-.1)/1.9)),x0=200+(i%5-2)*7,y0=578,p1x=(x0+h.hx)/2+(h.x-200)*.25+(h.hx-h.x)*.4,p1y=(y0+h.hy)/2,pts=[];
    for(let u=0;u<=g+1e-6;u+=.03){const v=1-u;pts.push([v*v*x0+2*v*u*p1x+u*u*h.hx,v*v*y0+2*v*u*p1y+u*u*h.hy])}
    [['#1f7a42',6],['#4fd17b',3.2]].forEach(s=>{c.strokeStyle=s[0];c.lineWidth=s[1];c.beginPath();pts.forEach((q,j)=>j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()});
    h.end=Math.atan2(h.hy-p1y,h.hx-p1x)+PI/2;
    for(let j=0;j<4;j++){ // small lily leaves along the stem, swaying with it
      const u=.2+j*.15+(i%3)*.02,q=eo(cl((g-u)/.25));if(q<=0)continue;const v=1-u;
      const px=v*v*x0+2*v*u*p1x+u*u*h.hx,py=v*v*y0+2*v*u*p1y+u*u*h.hy;
      const dx=2*v*(p1x-x0)+2*u*(h.hx-p1x),dy=2*v*(p1y-y0)+2*u*(h.hy-p1y),th=Math.atan2(dy,dx)+PI/2,side=(i+j)%2?1:-1;
      c.save();c.translate(px,py);c.rotate(th+side*(.85+.12*Math.sin(1.4*t+h.ph+j)*env));spr(c,SL,q,q,1);c.restore();
    }
  });
  HEADS.forEach(h=>lily(c,h,t));
  for(let i=0;i<LEAVES.length;i++){const g=eo(cl((t-.7-i*.08)/1.6));if(g<=0)continue;
    c.save();c.translate(200+LEAVES[i][0]*.35,572);c.rotate(LEAVES[i][0]*PI/180*.9+.07*Math.sin(.9*t+i*1.3)*env);spr(c,LEAVES[i].sp,.3+.7*g,g,1);c.restore()}
}
function compose(){
  const c=artC;c.globalCompositeOperation='source-over';c.drawImage(src,0,0);
  c.globalCompositeOperation='multiply';c.drawImage(tile,0,0);c.globalCompositeOperation='source-over';
}
function twinkle(t){
  const c=starC;c.clearRect(0,0,PW,PH);
  st.forEach((s,i)=>{if(t<3+i*.05)return;const a=.25+.75*Math.pow(Math.sin(t*s.s+s.p),2),x=s.x*PW,y=s.y*PH,z=s.z*dpr;
    c.globalAlpha=a;c.fillStyle=i%3?'#fff':'#ffd0e6';c.beginPath();c.arc(x,y,z*.6,0,6.283);c.fill();
    if(i%4==0){c.fillRect(x-z*2,y-.4,z*4,.8);c.fillRect(x-.4,y-z*2,.8,z*4)}});
  c.globalAlpha=1;
}
function frame(now){
  requestAnimationFrame(frame);
  if(!vis||now-lastF<30)return;lastF=now;   // ~30fps keeps it smooth without lag
  const t=(now-t0)/1000;if(rev)reveal(t);scene(t);compose();
  if(now-lastStar>60){lastStar=now;twinkle(t)}
}
// title: letters pop in one by one while the lilies bloom (same clock as the flowers)
const LET=[];let rev=!matchMedia('(prefers-reduced-motion: reduce)').matches;
function split(n){[...n.childNodes].forEach(c=>{
  if(c.nodeType===3){const f=document.createDocumentFragment();
    [...c.textContent].forEach(ch=>{if(ch===' '){f.appendChild(document.createTextNode(' '));return}
      const s=document.createElement('span');s.className='ch';s.textContent=ch;s.setAttribute('aria-hidden','true');if(rev)s.style.opacity=0;LET.push(s);f.appendChild(s)});
    c.replaceWith(f)}
  else if(c.nodeType===1)split(c)})}
const ttl=document.getElementById('title');ttl.setAttribute('aria-label',ttl.textContent.replace(/\s+/g,' ').trim());split(ttl);
function reveal(t){
  let all=true;
  LET.forEach((s,i)=>{const u=cl((t-3.1-i*(3/LET.length))/1.3),q=sm(u);if(u<1)all=false;
    s.style.opacity=q;s.style.transform='translateY('+((1-q)*18)+'px) scale('+(.5+.5*q)+') rotate('+((1-q)*-10)+'deg)'});
  if(all){rev=false;LET.forEach(s=>{s.style.opacity='';s.style.transform=''})}
}
let rz;new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(()=>{if(stage.clientWidth!==lw||stage.clientHeight!==lh)setup()},120)}).observe(stage);
new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(stage); // pause drawing while scrolled down to the footer
setup();t0=performance.now();requestAnimationFrame(frame);
