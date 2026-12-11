'use strict';
const canvas=document.querySelector('canvas');
const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
if(!context){
  canvas.style.background='center / contain no-repeat url(alloy.jpg)';
  document.querySelector('footer').textContent='WebGL 2 unavailable';
}else{
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.1,100);
const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true});
const exhibits=[
  ['Trefoil',new THREE.TorusKnotGeometry(1,.43,432,96,2,3)],
  ['Cinquefoil',new THREE.TorusKnotGeometry(1,.267,560,72,2,5)],
  ['Dodecahedron',new THREE.DodecahedronGeometry(1.66,0)]
];
// The reflection vector maps the studio's softboxes and dark flags onto the surface.
const metal=new THREE.ShaderMaterial({
  uniforms:{hue:{value:0}},
  vertexShader:`
    varying vec3 viewNormal, eye;
    void main(){
      vec4 point=modelViewMatrix*vec4(position,1.);
      eye=-point.xyz;
      viewNormal=normalMatrix*normal;
      gl_Position=projectionMatrix*point;
    }
  `,
  fragmentShader:`
    uniform float hue;
    varying vec3 viewNormal, eye;
    float band(float p,float radius,float feather){
      float aa=.5*fwidth(p);
      return 1.-smoothstep(radius-aa,radius+feather+aa,abs(p));
    }
    void main(){
      vec3 n=normalize(viewNormal),v=normalize(eye);
      vec3 r=reflect(-v,n);
      float rim=1.-abs(dot(n,v));
      float y=r.y+.18*r.x;
      // Fade the azimuth term at the poles, where longitude is undefined.
      float film=5.6*rim+1.7*n.y+1.04*r.x*r.z/(.045+dot(r.xz,r.xz))+hue;
      vec3 iris=.55+.45*cos(film*2.1+vec3(0.,2.4,4.6));
      vec3 col=mix(vec3(.43,.45,.72),vec3(.92,.86,1.),.5+.5*y);
      col*=mix(vec3(.6),vec3(.98),smoothstep(-.95,.4,r.z));
      col=mix(col,iris,.45);
      col*=1.-.88*band(y+.19,.075,.25);
      col*=1.-.87*band(r.z+.34,.08,.22);
      col*=1.-.62*band(r.x+.38,.05,.19)*smoothstep(.11,.54,r.y);
      col+=vec3(.85,.88,1.)*band(y-.53,.095,.15)*(.55+.45*r.z);
      col+=vec3(1.,.93,.78)*band(y+.53,.011,.075);
      col+=vec3(.64,.85,1.)*band(r.z-.16,.018,.08);
      col+=vec3(.82,.92,1.)*pow(max(0.,dot(r,normalize(vec3(-.4,.73,.6)))),35.);
      col+=vec3(.98,.73,.44)*pow(max(0.,dot(r,normalize(vec3(1.,.2,.2)))),22.);
      col=mix(col,vec3(.92,.94,1.),pow(rim,5.));
      vec3 hot=max(col-.74,0.);
      col=min(col,.74)+.26*(1.-exp(-hot/.26));
      col+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.0058388))))-.5)/255.;
      gl_FragColor=vec4(col,1.);
    }
  `
});
const sculpture=new THREE.Mesh(exhibits[0][1],metal);
scene.add(sculpture);
const shadow=new THREE.Mesh(new THREE.PlaneGeometry(5.2,1.06),new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;void main(){gl_FragColor=vec4(.18,.11,.37,.36*exp(-dot(p,p)*4.8));}`
}));
shadow.position.set(0,-2.29,-2.3);
scene.add(shadow);
let mode='rotate',index=0,zoom=1,automatic=true;
const pointers=new Map();
function layout(){
  camera.aspect=innerWidth/innerHeight;
  camera.position.z=8.14/Math.min(1,camera.aspect*1.19);
  camera.position.y=(innerWidth<=850?-.135:-.043)*camera.position.z*.35;
  camera.zoom=zoom;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(Math.max(1.5,devicePixelRatio),2,2880/innerWidth,2400/innerHeight));
  renderer.setSize(innerWidth,innerHeight,false);
}
function switchMode(name){
  mode=name;
  for(const el of document.querySelectorAll('[data-mode]'))el.setAttribute('aria-pressed',el.dataset.mode===name);
  canvas.style.cursor=name==='move'?'move':'grab';
}
function reset(){
  sculpture.rotation.set(.27,-.27,-.67);
  sculpture.position.set(0,0,0);
  zoom=1;
  automatic=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  switchMode('rotate');
  layout();
}
function show(delta){
  index=(index+delta+exhibits.length)%exhibits.length;
  document.querySelector('h2').textContent=exhibits[index][0];
  document.querySelector('article p').textContent='Object 0'+(index+1)+' / 03';
  sculpture.geometry=exhibits[index][1];
  metal.uniforms.hue.value=index*1.4;
  reset();
}
function dolly(factor){
  automatic=false;
  zoom=THREE.MathUtils.clamp(zoom*factor,.65,2.4);
  camera.zoom=zoom;
  camera.updateProjectionMatrix();
}
function drag(x,y,move){
  automatic=false;
  const k=1/Math.min(innerWidth,innerHeight);
  if(move){
    const scale=.69*camera.position.z/(innerHeight*zoom);
    sculpture.position.x=THREE.MathUtils.clamp(sculpture.position.x+x*scale,-1.8,1.8);
    sculpture.position.y=THREE.MathUtils.clamp(sculpture.position.y-y*scale,-1.3,1.3);
  }else{
    sculpture.rotateOnWorldAxis(new THREE.Vector3(0,1,0),x*k*5);
    sculpture.rotateOnWorldAxis(new THREE.Vector3(1,0,0),y*k*5);
  }
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,new THREE.Vector2(e.clientX,e.clientY));
};
canvas.onpointermove=e=>{
  const prev=pointers.get(e.pointerId);
  if(!prev)return;
  const next=new THREE.Vector2(e.clientX,e.clientY);
  if(pointers.size===2){
    const other=[...pointers.values()].find(p=>p!==prev);
    dolly(next.distanceTo(other)/Math.max(1,prev.distanceTo(other)));
  }else drag(next.x-prev.x,next.y-prev.y,mode==='move'||e.shiftKey);
  pointers.set(e.pointerId,next);
};
canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
canvas.onwheel=e=>{e.preventDefault();dolly(Math.exp(-e.deltaY*.001))};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));
document.querySelectorAll('aside button').forEach((b,i)=>b.onclick=()=>show(i?1:-1));
document.querySelector('#reset').onclick=reset;
addEventListener('resize',layout);
addEventListener('keydown',e=>{
  const shift={ArrowRight:[24,0],ArrowLeft:[-24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];
  if(shift)drag(...shift,mode==='move'||e.shiftKey);
  if(e.key==='+'||e.key==='-')dolly(e.key==='+'?1.1:1/1.1);
});
reset();
let last=0;
requestAnimationFrame(function draw(time){
  if(automatic)sculpture.rotation.y+=Math.min(75,time-last)*.00024;
  last=time;
  shadow.position.x=sculpture.position.x;
  shadow.scale.x=1+sculpture.position.y*.2;
  renderer.render(scene,camera);
  requestAnimationFrame(draw);
});
}
