const fs=require('node:fs');
// Run with node --expose-internals build-engine.cjs using the parser shipped with Node.
const acorn=require('internal/deps/acorn/acorn/dist/acorn');
const path=require('node:path');
const src=['forge-catalog.js','01-game.js'].map(file=>fs.readFileSync(path.resolve(__dirname,'../../../js',file),'utf8')).join('\n');
const ast=acorn.parse(src,{ecmaVersion:'latest'});
const items=[],defs=new Map();
function put(name,node,code){items.push({name,node,code});defs.set(name,true);}
for(const st of ast.body){
 if(st.type==='FunctionDeclaration')put(st.id.name,st,src.slice(st.start,st.end));
 if(st.type==='VariableDeclaration')for(const d of st.declarations)if(d.id.type==='Identifier')put(d.id.name,d,st.kind+' '+src.slice(d.start,d.end)+';');
 if(st.type==='ExpressionStatement'&&['startAttack','strike'].includes(st.expression.left?.name))put(st.expression.left.name,st,src.slice(st.start,st.end));
}
for(const st of ast.body){
 const call=st.expression,member=call?.callee;
 if(member?.object?.name==='Object'&&member.property.name==='assign'&&['BEAST_TYPES','BEAST_MOVES'].includes(call.arguments[0]?.name))put(call.arguments[0].name,st,src.slice(st.start,st.end));
 if(member?.property?.name==='push'&&['COMBAT_MOVES','BUD_MOVES','MAGIC_MOVES','HAZE_MOVES','ALF_MOVES'].includes(member.object?.name))put(member.object.name,st,src.slice(st.start,st.end));
}
 // Keep mutations after the arrays they extend.
items.sort((a,b)=>a.node.start-b.node.start);
// Presentation callbacks are supplied by the server adapter. Retain the V86 combat decorators.
const skip=new Set(['draw','finish','render','setScreen','syncManualHUD','requestAnimationFrame','prepareManual','startBattleIntro','tone','note','showRare85','startBattleIntro','window','performance','tellManual']);
const keep=new Set();
function visit(node,parent={},key=''){
 if(!node||typeof node!=='object')return;
 if(node.type==='Identifier'){
  if((parent.type==='MemberExpression'&&key==='property'&&!parent.computed)||(parent.type==='Property'&&key==='key'&&!parent.computed))return;
  include(node.name);return;
 }
 for(const [k,v] of Object.entries(node))if(Array.isArray(v))v.forEach(x=>visit(x,node,k));else if(v&&typeof v==='object')visit(v,node,k);
}
function include(name){if(!defs.has(name)||keep.has(name)||skip.has(name))return;keep.add(name);for(const i of items.filter(x=>x.name===name))visit(i.node);}
['advanceBeastEntry','applyCareer','activateMove','manualDefend','cycleManualTarget','beginBattle','step','make','fighterNames','characterIds','running','fighters','last','W','order','particles','greenHits','magicImpacts','finishDelay'].forEach(include);
let out=items.filter(x=>keep.has(x.name)).map(x=>x.code).join('\n');

const target=path.join(__dirname,'engine.mjs');
const original=fs.readFileSync(target,'utf8');
const start=' // BEGIN generated combat declarations',end=' // END generated combat declarations';
const a=original.indexOf(start),b=original.indexOf(end);
if(a<0||b<a)throw Error('Cannot find generated section');
fs.writeFileSync(target,original.slice(0,a+start.length)+'\n'+out+'\n'+original.slice(b));
