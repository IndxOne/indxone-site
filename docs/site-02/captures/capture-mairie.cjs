const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:900},deviceScaleFactor:2});
const r=await p.goto('https://mairies.indxone.com/mons-en-laonnois',{waitUntil:'networkidle'}).catch(e=>console.log(e.message));console.log(r&&r.status());
await p.waitForTimeout(1500);await p.screenshot({path:'mairie.png'});console.log((await p.innerText('body')).replace(/\s+/g,' ').slice(0,300));await b.close()})()
