const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(__dirname+'/../content.js','utf8');
const guard=src.slice(0,src.indexOf('window.reloadSG'));
function setup(alive){
  const listeners={},cleared=[];let n=0;
  const win={setInterval:()=>++n,addEventListener:(t,f)=>listeners[t]=f};
  const ctx={window:win,chrome:{runtime:alive?{id:'x'}:{}},clearInterval:id=>cleared.push(id),console:{error(){ctx.errs=(ctx.errs||0)+1}},
    sgObserverRegistry:{_teardownUIRefreshObserver(){ctx.torn=true}}};
  ctx.window.window=win;vm.createContext(ctx);vm.runInContext(guard,ctx);return {win,ctx,listeners,cleared};
}
test('invalidated error tears down timers and observers silently',()=>{
  const {win,ctx,listeners,cleared}=setup(true);
  win.setInterval();win.setInterval();
  let prevented=false;
  listeners.error({error:new Error('Extension context invalidated.'),preventDefault(){prevented=true}});
  assert.ok(prevented);assert.deepStrictEqual(cleared,[1,2]);assert.ok(ctx.torn);
});
test('other handler errors are still logged while context is alive',()=>{
  const {win,ctx}=setup(true);
  win.sgOnHandlerError('observer',new Error('boom'));
  assert.strictEqual(ctx.errs,1);
});
test('dead context is detected even for unrelated errors',()=>{
  const {win,ctx}=setup(false);
  win.sgOnHandlerError('observer',new Error('boom'));
  assert.ok(ctx.torn);assert.strictEqual(ctx.errs,undefined);
});
