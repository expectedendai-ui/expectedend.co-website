import * as React from "react";
import { useTranslation } from "react-i18next";
import styles from "./link-tools.module.css";

/** Opens the pop-up from another page ("All tools" on each tool). */
export const LINK_TOOLS_HASH = "#tools";

const TOOLS = [
  { name: "Link Saver", note: "passcode", href: "/link-decoder/", logo: "link", color: "#8fb0ff" },
  { name: "QR Maker", note: "open", href: "/link-tools/qr/", logo: "qr", color: "#ffc45c" },
  { name: "Signature Maker", note: "open", href: "/link-tools/signature/", logo: "signature", color: "#ffa496" },
  { name: "Map Maker", note: "open", href: "/link-tools/maps/", logo: "maps", color: "#6fdccf" },
] as const;

// shortcut: the pop-up speaks every language, the tools themselves are English. Translate them if visitors ask.
export function LinkToolsDialog({ onClose, returnFocusTo }: { onClose: () => void; returnFocusTo: HTMLElement | null }) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();
  const { t } = useTranslation("content");

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    return () => (returnFocusTo ?? document.querySelector<HTMLElement>('[data-tone="link-decoder"] a'))?.focus();
  }, [returnFocusTo]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.head}>
        <img src="/link-tools/logos/link.svg" alt="" width="54" height="54" />
        <div>
          <h2 id={titleId}>Link Decoder</h2>
          <p>{t("linkTools.question")}</p>
        </div>
        <button type="button" aria-label={t("linkTools.close")} onClick={onClose}>×</button>
      </div>
      <div className={styles.tiles}>
        {TOOLS.map(({ name, note, href, logo, color }) => (
          <a key={name} className={styles.tile} href={href} style={{ "--tile": color } as React.CSSProperties}>
            <img src={`/link-tools/logos/${logo}.svg`} alt="" width="82" height="82" />
            <span>
              <strong>{name}</strong>
              <span>{t(`linkTools.${logo}`)}</span>
              <small>{t(`linkTools.${note}`)}</small>
            </span>
          </a>
        ))}
      </div>
    </dialog>
  );
}

/** The card's picture: the four logos circle, and each one takes its turn in front. */
export function LinkToolsOrbit() {
  return (
    <span className={styles.orbit} aria-hidden="true">
      {TOOLS.map(({ logo }, index) => (
        <img key={logo} src={`/link-tools/logos/${logo}.svg`} alt="" width="148" height="148" style={{ animationDelay: `${index * 3 - 12}s` }} />
      ))}
    </span>
  );
}
