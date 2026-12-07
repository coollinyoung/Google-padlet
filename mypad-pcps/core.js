export const protocol='mypad-entry-v1';
const hex=/^[a-f0-9]{64}$/;
export function googleLoginURL(value){
 if(typeof value!=='string'||value.length>12000)throw Error('Google 登入網址不正確，請重新登入。');
 const u=new URL(value);
 if(u.origin!=='https://accounts.google.com'||u.pathname!=='/o/oauth2/v2/auth'||u.username||u.password||u.hash||u.searchParams.get('prompt')!=='select_account'||!u.searchParams.get('state'))throw Error('Google 登入網址不正確，請重新登入。');
 return u.href;
}
export function frameURL(deployment,location,nonce){
 if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(deployment)||!hex.test(nonce))throw Error('看板入口設定不正確。');
 const src=new URL(deployment),input=new URL(location);src.searchParams.set('entry','1');src.searchParams.set('entryNonce',nonce);
 for(const name of ['board','wordcloud'])if(hex.test(input.searchParams.get(name)||''))src.searchParams.set(name,input.searchParams.get(name));
 if(['home','board'].includes(input.searchParams.get('view')))src.searchParams.set('view',input.searchParams.get('view'));
 if(['board','preview','slides'].includes(input.searchParams.get('embed'))){src.searchParams.set('embed',input.searchParams.get('embed'));if(input.searchParams.get('autoplay')==='1')src.searchParams.set('autoplay','1');}
 const hash=new URLSearchParams(input.hash.slice(1)),login=hash.get('login');if(hex.test(login||''))src.hash='login='+login;
 return src.href;
}
export function callbackURL(deployment,location){
 if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(deployment))throw Error('看板入口設定不正確。');
 const q=new URL(location).searchParams,state=q.get('state'),code=q.get('code'),error=q.get('error');
 if(!hex.test(state||'')||q.getAll('state').length!==1||(code&&error)||(!code&&!error)||q.getAll('code').length>1||q.getAll('error').length>1||code?.length>4000||error?.length>100)throw Error('登入連結已使用或不完整，請回到看板重新登入。');
 const out=new URL(deployment);out.searchParams.set('entryCallback','1');out.searchParams.set('state',state);out.searchParams.set(code?'code':'error',code||error);return out.href;
}
export function validWrite(area,key,value,now=Date.now()){
 if(typeof key!=='string'||typeof value!=='string'&&value!==null)return false;
 if(area==='session')return(key==='mypad:session'||/^mypad:draft:[A-Za-z0-9:_-]{1,250}$/.test(key))&&(value===null||value.length<=1500000);
 if(area!=='local'||!/^mypad:pending-login(?::board:[a-f0-9]{64})?$/.test(key))return false;
 if(value===null)return true;
 if(value.length>500)return false;
 try{const p=JSON.parse(value);return hex.test(p.verifier||'')&&Number.isFinite(p.at)&&p.at<=now+30000&&now-p.at<=600000&&(!p.wordcloud||hex.test(p.wordcloud))&&Object.keys(p).every(k=>['verifier','at','wordcloud'].includes(k));}catch{return false;}
}
export function createPersistence(session,local,installation){
 const prefix='mypad-entry:'+installation+':';let failed=false;
 function snapshot(area){const store=area==='session'?session:local,result={};try{for(let i=store.length-1;i>=0;i--){const full=store.key(i);if(!full?.startsWith(prefix))continue;const key=full.slice(prefix.length),value=store.getItem(full);if(validWrite(area,key,value))result[key]=value;else store.removeItem(full);}}catch{failed=true;}return result;}
 return{snapshot,write(area,key,value){if(!validWrite(area,key,value))return false;try{const store=area==='session'?session:local;value===null?store.removeItem(prefix+key):store.setItem(prefix+key,value);return true;}catch{failed=true;return false;}},healthy(){return!failed;}};
}
export function attachHost(win,nonce,persistence,onReady=()=>{}){
 let source,origin;
 const handler=e=>{const d=e.data;if(d?.channel!==protocol||d.nonce!==nonce||!/^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/.test(e.origin))return;
  try{if(!e.source||e.source===win)return;let parent=e.source,inside=false;for(let i=0;i<12;i++){if(parent===win){inside=true;break;}if(parent===parent.parent)break;parent=parent.parent;}if(!inside)return;}catch{return;}
  if(source&&(source!==e.source||origin!==e.origin))return;
  const reply=data=>e.source.postMessage({...data,channel:protocol,nonce},e.origin);
  if(d.type==='ready'){source=e.source;origin=e.origin;reply({type:'init',session:persistence.snapshot('session'),local:persistence.snapshot('local'),loginNavigation:true});onReady();}
  else if(source&&d.type==='write')persistence.write(d.area,d.key,d.value);
  else if(source&&d.type==='flush'&&Number.isSafeInteger(d.id))reply({type:'ack',id:d.id,ok:persistence.healthy()});
  else if(source&&d.type==='login'&&Number.isSafeInteger(d.id)){
   try{
    const url=googleLoginURL(d.url);
    if(!persistence.healthy())throw Error('storage unavailable');
    // Navigate this top-level page, not Google's sandboxed child frame.
    // The caller already flushed the PKCE verifier before requesting navigation.
    win.location.assign(url);reply({type:'ack',id:d.id,ok:true});
   }catch{reply({type:'ack',id:d.id,ok:false});}
  }
 };
 win.addEventListener('message',handler);return()=>win.removeEventListener('message',handler);
}
