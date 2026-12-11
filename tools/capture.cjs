// Run against a local static server. Step animation callbacks with the camera
// shutter so a slow software renderer cannot skip parts of a gesture.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {launch,dir}=require('./browser.cjs');
const base=process.env.BASE || 'http://127.0.0.1:4173/';
const smooth=p=>p<=0?0:p>=1?1:p*p*(3-2*p);
const output=path.join(dir,'film');
fs.mkdirSync(output,{recursive:true});

async function shoot(browser,id){
  const fps=24;
  const frames=fps*(id===0?2:7);
  const page=await browser.newPage({viewport:{width:1920,height:1080}});
  const failures=[];
  page.on('pageerror',e=>failures.push(e.message));
  page.on('console',m=>{if(m.type()==='error')failures.push(m.text())});
  const cdp=await page.context().newCDPSession(page);
  await page.addInitScript(()=>{
    let pending=[];
    window.requestAnimationFrame=fn=>pending.push(fn);
    window.exposeFrame=now=>{
      const callbacks=pending;
      pending=[];
      for(const fn of callbacks)fn(now);
    };
  });
  await page.goto(base+(id?'work0'+id+'/':''));
  await page.evaluate(()=>document.fonts.ready);
  await page.evaluate(()=>window.exposeFrame(0));
  const click=async selector=>{
    const box=await page.locator(selector).boundingBox();
    assert.ok(box,selector);
    await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
  };
  const scroll=progress=>page.evaluate(p=>{
    scrollTo({top:p*(document.documentElement.scrollHeight-innerHeight),behavior:'instant'});
    dispatchEvent(new Event('scroll'));
  },progress);
  const drag=async(x,y,down,up)=>{
    await page.mouse.move(x,y);
    if(down)await page.mouse.down();
    if(up)await page.mouse.up();
  };
  const start=Date.now();
  for(let i=0;i<frames;i++){
    const t=i/fps;
    switch(id){
      case 0:
        if(i===fps)await page.locator('.work').first().hover({force:true});
        break;
      case 1:
        await scroll(smooth((t-.63)/5.66));
        break;
      case 2:
        if(i<2.5*fps)await drag(470+396*t,540+220*Math.sin(2.1*t),i===1,i===2.5*fps-1);
        if(i===2.5*fps)await click('button[aria-label="Orbit"]');
        if(i===4.75*fps)await click('button[aria-label="Helix"]');
        break;
      case 3:
        if(i===2*fps)await click('button[aria-label="Acid"]');
        if(i===2*fps+2)await page.locator('#word').fill('Wave');
        if(t>=2.5&&t<4.5)await page.mouse.move(250+690*(t-2.5),490);
        if(i===4.5*fps)await click('button[aria-label="Lilac"]');
        if(i===4.5*fps+2)await page.locator('#word').fill('Play');
        if(i===6*fps)await click('button[aria-label="Vermilion"]');
        break;
      case 4:
        if(i===1.5*fps)await page.keyboard.press('Space');
        if(t>1.5&&await page.evaluate(()=>height===0&&obstacles.some(o=>o.x>hero&&o.x-hero<(110+distance*.012)*.39))){
          await page.keyboard.press('Space');
        }
        break;
      case 5:
        if(i===0){
          await click('#play');
          await page.waitForFunction(()=>!!source,null,{polling:50});
        }
        // The Web Audio clock keeps running between frames. Re-cue the same
        // part of the original master for the analyser, leaving the output muted.
        await page.evaluate(t=>{
          const slider=document.querySelector('input');
          slider.value=30+t;
          slider.dispatchEvent(new Event('input'));
        },t);
        await page.waitForTimeout(42);
        break;
      case 6:
        if(t<2.5)await drag(640+580*smooth(t/2.45),480+155*Math.sin(t*1.65),i===0,i===2.5*fps-1);
        if(i===2.5*fps)await click('[data-mode="move"]');
        if(t>=2.75&&t<4.25)await drag(902+188*Math.sin((t-2.75)*2.3),492+46*Math.sin(t*4),i===2.75*fps,i===4.25*fps-1);
        if(i===4.25*fps)await click('button[aria-label="Next object"]');
        if(t>=4.5)await drag(800+540*smooth((t-4.5)/2.45),475+122*Math.cos(t*1.6),i===4.5*fps,i===frames-1);
        break;
      case 7:
        await page.clock.setFixedTime(new Date(Date.UTC(2026,11,12,1,8,19)+t*1900));
        if(i===fps*2)await click('button[aria-label="Iris"]');
        if(i===fps*2.5)await page.locator('select').selectOption('Europe/Paris');
        if(i===fps*4.5)await click('button[aria-label="Poppy"]');
        if(i===fps*5)await page.locator('select').selectOption('America/New_York');
        break;
      case 8:
        if(i===fps*1.75||i===fps*3)await click('[aria-label="Next fragrance"]');
        if(i===fps*4)await click('[aria-label="Next fragrance"]');
        if(t>=4.5)await scroll(smooth((t-4.5)/2.35));
        break;
    }
    await page.evaluate(t=>window.exposeFrame(t),1000*(t+.042));
    const image=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:94,optimizeForSpeed:true});
    fs.writeFileSync(path.join(output,id+'-'+String(i).padStart(3,'0')+'.jpg'),Buffer.from(image.data,'base64'));
    if(i%fps===0)console.log(id,i,Math.round((Date.now()-start)/1000)+'s');
    assert.deepEqual(failures,[]);
  }
  if(id===4)assert.ok(await page.evaluate(()=>state==='run'&&bonus>=75));
  if(id===5)assert.ok(await page.evaluate(()=>!sound&&band(1,5)>0));
  await page.close();
  console.log('Captured',id,frames,'frames');
}
(async()=>{
  const browser=await launch();
  try{
    for(const id of process.argv.slice(2).map(Number))await shoot(browser,id);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
