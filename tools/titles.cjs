const path=require('node:path');
const {launch,dir}=require('./browser.cjs');
const labels=[
  ['After the Storm','Scroll from moonlight to sunrise'],
  ['Flux','Pull a current of 128,000 particles into orbit'],
  ['Type Press','Bend a word across a moving poster'],
  ['Bunny Dash','Jump the hedgehogs and catch the carrots'],
  ['Resonance','Watch the bass and treble shape a ring of light'],
  ['Alloy','Turn and move three polished sculptures'],
  ['Chronoflora','Watch a flower tell time across cities'],
  ['Lueur','Explore three scents in changing light']
];
(async()=>{
  const browser=await launch();
  try{
    const page=await browser.newPage({viewport:{width:1920,height:1080}});
    await page.goto('file://'+path.resolve('index.html'));
    await page.evaluate(()=>{
      const star=document.querySelector('.star');
      document.querySelector('main').hidden=true;
      document.querySelector('header').style.display='none';
      const bar=document.createElement('article');
      bar.innerHTML='<div><strong></strong><b></b><span></span></div>';
      bar.firstElementChild.prepend(star.cloneNode(true));
      document.body.append(bar);
    });
    await page.addStyleTag({content:`
      body{padding:0}
      article>div{height:144px;display:flex;align-items:center;padding:0 76px;gap:30px;}
      article>div .star{animation:none;width:53px;margin:0}
      strong{font:500 23px Mono;letter-spacing:-.04em}
      b{font:600 53px DM;letter-spacing:-.056em}
      article span{margin-left:auto;font:450 33px DM;letter-spacing:-.026em}
    `});
    for(const [i,[title,copy]] of labels.entries()){
      await page.evaluate(([i,title,copy])=>{
        document.querySelector("article>div").style.height=[2,5,6,7].includes(i+1)?"190px":"144px";
        document.querySelector('article strong').textContent='0'+(i+1)+' / 08';
        document.querySelector('article b').textContent=title;
        document.querySelector('article span').textContent=copy;
      },[i,title,copy]);
      await page.locator('article').screenshot({path:path.join(dir,'film',`caption${i+1}.png`)});
    }
    await page.evaluate(()=>{
      const title=document.querySelector('h1');
      const logo=document.querySelector('.brand');
      document.body.append(title,logo);
      document.querySelector('article').remove();
    });
    await page.addStyleTag({content:`
      body{height:100vh;display:grid;justify-items:center;align-content:center;gap:68px}
      h1{font-size:190px;margin:0}.star{animation:none}
      .brand{font-size:46px}
    `});
    await page.screenshot({path:path.join(dir,'film','closing.png')});
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
