// Public routing information only. Never accept arbitrary callback destinations.
export const DEFAULT_ENTRY_BASE='https://coollinyoung.github.io/Google-padlet/mypad-entry/v1/';
export function deploymentId(url){
 const match=/^https:\/\/script\.google\.com\/macros\/s\/([A-Za-z0-9_-]{1,200})\/exec$/.exec(url||'');
 if(!match)throw Error('請使用正式 Google 部署的 /exec 網址。');
 return match[1];
}
export function entryBase(value=DEFAULT_ENTRY_BASE){
 const base=String(value||'').trim();
 if(!/^https:\/\/[a-z0-9]+(?:[a-z0-9.-]*[a-z0-9])?\/(?:[A-Za-z0-9_-][A-Za-z0-9_.-]*\/)*$/.test(base)||base.includes('..'))throw Error('入口網站須為 HTTPS 資料夾網址，並以 / 結尾。');
 return base;
}
export function entryURLs(deployment,base=DEFAULT_ENTRY_BASE){
 base=entryBase(base);const id=deploymentId(deployment),query='?deployment='+id;
 return{app:base+'app.html'+query,callback:base+'oauth.html'+query,installation:'deployment-'+id};
}
export function configuredEntry(app,callback,deployment){
 const match=typeof app==='string'&&app.match(/^(https:\/\/[a-z0-9.-]+)(\/(?:[A-Za-z0-9_.-]+\/)*)app\.html(\?deployment=([A-Za-z0-9_-]{1,200}))?$/);
 if(!match||match[2].includes('..')||callback!==match[1]+match[2]+'oauth.html'+(match[3]||''))throw Error('登入入口設定不完整，請老師檢查。');
 if(match[4]&&match[4]!==deploymentId(deployment))throw Error('入口網址與這位老師的 Google 部署不相符。');
 return{app,callback,origin:match[1]};
}
export function resolveEntry(location){
 const u=new URL(location),ids=u.searchParams.getAll('deployment');
 if(ids.length!==1||!/^[A-Za-z0-9_-]{1,200}$/.test(ids[0]))throw Error('看板連結不完整，請開啟老師分享的完整網址。');
 const deploymentURL='https://script.google.com/macros/s/'+ids[0]+'/exec';
 return{deploymentURL,installation:'deployment-'+ids[0],appURL:new URL('app.html?deployment='+ids[0],u).href};
}
