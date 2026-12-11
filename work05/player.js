'use strict';
const $=s=>document.querySelector(s);
const play=$('#play'),voice=$('#voice'),seek=$('input');
const canvas=$('canvas'),c=canvas.getContext('2d');
const freq=new Uint8Array(512);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let preview=0;
let audio,analyser,gain,song,source,start=0,sound=false,playing=false;
function icon(d){return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="'+d+'"/></svg>'}
function labels(){
  play.innerHTML=playing?icon('M5 4h5v16H5ZM14 4h5v16h-5Z')+'Pause':icon('M5 2L21 12L5 22Z')+(song?'Play':'Play muted');
  voice.innerHTML=icon('M1 9H6L12 4V20L6 15H1Z'+(sound?'M15 8Q20 12 15 16V14Q17 12 15 10ZM18 5Q27 12 18 19V17Q24 12 18 7Z':'M16 8L19 11L22 8L23 9L20 12L23 15L22 16L19 13L16 16L15 15L18 12L15 9Z'))+(sound?'Mute':'Sound on');
  voice.setAttribute('aria-pressed',sound);
}
function cue(seconds){
  if(source)source.stop();
  source=audio.createBufferSource();
  source.buffer=song;
  source.loop=true;
  source.connect(analyser);
  source.start(0,seconds);
  start=audio.currentTime-seconds;
}
async function begin(audible){
  audio=new AudioContext();
  const resume=audio.resume();
  analyser=audio.createAnalyser();
  analyser.fftSize=1024;
  analyser.smoothingTimeConstant=.69;
  gain=audio.createGain();
  sound=audible;
  gain.gain.value=sound?.75:0;
  analyser.connect(gain).connect(audio.destination);
  song=audio.createBuffer(2,44100*60,44100);
  afterglow().forEach((samples,i)=>song.copyToChannel(samples,i));
  await resume;
  cue(0);
  seek.disabled=false;
  playing=true;
  labels();
}
play.onclick=async()=>{
  if(!audio)return begin(false);
  if(playing)await audio.suspend();
  else await audio.resume();
  playing=audio.state==='running';
  labels();
};
voice.onclick=()=>{
  if(!audio)return begin(true);
  sound=!sound;
  gain.gain.setTargetAtTime(sound?.75:0,audio.currentTime,.025);
  labels();
};
seek.oninput=()=>cue(Number(seek.value));
labels();
function resize(){
  const scale=Math.min(2,Math.max(devicePixelRatio,1.5),3200/innerWidth,2400/innerHeight);
  canvas.width=innerWidth*scale;canvas.height=innerHeight*scale;
  c.setTransform(scale,0,0,scale,0,0);
}
resize();
addEventListener('resize',resize);
const {sin,cos,PI}=Math;
function band(a,b){
  let value=0;
  for(let j=a;j<b;j++)value+=freq[j];
  return value/(b-a)/255;
}
function frame(ms){
  if(!source&&!reduced)preview=ms*.0006;
  const elapsed=source?audio.currentTime-start:0;
  const t=preview+elapsed;
  if(source){
    const position=elapsed%60;
    analyser.getByteFrequencyData(freq);
    $('time').textContent='00:'+String(Math.floor(position)).padStart(2,'0');
    seek.value=position;
    seek.style.setProperty('--fill',position/60*100+'%');
  }
  const bass=source?band(1,5):.47+.21*sin(t*2);
  const mid=source?band(6,33):.38+.18*cos(t*1.5);
  const treble=source?band(60,225):.2;
  const w=innerWidth,h=innerHeight;
  const R=Math.min(w*.415,h*.287);
  c.clearRect(0,0,w,h);
  c.save();
  c.translate(w/2,h*(w<721?.433:.455));
  const glow=c.createRadialGradient(0,0,.14*R,0,0,R*1.42);
  glow.addColorStop(0,'#10040e');glow.addColorStop(.53,'#b22a143e');glow.addColorStop(1,'#ca270600');
  c.fillStyle=glow;c.fillRect(-2*R,-2*R,4*R,4*R);
  for(let i=0;i<180;i++){
    c.rotate(PI/90);
    c.fillStyle=i%15?'#ffad7a77':'#ffe6ce';
    c.fillRect(R*1.13,-.6,i%15?2.5:8,1.2);
  }
  c.globalCompositeOperation='lighter';
  const petal=.072+.123*bass;
  c.lineWidth=Math.max(.65,R/382);
  c.lineJoin='round';
  for(let j=0;j<82;j++){
    const u=j/81;
    c.beginPath();
    for(let i=0;i<=360;i++){
      const a=i*PI/180;
      const angle=a+t*.088+u*.73;
      const ripple=sin(5*a+3*u+t*.8)*cos(3*a+t*.64);
      const edge=sin(17*a+u*5-t*1.2)*treble*.11;
      const r=R*(.42+.395*u+petal*sin(3*a-u*7+t*.63)+mid*.23*ripple+edge);
      c.lineTo(r*cos(angle),r*sin(angle));
    }
    c.closePath();
    c.strokeStyle='hsla('+(13+24*sin(PI*u)-31*u)+',100%,58%,'+(.48+.29*sin(PI*u))+')';
    c.stroke();
  }
  for(let i=0;i<180;i++){
    const level=source?freq[Math.round(2+Math.abs(90-i)*1.5)]/255:.27+.14*sin(i*.32+t*2);
    c.fillStyle='#ffd49d9a';
    c.fillRect(R*1.115,-.6,-R*(.01+.12*level),1.2);
    c.rotate(PI/90);
  }
  c.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
