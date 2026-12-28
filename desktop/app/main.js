const {app,BrowserWindow,shell,Menu}=require("electron"),path=require("path");
const openOut=u=>{const x=new URL(u);if(x.hostname!="wa.me")return shell.openExternal(u);
const q="phone="+x.pathname.slice(1)+"&text="+encodeURIComponent(x.searchParams.get("text")||"");
shell.openExternal((app.getApplicationNameForProtocol("whatsapp://")?"whatsapp://send?":"https://web.whatsapp.com/send?")+q)};
const ext=u=>/^(https:\/\/wa\.me\/|sms:)/.test(u);
if(!app.requestSingleInstanceLock())app.quit();else app.whenReady().then(()=>{
Menu.setApplicationMenu(null);
const w=new BrowserWindow({width:1280,height:800,show:false,webPreferences:{preload:path.join(__dirname,"preload.js")}});
w.webContents.setWindowOpenHandler(({url})=>{if(ext(url))openOut(url);return{action:"deny"}});
w.webContents.on("will-navigate",(e,url)=>{if(ext(url)){e.preventDefault();openOut(url)}});
require("./link")();w.loadFile(path.join(__dirname,"index.html"));w.maximize();w.show();
app.on("second-instance",()=>{w.restore();w.focus()})});
app.on("window-all-closed",()=>app.quit());

const {ipcMain,safeStorage}=require("electron"),fs=require("fs");
const file=()=>path.join(app.getPath("userData"),"wa.json");
const load=()=>{try{return JSON.parse(fs.readFileSync(file(),"utf8"))}catch(e){return{}}};
ipcMain.handle("wa-get",()=>{const c=load();return{id:c.id||"",tpl:c.tpl||"",lang:c.lang||"en",ver:c.ver||"v23.0",on:!!(c.id&&c.tok&&c.tpl)}});
ipcMain.handle("wa-save",(e,n)=>{const c=load(),o={id:n.id,tpl:n.tpl,lang:n.lang||"en",ver:n.ver||"v23.0",tok:c.tok,enc:c.enc};
if(n.tok){o.enc=safeStorage.isEncryptionAvailable();o.tok=o.enc?safeStorage.encryptString(n.tok).toString("base64"):n.tok}
fs.writeFileSync(file(),JSON.stringify(o))});
ipcMain.handle("wa-send",async(e,to,p)=>{try{const c=load(),tok=c.enc?safeStorage.decryptString(Buffer.from(c.tok,"base64")):c.tok;
const r=await fetch(`https://graph.facebook.com/${c.ver}/${encodeURIComponent(c.id)}/messages`,{method:"POST",signal:AbortSignal.timeout(20000),
headers:{Authorization:"Bearer "+tok,"Content-Type":"application/json"},
body:JSON.stringify({messaging_product:"whatsapp",to,type:"template",template:{name:c.tpl,language:{code:c.lang},components:[{type:"body",parameters:p.map(t=>({type:"text",text:String(t)}))}]}})});
const d=await r.json();return r.ok?{ok:true}:{ok:false,err:d.error?.message||"HTTP "+r.status}}catch(x){return{ok:false,err:x.message}}});
