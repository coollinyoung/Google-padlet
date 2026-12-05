import {callbackURL} from './core.js';
import * as config from './config.js';
const original=location.href;history.replaceState({},'',location.pathname);
const frame=document.getElementById('callback'),status=document.getElementById('status');
try{
 const {deploymentURL,appURL}=config.entryConfig?config.entryConfig(original):config;
 if(appURL)document.querySelector('#return a').href=appURL;
 if(!('credentialless' in HTMLIFrameElement.prototype))throw Error('請使用新版 Chrome 或 Edge 完成登入。');
 frame.credentialless=true;frame.referrerPolicy='no-referrer';frame.src=callbackURL(deploymentURL,original);status.hidden=true;
}catch(e){status.textContent=e.message;frame.hidden=true;document.getElementById('return').hidden=false;}
