import"./modulepreload-polyfill-B5Qt9EMX.js";import"./audio-controller-BrQNPDkB.js";const f="lirea-books-offline-v1",u="lirea_offline_sanctuary_db",r="offline_books";function c(){return typeof indexedDB>"u"?Promise.resolve(null):new Promise(i=>{try{const e=indexedDB.open(u,1);e.onupgradeneeded=t=>{const n=t.target.result;n.objectStoreNames.contains(r)||n.createObjectStore(r,{keyPath:"id"})},e.onsuccess=()=>i(e.result),e.onerror=()=>i(null)}catch{i(null)}})}class h{constructor(){this.isOnline=typeof navigator<"u"?navigator.onLine:!0,this.downloadedBooks=new Set,this.statusBanner=null,this.init()}async init(){typeof window>"u"||(await this.refreshDownloadedSet(),window.addEventListener("online",()=>this.handleNetworkChange(!0)),window.addEventListener("offline",()=>this.handleNetworkChange(!1)),this.isOnline||this.showStatusBanner(!1))}async refreshDownloadedSet(){const e=await this.getAllDownloadedBooks();this.downloadedBooks=new Set(e.map(t=>t.id))}handleNetworkChange(e){this.isOnline=e,this.showStatusBanner(e),window.dispatchEvent(new CustomEvent("lirea:network_status",{detail:{isOnline:e}}))}showStatusBanner(e){this.statusBanner||(this.statusBanner=document.createElement("div"),this.statusBanner.id="lirea-network-status-banner",this.statusBanner.style.cssText=`
        position: fixed;
        bottom: 74px;
        left: 50%;
        transform: translateX(-50%) translateY(20px);
        background: rgba(22, 27, 34, 0.94);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(212, 163, 89, 0.35);
        color: #f0f6fc;
        padding: 9px 18px;
        border-radius: 9999px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 0.85rem;
        font-weight: 500;
        letter-spacing: 0.02em;
        z-index: 999999;
        display: flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
        opacity: 0;
        pointer-events: none;
        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease;
      `,document.body.appendChild(this.statusBanner)),e?(this.statusBanner.style.borderColor="rgba(74, 222, 128, 0.4)",this.statusBanner.innerHTML=`
        <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#4ade80;"></span>
        <span>Connected &bull; Whispersync active</span>
      `,this.statusBanner.style.opacity="1",this.statusBanner.style.transform="translateX(-50%) translateY(0)",setTimeout(()=>{this.statusBanner&&(this.statusBanner.style.opacity="0",this.statusBanner.style.transform="translateX(-50%) translateY(20px)")},3200)):(this.statusBanner.style.borderColor="rgba(234, 179, 8, 0.5)",this.statusBanner.innerHTML=`
        <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#eab308;"></span>
        <span>Offline Sanctuary Mode &bull; Reading from local cache</span>
      `,this.statusBanner.style.opacity="1",this.statusBanner.style.transform="translateX(-50%) translateY(0)")}async isBookDownloaded(e){if(!e)return!1;if(this.downloadedBooks.has(e))return!0;const t=await c();return t?new Promise(n=>{try{const s=t.transaction(r,"readonly").objectStore(r).get(e);s.onsuccess=()=>n(!!s.result),s.onerror=()=>n(!1)}catch{n(!1)}}):!1}async downloadBook(e){if(!e||!e.id)return{success:!1,error:"Invalid book"};try{let t=null;const n=`/books/${e.id}.json`,a=await fetch(n);if(a.ok&&(t=await a.json(),"caches"in window)){const l=await caches.open(f);if(await l.put(n,new Response(JSON.stringify(t),{headers:{"Content-Type":"application/json"}})),e.cover)try{const o=await fetch(e.cover);o.ok&&await l.put(e.cover,o)}catch{}}const s=await c();return s&&await new Promise((l,o)=>{var p;const d=s.transaction(r,"readwrite");d.objectStore(r).put({id:e.id,title:e.title||"Untitled",author:e.author||"Unknown",cover:e.cover||"",price:e.price||"FREE",tier:e.tier||"free",category:e.category||"Classics",downloadedAt:Date.now(),chaptersCount:((p=t==null?void 0:t.chapters)==null?void 0:p.length)||1,bookData:t||null}),d.oncomplete=()=>l(!0),d.onerror=()=>o(d.error)}),this.downloadedBooks.add(e.id),window.dispatchEvent(new CustomEvent("lirea:book_downloaded",{detail:{bookId:e.id}})),{success:!0}}catch(t){return console.error("[OfflineManager] Failed to download book:",t),{success:!1,error:t.message}}}async removeDownloadedBook(e){if(!e)return!1;const t=await c();if(t&&await new Promise(n=>{try{const a=t.transaction(r,"readwrite");a.objectStore(r).delete(e),a.oncomplete=()=>n(!0),a.onerror=()=>n(!1)}catch{n(!1)}}),"caches"in window)try{await(await caches.open(f)).delete(`/books/${e}.json`)}catch{}return this.downloadedBooks.delete(e),window.dispatchEvent(new CustomEvent("lirea:book_removed_offline",{detail:{bookId:e}})),!0}async getAllDownloadedBooks(){const e=await c();return e?new Promise(t=>{try{const a=e.transaction(r,"readonly").objectStore(r).getAll();a.onsuccess=()=>t(Array.isArray(a.result)?a.result:[]),a.onerror=()=>t([])}catch{t([])}}):[]}}const w=new h;typeof window<"u"&&(window.__lireaOfflineManager=w);class m{constructor(){this.deferredPrompt=null,this.banner=null,this.dismissKey="lirea_pwa_install_dismissed_v1",this.init()}init(){typeof window>"u"||(window.addEventListener("beforeinstallprompt",e=>{e.preventDefault(),this.deferredPrompt=e,window.__lireaDeferredInstallPrompt=e,this.updateInstallButtons(!0),this.isDismissedRecently()||setTimeout(()=>this.showBanner(),2500)}),window.addEventListener("appinstalled",()=>{this.deferredPrompt=null,window.__lireaDeferredInstallPrompt=null,this.hideBanner(),this.updateInstallButtons(!1),console.log("[PWA] Liréa Books installed successfully.")}))}isDismissedRecently(){try{const e=localStorage.getItem(this.dismissKey);return e?Date.now()-parseInt(e,10)<7200*60*1e3:!1}catch{return!1}}dismiss(){try{localStorage.setItem(this.dismissKey,Date.now().toString())}catch{}this.hideBanner()}showBanner(){if(this.banner||!this.deferredPrompt)return;this.banner=document.createElement("div"),this.banner.id="lirea-pwa-install-banner",this.banner.style.cssText=`
      position: fixed;
      bottom: 24px;
      right: 24px;
      max-width: 380px;
      width: calc(100% - 48px);
      background: rgba(18, 22, 28, 0.95);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(212, 163, 89, 0.35);
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5), 0 0 20px rgba(212, 163, 89, 0.15);
      z-index: 999990;
      display: flex;
      flex-direction: column;
      gap: 12px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      animation: lireaSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    `,this.banner.innerHTML=`
      <style>
        @keyframes lireaSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 600px) {
          #lirea-pwa-install-banner {
            bottom: 78px !important;
            right: 16px !important;
            left: 16px !important;
            max-width: none !important;
            width: auto !important;
          }
        }
      </style>
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="/logo-seal.svg?v=3" alt="Liréa" style="width:40px;height:40px;border-radius:8px;object-fit:contain;background:rgba(255,255,255,0.05);padding:4px;" />
          <div>
            <div style="font-weight:600;font-size:0.95rem;color:#f0f6fc;letter-spacing:-0.01em;">Install Liréa Books</div>
            <div style="font-size:0.80rem;color:#8b949e;line-height:1.3;">Read anywhere &bull; Instant offline access &bull; 0 latency</div>
          </div>
        </div>
        <button type="button" id="lirea-install-dismiss-btn" style="background:none;border:none;color:#8b949e;font-size:1.2rem;cursor:pointer;padding:0 4px;line-height:1;" aria-label="Dismiss">&times;</button>
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" id="lirea-install-confirm-btn" style="flex:1;background:linear-gradient(135deg, #01875f 0%, #00704e 100%);color:#ffffff;border:none;border-radius:9999px;padding:9px 16px;font-size:0.86rem;font-weight:600;cursor:pointer;box-shadow:0 4px 12px rgba(1,135,95,0.3);">
          Install App
        </button>
        <button type="button" id="lirea-install-later-btn" style="background:rgba(255,255,255,0.08);color:#c9d1d9;border:none;border-radius:9999px;padding:9px 14px;font-size:0.86rem;cursor:pointer;">
          Not now
        </button>
      </div>
    `,document.body.appendChild(this.banner);const e=document.getElementById("lirea-install-confirm-btn"),t=document.getElementById("lirea-install-dismiss-btn"),n=document.getElementById("lirea-install-later-btn");e&&(e.onclick=()=>this.triggerPrompt()),t&&(t.onclick=()=>this.dismiss()),n&&(n.onclick=()=>this.dismiss())}hideBanner(){this.banner&&this.banner.parentNode&&this.banner.parentNode.removeChild(this.banner),this.banner=null}async triggerPrompt(){if(!this.deferredPrompt)return/iPhone|iPad|iPod/.test(navigator.userAgent)&&!window.navigator.standalone?alert('To install Liréa Books on iOS: tap the Share button in Safari, then select "Add to Home Screen" 📲'):alert("Liréa Books is ready to run as a native app or is already installed!"),!1;try{this.deferredPrompt.prompt();const e=await this.deferredPrompt.userChoice;return this.deferredPrompt=null,window.__lireaDeferredInstallPrompt=null,this.hideBanner(),this.updateInstallButtons(!1),e.outcome==="accepted"}catch(e){return console.warn("[PWA] Prompt error:",e),!1}}updateInstallButtons(e){document.querySelectorAll(".lirea-pwa-install-trigger").forEach(t=>{t.style.display=e?"flex":"none",t.onclick=()=>this.triggerPrompt()})}}const b=new m;typeof window<"u"&&(window.__lireaInstallPrompt=b);
//# sourceMappingURL=book-DqWItk9_.js.map
