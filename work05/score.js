// Afterglow, 120 BPM. One minute in thirty bars. All sounds start as oscillators or filtered noise.
function afterglow(rate=44100){
  const {sin,exp,PI,round,tanh}=Math;
  const hz=n=>440*2**((n-69)/12),tau=PI*2;
  const length=rate*60;
  const channels=[new Float32Array(length),new Float32Array(length)];
  const bus=[new Float32Array(length),new Float32Array(length)];
  let seed=91621;
  function noise(){seed=Math.imul(1664525,seed)+1013904223|0;return seed/2147483648}
  function sound(seconds,fn){
    const buffer=new Float32Array(round(seconds*rate));
    for(let i=0;i<buffer.length;i++)buffer[i]=fn(i/rate,seconds-i/rate);
    return buffer;
  }
  function hit(beat,wave,level=1,pan=0,out=channels){
    const start=round(beat*rate/2);
    for(let k=0;k<2;k++){
      const dest=out[k],gain=level*(1+(k?1:-1)*pan);
      const end=Math.min(length-start,wave.length);
      for(let i=0;i<end;i++)dest[start+i]+=gain*wave[i];
    }
  }
  const kick=sound(.49,t=>sin(tau*(49*t+2.84*(1-exp(-43*t))))*exp(-11*t)+noise()*.26*exp(-430*t));
  let prior=0,band=0;
  const clap=sound(.28,t=>{
    const n=noise();
    band=.65*band+.35*(n-prior);prior=n;
    return (band*1.9+.18*sin(tau*186*t))*(exp(-20*t)+.4*exp(-90*Math.abs(t-.019)));
  });
  const hat=sound(.24,t=>{
    const n=noise(),v=n-prior;prior=n;
    return v*exp(-34*t);
  });
  const cache=new Map();
  function tone(kind,n){
    const key=kind+n;
    if(!cache.has(key)){
      const f=hz(n)*tau;
      let wave;
      if(kind==='key')wave=sound(1.52,(t,tail)=>{
        const x=f*t;
        return (sin(x+.74*exp(-12*t)*sin(2.003*x))+.17*sin(x*2)+.14*sin(3.01*x)*exp(-6*t))
          *(1-exp(-390*t))*exp(-3.75*t)*Math.min(1,tail*14);
      });
      if(kind==='bass')wave=sound(.34,(t,tail)=>{
        const x=f*t;
        return tanh(1.6*sin(x)+.4*sin(2*x)+.14*sin(3*x))*(1-exp(-100*t))*exp(-4*t)*Math.min(1,tail*32);
      });
      if(kind==='pad')wave=sound(2.54,(t,tail)=>{
        const x=f*t;
        return (sin(x)+.62*sin(x*.996)+.22*sin(2.005*x))*(1-exp(-5*t))*Math.min(1,tail*1.8);
      });
      cache.set(key,wave);
    }
    return cache.get(key);
  }
  const progression=[
    [29,53,57,60,64,67], [33,52,55,59,60,64],
    [26,50,53,57,60,64], [31,50,55,57,59,62]
  ];
  const phrase=[3,5,4,2,1,3,2,4, 5,4,3,1,2,4,1,3];
  for(let bar=0;bar<30;bar++){
    const chord=progression[bar%4],beat=bar*4;
    const breakbeat=bar===0||bar===14||bar===15||bar===29;
    for(let i=1;i<6;i++){
      hit(beat+i*.023,tone('pad',chord[i]),.034,(i-3)*.31,bus);
      hit(beat+.015*i,tone('key',chord[i]),.052,(i-3)*.28,bus);
    }
    for(let step=0;step<8;step++){
      const b=beat+step*.5+(step%2?.018:0);
      if(!breakbeat){
        if(step%2===0)hit(b,kick,.74);
        if(step%4===2)hit(b,clap,.47);
        hit(b,hat,step%2?.108:.035,sin(b)*.37);
        if(bar>=4&&bar<28)hit(b+.245,hat,.029,step%2?-.55:.55);
        if([0,3,5,7].includes(step)){
          hit(b+.022,tone('bass',chord[0]+(step===7?12:0)),step===0?.32:.28);
        }
      }
      if(bar===29&&step>0)break;
      if(step%3===0||step===5||bar>=8&&bar<26&&step===1){
        const n=chord[phrase[step+bar%2*8]]+(step%3===0?12:0);
        hit(b,tone('key',n),step%3===0?.143:.105,.39*sin(b*2),bus);
      }
    }
  }
  // Cross-channel dotted eighth repeats, with a gentler tail on each return.
  const delay=round(rate*.375);
  for(let i=0;i<length;i++){
    const sec=i/rate, duck=1-.38*exp(-12*(sec%.5));
    const envelope=Math.min(1,sec*8,(60-sec)*.69);
    for(let k=0;k<2;k++){
      if(i>=delay)bus[k][i]+=.32*bus[1-k][i-delay];
      channels[k][i]=.96*envelope*tanh((channels[k][i]+bus[k][i]*duck)*1.26);
    }
  }
  return channels;
}
if(typeof module!=='undefined')module.exports=afterglow;
