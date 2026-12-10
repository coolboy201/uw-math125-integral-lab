// Run before generating English assets so both languages request current files.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const assets=new Set(['formula-display.js','study-state.js','study-tools.js','app.js','math124-app.js','math126-app.js','focus.css','math125-redesign.css','math125-materials.css','math125-materials-data.js','math125-materials.js']);
for(const name of fs.readdirSync(root).filter(n=>n.endsWith('.html'))){
 const file=path.join(root,name),source=fs.readFileSync(file,'utf8');
 const result=source.replace(/((?:src|href)=")([^"?]+)(?:\?v=[^"]*)?("|$)/g,(match,start,asset,end)=>{
  if(!assets.has(asset))return match;
  const hash=createHash('sha256').update(fs.readFileSync(path.join(root,asset))).digest('hex').slice(0,12);
  return start+asset+'?v='+hash+end;
 });
 if(result!==source)fs.writeFileSync(file,result);
}
