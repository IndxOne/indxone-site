// Rend commune-illustration.html en WebP 800x558 : node render-commune.cjs (Playwright + Pillon/Pillow pour la conversion).
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:800,height:558},deviceScaleFactor:2});
await p.goto('file://'+path.resolve(__dirname,'commune-illustration.html'));await p.waitForTimeout(500);
await p.screenshot({path:process.argv[2]||'commune.png'});await b.close()})()
