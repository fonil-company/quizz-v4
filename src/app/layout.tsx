import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Consultoria Gratuita — Fonil Company",
  description: "Responda algumas perguntas sobre sua distribuidora ou indústria para agendar sua consultoria gratuita.",
  openGraph: {
    title: "Consultoria Gratuita para Distribuidoras e Indústrias",
    description: "Responda algumas perguntas sobre sua empresa para agendar sua consultoria gratuita com a Fonil.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#000000" };

// Rastreadores só rodam no site publicado: em `npm run dev` eles sujariam os dados reais.
const TRACKING = process.env.NODE_ENV === 'production';
const GTM_ID = 'GTM-56DH7DLW';
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '1014610764961858';
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || 'yjx5j5uhnu';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${poppins.variable} h-full`}>
      <head>{TRACKING && <>
        {/* Espelha os leads da Fonil para a planilha Google */}
        <Script id="fonil-sheet-mirror" strategy="beforeInteractive">{`
          (function () {
            var SHEET = "https://script.google.com/macros/s/AKfycbzhbtWJlzQDEH6U9uPRJpCtcyUhahPJbv6QNtR_EW0dKRKxAXWlEMqP0oEX8p7fWwvfvg/exec";
            var CRM = "crm-api.umbrellaecosystem.com.br/api/v1/webhooks/in";
            function enviar(body){try{fetch(SHEET,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:(typeof body==="string")?body:JSON.stringify(body)});}catch(e){}}
            var _fetch=window.fetch;
            if(_fetch){window.fetch=function(url,opts){try{var u=(typeof url==="string")?url:(url&&url.url)||"";if(u.indexOf(CRM)!==-1&&opts&&opts.body)enviar(opts.body);}catch(e){}return _fetch.apply(this,arguments);};}
            var _open=XMLHttpRequest.prototype.open,_send=XMLHttpRequest.prototype.send;
            XMLHttpRequest.prototype.open=function(m,url){this.__u=url;return _open.apply(this,arguments);};
            XMLHttpRequest.prototype.send=function(body){try{if(this.__u&&this.__u.indexOf(CRM)!==-1&&body)enviar(body);}catch(e){}return _send.apply(this,arguments);};
            if(navigator.sendBeacon){var _b=navigator.sendBeacon.bind(navigator);navigator.sendBeacon=function(url,data){try{if(url&&String(url).indexOf(CRM)!==-1&&data)enviar(data);}catch(e){}return _b(url,data);};}
          })();
        `}</Script>

        {/* Google Tag Manager */}
        <Script id="google-tag-manager" strategy="beforeInteractive">{`
          (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','${GTM_ID}');
        `}</Script>
      </>}</head>
      <body className="min-h-full font-sans">
        {TRACKING && <>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
            title="Google Tag Manager"
          />
        </noscript>
        </>}
        {children}

        {TRACKING && <>

        {/* Microsoft Clarity */}
        <Script id="ms-clarity" strategy="afterInteractive">{`
          (function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window,document,"clarity","script","${CLARITY_ID}");
        `}</Script>

        {/* Umbrella CRM - rastreamento e atribuição */}
        <Script
          id="umbrella-crm"
          src="https://crm-api.umbrellaecosystem.com.br/api/v1/public/t/1653db98-8aee-484d-9985-1cd7c9a6818d.js"
          strategy="afterInteractive"
        />

        {/* Meta Pixel */}
        <Script id="meta-pixel" strategy="afterInteractive">{`
          !function(f,b,e,v,n,t,s){
            if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)
          }(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
          fbq('init','${PIXEL_ID}');
          fbq('track','PageView');
        `}</Script>
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src={`https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
        </>}
      </body>
    </html>
  );
}
