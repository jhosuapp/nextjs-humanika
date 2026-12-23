import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRightLong } from "@fortawesome/free-solid-svg-icons";
import {
  motion,
  useMotionValue,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef, type CSSProperties, type JSX } from "react";

import type { ITranslations } from "@/src/shared/interfaces/i18n.interface";
import type { CaseStudyEntry } from "@/src/features/case-studies/types/case-study.types";
import { HeroItem } from "@/src/shared/components/motion/HeroItem";
import { SplitTitle } from "@/src/shared/components/stage/SplitTitle";
import { DepthLayer } from "@/src/shared/components/stage/DepthLayer";
import { depthMapOf } from "@/src/shared/helpers/depth-map";
import { CustomLink } from "@/src/shared/components/custom-link/CustomLink";

import styles from "./cases-gallery.module.css";

/** Same condition as the CSS: wide screens without reduced motion. */
const PINNED =
  "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/** Share of the pinned scroll spent resting at each end. */
const REST = 0.06;

type CardProps = {
  t: ITranslations;
  item: CaseStudyEntry;
  index: number;
  total: number;
  progress: MotionValue<number>;
  pinned: MotionValue<number>;
  onFocus: () => void;
};

const Card = ({
  t,
  item,
  index,
  total,
  progress,
  pinned,
  onFocus,
}: CardProps): JSX.Element => {
  const ns = item.slug;
  // Distance (in cards) from the centre of the screen; 0 when flat.
  const distance = useTransform([progress, pinned], ([p, on]: number[]) =>
    on ? Math.max(-1.4, Math.min(1.4, index - p * (total - 1))) : 0,
  );
  const rotateY = useTransform(distance, (d) => d * -34);
  const z = useTransform(distance, (d) => Math.abs(d) * -260);
  const imageX = useTransform(distance, (d) => `${d * -9}%`);
  const categories = t(`${ns}:categories`, { returnObjects: true }) as string[];

  return (
    <motion.li className={styles.cell} style={{ rotateY, z }} onFocus={onFocus}>
      <CustomLink to={`/casos-de-exito/${ns}`} className={styles.card}>
        <figure className={styles.media}>
          <motion.span className={styles.mediaInner} style={{ x: imageX }}>
            <Image
              src={item.cover}
              alt={t(`${ns}:hero.imageAlt`) as string}
              fill
              priority={index === 0}
              sizes="(max-width: 1023px) 90vw, 32rem"
              className={styles.image}
            />
            <DepthLayer src={depthMapOf(item.cover)} />
          </motion.span>
          <span className={styles.logo} data-plate={ns}>
            <Image
              src={item.logo}
              alt={item.client}
              width={120}
              height={48}
              unoptimized
            />
          </span>
        </figure>
        <div className={styles.body}>
          <p className={styles.eyebrow}>{t(`${ns}:hero.eyebrow`) as string}</p>
          <h2 className={styles.title}>{t(`${ns}:hero.title`) as string}</h2>
          <p className={styles.excerpt}>{t(`${ns}:card.excerpt`) as string}</p>
          <ul className={styles.tags}>
            {categories.map((category) => (
              <li key={category}>{category}</li>
            ))}
          </ul>
          <span className={styles.more}>
            {t("card.readMore") as string}
            <FontAwesomeIcon icon={faArrowRightLong} aria-hidden="true" />
          </span>
        </div>
      </CustomLink>
    </motion.li>
  );
};

type CasesGalleryProps = {
  t: ITranslations;
  cases: ReadonlyArray<CaseStudyEntry>;
};

/**
 * Page hero and gallery in one screen: the title stays on top while every case
 * passes below as a large card. On desktop the section is pinned and vertical
 * scroll drives a 3D coverflow; on mobile (or reduced motion) it's a plain
 * vertical list. The layout switch lives in CSS, so there is no layout shift.
 */
const CasesGallery = ({ t, cases }: CasesGalleryProps): JSX.Element => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const travel = useMotionValue(0);
  const pinned = useMotionValue(0);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  // Short rest on the first and last cards before the page moves on.
  const progress = useTransform(scrollYProgress, [REST, 1 - REST], [0, 1]);
  const x = useTransform(
    [progress, travel],
    ([p, distance]: number[]) => -p * distance,
  );

  useEffect(() => {
    const query = window.matchMedia(PINNED);
    const measure = () => {
      const track = trackRef.current;
      const first = track?.children[0] as HTMLElement | undefined;
      const last = track?.children[cases.length - 1] as HTMLElement | undefined;
      pinned.set(query.matches ? 1 : 0);
      travel.set(
        query.matches && first && last ? last.offsetLeft - first.offsetLeft : 0,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (trackRef.current) observer.observe(trackRef.current);
    query.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      query.removeEventListener("change", measure);
    };
  }, [cases.length, pinned, travel]);

  // Keyboard users: bring the focused card to the centre.
  const focusCard = (index: number) => {
    const section = sectionRef.current;
    if (!section || !pinned.get() || !section.querySelector(":focus-visible"))
      return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const range = section.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + range * (REST + ((1 - 2 * REST) * index) / (cases.length - 1)),
    });
  };

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      style={{ "--count": cases.length } as CSSProperties}
    >
      <div className={styles.viewport}>
        <header className={styles.head}>
          <SplitTitle text={t("hero.title") as string} accentWords={2} />
          <HeroItem as="p" order={2} className={styles.description}>
            {t("hero.description") as string}
          </HeroItem>
        </header>
        <HeroItem order={3} className={styles.stage}>
          <motion.ul ref={trackRef} className={styles.track} style={{ x }}>
            {cases.map((item, index) => (
              <Card
                key={item.slug}
                t={t}
                item={item}
                index={index}
                total={cases.length}
                progress={progress}
                pinned={pinned}
                onFocus={() => focusCard(index)}
              />
            ))}
          </motion.ul>
        </HeroItem>
        <div className={styles.progress} aria-hidden="true">
          <motion.span style={{ scaleX: progress }} />
        </div>
      </div>
    </section>
  );
};

export { CasesGallery };
