const afterglow=require('../work05/score.js');
const [l,r]=afterglow();
const interleaved=new Float32Array(l.length*2);
for(let i=0;i<l.length;i++){
  interleaved[2*i]=l[i];
  interleaved[2*i+1]=r[i];
}
process.stdout.write(Buffer.from(interleaved.buffer));
