const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
async function boot(vp){const c=await b.newContext({viewport:vp,deviceScaleFactor:2});const p=await c.newPage();
await p.route(/stripe|plausible|google-analytics/,r=>r.abort());
await p.goto('https://hub.indxone.com/hub-app#/onboarding',{waitUntil:'networkidle'});
await p.getByText('Tech / Digital').click();await p.locator('select').first().selectOption('sasu');
await p.getByRole('button',{name:/Continuer/}).click();await p.waitForTimeout(800);
await p.getByText('Piloter ma trésorerie').click();await p.waitForTimeout(1200);await p.getByText('Continuer vers mon cockpit').click();await p.waitForTimeout(2000);return p}
let p=await boot({width:1200,height:720});
await p.screenshot({path:'/tmp/s1/hub2/d-accueil.png'});
await p.locator('nav, aside').getByText('Finances').first().click().catch(()=>{});await p.waitForTimeout(1500);
await p.screenshot({path:'/tmp/s1/hub2/d-finances.png'});
await p.locator('aside, nav').getByText('Missions').first().click().catch(()=>{});await p.waitForTimeout(1500);
await p.screenshot({path:'/tmp/s1/hub2/d-missions.png'});
p=await boot({width:390,height:760});await p.screenshot({path:'/tmp/s1/hub2/m-accueil.png'});
await b.close()})()
