/* Hero 2027: light animation over img/2027/hero.webp (from the owner's iTech-Black-Motion.zip), 1672x941 coordinates.
   Runs only while the hero is on screen; stops on pause (.sy-stop) and reduced motion (perf-lite keeps it, like the earlier hero film). */
window.ITECH_HERO2027 = function (stage, hero) {
const photo = stage.querySelector('img'), c = stage.querySelector('canvas'), g = c.getContext('2d'), root = document.documentElement;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const routes=['M1042 295 Q1038 236 997 190 Q923 105 800 127','M858 417 Q752 398 715 333','M1130 383 Q1210 351 1218 329','M930 562 C871 607 846 584 785 610 S641 677 752 704','M1094 540 Q1150 608 1228 597 Q1304 593 1257 631'].map(d=>{let p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);return Array.from({length:220},(_,i)=>p.getPointAtLength(p.getTotalLength()*i/219))});
const halo=document.createElement('canvas');halo.width=halo.height=64;const h=halo.getContext('2d'),r=h.createRadialGradient(32,32,0,32,32,32);['white','#c4e1ffbb','#95bcff33','#84aeff00'].forEach((v,i)=>r.addColorStop([0,.12,.38,1][i],v));h.fillStyle=r;h.fillRect(0,0,64,64);
function shine(x,y,s,a){g.globalAlpha=a;g.drawImage(halo,x-s,y-s,s*2,s*2)}
const {sin,cos,PI}=Math;
const upper=new Path2D('M628 68 L931 210 L931 292 Q872 310 851 352 L627 280Z');
const right=new Path2D('M1168 413L1346 364L1331 543L1163 534Z');
const glass=new Path2D('M1294 165 Q1296 138 1351 127 Q1377 120 1370 175 Q1368 199 1304 202 Q1290 197 1294 165Z');
const head=new Path2D('M1304 2L1620 2L1600 331L1545 321L1413 375L1389 303L1287 281L1281 228L1280 144L1312 110Z');
const flow=['M602 401C663 400 638 474 692 474','M605 482C655 482 663 486 690 487','M629 547C661 547 653 503 690 502','M733 487C776 492 752 472 790 475','M733 502C772 505 755 546 800 548'].map(d=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);return Array.from({length:100},(_,i)=>p.getPointAtLength(p.getTotalLength()*i/99))});
function stroke(points,opacity,width=1){g.globalAlpha=opacity;g.lineWidth=width;g.strokeStyle='#cae3ff';g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.stroke()}
function light(path,x,y,w,height,intensity){
 g.save();g.clip(path);g.translate(x,y);g.rotate(.26);
 let a=g.createLinearGradient(-w,0,w,0);a.addColorStop(0,'#89bfff00');a.addColorStop(.52,'#d7efff');a.addColorStop(1,'#89bfff00');
 g.fillStyle=a;g.globalAlpha=intensity;g.fillRect(-w,-height,2*w,2*height);g.restore()
}
function displays(t){
 g.save();g.clip(upper);
 for(let k=0;k<15;k++){let pts=[];for(let i=0;i<=100;i++){let u=i/100,x=625+310*u,y=229+80*u-74*Math.exp(-((u-.45-.09*sin(.94*t+k*.04))**2)/.012)+12*sin(15*u+t*1.14+k*.15)+k*2.7;pts.push(x,y)}
 stroke(pts,k===0?.8:.2,k===0?1.35:.7)}
 g.restore();light(upper,520+(t%6)*84,215,58,200,.14);
 g.save();g.clip(right);
 for(let k=0;k<12;k++){let pts=[];for(let i=0;i<=80;i++){let u=i/80;pts.push(1162+195*u,482-u*58+sin(u*8.6-t*1.55+k*.14)*24+sin(u*4+t*.81)*13+k*2.1)}stroke(pts,k===1?.8:.24)}
 g.restore();
 for(let j=0;j<3;j++){let pts=[],angle=t*(.64+j*.2)+j*2.1;
 for(let i=0;i<80;i++){let a=angle-i*.026,x=(78-9*j)*cos(a),y=(24+3*j)*sin(a),b=j*1.04+.26;pts.push(1183+x*cos(b)-y*sin(b),231+x*sin(b)+y*cos(b))}
 stroke(pts,.46);shine(pts[0],pts[1],16,.93)}
 shine(1183,231,55,.52+.24*sin(t*2));
 flow.forEach((p,i)=>{let f=((t*.52+i*.33)%1)*100;for(let n=0;n<14;n++){let q=p[Math.floor(f)-n];if(q)shine(q.x,q.y,n?4:13,(1-n/14)*.9)}shine(p[0].x,p[0].y,34,.16+.15*cos(f*.06283))});
 shine(711,488,54,.36+.22*sin(t*3.27));
}
function character(t){
 const breath=sin(t*1.35),look=(1-cos(t*.93))**2*.25;
 const pitch=-.032*look+.004*breath;
 g.save();g.globalCompositeOperation='source-over';g.globalAlpha=1;
 g.fillStyle='black';g.fill(new Path2D('M1300 5H1590V300L1397 289L1286 279L1284 148Z'));
 g.translate(1466,318);g.rotate(pitch);g.translate(-1466,-318-1.6*breath);
 g.clip(head);g.drawImage(photo,0,0,1672,941);g.globalCompositeOperation='lighter';
 light(glass,1230+((t+1.6)%6)*42,167,23,80,.41);
 shine(1305,193,43,.18+.12*look);shine(1366,138,20,.14+.1*breath);
 g.restore();
 g.save();g.globalCompositeOperation='lighter';
 const suit=new Path2D('M1410 380L1537 325L1633 394L1668 550L1550 649L1380 655L1371 459Z');
 light(suit,1426+34*breath,465,99,199,.023+.011*breath);
 shine(1502,467,47,.09+.07*breath);shine(1106,711,44,.16+.13*look);
 g.restore();
}

let last = 0, raf = 0, seen = true;
function frame(ms) {
  raf = seen ? requestAnimationFrame(frame) : 0;
  if (ms - last < 32) return; last = ms;
  if (!photo.naturalWidth || document.hidden) return;
  if (motion.matches) { g.clearRect(0, 0, 1672, 941); return; }
  if (hero.classList.contains('sy-stop') || root.classList.contains('lock')) return;
  let t=ms/1000;g.clearRect(0,0,1672,941);g.globalCompositeOperation='lighter';
displays(t);character(t);shine(993,435,106,.35+.19*Math.sin(t*1.6));
for(let i=0;i<160;i++){let v=1-2*(i+.5)/160,a=i*2.39996+t*.26,b=Math.sqrt(1-v*v),z=b*Math.sin(a),s=140/(1-z*.12),x=b*Math.cos(a)*s,y=v*s;shine(993+x*.94-y*.342,434+y*.94+x*.342,4+z*2,.48+.35*z)}
routes.forEach((p,i)=>{let u=(t/(3+i*.4)+i*.37)%1;for(let j=0;j<20;j++){let q=p[Math.floor(u*219)-j];if(q)shine(q.x,q.y,j?4:14,(1-j/20)*Math.min(1,u*15,(1-u)*15)*(j?.39:1))}});

}
const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen && !raf) raf = requestAnimationFrame(frame); });
io.observe(stage);
raf = requestAnimationFrame(frame);
return () => { seen = false; io.disconnect(); cancelAnimationFrame(raf); };
};
