import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay } from '@fortawesome/free-solid-svg-icons';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState, type JSX } from 'react';

import type { ITranslations } from '@/src/shared/interfaces/i18n.interface';
import { VIDEOS } from '@/src/features/bot/data/bot-content';
import { BotStage } from '@/src/features/bot/views/BotStage';
import { ChatPanel } from '@/src/features/bot/components/chat-panel/ChatPanel';
import { useBotEngine } from '@/src/features/bot/hooks/useBotEngine';
import { useMicPermission } from '@/src/features/bot/hooks/useMicPermission';
import { useHasOpened } from '@/src/shared/hooks/useHasOpened';

import styles from './bot-embed.module.css';

/** First frame of the video, light enough to paint the hero before it loads. */
const POSTER = '/images/bot-poster.webp';

interface Props {
  t: ITranslations;
}

const BotEmbedInner = ({ t }: Props): JSX.Element => {
  const router = useRouter();
  const locale = router.locale ?? 'es';

  const { permission, request } = useMicPermission();
  const engine = useBotEngine({ locale });

  // El permiso del micrófono NO se pide aquí: el motor lo abre (y el navegador
  // lo pide) al terminar el saludo. `request` queda para el PermissionGate si
  // la persona lo rechaza.
  const autoStartedRef = useRef(false);
  useEffect(() => {
    if (engine.state === 'IDLE' && !autoStartedRef.current) {
      autoStartedRef.current = true;
      engine.start();
    }
  }, [engine.state, engine.start]);

  return (
    <>
      <BotStage
        t={t}
        engine={engine}
        permission={permission}
        onRequestPermission={request}
        embedded
      />
      <ChatPanel t={t} embedded />
    </>
  );
};


const BotEmbed = ({ t }: Props): JSX.Element => {
  const [armed, setArmed] = useState(false);

  // The poster paints first; the looping video (~470 KB) waits until the page is
  // open: phones cannot decode it and move the curtain at the same time.
  const isVideoReady = useHasOpened();

  return (
    <div className={styles.wrapper}>
      {/* The largest image of the first screen: ahead of the rest. */}
      <Head>
        <link key="poster" rel="preload" as="image" href={POSTER} fetchPriority="high" />
      </Head>
      <div className={`${styles.frame} gl-gradient-box`}>
        <video
          className={styles.previewVideo}
          src={isVideoReady ? VIDEOS.defaultWait : undefined}
          poster={POSTER}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
        {armed ? (
          <BotEmbedInner t={t} />
        ) : (
          <button
            type="button"
            className={styles.playBtn}
            onClick={() => setArmed(true)}
          >
            <FontAwesomeIcon icon={faPlay} aria-hidden="true" />
            <span>{ t('wakeWords.initBot') }</span>
          </button>
        )}
      </div>
    </div>
  );
};
export { BotEmbed };
