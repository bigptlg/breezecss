'use strict'
const {test}=require('node:test'); const assert=require('node:assert/strict'); const fs=require('node:fs'); const os=require('node:os'); const path=require('node:path'); const {execFileSync}=require('node:child_process');
test('EJS shared head, static literals, public paths, runtime preservation and idempotence',()=>{
 const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'breeze-ejs-')); try {
 const write=(p,s)=>{fs.mkdirSync(path.dirname(path.join(cwd,p)),{recursive:true});fs.writeFileSync(path.join(cwd,p),s)};
 const read=p=>fs.readFileSync(path.join(cwd,p),'utf8');
 const page='<% const CHIP = "bg[#fff] p[14px]"; %><%- include("partials/head") %><div class="<%= CHIP %> w[100%]">x</div>';
 write('views/index.ejs',page); write('views/other.ejs','<%- include("partials/head") %><div class="p[23px]"></div>'); write('views/partials/head.ejs','<html><head><script src="https://x/breeze.bundle.js"></script></head><body>');
 const run=()=>execFileSync(process.execPath,[path.resolve(__dirname,'../bin/breeze.js'),'--split','-o','public/css','--js-out','public/js','--web-root','public','--plugins','auto','--inject'],{cwd});
 run(); const head=read('views/partials/head.ejs'); assert.match(head,/href="\/css\/views_partials_head.css"/); assert.match(head,/breeze\.bundle\.js/); assert.equal(read('views/index.ejs'),page); const css=read('public/css/views_partials_head.css'); for(const v of ['14px','23px','100%','#fff']) assert.ok(css.includes(v),v); run(); assert.equal(read('views/partials/head.ejs'),head);
 } finally {fs.rmSync(cwd,{recursive:true,force:true})}
});
