const {test}=require('node:test'); const assert=require('node:assert/strict');
const {criarHospedeiro}=require('../lib/engine'); const {MOTOR,executar,projetoTemporario,limpar}=require('./helpers/exec');
const Tokens=require('../vendor/breeze.tokens.js');
const tema=Tokens.theme({spacing:{md:'16px',sm:'8px',4:'1rem',2:'0.5rem',6:'1.5rem'},radius:{lg:'16px'},typography:{sm:'14px'}});
const html='<div class="p[md] gap[sm] rounded[lg] text[sm] p[4] m[2] gap[6] hover:p[md] translate-x[4] bg[red]"></div>';
test('typed tokens and numeric scales',()=>{const h=criarHospedeiro({caminhoBundle:MOTOR,config:{tema,plugins:[]}}); const css=h.build(html).regras.join('\n'); for(const v of [/padding: 16px/,/gap: 8px/,/border-radius: 16px/,/font-size: 14px/,/padding: 1rem/,/margin: 0.5rem/,/gap: 1.5rem/,/translateX\(1rem\)/,/background-color: red/]) assert.match(css,v);});
test('CLI strict and token config',()=>{const fs=require('fs'),path=require('path'); const cwd=projetoTemporario({'index.html':html,'breeze.config.json':JSON.stringify({tema})});try{const r=executar(['--no-plugins','--strict'],{cwd});assert.ok(r.ok,r.saida);const css=fs.readFileSync(path.join(cwd,'css/breeze.css'),'utf8');assert.match(css,/font-size:\s*14px/);assert.match(css,/translateX\(1rem\)/);}finally{limpar(cwd)}});
test('color token precedence and explicit font size',()=>{const h=criarHospedeiro({caminhoBundle:MOTOR,config:{tema:{...tema,cores:{sm:'red'}},plugins:[]}});const css=h.build('<i class="text[sm] text-size[sm] p[sm]"></i>').regras.join('\n');assert.match(css,/color: red/);assert.match(css,/font-size: 14px/);assert.match(css,/padding: 8px/);});
test('invalid token config',()=>assert.throws(()=>Tokens.theme({spacing:{x:'1px; color:red'}})));
