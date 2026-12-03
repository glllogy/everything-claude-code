const { chromium } = require('playwright');
const fs=require('fs'); const path=require('path'); const {execSync}=require('child_process');
const OUT=process.argv[2]; const ONLY=process.argv[3];
const U='http://23.189.104.86/';
async function record(p, name, fn){
  const dir=`${OUT}/raw_${name}`; fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
  const cdp=await p.context().newCDPSession(p);
  const frames=[];
  cdp.on('Page.screencastFrame', async e=>{ frames.push({t:e.metadata.timestamp,d:e.data}); cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{}); });
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:1920,maxHeight:1080,everyNthFrame:1});
  const t0=Date.now()/1000;
  await fn();
  await cdp.send('Page.stopScreencast');
  const t1=Date.now()/1000;
  // resample to 30fps
  frames.sort((a,b)=>a.t-b.t);
  const start=frames[0].t, end=Math.max(frames[frames.length-1].t, start+(t1-t0)-0.2);
  let j=0,n=0;
  for(let t=start;t<end;t+=1/30){ while(j+1<frames.length && frames[j+1].t<=t) j++; fs.writeFileSync(`${dir}/${String(n++).padStart(5,'0')}.jpg`, Buffer.from(frames[j].d,'base64')); }
  execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${dir}/%05d.jpg -c:v libx264 -crf 14 -pix_fmt yuv420p ${OUT}/${name}.mp4`);
  fs.rmSync(dir,{recursive:true,force:true});
  console.log(name, frames.length,'src frames ->', n, 'out', (n/30).toFixed(1)+'s');
}
const w=ms=>new Promise(r=>setTimeout(r,ms));
async function smooth(p, to, ms){ const from=await p.evaluate(()=>scrollY); const steps=Math.round(ms/16); for(let i=1;i<=steps;i++){ const k=i/steps; const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; await p.evaluate(y=>scrollTo(0,y), from+(to-from)*e); await w(16);} }
(async()=>{
  const b=await chromium.launch({args:['--force-device-scale-factor=1']});
  const ctx=await b.newContext({viewport:{width:1920,height:1080}});
  const p=await ctx.newPage();
  const go=async (u)=>{ await p.goto(U+u,{waitUntil:'networkidle'}); await w(2500); };
  const jobs={
    hero: async()=>{ await go(''); await record(p,'hero',async()=>{ await w(6000); }); },
    threat: async()=>{ await go(''); const y=await p.evaluate(()=>document.querySelector('#threat').getBoundingClientRect().top+scrollY-60); await smooth(p,y-700,10); await w(500);
      await record(p,'threat',async()=>{ await smooth(p,y+250,1800); await w(4500); }); },
    field: async()=>{ await go(''); const y=await p.evaluate(()=>document.querySelector('#field').getBoundingClientRect().top+scrollY-80); await smooth(p,y,10); await w(800);
      await record(p,'field',async()=>{ await w(5000); }); },
    command: async()=>{ await go('command'); await record(p,'command',async()=>{ await w(7000); }); },
    terminal: async()=>{ await go('terminal'); await record(p,'terminal',async()=>{ await w(500); for(const c of ['scan','freeze GLC-08','decrypt 01']){ await p.keyboard.type(c,{delay:90}); await w(250); await p.keyboard.press('Enter'); await w(1600);} }); },
    layers: async()=>{ await go('protocol'); await record(p,'layers',async()=>{ await w(800); await smooth(p,1400,3500); await w(1000); }); },
    archive: async()=>{ await go('files'); await record(p,'archive',async()=>{ await w(600); await smooth(p,900,2200); await w(2500); }); },
    clearance: async()=>{ await go('clearance'); const inp=p.locator('input').first(); const y=await inp.evaluate(e=>e.getBoundingClientRect().top+scrollY); await smooth(p,y-300,10); await w(500);
      await record(p,'clearance',async()=>{ await w(400); await inp.click(); await inp.type('Frostlzero',{delay:110}); await w(300); await p.keyboard.press('Enter'); await w(800); await p.locator('button:has-text("Issue")').first().click().catch(()=>{}); await w(3500); }); },
    deepfreeze: async()=>{ await go('deep-freeze'); await record(p,'deepfreeze',async()=>{ await w(3000); await smooth(p,800,2000); await w(1500); }); },
    rehearse: async()=>{ await go('deep-freeze'); await record(p,'rehearse',async()=>{ await w(800); await p.getByText('Rehearse Absolute Zero').first().click(); await w(7000); }); },
    final: async()=>{ await go(''); const y=await p.evaluate(()=>document.body.scrollHeight); await smooth(p,y-2400,10); await w(800); await record(p,'final',async()=>{ await smooth(p,y-1900,1500); await w(3000); }); },
  };
  for(const [k,f] of Object.entries(jobs)){ if(ONLY && !ONLY.split(',').includes(k)) continue; try{ await f(); }catch(e){ console.log('ERR',k,e.message.split('\n')[0]); } }
  await b.close();
})();
