const {contextBridge,ipcRenderer}=require("electron");
contextBridge.exposeInMainWorld("waApi",{get:()=>ipcRenderer.invoke("wa-get"),save:c=>ipcRenderer.invoke("wa-save",c),send:(to,p)=>ipcRenderer.invoke("wa-send",to,p)});
contextBridge.exposeInMainWorld("waQr",{status:()=>ipcRenderer.invoke("qr-status"),link:()=>ipcRenderer.invoke("qr-link"),unlink:()=>ipcRenderer.invoke("qr-unlink"),send:(to,t)=>ipcRenderer.invoke("qr-send",to,t)});
