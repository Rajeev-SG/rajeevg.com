import Script from "next/script"

const GTM_SCRIPT_ORIGIN = "https://www.googletagmanager.com"

export function TagManagerScript({ gtmId }: { gtmId: string }) {
  const noscriptUrl = `${GTM_SCRIPT_ORIGIN}/ns.html?id=${gtmId}`

  return (
    <>
      <Script id="google-tag-manager" strategy="afterInteractive">
        {`
          (function(w,d,s,l,i,u){
            w[l]=w[l]||[];
            w[l].push({'gtm.start': new Date().getTime(), event:'gtm.js'});
            var loaded=false;
            function load(){
              if(loaded) return; loaded=true;
              var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),
                dl=l!='dataLayer'?'&l='+l:'';
              j.async=true;
              j.src=u + '/gtm.js?id=' + i + dl;
              f.parentNode.insertBefore(j,f);
            }
            // Keep ~300 KB of Google tags off the critical path: load them once the
            // page has loaded (500 ms idle cap), or on the first interaction, whichever is first.
            // Events pushed to dataLayer in the meantime are queued and replayed.
            ['pointerdown','keydown','scroll','touchstart'].forEach(function(t){
              w.addEventListener(t, load, {once:true, passive:true});
            });
            function idle(){ ('requestIdleCallback' in w) ? w.requestIdleCallback(load,{timeout:500}) : setTimeout(load,500); }
            if(d.readyState==='complete') idle(); else w.addEventListener('load', idle, {once:true});
          })(window,document,'script','dataLayer',${JSON.stringify(gtmId)},${JSON.stringify(GTM_SCRIPT_ORIGIN)});
        `}
      </Script>
      <noscript>
        <iframe
          src={noscriptUrl}
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
        />
      </noscript>
    </>
  )
}
