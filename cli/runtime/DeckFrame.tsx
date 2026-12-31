import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import styles from "./DeckFrame.module.css";

const pageWidth = 1280;
const pageHeight = 720;

function frameSpace(element: HTMLElement, axis: "inline" | "block") {
  const style = getComputedStyle(element);
  return axis === "inline"
    ? parseFloat(style.paddingLeft) +
        parseFloat(style.paddingRight) +
        parseFloat(style.borderLeftWidth) +
        parseFloat(style.borderRightWidth)
    : parseFloat(style.paddingTop) +
        parseFloat(style.paddingBottom) +
        parseFloat(style.borderTopWidth) +
        parseFloat(style.borderBottomWidth);
}

export function DeckFrame({
  children,
  controls,
  fullscreen,
}: {
  children: ReactNode;
  controls: ReactNode;
  fullscreen: boolean;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const outerFrame = useRef<HTMLDivElement>(null);
  const innerFrame = useRef<HTMLDivElement>(null);
  const tongue = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const area = viewport.current!;
    const outer = outerFrame.current!;
    const inner = innerFrame.current!;
    const toolbar = tongue.current!;

    function fit() {
      const width = area.clientWidth - frameSpace(outer, "inline") - frameSpace(inner, "inline");
      const height =
        area.clientHeight -
        toolbar.offsetHeight -
        frameSpace(outer, "block") -
        frameSpace(inner, "block");
      setScale(Math.max(0, Math.min(width / pageWidth, height / pageHeight)));
    }

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(area);
    observer.observe(toolbar);
    return () => observer.disconnect();
  }, [fullscreen]);

  return (
    <main className={styles.main}>
      <div className={styles.viewport} ref={viewport}>
        <div className={styles.frame} data-slide-frame="">
          <div className={styles.outer} ref={outerFrame}>
            <div
              className={
                styles.inner +
                " viewer:rounded-[13px] viewer:border viewer:border-border viewer:bg-muted viewer:inset-shadow-md"
              }
              data-slide-frame-inner=""
              ref={innerFrame}
            >
              <div className={styles.slot} style={{ "--page-scale": scale } as CSSProperties}>
                <div className={styles.pages} data-pages="">
                  {children}
                </div>
              </div>
            </div>
          </div>
          <div className={styles.tongue} ref={tongue} data-slide-frame-tongue="">
            {controls}
          </div>
        </div>
      </div>
    </main>
  );
}
