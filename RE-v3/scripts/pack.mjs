import fs from 'node:fs';
const assets={};
for(const name of fs.readdirSync('public',{recursive:true})){
 const file='public/'+name;
 if(fs.statSync(file).isFile())assets['/'+name]=fs.readFileSync(file,'base64');
}
fs.writeFileSync('dist/server/index.js',fs.readFileSync('worker/index.js','utf8')+'\nconst assets='+JSON.stringify(assets)+';\n');
