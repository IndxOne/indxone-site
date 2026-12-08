const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1120,height:540}});
await p.goto('file:///tmp/s1/viz/hub.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:'/tmp/s1/viz/hub.png'});await b.close()})()
