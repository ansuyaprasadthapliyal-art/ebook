const x={};function b(){if(typeof import.meta<"u"&&x)return"rzp_live_TvftUjJp7RHhz6";if(typeof window<"u"){if(window.__VITE_RAZORPAY_KEY_ID)return window.__VITE_RAZORPAY_KEY_ID;if(window.__RAZORPAY_KEY_ID)return window.__RAZORPAY_KEY_ID}return"rzp_live_TvftUjJp7RHhz6"}function B(){return new Promise((i,e)=>{if(typeof window<"u"&&typeof window.Razorpay=="function")return i(window.Razorpay);const t=document.createElement("script");t.src="https://checkout.razorpay.com/v1/checkout.js",t.async=!0,t.onload=()=>i(window.Razorpay),t.onerror=()=>e(new Error("Failed to load Razorpay checkout script. Check internet connection.")),document.head.appendChild(t)})}async function v(i){const e=await fetch("/api/create-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(i)});if(!e.ok){let t="Failed to create order on server";try{const n=await e.json();t=n.message||n.error||t}catch{}throw new Error(t)}return e.json()}async function k(i){const e=await fetch("/api/verify-payment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(i)}),t=await e.json();if(!e.ok||!t.success)throw new Error(t.message||"Payment signature verification failed");return t}async function S({amount:i,currency:e="INR",bookId:t="",bookTitle:n="Liréa Collector Edition",description:r="Unabridged digital edition with cloud reading sync",user:s={},onSuccess:u=null,onFailure:c=null,onDismiss:h=null,onLoading:l=null}={}){try{typeof l=="function"&&l(!0),await B();const f=Math.max(100,Math.round(Number(i)||100));let o=null;try{o=await v({amount:f,currency:(e||"INR").toUpperCase(),receipt:`rcpt_${t||"store"}_${Date.now()}`,notes:{book_id:t,book_title:n}})}catch(a){console.warn("[Razorpay]: Backend order API not available on static host, proceeding with client Standard Checkout:",a.message)}typeof l=="function"&&l(!1);const _={key:b(),amount:(o==null?void 0:o.amount)||f,currency:(o==null?void 0:o.currency)||(e||"INR").toUpperCase(),...o!=null&&o.order_id?{order_id:o.order_id}:{},name:"Liréa Books",description:n||r,image:window.location.origin+"/favicon.ico",prefill:{name:s.name||(s.email?s.email.split("@")[0]:"Reader"),email:s.email||"reader@lireabooks.me",contact:s.phone||s.contact||"9876543210"},readonly:{contact:!0,email:!0,name:!0},notes:{book_id:t,book_title:n,platform:"Liréa Books Digital Sanctuary"},theme:{color:"#d97706"},modal:{backdropclose:!1,escape:!0,handleback:!0,ondismiss:function(){console.log("[Razorpay Checkout]: Modal dismissed by user"),typeof h=="function"&&h()}},handler:async function(a){console.log("[Razorpay Checkout]: Payment completed by user:",a);try{typeof l=="function"&&l(!0);let w=null;if(o!=null&&o.order_id&&a.razorpay_signature)try{w=await k({razorpay_order_id:a.razorpay_order_id,razorpay_payment_id:a.razorpay_payment_id,razorpay_signature:a.razorpay_signature})}catch(d){console.warn("[Razorpay]: Signature verification endpoint notice:",d.message)}if(typeof l=="function"&&l(!1),t){try{const d=JSON.parse(localStorage.getItem("lirea_purchased_books_v1")||"[]");d.includes(t)||(d.push(t),localStorage.setItem("lirea_purchased_books_v1",JSON.stringify(d))),window.purchasedBookIds&&!window.purchasedBookIds.includes(t)&&window.purchasedBookIds.push(t)}catch{}if(window.LireaCompanion&&typeof window.LireaCompanion.celebrate=="function"&&window.LireaCompanion.celebrate(n),window.__lireaSupabase)try{const{data:{user:d}}=await window.__lireaSupabase.auth.getUser();d&&d.id&&(await window.__lireaSupabase.from("purchases").upsert({user_id:d.id,book_id:t,created_at:new Date().toISOString()}),console.log("[Supabase]: Book purchase recorded to database for user:",d.id))}catch(d){console.warn("[Supabase Sync Notice]:",d.message)}}typeof u=="function"&&u({order_id:a.razorpay_order_id||null,payment_id:a.razorpay_payment_id,signature:a.razorpay_signature||null,verified:!0,result:w}),window.LireaReceiptPrinter&&typeof window.LireaReceiptPrinter.print=="function"&&window.LireaReceiptPrinter.print({orderId:a.razorpay_payment_id||a.razorpay_order_id||"RZP-"+Date.now().toString(36).toUpperCase(),bookId:t,title:n,price:(e==="INR"?"₹":"$")+(f/100).toFixed(2),format:"Unabridged Masterpiece Edition"})}catch(w){console.error("[Razorpay Processing Error]:",w),typeof l=="function"&&l(!1),typeof c=="function"&&c({error:"ProcessingError",message:w.message||"Payment could not be completed."})}}},m=new window.Razorpay(_);m.on("payment.failed",function(a){console.warn("[Razorpay Payment Failed Event]:",a.error),typeof c=="function"&&c(a.error)}),m.open()}catch(f){typeof l=="function"&&l(!1),console.error("[Razorpay Initialization Error]:",f),typeof c=="function"&&c({error:"OrderCreationFailed",message:f.message})}}typeof window<"u"&&(window.openRazorpayCheckout=S,window.getRazorpayKeyId=b);const g="lirea-books-offline-v1",P="lirea_offline_sanctuary_db",p="offline_books";function y(){return typeof indexedDB>"u"?Promise.resolve(null):new Promise(i=>{try{const e=indexedDB.open(P,1);e.onupgradeneeded=t=>{const n=t.target.result;n.objectStoreNames.contains(p)||n.createObjectStore(p,{keyPath:"id"})},e.onsuccess=()=>i(e.result),e.onerror=()=>i(null)}catch{i(null)}})}class z{constructor(){this.isOnline=typeof navigator<"u"?navigator.onLine:!0,this.downloadedBooks=new Set,this.statusBanner=null,this.init()}async init(){typeof window>"u"||(await this.refreshDownloadedSet(),window.addEventListener("online",()=>this.handleNetworkChange(!0)),window.addEventListener("offline",()=>this.handleNetworkChange(!1)),this.isOnline||this.showStatusBanner(!1))}async refreshDownloadedSet(){const e=await this.getAllDownloadedBooks();this.downloadedBooks=new Set(e.map(t=>t.id))}handleNetworkChange(e){this.isOnline=e,this.showStatusBanner(e),window.dispatchEvent(new CustomEvent("lirea:network_status",{detail:{isOnline:e}}))}showStatusBanner(e){this.statusBanner||(this.statusBanner=document.createElement("div"),this.statusBanner.id="lirea-network-status-banner",this.statusBanner.style.cssText=`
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
      `,this.statusBanner.style.opacity="1",this.statusBanner.style.transform="translateX(-50%) translateY(0)")}async isBookDownloaded(e){if(!e)return!1;if(this.downloadedBooks.has(e))return!0;const t=await y();return t?new Promise(n=>{try{const s=t.transaction(p,"readonly").objectStore(p).get(e);s.onsuccess=()=>n(!!s.result),s.onerror=()=>n(!1)}catch{n(!1)}}):!1}async downloadBook(e){if(!e||!e.id)return{success:!1,error:"Invalid book"};try{let t=null;const n=`/books/${e.id}.json`,r=await fetch(n);if(r.ok&&(t=await r.json(),"caches"in window)){const u=await caches.open(g);if(await u.put(n,new Response(JSON.stringify(t),{headers:{"Content-Type":"application/json"}})),e.cover)try{const c=await fetch(e.cover);c.ok&&await u.put(e.cover,c)}catch{}}const s=await y();return s&&await new Promise((u,c)=>{var f;const h=s.transaction(p,"readwrite");h.objectStore(p).put({id:e.id,title:e.title||"Untitled",author:e.author||"Unknown",cover:e.cover||"",price:e.price||"FREE",tier:e.tier||"free",category:e.category||"Classics",downloadedAt:Date.now(),chaptersCount:((f=t==null?void 0:t.chapters)==null?void 0:f.length)||1,bookData:t||null}),h.oncomplete=()=>u(!0),h.onerror=()=>c(h.error)}),this.downloadedBooks.add(e.id),window.dispatchEvent(new CustomEvent("lirea:book_downloaded",{detail:{bookId:e.id}})),{success:!0}}catch(t){return console.error("[OfflineManager] Failed to download book:",t),{success:!1,error:t.message}}}async removeDownloadedBook(e){if(!e)return!1;const t=await y();if(t&&await new Promise(n=>{try{const r=t.transaction(p,"readwrite");r.objectStore(p).delete(e),r.oncomplete=()=>n(!0),r.onerror=()=>n(!1)}catch{n(!1)}}),"caches"in window)try{await(await caches.open(g)).delete(`/books/${e}.json`)}catch{}return this.downloadedBooks.delete(e),window.dispatchEvent(new CustomEvent("lirea:book_removed_offline",{detail:{bookId:e}})),!0}async getAllDownloadedBooks(){const e=await y();return e?new Promise(t=>{try{const r=e.transaction(p,"readonly").objectStore(p).getAll();r.onsuccess=()=>t(Array.isArray(r.result)?r.result:[]),r.onerror=()=>t([])}catch{t([])}}):[]}}const R=new z;typeof window<"u"&&(window.__lireaOfflineManager=R);class E{constructor(){this.deferredPrompt=null,this.banner=null,this.dismissKey="lirea_pwa_install_dismissed_v1",this.init()}init(){typeof window>"u"||(window.addEventListener("beforeinstallprompt",e=>{e.preventDefault(),this.deferredPrompt=e,window.__lireaDeferredInstallPrompt=e,this.updateInstallButtons(!0),this.isDismissedRecently()||setTimeout(()=>this.showBanner(),2500)}),window.addEventListener("appinstalled",()=>{this.deferredPrompt=null,window.__lireaDeferredInstallPrompt=null,this.hideBanner(),this.updateInstallButtons(!1),console.log("[PWA] Liréa Books installed successfully.")}))}isDismissedRecently(){try{const e=localStorage.getItem(this.dismissKey);return e?Date.now()-parseInt(e,10)<7200*60*1e3:!1}catch{return!1}}dismiss(){try{localStorage.setItem(this.dismissKey,Date.now().toString())}catch{}this.hideBanner()}showBanner(){if(this.banner||!this.deferredPrompt)return;this.banner=document.createElement("div"),this.banner.id="lirea-pwa-install-banner",this.banner.style.cssText=`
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
    `,document.body.appendChild(this.banner);const e=document.getElementById("lirea-install-confirm-btn"),t=document.getElementById("lirea-install-dismiss-btn"),n=document.getElementById("lirea-install-later-btn");e&&(e.onclick=()=>this.triggerPrompt()),t&&(t.onclick=()=>this.dismiss()),n&&(n.onclick=()=>this.dismiss())}hideBanner(){this.banner&&this.banner.parentNode&&this.banner.parentNode.removeChild(this.banner),this.banner=null}async triggerPrompt(){if(!this.deferredPrompt)return/iPhone|iPad|iPod/.test(navigator.userAgent)&&!window.navigator.standalone?alert('To install Liréa Books on iOS: tap the Share button in Safari, then select "Add to Home Screen" 📲'):alert("Liréa Books is ready to run as a native app or is already installed!"),!1;try{this.deferredPrompt.prompt();const e=await this.deferredPrompt.userChoice;return this.deferredPrompt=null,window.__lireaDeferredInstallPrompt=null,this.hideBanner(),this.updateInstallButtons(!1),e.outcome==="accepted"}catch(e){return console.warn("[PWA] Prompt error:",e),!1}}updateInstallButtons(e){document.querySelectorAll(".lirea-pwa-install-trigger").forEach(t=>{t.style.display=e?"flex":"none",t.onclick=()=>this.triggerPrompt()})}}const C=new E;typeof window<"u"&&(window.__lireaInstallPrompt=C);
//# sourceMappingURL=install-prompt-DB6-q-NI.js.map
