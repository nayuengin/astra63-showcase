'use strict';
const $=s=>document.querySelector(s);
const canvas=$('canvas'),c=canvas.getContext('2d');
const palette={x:'#37263d',o:'#fffcec',b:'#f3cbcb',p:'#ff8c98',r:'#ff6630',a:'#ffac29',y:'#ffec80',g:'#669527',l:'#b7dc37',v:'#69507b',d:'#4c3457'};
function sprite(rows){
  const img=document.createElement('canvas');
  img.width=Math.max(...rows.map(row=>row.length));
  img.height=rows.length;
  const ctx=img.getContext('2d');
  rows.forEach((row,y)=>[...row].forEach((pixel,x)=>{
    if(palette[pixel]){ctx.fillStyle=palette[pixel];ctx.fillRect(x,y,1,1)}
  }));
  return img;
}
const body=[
 '       xx   xx','      xoox xoox','      xopx xopx','      xopx xopx',
 '      xbpxxopox','       xbooooox','      xoooooooox',
 '     xboooooxoox','     xooooooxooxx','  xx xoooooppooox',' xooxxbooooooobx',' xobbooooobbbxx'
];
const bunny=sprite([...body,'  xxbbooooox','   xbooooxxox','    xobbx  x','     xxx']);
const stride=sprite([...body,'  xxbooooooox','  xoboobbxoox','  xooxxxx xx','   xx']);
const carrot=sprite(['       x  x','      xlxxlx','      xlgllx','    xxggxxx','   xyyarxglx','  xaararrxx','  xyaarrx',' xaarrrx',' xaarrx','xaarxx','xrxx','xx']);
const hedgehog=sprite(['     x    x','    xvx xxvx  x',' x  xvvxvvvx xvx',' xvxvvvvvvvvxvx',' xvvvvvvvvvvvvx','  xvvvvdvvdvvvx',' xxxxxddddddvvvx','xoooxoxddddddxxx','xxoooooxddddddx','  xboobbdxxxxxx','   xxxxxxx  xx']);
let w,h,ground,hero,sky;
const {sin,cos,round,floor,PI}=Math;
function rect(x,y,width,height,color){
  c.fillStyle=color;
  c.fillRect(round(x),round(y),round(width),round(height));
}
function disc(x,y,r,color){
  for(let i=-r;i<=r;i++){
    const dx=round(Math.sqrt(r*r-i*i));rect(x-dx,y+i,dx*2+1,1,color);
  }
}
function paint(img,x,y,scale=1){
  c.drawImage(img,round(x),round(y),img.width*scale,img.height*scale);
}
function resize(){
  // Snap the world grid to whole display pixels and clip the spare edge.
  const unit=Math.max(1,round(Math.min(innerHeight/214,innerWidth/210)*devicePixelRatio))/devicePixelRatio;
  w=canvas.width=Math.ceil(innerWidth/unit);
  h=canvas.height=Math.ceil(innerHeight/unit);
  canvas.style.width=w*unit+'px';
  canvas.style.height=h*unit+'px';
  ground=round(h*.762);
  hero=round(w*.235);
  c.imageSmoothingEnabled=false;
  sky=c.createLinearGradient(0,0,0,ground);
  sky.addColorStop(0,'#54b8ff');sky.addColorStop(.72,'#aeedff');sky.addColorStop(1,'#fff1ad');
}
function flower(x,y,color){
  rect(x,y,1,6,'#459250');rect(x-2,y+3,2,1,'#459250');
  rect(x-1,y-2,3,5,color);rect(x-2,y-1,5,3,color);rect(x,y,1,1,'#ed8733');
}
function scenery(offset,t){
  rect(0,0,w,h,sky);
  const sx=w*.8,sy=h*.235;
  disc(sx,sy,23,'#fffec2');disc(sx,sy,20,'#ffed84');disc(sx-2,sy-2,16,'#ffde6a');
  for(let i=0;i<10;i++){
    const a=2*PI*i/10;
    rect(sx+30*cos(a),sy+30*sin(a),3,3,'#fff8a9');
  }
  for(let i=0;i<w/92+3;i++){
    const drift=t*3+offset*.12;
    const x=i*106-70-drift%106,y=round(h*(.4+.16*sin((i+floor(drift/106))*3.7)));
    for(let layer=0;layer<2;layer++){
      const color=layer?'#fffdeb':'#cdeffd',cy=y-4*layer;
      for(const [u,v,r] of [[0,0,9],[14,-6,13],[29,0,8]])disc(x+u,cy+v,r,color);
      rect(x-10,cy,50,5,color);
      rect(x-14,cy+2,58,2,color);
    }
  }
  for(let layer=0;layer<3;layer++){
    const base=ground-32+layer*14;
    const color=['#6cbecf','#54b89a','#28877b'][layer],light=['#93dbce','#8fdd81','#54c465'][layer];
    for(let i=0;i<w;i++){
      const x=i+offset*(.19+layer*.17);
      const z=sin(x*.038+layer*4)+.44*cos(.081*x+layer)+.15*sin(x*.21);
      const y=base+z*(16-layer*3);
      rect(i,y,1,ground-y+2,light);
      rect(i,y+4+3*cos(x*.05),1,ground-y+2,color);
    }
  }
  for(let i=0;i<w/62+2;i++){
    const x=i*62-offset*.7%62;
    for(let k=0;k<3;k++){
      const r=8+round(4*sin(i+k+floor(offset*.7/62))),y=ground-5-k%2*5;
      disc(x+9*k,y,r+1,'#26844b');disc(x+9*k,y-3,r,'#81d84a');
      disc(x+9*k-2,y-6,Math.max(1,r-5),'#c4ef52');
    }
  }
  rect(0,ground,w,h-ground,'#954955');
  for(let x=-floor(offset%20);x<=w;x+=20){
    for(let j=30;j<h-ground;j+=18){
      rect(x+(j%4)*3,ground+j,4,2,'#84414e');
      rect(x+6,ground+j+5,3,2,'#ae5653');
    }
    rect(x,ground+5,20,16,'#693346');rect(x,ground+12,20,8,'#e28048');
    rect(x,ground+19,5,5,'#bd5b48');rect(x+10,ground+22,6,3,'#793749');
    rect(x,ground,20,9,'#21954d');rect(x+7,ground+8,7,4,'#21954d');
    rect(x,ground,20,6,'#86d839');rect(x,ground,20,2,'#e7ff6e');
    rect(x+2,ground+2,4,1,'#bbff4c');
  }
  for(let i=0;i<w/31+1;i++){
    const patch=i+floor(offset/31);
    const x=i*31-offset%31;
    flower(x,ground-6,patch%2?'#fffce8':'#ff9eac');
    rect(x+8,ground-2,2,2,'#86d839');rect(x+10,ground-3,1,3,'#c4ef52');
    rect(x+19,ground-1,3,1,'#e7ff6e');
  }
}
let state='ready',distance=0,height=0,vy=0,bonus=0,best=0,obstacles=[],sparks=[];
function score(n){return String(n).padStart(4,'0')}
function action(){
  if(state!=='run'){
    distance=height=vy=bonus=0;
    obstacles=[];sparks=[];state='run';
    $('section').hidden=true;
    $('footer').textContent='JUMP OVER HEDGEHOGS';
    $('#score').textContent='0000';
  }else if(height<=0)vy=202;
}
function tick(dt){
  const speed=Math.min(165,110+distance*.012);
  distance+=speed*dt;
  vy-=540*dt;
  height=Math.max(0,height+vy*dt);
  if(!obstacles.length||obstacles.at(-1).x<w-18){
    const gap=obstacles.length?speed*(1.18+Math.random()*.65):Math.min(w*.72,174);
    const x=(obstacles.at(-1)?.x??hero)+gap;
    obstacles.push({x,food:true});
  }
  for(const o of obstacles){
    o.x-=speed*dt;
    const delta=o.x-hero;
    if(o.food&&Math.abs(delta)<13&&Math.abs(height-36)<13){
      bonus+=25;o.food=false;
      for(let j=0;j<8;j++)sparks.push({x:o.x,y:ground-45,a:j*PI/4,life:.35});
    }
    if(delta<12&&delta>-10&&height<9){
      state='over';
      best=Math.max(best,bonus+floor(distance/6));
      $('#best').textContent=score(best);
      $('h1').innerHTML='GAME<span>OVER</span>';
      $('#action').textContent='RETRY';
      $('section').hidden=false;
      $('footer').textContent='SCORE '+score(bonus+floor(distance/6));
    }
  }
  obstacles=obstacles.filter(o=>o.x>-20);
  for(const s of sparks){
    s.life-=dt;s.x+=cos(s.a)*60*dt;s.y+=sin(s.a)*60*dt;
  }
  sparks=sparks.filter(s=>s.life>0);
  $('#score').textContent=score(bonus+floor(distance/6));
}
let last=0;
function draw(ms){
  const t=ms*.001;
  if(state==='run'){
    let left=Math.min(t-last,.09);
    while(left>0&&state==='run'){
      const dt=Math.min(left,1/120);
      tick(dt);left-=dt;
    }
  }
  last=t;
  const idle=state==='ready';
  scenery(idle?t*12:distance,t);
  if(idle){
    const x=w*.5-18;
    rect(x+4,ground,26,1,'#459250');rect(x+8,ground-1,18,1,'#24794b');
    paint(bunny,x,ground-33+sin(t*5)*1.4,2);
    for(const side of [-1,1]){
      paint(carrot,w*.5+side*55-6,ground-27+3*sin(t*3+side));
      const xx=w*.5+side*40,yy=ground-16+2*cos(t*3);
      rect(xx-2,yy,5,1,'#fff4a1');rect(xx,yy-2,1,5,'#fff4a1');
    }
  }else{
    for(const o of obstacles){
      paint(hedgehog,o.x-8,ground-11);
      if(o.food)paint(carrot,o.x-6,ground-49+sin(t*5)*2);
    }
    const shadow=8-round(height/10);
    rect(hero-shadow,ground,shadow*2,1,'#24864c');
    const step=state==='run'&&height===0&&floor(distance/10)%2;
    paint(step?stride:bunny,hero-9,ground-16-height-step);
    for(const s of sparks)rect(s.x,s.y,2,2,'#fff79b');
  }
  requestAnimationFrame(draw);
}
resize();
addEventListener('resize',resize);
$('#action').onclick=action;
canvas.onpointerdown=action;
addEventListener('keydown',e=>{
  if(e.code==='Space'||e.code==='ArrowUp'){
    e.preventDefault();
    if(!e.repeat)action();
  }
});
draw(0);
