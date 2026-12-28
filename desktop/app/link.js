const {app,ipcMain}=require("electron"),fs=require("fs"),path=require("path"),QR=require("qrcode");
const dir=()=>path.join(app.getPath("userData"),"wa-session");
const log={level:"silent",child(){return log}};for(const k of ["trace","debug","info","warn","error","fatal"])log[k]=()=>{};
let sock=null,state="off",qr="",err="",gen=0,timer=null;
async function start(){const me=++gen;clearTimeout(timer);if(sock){try{sock.end()}catch(e){}sock=null}
state="starting";qr="";err="";
try{const B=await import("@whiskeysockets/baileys");const make=B.makeWASocket||B.default;
const {state:auth,saveCreds}=await B.useMultiFileAuthState(dir());
let version;try{version=(await (B.fetchLatestWaWebVersion||B.fetchLatestBaileysVersion)()).version}catch(e){}
if(me!==gen)return;
sock=make({auth,logger:log,...(version?{version}:{}),browser:B.Browsers.windows("Mobix POS"),markOnlineOnConnect:false,syncFullHistory:false});
sock.ev.on("creds.update",saveCreds);
sock.ev.on("connection.update",async u=>{if(me!==gen)return;
if(u.qr){const img=await QR.toDataURL(u.qr,{width:260,margin:2});if(me===gen){qr=img;state="scan"}}
if(u.connection==="open"){state="linked";qr="";err=""}
if(u.connection==="close"){const code=u.lastDisconnect?.error?.output?.statusCode;err=u.lastDisconnect?.error?.message||"";qr="";
if(code===B.DisconnectReason.loggedOut){fs.rmSync(dir(),{recursive:true,force:true});state="off"}
else if(code===B.DisconnectReason.restartRequired||auth.creds.registered||auth.creds.me){state="starting";timer=setTimeout(start,3000)}
else state="off"}});
}catch(e){state="off";err=e.message}}
function init(){
ipcMain.handle("qr-status",()=>({state,qr,err}));
ipcMain.handle("qr-link",()=>{start()});
ipcMain.handle("qr-unlink",async()=>{gen++;clearTimeout(timer);try{await sock?.logout()}catch(e){}try{sock?.end()}catch(e){}sock=null;state="off";qr="";err="";fs.rmSync(dir(),{recursive:true,force:true})});
ipcMain.handle("qr-send",async(e,to,text)=>{try{if(state!=="linked")return{ok:false,err:"WhatsApp is not linked"};
const r=(await sock.onWhatsApp(to))?.[0];if(!r?.exists)return{ok:false,err:"This number is not on WhatsApp"};
await sock.sendMessage(r.jid,{text});return{ok:true}}catch(x){return{ok:false,err:x.message}}});
if(fs.existsSync(path.join(dir(),"creds.json")))start()}
module.exports=init;
