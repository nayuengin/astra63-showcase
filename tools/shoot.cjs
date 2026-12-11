const { launch, dir } = require('./browser.cjs');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const base = process.env.BASE || 'http://127.0.0.1:4173/';
async function shoot(browser, id, mobile, review) {
  const page = await browser.newPage({ viewport: mobile ? {width:390,height:844} : {width:1440,height:900}, hasTouch:mobile, isMobile:mobile });
  const errors = [];
  page.on('pageerror', error=>{errors.push(error.message);console.error(error.stack)});
  page.on('console', m=>{ if (m.type()==='error') errors.push(m.text()) });
  page.on('response', r=>{ if(r.status()>=400) errors.push(r.status()+' '+r.url()) });
  if(id===4){await page.clock.install({time:100000}); await page.clock.pauseAt(101000)}
  const target = (id ? 'work'+String(id).padStart(2,'0')+'/' : '')+'index.html';
  await page.goto(process.env.FILE ? pathToFileURL(path.resolve(target)).href : base+target);
  await page.evaluate(()=>document.fonts.ready);
  if(id===4)await page.clock.runFor(32);
  const name = id+(mobile?'m':'d');
  async function snap(suffix='') {
    await page.waitForTimeout(500);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow');
    await page.screenshot({path:path.join(dir,name+suffix+'.jpg'),quality:92});
  }
  await snap();
  if (review) await review(page,mobile,snap);
  await page.close();
  console.log(name, 'errors', errors.length, ...errors);
  assert.deepEqual(errors,[]);
}
(async()=>{
  const browser = await launch();
  try {
    for(const id of process.argv.slice(2).map(Number)){
      for(const mobile of [false,true]) await shoot(browser,id,mobile,checks[id]);
    }
  } finally { await browser.close() }
})().catch(e=>{console.error(e); process.exitCode=1});
const checks = {
  async 0(page,mobile,snap){
    assert.deepEqual(await page.locator('.work').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),Array.from({length:8},(_,i)=>'work0'+(i+1)+'/index.html'));
    assert.ok(await page.evaluate(()=>[...document.images].every(i=>i.naturalWidth>0)));
    await page.getByRole('button',{name:'List'}).click();
    await snap('-list');
    await page.getByRole('button',{name:'Grid'}).click();
    await page.getByRole('button',{name:'Play reel'}).click();
    await page.waitForFunction(()=>document.querySelector('video').currentTime>.15);
    assert.ok(await page.evaluate(()=>{
      const v=document.querySelector('video');
      return v.muted&&v.videoWidth===1920&&v.videoHeight===1080&&Math.abs(v.duration-60)<.05;
    }));
    await snap('-reel');
    await page.getByRole('button',{name:'Close'}).click();
    await page.waitForFunction(()=>document.querySelector('video').paused);
  },

  async 8(page,mobile,snap){
    await page.getByLabel('Next fragrance').click();
    await page.waitForTimeout(500);
    assert.match(await page.locator('#name').textContent(),/Rose/);
    await snap('-rose');
    await page.getByText('Discover the scent',{exact:false}).click();
    await page.waitForTimeout(1100);
    await snap('-notes');
    await page.locator('#collection a').last().click();
    await page.waitForTimeout(1200);
    assert.match(await page.locator('#name').textContent(),/Sauvage/);
    await snap('-tea');
  },

  async 7(page,mobile,snap){
    await page.locator('select').selectOption('Asia/Kolkata');
    await page.getByLabel('Iris').click();
    await snap('-city');
    assert.ok(await page.evaluate(()=>{
      const val=document.querySelector('time').textContent;
      const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',timeStyle:'medium'});
      return [0,1,2].some(i=>val===fmt.format(new Date(Date.now()-i*1000)));
    }));
  },

  async 6(page,mobile,snap){
    const x=mobile?160:680,y=mobile?370:460;
    const gesture=async()=>{
      if(mobile){
        const session=await page.context().newCDPSession(page);
        for(const [type,touchPoints] of [['touchStart',[{x,y}]],['touchMove',[{x:x+85,y:y-60}]],['touchEnd',[]]]){
          await session.send('Input.dispatchTouchEvent',{type,touchPoints});
        }
        await session.detach();
      }else{
        await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+160,y-86,{steps:3});await page.mouse.up();
      }
    };
    await gesture();
    await page.getByText('Move',{exact:true}).click();
    await gesture();
    await snap('-move');
    await page.getByLabel('Reset view').click();
    await page.getByLabel('Next object').click();
    assert.equal(await page.locator('h2').innerText(),'Cinquefoil');
    await snap('-next');
    await page.getByLabel('Next object').click();
    await snap('-last');
  },

  async 5(page,mobile,snap){
    assert.ok(await page.evaluate(()=>!audio&&!sound));
    await page.getByRole('button',{name:mobile?'Sound on':'Play muted'}).click();
    await page.waitForFunction(()=>!!source);
    assert.equal(await page.evaluate(()=>gain.gain.value>0),mobile);
    await page.waitForFunction(()=>band(1,5)>0&&band(60,225)>0);
    await page.locator('input').fill('23.5');
    await snap('-live');
    await page.getByRole('button',{name:'Pause'}).click();
    await page.waitForFunction(()=>audio.state==='suspended');
    await page.locator('#voice').click();
    await page.locator('#play').click();
    await page.waitForFunction(()=>audio.state==='running');
    assert.equal(await page.evaluate(()=>sound),!mobile);
  },

  async 4(page,mobile,snap){
    const pass=async ms=>{while(ms>0){await page.clock.fastForward(Math.min(70,ms));ms-=70}};
    const hit=()=>mobile?page.touchscreen.tap(200,400):page.keyboard.press('Space');
    await hit();
    await pass(mobile?940:1130);
    await hit();
    await pass(390);
    assert.ok(Number(await page.locator('#score').textContent())>40);
    await snap('-jump');
    await pass(2300);
    assert.ok(await page.locator('#action').isVisible());
    await snap('-end');
    await hit();
    assert.equal(await page.locator('#score').textContent(),'0000');
    assert.ok(Number(await page.locator('#best').textContent())>40);
  },

  async 3(page,mobile,snap){
    await page.getByLabel('Pause motion').click();
    await page.getByLabel('Text',{exact:true}).fill('Motion');
    await page.getByRole('button',{name:'Acid'}).click();
    await page.locator('#bend').fill('96');
    assert.match(await page.locator('canvas').getAttribute('aria-label'),/MOTION/);
    await snap('-edit');
  },

  async 2(page,mobile,snap){
    await page.mouse.move(mobile?175:650,mobile?340:440);
    await page.mouse.down();
    await page.mouse.move(mobile?220:940,400,{steps:4});
    await page.mouse.up();
    for(const [i,shape] of ['Orbit','Helix'].entries()){
      await page.getByRole('button',{name:shape}).click();
      await page.waitForTimeout(600);
      assert.equal(await page.locator('h1').innerText(),shape);
      await snap('-'+i);
    }
    await page.getByLabel('Pause motion').click();
    assert.ok(await page.getByLabel('Play motion').isVisible());
  },

  async 1(page,mobile,snap){
    for(const x of [.35,.66,1]){
      await page.evaluate(x=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*x),x);
      await snap('-'+Math.round(100*x));
    }
    assert.match(await page.locator('h1').innerText(),/Home/);
  }
};
