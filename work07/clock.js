'use strict';
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d');
const zone=document.querySelector('select'),time=document.querySelector('time');
const inks=[
  ['#144739','#f3f2dc','#5c9520','#ff4a18'],
  ['#4e348d','#f6e9fa','#c451a0','#ff6321'],
  ['#a3222c','#ffedce','#ee5113','#1b3d59']
];
let palette,clock,date;
function city(){
  const timeZone=zone.value||undefined;
  clock=new Intl.DateTimeFormat('en-GB',{timeZone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  date=new Intl.DateTimeFormat('en-GB',{timeZone,weekday:'long',month:'long',day:'numeric'});
}
function choose(i){
  palette=inks[i];
  document.body.style.setProperty('--ink',palette[0]);
  document.body.style.setProperty('--paper',palette[1]);
  document.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
}
const {sin,cos,PI}=Math,turn=PI*2;
function dot(x,y,r,ink){
  c.beginPath();c.arc(x,y,r,0,turn);c.fillStyle=ink;c.fill();
}
function circle(r,ink,width=1){
  c.beginPath();c.arc(0,0,r,0,turn);c.strokeStyle=ink;c.lineWidth=width;c.stroke();
}
function hand(a,len,width,color,edge){
  c.save();c.rotate(a);
  c.beginPath();c.moveTo(0,-len);c.lineTo(width,-len*.75);
  c.lineTo(width*.48,29);c.lineTo(-width*.48,29);
  c.lineTo(-width,-len*.75);c.closePath();
  c.lineWidth=5;c.strokeStyle=edge;c.stroke();
  c.fillStyle=color;c.fill();c.restore();
}
function rosette(count,rad,width,bend,turning,ink,lines){
  c.save();c.rotate(turning);
  c.strokeStyle=ink;c.lineWidth=1.03;c.lineJoin='round';
  const petal=new Path2D();
  for(let i=0;i<=lines;i++){
    const u=i/lines, skew=bend*(1-u);
    const len=rad*(1-.26*u*u);
    const x=width*(1-u*.75);
    petal.moveTo(0,-18);
    petal.bezierCurveTo(-x+skew,-.39*len,-x*.92+skew,-.8*len,0,-len);
    petal.bezierCurveTo(x*.92+skew,-.8*len,x+skew,-.39*len,0,-18);
  }
  for(let k=0;k<count;k++){
    c.rotate(turn/count);
    c.stroke(petal);
  }
  c.restore();
}
function draw(){
  const now=new Date();
  const stamp=clock.format(now);
  if(stamp!==time.textContent){
    time.textContent=stamp;
    document.querySelector('article p').textContent=date.format(now);
  }
  const [H,M,S]=time.textContent.split(':').map(Number);
  const second=S+now.getMilliseconds()/1000;
  const s=turn*second/60,m=turn*(M+second/60)/60,h=(turn*H+m)/12;
  const [ink,paper,leaf,fire]=palette;
  c.clearRect(-500,-500,1000,1000);
  circle(470,ink,1.45);circle(462,ink,.7);circle(409,ink,.65);
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='alphabetic';c.font='31px Bodoni';
  for(let i=0;i<12;i++){
    const a=turn*i/12,n=i||12;
    const box=c.measureText(n);
    c.fillText(n,434*sin(a),-434*cos(a)+(box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)/2);
  }
  c.save();
  for(let i=0;i<60;i++){
    const long=i%5===0;
    c.fillStyle=ink;
    c.fillRect(-1.3,-461,2.6,long?5:3);
    c.fillRect(-1,-408,2,long?15:7);
    const radius=322+32*sin(i*PI/5+s)+22*cos(3*s+i*.21);
    c.beginPath();c.moveTo(0,-120);c.quadraticCurveTo(26*cos(s+i),-247,0,-radius);
    c.lineWidth=1;c.strokeStyle=ink;c.stroke();
    dot(0,-radius,3.7,leaf);
    c.rotate(turn/60);
  }
  c.restore();
  rosette(12,360+19*cos(s),91,69*cos(s),m,ink,16);
  rosette(12,296+12*sin(s),74,42*sin(s),-m+PI/12,leaf,12);
  rosette(12,228,61,46*cos(m),h+s/12,ink,14);
  rosette(24,128+10*sin(2*s),28,18*sin(m),-s*.5,leaf,6);
  hand(h,222,13,"#15231c",paper);hand(m,346,9,"#15231c",paper);
  c.save();c.rotate(s);
  c.fillStyle=fire;c.fillRect(-2,-401,4,473);dot(0,-395,8,fire);
  dot(0,68,11,fire);dot(0,68,6,paper);c.restore();
  dot(0,0,22,ink);dot(0,0,14,paper);dot(0,0,8,fire);
}
function resize(){
  const size=Math.round(canvas.clientWidth*2);
  canvas.width=canvas.height=size;
  c.setTransform(size/1000,0,0,size/1000,size/2,size/2);
  draw();
}
zone.onchange=()=>{city();draw()};
document.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{choose(i);draw()});
city();choose(0);resize();
addEventListener('resize',resize);
document.fonts.load('31px Bodoni').then(draw);
const interval=matchMedia('(prefers-reduced-motion: reduce)').matches?1000:1000/30;
let last=-100;
requestAnimationFrame(function tick(t){
  if(t-last>=interval){last=t-(t-last)%interval;draw()}
  requestAnimationFrame(tick);
});
