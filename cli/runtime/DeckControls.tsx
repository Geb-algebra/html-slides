import type { Ref } from "react";
import { ChevronLeft, ChevronRight, Maximize, Printer } from "lucide-react";
import { Button } from "./ui/button";
import styles from "./DeckControls.module.css";

type DeckControlsProps = {
  previous: Ref<HTMLButtonElement>;
  next: Ref<HTMLButtonElement>;
  fullscreenButton: Ref<HTMLButtonElement>;
  atStart: boolean;
  atEnd: boolean;
  fullscreenEnabled: boolean;
  fullscreenError: string;
  onPrevious: () => void;
  onNext: () => void;
  onFullscreen: () => Promise<void>;
  onPrint: () => void;
};

export function DeckControls({
  previous,
  next,
  fullscreenButton,
  atStart,
  atEnd,
  fullscreenEnabled,
  fullscreenError,
  onPrevious,
  onNext,
  onFullscreen,
  onPrint,
}: DeckControlsProps) {
  return (
    <nav className={styles.controls} data-deck-controls="" aria-label="スライド操作">
      <Button
        variant="outline"
        size="icon"
        ref={previous}
        data-previous=""
        aria-label="前のページ"
        title="前のページ"
        disabled={atStart}
        onClick={onPrevious}
      >
        <ChevronLeft aria-hidden="true" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        ref={next}
        data-next=""
        aria-label="次のページ"
        title="次のページ"
        disabled={atEnd}
        onClick={onNext}
      >
        <ChevronRight aria-hidden="true" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        ref={fullscreenButton}
        data-fullscreen=""
        aria-label="全画面表示"
        title="全画面表示"
        disabled={!fullscreenEnabled}
        onClick={onFullscreen}
      >
        <Maximize aria-hidden="true" />
      </Button>
      <Button variant="outline" size="icon" data-print="" aria-label="PDFに保存" title="PDFに保存" onClick={onPrint}>
        <Printer aria-hidden="true" />
      </Button>
      <span
        className={styles.status + " viewer:font-sans viewer:text-sm"}
        data-fullscreen-status=""
        role="status"
      >
        {fullscreenError}
      </span>
    </nav>
  );
}
