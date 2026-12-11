
'use strict';
const strikes=[[1.48,1010,1],[5.76,386,.74],[9.32,1220,.9],[13.68,880,.62],
               [16.33,277,.87],[20.2,1160,1],[23.58,540,.65]];
const screenCanvas=document.querySelector('canvas');
const gl=screenCanvas.getContext('webgl2',{alpha:false,antialias:false});
const chapters=[
  ['Prologue','After <em>the</em> <br>Storm','My father left me a ship, a brass compass and a chart with a single island scratched out.'],
  ['The crossing','A broken <br><em>needle</em>','On the seventh night the compass spun. Then the needle snapped, and the stars went out.'],
  ['The signal','Three <br><em>flashes</em>','I counted three flashes in the dark. A pause, then three again. Our old signal from the shore.'],
  ['Landfall','Home <br><em>at last</em>','The light belonged to a small boat. At the oars, older than I remembered, sat my father.']
];
const $=s=>document.querySelector(s);
const jump=i=>scrollTo({top:i*(document.documentElement.scrollHeight-innerHeight)/3,behavior:reduced?'instant':'smooth'});
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const markers=chapters.map(([name],i)=>{
  const b=document.createElement('button');
  b.ariaLabel=name;
  b.onclick=()=>jump(i);
  $('nav').append(b);
  return b;
});
let progress=0,current=-1;
$('#advance').onclick=()=>jump((current+1)%4);
function read(){
  progress=Math.min(1,Math.max(0,scrollY/(document.documentElement.scrollHeight-innerHeight)));
  const c=Math.round(progress*3);
  if(c!==current){
    current=c;
    $('article span').textContent='0'+(c+1)+'   /   '+chapters[c][0];
    $('h1').innerHTML=chapters[c][1];
    $('article p').textContent=chapters[c][2];
    $('#advance').textContent=c===3?'↑   Read again':'↓   Scroll to sail';
    $('footer span').textContent='0'+(c+1)+' / 04';
    markers.forEach((b,i)=>b.setAttribute('aria-current',i===c));
  }
  const offset=progress*3-c;
  $('article').style.translate='0 '+(-offset*20)+'vh';
  $('article').style.opacity=1-smooth(.24,.5,Math.abs(offset));
  $('footer i').style.width=progress*100+'%';
}
if(!gl) {
  screenCanvas.style.background='center / cover url(sea.jpg)';
}
const {sin,cos,exp,PI}=Math;
const mix=(a,b,k)=>a+(b-a)*k;
function smooth(a,b,x) {
  const f=Math.min(1,Math.max(0,(x-a)/(b-a)));
  return f*f*(3-2*f);
}
let seed=18453;
function random(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
}
read();
addEventListener('scroll',read);
if(gl){
function art(w,h) {
  const canvas=document.createElement('canvas');
  canvas.width=w; canvas.height=h;
  return canvas.getContext('2d');
}
function texture(unit,data,repeat=false) {
  gl.activeTexture(gl.TEXTURE0+unit);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D,p,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data);
  gl.generateMipmap(gl.TEXTURE_2D);
}

// A repeatable bank of cloud density, two surface slopes and fine spray.
function weather() {
  const n=512, img=new ImageData(n,n), f=new Float32Array(n*n);
  for(let k=4;k<=n;k*=2) {
    const r=Float32Array.from({length:k*k},()=>random()-.5);
    const gain=.61*Math.pow(4/k,.6);
    for(let j=0;j<n;j++){
      const y=j*k/n, b=Math.floor(y), v=smooth(0,1,y-b);
      const low=b*k,high=((b+1)%k)*k;
      for(let i=0;i<n;i++){
        const x=i*k/n,a=Math.floor(x),u=smooth(0,1,x-a),next=(a+1)%k;
        f[j*n+i]+=gain*mix(mix(r[low+a],r[low+next],u),mix(r[high+a],r[high+next],u),v);
      }
    }
  }
  for(let i=0;i<f.length;i++){
    const k=i*4, x=i%n, row=i-x;
    img.data[k]=128+f[i]*255;
    img.data[k+1]=128+(f[row+(x+1)%n]-f[row+(x+n-1)%n])*2300;
    img.data[k+2]=128+(f[(i+n)%f.length]-f[(i+f.length-n)%f.length])*2300;
    img.data[k+3]=random()*256;
  }
  texture(0,img,true);
}
weather();

// The painted plate is 960 by 800, with the origin at the waterline.
const lamps=[[-288,-154],[-258,-104],[-234,-102],[-210,-100],[235,-94],[12,-79],[-120,-82]];
function tallShip(){
  const c=art(1920,1600);
  c.scale(2,2); c.translate(480,710);
  const ink='#190f10', wood='#402322', brass='#d6974d', rim='#ffde96';
  function path(d,fill,stroke,width=1){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
  }
  function rope(x,y,u,v,sag=0,w=1.3,color=ink) {
    path('M'+x+' '+y+'Q'+(x+u)*.5+' '+((y+v)*.5+sag)+' '+u+' '+v,null,color,w);
  }
  function grad(x,y,u,v,...colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));
    return g;
  }
  function flag(x,y,w,h){
    c.save(); c.translate(x,y); c.scale(w/100,h/30);
    path('M0 0 C30 -14 47 13 70 5 Q86 0 100 2 L74 11 L95 21 C52 34 29 9 0 28Z',
      grad(0,0,95,0,'#842112','#ed4720','#8d160e','#ee4321'),'#652315',.8);
    path('M0 4 C30 -9 46 15 70 7 L57 10 Q28 1 0 10Z',brass);
    c.restore();
  }
  const masts=[[-201,-490],[-31,-658],[128,-565]];
  const pole=(x,y)=>x+(y+66)*.048;
  for (const [x,y] of masts){
    const u=pole(x,y);
    for(let j=0;j<3;j++){
      rope(u+j*5,y+56+j*116,x-99,-93,22,1.7);
      rope(u+j*6,y+60+j*119,x+86,-80,10,1.6);
    }
    rope(u,y,x,-60,0,5);
    rope(u+2,y+12,x+3,-64,0,1.1,rim);
    flag(u+1,y+5,x===-31?120:74,x===-31?27:19);
  }
  for(const [a,b] of [[-222,-438],[-59,-602],[-53,-500],[-48,-395]]){
    rope(a,b,a+164,b+120,43,1.8);
    rope(a,b,a+168,b+130,38,.9);
  }
  rope(-223,-454,-320,-158,15,2.1);
  rope(-222,-410,-284,-139,14);
  rope(-216,-347,-340,-160,4);
  rope(105,-539,429,-210,9,2.4);
  rope(109,-485,392,-188,6,1.4);
  rope(113,-422,338,-161,6,1.9);
  rope(117,-352,271,-119,5);
  rope(-57,-604,143,-145,17,2);
  // Flying jibs, fore staysail and spanker
  function jib(x,y,w,h){
    c.save();c.translate(x,y);c.scale(w,h);
    path('M0 0 Q.67 .58 1 1 Q.56 .92 .09 1.08 Q.22 .54 0 0',
      grad(0,0,1,.25,'#784535','#bb8154','#ffdc91','#fff0bd','#e1a968'));
    c.lineWidth=1.2/w; c.strokeStyle='#66351e88';
    for(let i=1;i<8;i++){
      const t=i/8;
      path('M'+(.09+t*.9)+' '+(1.08-t*.08)+' Q'+(.22+t*.38)+' .54 0 0',null,'#5c341e66',.8/w);
    }
    c.restore();
  }
  jib(130,-504,286,291); jib(134,-435,219,252); jib(137,-366,152,222);
  path('M-210 -310 L-339 -373 Q-293 -225 -350 -164 Q-286 -142 -207 -153Z',
    grad(-348,0,-191,0,'#d49561','#ffe39c','#af744a','#5c3330'),wood,2);
  for(let i=0;i<8;i++)rope(-335+i*16,-370+i*8,-345+i*17,-160+i,7,.95,'#6c433b99');
  rope(-352,-380,-202,-303,0,6);
  rope(-353,-163,-200,-145,0,5);
  // Curved cloth panels. The leeches, seams and reef bands share a curve.
  function sail(mx,y,w,h,tilt){
    c.save(); c.translate(pole(mx,y),y); c.rotate(tilt);
    const left=-w*.53,right=w*.47;
    const edge=(t,v)=>[left+t*w+w*(.16*sin(PI*v)+.21*(t-.24)*v),v*h*(1-.17*sin(PI*t))+5*sin(PI*t)];
    function curve(t,u,p,q,n=18){
      c.beginPath();
      for(let i=0;i<=n;i++)c.lineTo(...edge(mix(t,p,i/n),mix(u,q,i/n)));
    }
    c.beginPath();
    for(let i=0;i<=30;i++)c.lineTo(...edge(i/30,0));
    for(let i=0;i<=30;i++)c.lineTo(...edge(1,i/30));
    for(let i=30;i>=0;i--)c.lineTo(...edge(i/30,1));
    for(let i=30;i>=0;i--)c.lineTo(...edge(0,i/30));
    c.closePath();
    c.fillStyle=grad(left,0,right+w*.26,-h*.16,'#754737','#ab6d43','#f9cf85','#fff3c5','#ffdf9f','#bd8051');
    c.fill(); c.strokeStyle=wood;c.lineWidth=2.5;c.stroke();
    c.save(); c.clip();
    c.fillStyle=grad(0,0,0,h,'#361520b3','#693a2c33','#fff6d222','#f5e3b021','#63332aab','#402021d9');
    c.fillRect(-w,-10,w*2,h+20);
    const count=Math.round(w/13);
    for(let j=1;j<count;j++){
      const f=j/count;
      curve(f,0,f,1);c.strokeStyle='#4e272270';c.lineWidth=.95;c.stroke();
      curve(f+.007,0,f+.007,1);c.strokeStyle='#fffadb88';c.lineWidth=1.1;c.stroke();
      for(let i=0;i<3;i++){
        const y0=i===0?.04:i===1?.59:.96;
        const a=edge(f,y0);
        rope(...a,a[0]+(i===2?-2:2),a[1]+(i===2?-7:6),1,1.25,'#49241299');
      }
    }
    for (const v of [.055,.59,.958]) {
      curve(0,v,1,v); c.lineWidth=2.3;c.strokeStyle='#74362575';c.stroke();
    }
    c.restore();
    curve(1,0,1,1); c.lineWidth=2.8;c.strokeStyle=rim;c.stroke();
    rope(left-14,-2,right+20,-2,0,5.2);
    rope(left-14,-4,right+18,-4,0,1.2,brass);
    rope(left-12,-3,-2,-h*.58,5,1.6);
    rope(right+17,-3,0,-h*.58,5,1.8);
    rope(...edge(0,.99),left-14,h*1.23,3);
    rope(...edge(1,.99),right+24,h*1.22,2,1.8);
    c.restore();
  }
  for(const [x,y] of masts){
    const top=y+55, u=pole(x,top), n=x===-201?2:4;
    for(let i=0;i<n;i++){
      rope(u-4+i*3,top,x-64+i*19,-74,4,1.3);
    }
    rope(x,-68,u,top,0,10);
    rope(x+3,-68,u+2,top,0,2,brass);
  }
  sail(-201,-421,95,78,-.1); sail(-201,-336,120,88,-.09);
  sail(128,-506,92,74,-.09); sail(128,-425,129,99,-.105);
  sail(128,-317,154,110,-.09); sail(128,-198,168,94,-.07);
  sail(-31,-591,108,82,-.073);sail(-31,-502,151,108,-.09);
  sail(-31,-386,191,137,-.106);sail(-31,-242,223,142,-.087);
  for(const [x,y] of [[-201,-328],[-31,-386],[128,-317]]){
    const u=pole(x,y);
    for(let j=0;j<5;j++){
      rope(u-7+j*3,y+7,x-85+j*14,-66,6,1.9);
    }
    for(let j=1;j<26;j++){
      const f=j/26;
      rope(mix(u-7,x-85,f),mix(y+7,-66,f),mix(u+5,x-29,f),mix(y+7,-66,f),2,.97,'#20120fd9');
    }
    path('M'+(u-17)+' '+(y-8)+'h34l-6 14h-21Z',ink,brass,1.4);
    rope(u,y-8,x+100,-79,32,1.5);
  }
  // Beakhead, curved wale, rails and stern gallery
  rope(208,-86,435,-213,0,7);
  rope(208,-90,435,-216,0,1.35,rim);
  for(let i=0;i<4;i++)rope(238,-14-i*14,420-i*24,-205+i*13,23,1.6);
  for(let j=0;j<8;j++)rope(318+j*8,-142-j*4,307+j*8,-127-j*4,0,3,wood);
  const hull='M-307 -145 L-189 -129 L-173 -105 L-100 -98 L-89 -76 Q40 -64 166 -78 L186 -96 Q229 -95 282 -118 Q274 -94 248 -78 Q239 -30 187 39 Q35 66 -200 40 Q-244 2 -264 -62 L-295 -74Z';
  path(hull,grad(-300,-80,274,-56,'#1e1216','#492b26','#2d181a','#5a2d22','#271315','#733a1f'),ink,5);
  c.save();c.clip(new Path2D(hull));
  for(let j=-14;j<14;j++)
    rope(-320,-98+j*7,286,-89+j*7,81,1.2+random(),j%2?'#130e13':'#aa6a343f');
  for(const dy of [-24,1,6,32,38,57]){
    rope(-314,-102+dy,282,-93+dy,76,dy===1?6:2.8,dy===32||dy===1?ink:brass);
  }
  for(let j=0;j<23;j++){
    const x=-253+21.5*j,y=-52-.00037*x*x;
    c.fillStyle='#100e14';c.fillRect(x,y,11,10);
    c.fillStyle=j%5===1?'#ffac49':brass;c.fillRect(x,y+9,11,1.7);
    c.fillStyle=ink;c.fillRect(x+5,y-22,2.5,19);
  }
  c.restore();
  for(let i=0;i<3;i++){
    const x=-285+i*24;
    for(let j=0;j<3;j++){
      c.fillStyle='#fcac45';c.fillRect(x+j*6,-118+i*3,4,12);
    }
  }
  for(const [x,y,u,v] of [[-307,-145,-189,-129],[-172,-105,-98,-98],[-89,-76,166,-78],[186,-96,282,-118]]){
    const n=(u-x)/9;
    for(let j=0;j<n;j++) {
      const a=mix(x,u,j/n),b=mix(y,v,j/n);
      rope(a,b,a,b-13,0,2.7);
    }
    rope(x,y-14,u,v-14,0,3.5);rope(x,y-14,u,v-14,0,1,rim);
    rope(x,y,u,v,0,4,brass);
  }
  for(const [x,y] of lamps){
    c.fillStyle=ink;c.fillRect(x-4,y-5,8,12);
    c.fillStyle='#ffec80';c.fillRect(x-2,y-3,4,7);
  }
  texture(1,c.canvas);
}
tallShip();

const env=`#version 300 es
precision highp float;
uniform vec4 lens, pose, weather, light;
uniform vec2 sun;
uniform sampler2D field, paint, skyArt;
#define time weather.x
#define storm weather.y
#define roll weather.z
#define fade weather.w
#define dawn light.x
#define rise light.y
#define flash light.z
#define thunder light.w
#define focus lens.x
#define distanceToShip lens.y
#define eye lens.z
#define horizon lens.w
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
uniform vec2 crop;
vec4 project(vec2 p,float d){
  vec2 ndc=rot(roll)*(p-vec2(800,400))/vec2(800,-400);
  return vec4(ndc*crop*d,d-7.,d);
}
`;
const shading=`
out vec4 color;
float noise(vec2 p){return texture(field,p).r;}
vec3 grade(vec3 rgb){
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.0058388))+fract(time*27.1)));
  vec2 v=(gl_FragCoord.xy/size-.5)*vec2(1.28,1.);
  float edge=1.-.52*dot(v,v);
  return (rgb*edge+(grain-.5)*.013)*fade;
}
vec4 vessel(vec2 p){
  vec2 a=rot(-pose.w)*(p-pose.xy)/pose.z;
  if(abs(a.x)>477. || a.y>88. || a.y< -708.)return vec4(0);
  float pennant=smoothstep(590.,640.,-a.y)*smoothstep(-58.,20.,a.x);
  a.y+=(3.+2.*storm)*sin(a.x*.089-time*7.)*pennant;
  a.x+=smoothstep(130.,330.,-a.y)*sin(a.y*.047-time*2.8)*(.55+storm);
  float level=log2(3200./(size.x*crop.x*pose.z))-.32;
  vec4 base=textureLod(paint,(a+vec2(480,710))/vec2(960,800),level);
  float canvas=base.g;
  vec3 night=mix(vec3(.009,.018,.031),vec3(.24,.38,.46),canvas*canvas);
  night+=vec3(.61,.87,1.)*(.072+canvas*.96)*flash;
  float rim=smoothstep(0.,.8,base.r-base.b);
  vec3 warm=base.rgb*vec3(.9,.745,.55)*(.76+.25*rise)+vec3(.038,.027,.063);
  warm+=vec3(.23,.1,.017)*rim;
  vec3 lit=mix(night,warm,dawn);
  lit+=vec3(1.,.45,.09)*smoothstep(.9,1.,base.r)*(1.-smoothstep(105.,140.,-a.y))*(1.-dawn);
  return vec4(lit,base.a);
}
`;
function shader(type,code){
  const s=gl.createShader(type);
  gl.shaderSource(s,env+code);
  gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
  return s;
}
function program(v,f){
  const p=gl.createProgram();
  gl.attachShader(p,shader(gl.VERTEX_SHADER,v));
  gl.attachShader(p,shader(gl.FRAGMENT_SHADER,'uniform vec2 size;\n'+shading+f));
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const loc=name=>gl.getUniformLocation(p,name);
  ['field','paint','skyArt'].forEach((name,i)=>gl.uniform1i(loc(name),i));
  const names=['lens','pose','weather','light','sun','size','waves','crop'];
  const uniforms=names.map(loc);
  return values=>{
    gl.useProgram(p);
    uniforms.forEach((id,i)=>{
      if(id) (i===4||i===5||i===7?gl.uniform2fv(id,values[i]):gl.uniform4fv(id,values[i]));
    });
  };
}
const quad=`
out vec2 pix;
void main(){
  vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);
  pix=q*vec2(1760.,horizon+120.)-80.;
  gl_Position=project(pix,2000.);
}`;
const sky=program(quad,`
in vec2 pix;
void main(){
  vec2 p=pix;
  float el=max(0.,horizon-p.y);
  float h=el/560.;
  vec2 delta=p-sun;
  float r=length(delta);
  float bolt=length((p-vec2(thunder,horizon-270.))*vec2(.83,1.));
  float pool=exp(-length((p-vec2(780.,horizon-140.))*vec2(.0016,.0034)));
  vec3 haze=vec3(.015,.044,.079)+vec3(.11,.24,.29)*pool;
  vec3 electric=vec3(.53,.8,1.)*flash*(.32+1.2*exp(-bolt*.0032));
  vec3 blue=mix(haze,vec3(.003,.009,.024),smoothstep(.08,1.18,h))+electric;
  vec3 day=mix(vec3(1.14,.56,.26),vec3(1.1,.77,.47),smoothstep(0.,.2,h));
  day=mix(day,vec3(.26,.51,.64),smoothstep(.14,.88,h));
  day=mix(day,vec3(.075,.24,.39),smoothstep(.68,1.3,h));
  day+=vec3(.72,.35,.07)*exp(-r*.0038);
  vec3 col=mix(blue,day,dawn);
  float moon=(1.-dawn)*(1.-smoothstep(62.,64.,r)+exp(-r*.005)*.94);
  col+=moon*vec3(.73,.81,.83);

  // Two wind speeds and a changing perspective near the horizon.
  vec2 uv=vec2((p.x-800.)/(1230.+el*2.6),-log(1.+el*.006)*.49);
  uv.x+=time*.008;
  // Smooth the displacement before it magnifies small steps in cloud density.
  vec2 wind=uv*.89+vec2(.27,-time*.002);
  vec2 tap=vec2(.00064,.00032);
  float curl=.25*(noise(wind+tap)+noise(wind-tap)+noise(wind+vec2(-tap.y,tap.x))+noise(wind+vec2(tap.y,-tap.x)));
  vec2 q=uv+curl*vec2(.177,.13);
  float bulk=noise(q)+.35*noise(q*2.52-vec2(time*.012,.18))-.18;
  float wisps=noise(q*5.5+vec2(time*.006,0.));
  float f=bulk+.16*(wisps-.5);
  float opening=length((p-sun)*vec2(.00116,.002));
  float gap=1.-smoothstep(.12,.87,opening+.19*(bulk-.5));
  float threshold=.34+.13*dawn+gap*(.3+dawn*.34+.11*rise)+pool*.12;
  float bank=f-threshold+.08*smoothstep(.45,1.,h);
  float density=smoothstep(-.105,.115,bank);
  float edge=noise(q+normalize(delta+vec2(.001))*.027);
  float relief=clamp(.56+(edge-bulk)*2.2-.85*bank,0.,1.);
  vec3 cloud=mix(vec3(.006,.014,.031),vec3(.054,.12,.176),relief*relief);
  cloud+=pool*.049+electric*(.11+relief*.66);
  vec3 shade=mix(vec3(.42,.30,.33),vec3(.103,.19,.284),smoothstep(.18,.97,h));
  shade+=vec3(.34,.22,.13)*relief;
  float lining=exp(-abs(bank+.014)*14.)*(.35+relief);
  shade+=vec3(.81,.39,.156)*lining*(.37+exp(-r*.0019));
  cloud=mix(cloud,shade,dawn)+moon*vec3(.32,.45,.5)*relief;
  col=mix(col,cloud,density*smoothstep(1.,50.,el));
  // Low, torn scud drifting in front of the cloud shelf.
  float mist=noise(vec2(p.x*.00098+time*.004,el*.0043)+.12*curl);
  float low=smoothstep(.55,.82,mist+.11*wisps)*exp(-el*.008);
  col=mix(col,mix(vec3(.028,.072,.11)+electric*.3,vec3(.94,.48,.248),dawn),low*.82);
  vec2 ray=delta/max(1.,r);
  float rays=noise(ray*1.61+time*.019)+.4*noise(ray*5.7-time*.011);
  col+=vec3(1.,.69,.31)*rise*(.35+max(0.,rays-.46)*.74)*exp(-r*.005);
  col+=vec3(1.,.86,.54)*rise*(1.-smoothstep(33.,36.,r)+.65*exp(-abs(r-32.)*.054));
  col+=mix(vec3(.054,.121,.15),vec3(.4,.205,.106),dawn)*exp(-el*.019);
  vec3 glare=max(col-.88,0.);
  col=mix(min(col,.88)+glare/(1.+glare*8.),col,dawn);
  if(flash>.015){
    vec4 boltInk=texture(skyArt,(p+vec2(0.,545.-horizon))/vec2(1600.,800.));
    col=mix(col,boltInk.rgb,boltInk.a*min(1.,flash*1.75));
  }
  vec3 fog=mix(vec3(.096,.192,.239)+.45*flash*vec3(.66,.86,1.),vec3(1.1,.606,.298),dawn);
  color=vec4(grade(mix(fog,col,smoothstep(-8.,16.,horizon-p.y))),1.);
}`);

const ship=program(`
out vec2 pix;
void main(){
  vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*vec2(960.,800.)-vec2(480.,710.);
  pix=pose.xy+rot(pose.w)*q*pose.z;
  gl_Position=project(pix,distanceToShip);
}`,`
in vec2 pix;
void main(){
  vec4 c=vessel(pix);
  color=vec4(grade(c.rgb),c.a);
}`);

// A logarithmic grid keeps the nearest waves sharp and covers the horizon.
const cols=142, rows=108;
const indices=[];
for(let j=0;j<rows;j++){
  if(j)indices.push(j*cols);
  for(let i=0;i<cols;i++)indices.push(j*cols+i,(j+1)*cols+i);
  indices.push((j+2)*cols-1);
}
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
const sea=program(`
uniform vec4 waves[6];
out vec3 world;
out vec3 shape;
void main(){
  float u=float(gl_VertexID%${cols})/${cols-1}.;
  float v=float(gl_VertexID/${cols})/${rows}.;
  float d=11.*exp(5.09*v);
  float px=(u-.5)*1740.;
  vec2 xz=vec2((px*d-(pose.x-800.)*distanceToShip)/focus,d-distanceToShip);
  vec2 slope=vec2(0.);
  float y=0.,foam=0.;
  for(int i=0;i<6;i++){
    vec4 w=waves[i];
    float phase=dot(w.xy,xz)+w.w;
    float s=sin(phase);
    y+=w.z*(s+.21*(s*s-.5));
    slope+=w.z*w.xy*cos(phase)*(1.+.42*s);
    foam+=max(0.,s-.53)*(i<2?.89:.49);
  }
  world=vec3(xz.x,y,xz.y);
  shape=vec3(slope,foam);
  gl_Position=project(vec2(800.+px,horizon+(eye-y)*focus/d),d);
}`,`
in vec3 world;
in vec3 shape;
void main(){
  float d=world.z+distanceToShip;
  vec2 p=vec2(800.+(world.x*focus+(pose.x-800.)*distanceToShip)/d,horizon+(eye-world.y)*focus/d);
  vec2 tangent=(p-vec2(800,horizon))/focus;
  vec2 uv=(world.xz+vec2(time*4.,-time*1.45))*vec2(.016,.027);
  vec4 a=texture(field,uv);
  vec4 b=texture(field,uv.yx*2.86+vec2(time*.074,-time*.132));
  vec4 g=texture(field,uv*7.12+vec2(.17,.32)*time);
  vec2 ripples=(a.gb-.5)+.56*(b.bg-.5)+.31*(g.gb-.5);
  vec2 tilt=shape.xy+ripples*(.27+.7*storm);
  vec3 n=normalize(vec3(-tilt.x,1.,-tilt.y));
  vec3 view=normalize(vec3(-tangent.x,tangent.y,-1.));
  vec3 mirror=reflect(-view,n);
  float fresnel=pow(1.-clamp(dot(view,n),0.,1.),3.);
  float shallow=clamp(.38+world.y*.058+shape.x*.39+shape.z*.21,0.,1.);
  float sx=(sun.x-p.x)/focus;
  float shine=exp(-abs(sx)*4.1);
  float spark=length(vec2((mirror.x-(sun.x-800.)/focus)*2.6,mirror.y-(horizon-sun.y)/focus));
  float gleam=exp(-spark*7.)+.65*exp(-spark*2.4);
  float glint=exp(-spark*26.);
  float skyFacing=clamp(mirror.y*1.25,0.,1.);
  vec3 night=mix(vec3(.003,.012,.027),vec3(.025,.139,.176),shallow*shallow);
  night+=vec3(.055,.14,.19)*fresnel*(.45+.73*a.r);
  night+=vec3(.052,.108,.151)*skyFacing;
  float streak=abs((p.x-thunder)/focus-tilt.x*.38);
  night+=vec3(.48,.77,.96)*flash*(.089+.31*fresnel+.2*skyFacing+.89*exp(-streak*9.));
  vec3 top=mix(vec3(.84,.445,.263),vec3(.21,.39,.54),smoothstep(.07,.64,mirror.y));
  vec3 day=mix(vec3(.046,.18,.223),top,.16+.82*fresnel);
  day+=vec3(.66,.362,.096)*shine*(.19+.69*fresnel);
  day+=vec3(1.,.585,.148)*(gleam*.97+glint*4.5)*rise;
  day+=vec3(1.,.92,.67)*rise*2.*glint;
  vec3 col=mix(night,day,dawn);
  if(world.z<0. && world.z> -115. && abs(p.x-pose.x)<550.*pose.z+180.){
    vec2 ref=vec2(p.x,pose.y*2.-p.y);
    ref+=vec2(tilt.x*.42,tilt.y*.8)*min(350.,-world.z*14.);
    vec4 hull=vessel(ref);
    col=mix(col,hull.rgb*.54,hull.a*exp(world.z*.026)*.86);
    float lantern=abs(ref.x-pose.x+254.*pose.z);
    col+=vec3(.86,.38,.067)*exp(-lantern*.052+world.z*.1)*(1.-dawn)*a.r;
  }
  // Trapped air at the crests and turbulent water trailing the stern.
  float trail=max(0.,18.-world.x);
  float wake=exp(-abs(abs(world.z)-trail*.105)/(1.2+trail*.043)-trail*.013);
  wake*=smoothstep(-2.,2.,18.-world.x);
  float churn=.51*a.r+.32*b.r+.26*g.r;
  float white=smoothstep(.69,.98,shape.z*.78+churn-.22)*storm;
  white+=wake*smoothstep(.28,.76,churn);
  vec3 spindrift=mix(vec3(.24,.422,.51)+vec3(.58,.8,.92)*flash,vec3(1.,.856,.593),dawn);
  col=mix(col,spindrift,clamp(white,0.,1.));
  float haze=1.-exp(-max(0.,world.z-30.)*.0038);
  vec3 fog=mix(vec3(.096,.192,.239)+.45*flash*vec3(.66,.86,1.),vec3(1.1,.606,.298),dawn);
  col=mix(col,fog,haze*mix(.86,1.,smoothstep(650.,1550.,d)));
  color=vec4(grade(col),1.);
}`);

const inkSky=art(1200,600);
inkSky.scale(.75,.75);
texture(2,inkSky.canvas);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
const bolts=strikes.map(([,x])=>{
  const core=new Path2D(),forks=new Path2D();
  function split(p,x,y,u,v,depth){
    if(depth===0){p.lineTo(u,v);return}
    const dx=u-x,dy=v-y,k=(random()-.5)*.52;
    const a=(x+u)/2+dy*k,b=(y+v)/2-dx*k;
    split(p,x,y,a,b,depth-1);
    split(p,a,b,u,v,depth-1);
  }
  let u=x+random()*185-90,v=-40;
  core.moveTo(u,v);
  for(let i=0;i<10;i++){
    const a=x+random()*139-70,b=v+61;
    split(core,u,v,a,b,4);
    forks.moveTo(u,v);
    const dir=(random()<.5?-1:1);
    split(forks,u,v,u+dir*(75+random()*165),v+random()*196,6);
    u=a;v=b;
  }
  return [core,forks];
});
let lastBolt=-1;
function lightning(bolt){
  if(bolt===lastBolt)return;
  lastBolt=bolt;
  const c=inkSky;
  c.clearRect(0,0,1600,800);
  c.lineJoin='round';
  c.shadowColor='#9be5ff';c.shadowBlur=32;
  c.strokeStyle='#91dcff99'; c.lineWidth=10;c.stroke(bolts[bolt][0]);
  c.shadowBlur=8;c.lineWidth=1.4;c.strokeStyle='#d3f6ffbd';c.stroke(bolts[bolt][1]);
  c.lineWidth=3.6;c.strokeStyle='white';c.stroke(bolts[bolt][0]);
  gl.activeTexture(gl.TEXTURE2);
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c.canvas);
}
// A gull is a mirrored pair of curved, tapering wings.
const gulls=program(`
out vec2 wing;
out float beat,opacity;
void main(){
  float i=float(gl_InstanceID),s=mod(time,21.)-2.,k=mod(i,5.);
  float x=1690.+71.*i-s*(92.+6.*sin(i*7.))+sin(1.3*s+i)*14.;
  float y=horizon-315.+55.*sin(i*2.19)+k*18.+34.*sin(.69*s+i*.64)-s*4.8;
  float z=sin(i*7.);
  float span=(i==4.||i==6.?29.:9.+9.*z*z)*(1.-.27*smoothstep(40.,49.,time));
  beat=sin(s*(4.3+.4*k)+i*11.)*(.5+.5*sin(s*1.6+i))-.22;
  opacity=min(.92,.48+span*.017);
  wing=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*1.16;
  vec2 p=vec2(x,y)+rot(.26*sin(s*1.2+i))*wing*span;
  gl_Position=project(p,500.);
}`,`
in vec2 wing;
in float beat,opacity;
void main(){
  float u=abs(wing.x),v=1.-u;
  float arc=.1*v*v+2.*u*v*(-.32+.55*beat)+u*u*.82*beat;
  float d=abs(wing.y-arc)-(.068+.053*u)*v;
  float aa=max(.012,fwidth(d)*.55);
  float mask=(1.-smoothstep(-aa,aa,d))*clamp(v/aa,0.,1.);
  color=vec4(grade(vec3(.188,.118,.153)),opacity*mask);
}`);

// Each instance is a tapered rain streak or a drop with a diffuse halo.
const sprayCount=680;
const motes=program(`
layout(location=0) in vec4 rect;
layout(location=1) in vec4 tint;
out vec2 xy;
out vec4 rgba;
void main(){
  xy=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
  vec2 offset=xy*rect.zw;
  if(rect.w>rect.z*2.)offset.x-=offset.y*(.37+storm*.33);
  int i=gl_InstanceID-${lamps.length*2};
  float depth=i<0?distanceToShip-.15:i<${sprayCount}?distanceToShip-4.:5.;
  gl_Position=project(rect.xy+offset,depth);
  rgba=tint;
}`,`
in vec2 xy;
in vec4 rgba;
void main(){
  float r2=dot(xy,xy);
  float k=max(0.,1.-r2);
  float intensity=rgba.a<0.?k*k*.38+exp(-r2*33.):k;
  color=vec4(rgba.rgb*fade,abs(rgba.a)*intensity);
}`);
const sprites=gl.createVertexArray();
gl.bindVertexArray(sprites);
const stream=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,stream);
for(let i=0;i<2;i++){
  gl.enableVertexAttribArray(i);
  gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,16*i);
  gl.vertexAttribDivisor(i,1);
}
gl.bindVertexArray(null);
const stars=Array.from({length:3200},()=>[random(),random(),random(),random()]);
const dots=new Float32Array(stars.length*8);
let count;
function dot(x,y,w,h,r,g,b,a){
  dots[count++]=x;dots[count++]=y;dots[count++]=w;dots[count++]=h;
  dots[count++]=r;dots[count++]=g;dots[count++]=b;dots[count++]=a;
}
function particles(frame){
  const [[f,d,eye,horizon],[x,y,scale,angle],[t,storm],[dawn,,flash]]=frame;
  count=0;
  const pitch=sin(angle), ca=cos(angle);
  for(const [u,v] of lamps){
    const px=x+(u*ca-v*pitch)*scale, py=y+(u*pitch+v*ca)*scale;
    const a=(.78+.15*sin(8*t+u))*(1-.92*dawn);
    const w=scale*(u===-288?61:38);
    dot(px,py,w,w,1,.42,.077,-a*.78);
    dot(px,py,w*.22,w*.22,1,.85,.45,-a);
  }
  const impact=smooth(-.28,.24,angle);
  for(let i=0;i<sprayCount;i++){
    const [u,v,q,s]=stars[2250+i];
    const life=(t*(.78+.62*v)+q)%1;
    const bow=i<450;
    const bx=bow?17.3+u*3.8:-18-u*18;
    const px=x+bx*f/d, py=horizon+(eye-heightAt(bx,0))*f/d;
    const size=(.65+v*1.85)*(.53+scale);
    const force=(.13+storm*(.76+impact*1.18))*(bow?1:.55);
    const fly=life*(1-life);
    const h=(13+169*s*s)*force*fly*scale*2.1;
    const wind=life*scale*(bow?(u-.48)*172-97*life:-u*150);
    const alpha=(1-life)*(.078+.36*storm)*(.68+flash)*(.42+.72*impact);
    dot(px+wind,py-h+life*6,size,size*(1+v),.56+dawn*.42,.78,.88-dawn*.32,alpha);
  }
  const rain=(1-dawn)*smooth(.02,.25,progress);
  const wet=storm*.67+.33;
  for(let i=0;i<2250*rain*wet;i++){
    const [u,v,q,s]=stars[i], z=.22+q*q;
    const speed=z*(1110+s*490);
    const px=((u*1790-t*speed*.64)%1790+1790)%1790-95;
    const py=(v*990+t*speed)%990-95;
    dot(px,py,z*.91+.43,6+z*29*wet,.54,.75,.94,(.057+flash*.12+.078*q)*rain*wet);
  }
  const gold=dawn;
  if(gold>0)for(let i=0;i<160;i++){
    const [u,v,q,s]=stars[2930+i];
    const z=.19+q*q;
    const px=((u*1760-24*z*t)%1760+1760)%1760-70+sin(t*.71+q*47)*z*42;
    const life=(v+t*(.053+.11*z))%1;
    const py=760-life*770+21*sin(t*.61+s*21);
    const pulse=sin(life*PI)**2*(.65+.35*sin(t*2.3+u*26));
    const w=(4+12*s)*z;
    dot(px,py,w,w,1,.78,.33,-gold*pulse*.98);
  }
  gl.bindVertexArray(sprites);
  gl.bindBuffer(gl.ARRAY_BUFFER,stream);
  gl.bufferData(gl.ARRAY_BUFFER,dots.subarray(0,count),gl.STREAM_DRAW);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
  motes(frame);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count/8);
  gl.bindVertexArray(null);
}

// The camera, the hull and the bow spray sample the same six waves as the grid.
const swells=[
  [.071,.058,6.8,1.23,1.5],[-.048,.137,2.65,1.62,3.9],
  [.145,-.18,1.54,2.06,4.3],[.28,.33,.81,2.74,.9],
  [-.39,.62,.41,3.64,2.8],[.69,.85,.21,4.5,0]
];
const waves=new Float32Array(24);
function heightAt(x,z){
  let y=0;
  for(let i=0;i<24;i+=4){
    const a=sin(waves[i]*x+waves[i+1]*z+waves[i+3]);
    y+=waves[i+2]*(a+.21*(a*a-.5));
  }
  return y;
}
function shot(t){
  const p=progress, portrait=innerWidth<innerHeight;
  const dawn=smooth(.59,.94,p),rise=smooth(.66,.94,p);
  const approach=smooth(0,.52,p),wide=smooth(.55,1,p);
  const storm=(.23+.77*approach)*(1-smooth(.52,.9,p));
  swells.forEach(([x,z,h,speed,phase],i)=>{
    waves.set([x,z,h*(.058+.942*storm),speed*t+phase],4*i);
  });
  const back=heightAt(-14,0),front=heightAt(14,0);
  const lift=(back+front+heightAt(0,0)*2)*.25;
  const angle=Math.atan((back-front)/29)+storm*.038*sin(2.77*t);
  const f=1100,d=(portrait?210:118)-approach*(portrait?29:22)+wide*32;
  const eye=14+storm*1.34*sin(t*1.56)+lift*.22;
  const horizon=(portrait?294:474)+29*approach-33*dawn+storm*10*sin(1.13*t)+lift*4;
  const x=portrait?790+31*sin(p*5):1075+90*sin(p*5)+sin(t*.73)*storm*29;
  const y=horizon+(eye-lift)*f/d;
  const roll=storm*(.029*sin(t*1.17)+.019*sin(t*1.73)+.003*sin(7*t));
  let flash=0,bolt=0;
  strikes.forEach(([start,px,power],i)=>{
    const a=t%24-start;
    if(a<-.16||a>.86)return;
    const pulse=a<0?.17*smooth(-.16,0,a):exp(-a*8.3)+.41*exp(-(((a-.207)*17)**2));
    flash=pulse*power;bolt=i;
  });
  flash*=reduced?0:storm*.69;
  if(flash>.015)lightning(bolt);
  const aspect=innerWidth/innerHeight;
  return [[f,d,eye,horizon],[x,y,f/d/14,angle],[t,storm,roll,1],
    [dawn,rise,flash,strikes[bolt][1]],[(portrait?728:940)+p*(portrait?187:318),horizon-(portrait?238:297)+157*p],
    [screenCanvas.width,screenCanvas.height],waves,[Math.max(1,2/aspect),Math.max(1,aspect/2)]];
}

function renderAt(seconds){
  const frame=shot(seconds);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  sea(frame);
  gl.drawElements(gl.TRIANGLE_STRIP,indices.length,gl.UNSIGNED_SHORT,0);
  sky(frame);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.enable(gl.BLEND);
  gl.depthMask(false);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  if(progress>.75){
    gulls(frame);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,12);
  }
  ship(frame);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  particles(frame);
  gl.depthMask(true);
}
function resize(){
  const ratio=Math.min(devicePixelRatio,2560/innerWidth,1920/innerHeight);
  screenCanvas.width=innerWidth*ratio;
  screenCanvas.height=innerHeight*ratio;
  gl.viewport(0,0,screenCanvas.width,screenCanvas.height);
  read();
  if(reduced)renderAt(12*progress);
}
addEventListener('resize',resize);
resize();
if(reduced) addEventListener('scroll',()=>renderAt(12*progress));
else requestAnimationFrame(function play(time){
  renderAt(time*.00066+progress*10);
  requestAnimationFrame(play);
});
}
