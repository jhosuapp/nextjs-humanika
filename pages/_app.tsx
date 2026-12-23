import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { GoogleTagManager } from "@next/third-parties/google";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { appWithTranslation, useTranslation } from "next-i18next/pages";
import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import Script from "next/script";
import { useEffect } from "react";

import { jakarta } from "@/src/config/fonts/fonts";
import { CookieConsent } from "@/src/shared/components/cookie-consent/CookieConsent";
import { CustomScrollbar } from "@/src/shared/components/custom-scrollbar/CustomScrollbar";
import { SmoothScroll } from "@/src/shared/components/smoth-scroll/SmoothScroll";
import { ThemeTransitionOverlay } from "@/src/shared/components/theme-transition/ThemeTransitionOverlay";
import { Toast } from "@/src/shared/components/toast/Toast";
import { Footer } from "@/src/shared/layouts/footer/Footer";
import { Header } from "@/src/shared/layouts/header/Header";
import { useLenisStore } from "@/src/shared/stores/lenis.store";

import "@/src/styles/globals.css";

config.autoAddCss = false;

/** Jumps, no animation. */
const scrollToTop = () => {
  useLenisStore.getState().lenis?.scrollTo(0, { immediate: true, force: true });
};

function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const { t } = useTranslation("common");

  useEffect(() => {
    document.documentElement.lang = router.locale ?? "es";
  }, [router.locale]);

  useEffect(() => {
    // Going back or forward must not move the page that is still in view.
    window.history.scrollRestoration = "manual";
    scrollToTop();
  }, []);

  return (
    // reducedMotion="user": every framer-motion animation honours the OS
    // "reduce motion" setting (transforms off, opacity fades kept).
    <MotionConfig reducedMotion="user">
    <div className={`${jakarta.variable} contents`}>
      <SmoothScroll />
      <CustomScrollbar />
      <Header t={t} />
      {/* New pages start at the top, once the curtain hides the old one. */}
      <AnimatePresence mode="wait" onExitComplete={scrollToTop}>
        <motion.div key={router.asPath}>
          <Component {...pageProps} />
        </motion.div>
      </AnimatePresence>
      <Footer t={t} />
      <CookieConsent t={t} />
      <ThemeTransitionOverlay />
      <Toast t={t} />
      <GoogleTagManager gtmId="GTM-T99QFB7B" />

      <Script
        id="google-ads-gtag"
        src="https://www.googletagmanager.com/gtag/js?id=AW-18323529905"
        strategy="afterInteractive"
      />
      <Script id="google-ads-conversion" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'AW-18323529905');
        gtag('event', 'conversion', {
          send_to: 'AW-18323529905/2vOkCI2psdAcELHBq6FE',
          value: 1.0,
          currency: 'COP'
        });`}
      </Script>
    </div>
    </MotionConfig>
  );
}

export default appWithTranslation(App);
