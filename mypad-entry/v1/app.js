import {frameURL,createPersistence,attachHost} from './core.js?v=0.2.65';
import * as config from './config.js';
const frame=document.getElementById('app'),status=document.getElementById('status');
try{
 const {deploymentURL,installation}=config.entryConfig?config.entryConfig(location.href):config;
 if(!('credentialless' in HTMLIFrameElement.prototype))throw Error('請使用新版 Chrome 或 Edge 開啟此看板。');
 const nonce=[...crypto.getRandomValues(new Uint8Array(32))].map(n=>n.toString(16).padStart(2,'0')).join('');
 const src=frameURL(deploymentURL,location.href,nonce),clean=new URL(location.href);clean.hash='';
 history.replaceState({},'',clean.pathname+clean.search);
 const persistence=createPersistence(sessionStorage,localStorage,installation);
 attachHost(window,nonce,persistence,()=>{status.hidden=true;});
 frame.credentialless=true;frame.referrerPolicy='no-referrer';frame.src=src;
 setTimeout(()=>{if(!status.hidden)status.textContent='看板載入較久，請稍候；若持續未開啟，請重新整理。';},20000);
}catch(e){status.textContent=e.message;frame.hidden=true;}
