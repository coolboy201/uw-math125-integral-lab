// Build checked-in English assets from the Chinese originals and a reviewed catalog.
// Extraction uses Acorn only while maintaining the catalog; rebuilding needs Node alone.
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const root = path.resolve(__dirname, '..');
const pub = root;
const catalogPath = path.join(__dirname, 'english-catalog.json');
const catalog = fs.existsSync(catalogPath) ? JSON.parse(fs.readFileSync(catalogPath)) : {};
const hasHan = s => /[\u3400-\u9fff]/.test(s);
const jobs = new Set();
const edits = {};
const markup = /(<\/?(?:html|head|body|meta|title|link|script|a|main|aside|header|footer|nav|section|article|div|span|p|br|h[1-6]|b|i|em|strong|small|code|pre|m|math|table|thead|tbody|tr|th|td|ol|ul|li|button|label|input|textarea|select|option|form|fieldset|legend|details|summary|dialog|svg|path)\b[^>]*>)/gi;
function sentence(s) {
  if (!hasHan(s)) return s.replace(/。/g,'.');
  jobs.add(s);
  if (!(s in catalog)) return s;
  return catalog[s];
}
function localize(s) {
  if (!hasHan(s)) return s;
  return s.split(markup).map(part => {
    if (/^<\/?[a-z][\s\S]*>$/i.test(part)) {
      return part.replace(/((?:aria-label|placeholder|title|alt|content)=)(["'])(.*?)\2/g,
        (_, key, quote, value) => key + quote + sentence(value) + quote);
    }
    return sentence(part);
  }).join('');
}
for (const name of fs.readdirSync(pub).filter(n => /\.(html|js)$/.test(n) && !/^language\./.test(n))) {
  const source = fs.readFileSync(path.join(pub, name), 'utf8');
  if (name.endsWith('.html')) { edits[name] = { source, ranges: [{start:0,end:source.length,text:localize(source)}] }; continue; }
  if (process.argv.includes('--extract')) {
    const acorn = require(process.env.ACORN_PATH || 'acorn');
    const tree = acorn.parse(source, {ecmaVersion:'latest',sourceType:'script'});
    const ranges=[];
    function walk(node) {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'Literal' && typeof node.value === 'string' && hasHan(node.value)) {
        ranges.push({start:node.start,end:node.end,value:node.value,type:'string'}); localize(node.value);
      } else if (node.type === 'TemplateElement' && hasHan(node.value.cooked)) {
        ranges.push({start:node.start,end:node.end,value:node.value.cooked,type:'template'}); localize(node.value.cooked);
      }
      for (const [key,value] of Object.entries(node)) if (!['start','end','loc'].includes(key)) {
        if (Array.isArray(value)) value.forEach(walk); else if (value && typeof value==='object') walk(value);
      }
    }
    walk(tree); edits[name] = {source,ranges};
  }
}
if (process.argv.includes('--extract')) {
  fs.writeFileSync(path.join(__dirname,'localization-hashes.json'), JSON.stringify(Object.fromEntries(Object.entries(edits).filter(([n])=>n.endsWith('.js')).map(([n,v])=>[n,createHash('sha256').update(v.source).digest('hex')])),null,2)+'\n');
  fs.writeFileSync(path.join(__dirname,'localization-ranges.json'), JSON.stringify(Object.fromEntries(Object.entries(edits).filter(([n])=>n.endsWith('.js')).map(([n,v])=>[n,v.ranges])),null,2)+'\n');
  fs.writeFileSync('/tmp/english-jobs.json',JSON.stringify([...jobs],null,2));
  console.log(jobs.size+' translation entries extracted');
  process.exit(0);
}
const ranges = JSON.parse(fs.readFileSync(path.join(__dirname,'localization-ranges.json')));
const hashes = JSON.parse(fs.readFileSync(path.join(__dirname,'localization-hashes.json')));
for (const [name,items] of Object.entries(ranges)) {
  const source=fs.readFileSync(path.join(pub,name),'utf8');
  if(createHash('sha256').update(source).digest('hex')!==hashes[name])throw Error('Refresh localization ranges for '+name);
  edits[name]={source,ranges:items.map(item=>({...item,text:item.type==='string'?JSON.stringify(localize(item.value)):localize(item.value).replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${')}))};
  for (const item of items) {
    const actual=source.slice(item.start,item.end);
    const expected=item.type==='string'?null:item.value;
    if (item.type==='string') {
      // Parsing checks below catch changed source ranges; compare the decoded value too.
      try { if(Function('return ('+actual+')')()!==item.value)throw Error('changed'); }
      catch { throw Error('Refresh localization ranges for '+name); }
    } else if (actual.replace(/\\n/g,'\n').replace(/\\`/g,'`')!==expected && !actual.includes('\\')) throw Error('Refresh localization ranges for '+name);
  }
}
fs.mkdirSync(path.join(pub,'en'),{recursive:true});
// Only system-generated saved messages are translated at runtime. Drafts stay private.
fs.writeFileSync(path.join(pub,'en','messages.js'),'window.IntegralEnglishMessages='+JSON.stringify(catalog)+';\n');
for (const [name,{source,ranges}] of Object.entries(edits)) {
  let result=source;
  for(const edit of ranges.sort((a,b)=>b.start-a.start))result=result.slice(0,edit.start)+edit.text+result.slice(edit.end);
  if(name.endsWith('.html')) {
    result=result.replace(/lang="zh-CN"/g,'lang="en"')
      .replace('</head>','<script defer src="messages.js"></script></head>')
      .replace('src="language.js"','src="../language.js"')
      .replace('src="page-views.js"','src="../page-views.js"')
      .replace(/((?:src|href)=")((?:vendor\/|resources\/)[^"]*|[^"\/]+\.css(?:\?[^"]*)?)(")/g,'$1../$2$3')
      .replace(/(>)(View PDF|Download PDF)(<)/g,'$1$2 (Chinese)$3');
    result=result.replace(/<a\b([^>]*href="[^"]+\.pdf"[^>]*)>([\s\S]*?)<\/a>/g,(_,attrs,label)=>{
      attrs=attrs.replace(/aria-label="([^"]*)"/g,'aria-label="$1 (Chinese PDF)"');
      return '<a'+attrs+' title="PDF in Chinese">'+label+(label.includes('Chinese')?'':' · Chinese PDF')+'</a>';
    });
  }
  result=result.replace(/(["'])resources\//g,'$1../resources/');
  fs.writeFileSync(path.join(pub,'en',name),result);
}
const missing=[...jobs].filter(s=>!(s in catalog));
if(missing.length)throw Error('Missing '+missing.length+' translations: '+JSON.stringify(missing.slice(0,3)));
console.log('Built '+Object.keys(edits).length+' English assets from '+jobs.size+' catalog entries');
