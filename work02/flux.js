'use strict';
const canvas=document.querySelector('canvas');
const gl=canvas.getContext('webgl2',{antialias:false});
const buttons=[...document.querySelectorAll('nav button')];
const pause=document.querySelector('#pause');
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
let clock=0,last=0,strength=0,pressed=false,active=0;
let mx=0,my=0,pull=0,dirty=true;
const weights=[1,0,0];
function select(i){
  active=i;
  document.querySelector('h1').textContent=buttons[i].ariaLabel;
  document.querySelector('#number').textContent='Form 0'+(i+1)+' / 03';
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
}
function transport(){
  pause.ariaLabel=paused?'Play motion':'Pause motion';
  pause.innerHTML='<svg width="16" viewBox="0 0 16 16" fill="currentColor"><path d="'+
    (paused?'M3 1L15 8L3 15Z':'M3 2h3v12H3ZM10 2h3v12h-3Z')+'"/></svg>';
}
buttons.forEach((b,i)=>b.onclick=()=>select(i));
pause.onclick=()=>{paused=!paused;transport()};
transport();
select(0);
function point(e){mx=e.clientX;my=e.clientY;strength=1}
canvas.onpointerdown=e=>{pressed=true;canvas.setPointerCapture(e.pointerId);point(e)};
canvas.onpointermove=point;
canvas.onlostpointercapture=()=>pressed=false;
if(!gl){
  canvas.style.background='center / contain no-repeat url(flux.jpg)';
  document.querySelector('footer>p').textContent='WebGL 2 unavailable';
  pause.remove();
  document.querySelector('nav').remove();
}else{
const program=gl.createProgram();
function shader(type,source){
  const s=gl.createShader(type);
  gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+source);
  gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);
}
shader(gl.VERTEX_SHADER,`
uniform float time, scale;
uniform vec3 form, touch;
uniform vec2 size;
out vec4 tint;
float rand(float x){return fract(sin(x)*3367.217);}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  float id=float(gl_VertexID),a=rand(id*.314),b=rand(id*.077+28.),c=rand(id*.0415+1.71);
  float u=id/128000.,t=time*.32;
  float x=u*6.283185+t*.4;
  float strand=floor(a*88.)/88.;
  float v=(strand-.5)*2.;
  float dust=pow(c,16.);
  float twist=3.*x+t+.7*sin(2.*x-t);
  float offset=v*.27+.045*sin(v*9.+x*4.+t);
  float z=cos(x*2.+t);
  vec3 ribbon=vec3(.87*cos(x),.47*sin(x*2.+.52*sin(t))*(.86+.14*cos(t*.45))+.19*sin(x),.48*z);
  ribbon+=offset*vec3(cos(twist),1.24*sin(twist),cos(twist*.52));
  ribbon.xy=rot(.23+.10*cos(t*.62))*ribbon.xy;
  float f=acos(v*.99);
  vec3 orbit=vec3(cos(x+6.*v+t)*sin(f),cos(f),sin(x+6.*v+t)*sin(f));
  orbit*=.71+.056*sin(6.*x+v*14.+t);
  orbit.yz=rot(.7+.5*cos(t))*orbit.yz;
  orbit.xy=rot(t*.4+.75)*orbit.xy;
  float wave=u*13.+t+3.14159*step(.5,b)+v*.54+.1*sin(x*4.+t);
  vec3 helix=vec3((u-.5)*2.52,.49*sin(wave),.55*cos(wave));
  helix.xy=rot(.24+.16*sin(t))*helix.xy;
  vec3 p=ribbon*form.x+orbit*form.y+helix*form.z;
  p.xy+=(vec2(rand(id+1.),rand(id+2.))-.5)*(.023+.52*dust);
  p.xy*=min(size.x*.36,size.y*.4)*(1.+.24*p.z);
  vec2 center=size*vec2(.5,size.x<760.?.58:.5);
  vec2 d=p.xy+center-touch.xy;
  float l=length(d)/min(size.x,size.y);
  float force=touch.z*exp(-l*l*29.);
  p.xy+=rot(.74*force)*d*force*1.5;
  gl_Position=vec4((p.xy+center)*2./size-1.,0.,1.);
  float diameter=(1.48+.88*p.z+1.94*pow(b,17.)+dust*1.4)*scale;
  gl_PointSize=max(1.8,diameter+.8);
  float heat=.5+.5*sin(x+v*1.3+t*.71);
  vec3 blue=mix(vec3(.018,.14,1.),vec3(.03,.88,1.),1.-smoothstep(.08,.44,heat));
  vec3 col=mix(blue,vec3(1.,.04,.51),smoothstep(.46,.97,heat));
  col=mix(col,vec3(.94,.95,1.),.1+.18*pow(b,7.)+.45*force);
  tint=vec4(col,(.245+.5*b)*(.73+.48*p.z)*(.7+.3*sin(11.*x+t+strand*3.)));
  // Keep subpixel sparks visible between pixel centres without burning out the folds.
  float energy=diameter/gl_PointSize;
  tint.a*=energy*energy*smoothstep(.02,.14,.5-abs(p.y/size.y));
}`);
shader(gl.FRAGMENT_SHADER,`
in vec4 tint;
out vec4 color;
void main(){
  vec2 pt=gl_PointCoord*2.-1.;
  float d=dot(pt,pt);
  color=vec4(tint.rgb,tint.a*(1.-smoothstep(.04,1.,d)));
}`);
gl.linkProgram(program);
if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
gl.useProgram(program);
const loc=name=>gl.getUniformLocation(program,name);
const [time,scale,size,touch,form]=['time','scale','size','touch','form'].map(loc);
gl.enable(gl.BLEND);
gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ZERO,gl.ONE);
function resize(){
  dirty=true;
  const dpr=Math.min(Math.max(1.5,devicePixelRatio),2,3200/innerWidth,2400/innerHeight);
  canvas.width=innerWidth*dpr;
  canvas.height=innerHeight*dpr;
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.uniform1f(scale,dpr*Math.min(1.35,innerWidth/1150+.2));
  gl.uniform2f(size,innerWidth,innerHeight);
}
resize();
addEventListener('resize',resize);
requestAnimationFrame(function draw(now){
  const dt=(now-last)/1000;
  last=now;
  requestAnimationFrame(draw);
  if(paused&&!dirty&&strength<.0001&&pull<.0001&&weights[active]>.99999)return;
  dirty=false;
  if(!paused)clock+=Math.min(dt,.12);
  pull+=(strength-pull)*(1-Math.exp(-dt*22));
  if(!pressed)strength*=Math.exp(-dt*3.6);
  weights.forEach((w,i)=>weights[i]=w+((i===active?1:0)-w)*(1-Math.exp(-dt*4)));
  gl.uniform1f(time,clock);
  gl.uniform3f(touch,mx,innerHeight-my,pull);
  gl.uniform3fv(form,weights);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.POINTS,0,128000);
});
}
