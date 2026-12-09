import Script from 'next/script'
import { tracking } from '@/lib/site'

/** Agente de chat de PushLeads: se carga también en desarrollo para poder verlo en local. */
const ChatAgent = () => <Script src="https://pushleads.co/api/widget" data-agent-id={tracking.pushleadsAgent} strategy="lazyOnload" />

/**
 * Conversiones:
 * - Clics en WhatsApp, agenda, correo y teléfono: generate_lead en GA4 y Contact en Meta.
 * - Clics hacia /contacto/: solo clic_contacto (ir a la página no es todavía un lead).
 * - Formulario de Pushleads (iframe): form_start la primera vez que el usuario entra al formulario,
 *   y generate_lead si el iframe avisa por postMessage que se envió.
 */
const leadsScript = `(function(){
function ga(){if(typeof gtag==='function')gtag.apply(null,arguments)}
function px(){if(typeof fbq==='function')fbq.apply(null,arguments)}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'',m=null;
if(/wa\\.me|wa\\.link|api\\.whatsapp|web\\.whatsapp/i.test(h))m='whatsapp';else if(/calendar\\.app\\.google|calendar\\.google|#agenda/i.test(h))m='agenda';else if(/^mailto:/i.test(h))m='email';else if(/^tel:/i.test(h))m='telefono';
else if(/\\/contacto\\/|\\/en\\/contact\\//.test(h)){ga('event','clic_contacto',{page_path:location.pathname});return}
if(!m)return;ga('event','generate_lead',{method:m,link_url:h,page_path:location.pathname});ga('event','clic_'+m,{page_path:location.pathname});px('track','Contact',{content_name:m});},true);
var started=false;window.addEventListener('blur',function(){var f=document.activeElement;if(started||!f||f.tagName!=='IFRAME'||!/pushleads\\.co/.test(f.src||''))return;started=true;ga('event','form_start',{method:'formulario_contacto',page_path:location.pathname});});
var sent=false;window.addEventListener('message',function(e){if(sent||!/^https:\\/\\/([a-z0-9-]+\\.)?pushleads\\.co$/.test(e.origin))return;var d=e.data;try{d=typeof d==='string'?d:JSON.stringify(d)}catch(_){return}
if(!/submit|success|enviad|complete|lead_created|form_sent/i.test(d||''))return;sent=true;ga('event','generate_lead',{method:'formulario_contacto',page_path:location.pathname});px('track','Lead',{content_name:'formulario_contacto'});});
})();`

/** Analítica (solo en producción) y chat. GA4 carga tras la hidratación para no perder visitas cortas. */
export function Integrations() {
  if (process.env.NODE_ENV !== 'production') return <ChatAgent />
  const [primaryGa] = tracking.ga

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${primaryGa}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());${tracking.ga
          .map((id) => `gtag('config','${id}');`)
          .join('')}`}
      </Script>
      <Script id="ga-leads" strategy="afterInteractive">
        {leadsScript}
      </Script>
      <Script id="clarity-init" strategy="lazyOnload">
        {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","${tracking.clarity}");`}
      </Script>
      <Script id="fb-pixel" strategy="lazyOnload">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${tracking.facebookPixel}');fbq('track','PageView');`}
      </Script>
      <ChatAgent />
    </>
  )
}
