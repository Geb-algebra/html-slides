import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import Deck, { design, pageCount, selectedDesign } from "virtual:deck";
import { DeckControls } from "./DeckControls";
import { DeckFrame } from "./DeckFrame";
import { PortalTarget } from "./portal";
import styles from "./DeckApp.module.css";

type SlideState = {
  activeIndex: number;
  registerPage: (index: number, page: HTMLElement | null) => void;
};

const SlideStateContext = createContext<SlideState | null>(null);
const interactiveElements =
  "input,button,a,textarea,select,[contenteditable],[role=dialog],[role=slider],[data-interactive],video,audio";
const formatPage = (page: number) => String(page).padStart(2, "0");

function SlidePage({
  master,
  pageIndex,
  children,
}: {
  master: string;
  pageIndex: string;
  children?: ReactNode;
}) {
  const { activeIndex, registerPage } = useContext(SlideStateContext)!;
  const index = Number(pageIndex);
  const active = index === activeIndex;
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);
  const pageRef = useCallback(
    (page: HTMLElement | null) => registerPage(index, page),
    [index, registerPage],
  );
  const Master = selectedDesign.masters[master];

  return (
    <section
      ref={pageRef}
      data-page=""
      data-master={master}
      data-active={active ? "" : undefined}
      inert={!active}
      aria-hidden={!active}
    >
      <PortalTarget.Provider value={portal}>
        <Master>{children}</Master>
        <div ref={setPortal} data-portal="" />
      </PortalTarget.Provider>
      <span className="slide-number" aria-label={`ページ ${index + 1} / ${pageCount}`}>
        {formatPage(index + 1)} / {formatPage(pageCount)}
      </span>
    </section>
  );
}

const components = { SlidesMasterHost: SlidePage };

function previewIndex(key: string) {
  if (!import.meta.env.DEV) return 0;
  try {
    const stored = Number(sessionStorage.getItem(key));
    return Number.isInteger(stored) ? Math.min(Math.max(stored, 0), pageCount - 1) : 0;
  } catch {
    return 0;
  }
}

function nameTransitionElements(pages: Array<HTMLElement | undefined>) {
  const restore: Array<() => void> = [];
  for (const page of pages) {
    if (!page) continue;
    const ids = new Set<string>();
    for (const node of page.querySelectorAll<HTMLElement>("[data-id]")) {
      const id = node.dataset.id;
      if (!id || ids.has(id)) continue;
      ids.add(id);
      const property = "view-transition-name";
      const original = node.style.getPropertyValue(property);
      const priority = node.style.getPropertyPriority(property);
      const name = Array.from(id, (character) => character.codePointAt(0)!.toString(16)).join("-");
      node.style.setProperty(property, "slide-" + name);
      restore.push(() => node.style.setProperty(property, original, priority));
    }
  }
  return () => restore.forEach((reset) => reset());
}

export function DeckApp() {
  const storageKey = "slides:" + location.pathname;
  const [index, setIndex] = useState(() => previewIndex(storageKey));
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement));
  const [fullscreenError, setFullscreenError] = useState("");
  const [ready, setReady] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const pages = useRef(new Map<number, HTMLElement>());
  const previous = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const fullscreenButton = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<HTMLButtonElement | null>(null);
  const transition = useRef<ViewTransition | null>(null);

  const registerPage = useCallback((pageIndex: number, page: HTMLElement | null) => {
    if (page) pages.current.set(pageIndex, page);
    else pages.current.delete(pageIndex);
  }, []);

  useLayoutEffect(() => {
    pendingFocus.current?.focus();
    pendingFocus.current = null;
    if (import.meta.env.DEV) {
      try {
        sessionStorage.setItem(storageKey, String(index));
      } catch {
        // Preview still works when storage is unavailable.
      }
    }
  }, [index, storageKey]);

  useLayoutEffect(() => {
    const viewer = host.current!;
    function validate(event: Event) {
      const slide = pages.current.get(index);
      if (!slide || !selectedDesign.validateSlide) return;
      const report = (event as CustomEvent<string[]>).detail;
      report.push(...selectedDesign.validateSlide(slide, slide.dataset.master!));
    }
    viewer.addEventListener("slides:validate", validate);
    return () => viewer.removeEventListener("slides:validate", validate);
  }, [index]);

  useEffect(() => {
    let mounted = true;
    document.title = design;
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty(
      "--transition-duration",
      (selectedDesign.animation?.duration ?? 0.42) + "s",
    );
    rootStyle.setProperty("--transition-easing", selectedDesign.animation?.easing ?? "ease-in-out");
    void document.fonts.ready.then(() => {
      if (mounted) setReady(true);
    });
    return () => {
      mounted = false;
      transition.current?.skipTransition();
      rootStyle.removeProperty("--transition-duration");
      rootStyle.removeProperty("--transition-easing");
    };
  }, []);

  useEffect(() => {
    function onFullscreenChange() {
      const active = Boolean(document.fullscreenElement);
      if (active && document.activeElement === fullscreenButton.current)
        fullscreenButton.current?.blur();
      setFullscreen(active);
    }
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const move = useCallback(
    (delta: number) => {
      const target = index + delta;
      if (target < 0 || target >= pageCount || transition.current) return;

      function show() {
        const focused = document.activeElement;
        if (target === 0 && focused === previous.current) pendingFocus.current = next.current;
        if (target === pageCount - 1 && focused === next.current)
          pendingFocus.current = previous.current;
        setIndex(target);
      }

      if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        show();
        return;
      }

      const restore = nameTransitionElements([pages.current.get(index), pages.current.get(target)]);
      const animation = document.startViewTransition(() => flushSync(show));
      transition.current = animation;
      void animation.finished
        .catch(() => {})
        .finally(() => {
          restore();
          if (transition.current === animation) transition.current = null;
        });
    },
    [index],
  );

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setFullscreenError("");
    } catch {
      setFullscreenError("全画面表示を切り替えられませんでした。");
    }
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      const target = event.target;
      if (
        target instanceof Element &&
        !target.closest("[data-deck-controls]") &&
        target.closest(interactiveElements)
      )
        return;

      switch (event.key.toLowerCase()) {
        case "arrowleft":
        case "arrowup":
          move(-1);
          break;
        case "arrowright":
        case "arrowdown":
          move(1);
          break;
        case "f":
          if (document.fullscreenEnabled && !event.repeat) void toggleFullscreen();
          break;
        default:
          return;
      }
      event.preventDefault();
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [move, toggleFullscreen]);

  return (
    <div
      className={styles.deck + " viewer:bg-muted"}
      ref={host}
      data-deck=""
      data-ready={ready || undefined}
      data-slide-index={index + 1}
    >
      <DeckFrame
        fullscreen={fullscreen}
        controls={
          <DeckControls
            previous={previous}
            next={next}
            fullscreenButton={fullscreenButton}
            atStart={index === 0}
            atEnd={index === pageCount - 1}
            fullscreenEnabled={document.fullscreenEnabled}
            fullscreenError={fullscreenError}
            onPrevious={() => move(-1)}
            onNext={() => move(1)}
            onFullscreen={toggleFullscreen}
            onPrint={() => window.print()}
          />
        }
      >
        <SlideStateContext.Provider value={{ activeIndex: index, registerPage }}>
          <Deck components={components} />
        </SlideStateContext.Provider>
      </DeckFrame>
    </div>
  );
}
