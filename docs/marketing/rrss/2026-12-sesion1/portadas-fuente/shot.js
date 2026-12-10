const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const n of process.argv.slice(2)){await p.goto('file:///home/claude/portadas/portada.html?n='+n);await p.waitForTimeout(400);await p.screenshot({path:`/home/claude/portadas/out-${n}.jpg`,type:'jpeg',quality:92});}
await b.close()})();
