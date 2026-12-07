import { Locale } from "../api/locale.ts";
import { getRegistry } from "../core/registry.ts";
import { CloseIcon, Dialog } from "./app.ts";
import { UI } from "./encore.ts";

import type { DialogProps } from "./app.ts";
import type React from "react";

const getRootChildrenRegistry = () => getRegistry<React.ReactElement>("rootChild");

let ref: React.ReactElement | undefined;

export function display({
  title,
  content,
  isLarge,
  template = true
}: {
  title: string;
  content: React.ReactElement;
  isLarge: boolean;
  template?: boolean;
}) {
  hide();

  const element = (
    <PopupModal contentLabel={title} isEmbedWidgetGenerator={isLarge} template={template}>
      {content}
    </PopupModal>
  );

  ref = element as React.ReactElement;
  getRootChildrenRegistry().add(element as React.ReactElement);
}

export function hide() {
  if (ref) {
    getRootChildrenRegistry().delete(ref);
    ref = undefined;
  }
}

interface PopupModalProps {
  contentLabel: string;
  children: React.ReactNode;
  isEmbedWidgetGenerator: boolean;
  template?: boolean;
}

const dialogProps: Omit<DialogProps, "children"> = {
  animated: true,
  isOpen: true,
  shouldCloseOnEsc: true,
  shouldCloseOnOverlayClick: true,
  onRequestClose: hide
};

const PopupModal = (props: PopupModalProps) => {
  const containerClass = props.isEmbedWidgetGenerator
    ? "std-modal__container std-modal__container--large"
    : "std-modal__container";
  const headerClass = "std-modal__header";
  const closeClass = "std-modal__close";
  const contentClass = "std-modal__content";

  return (
    <Dialog {...dialogProps} contentLabel={props.contentLabel}>
      {props.template ? (
        <div className={containerClass}>
          <div className={headerClass}>
            <div>
              <UI.Text as="h1" paddingBottom="tighter-4" variant="titleSmall">
                {props.contentLabel}
              </UI.Text>
            </div>
            <UI.ButtonIcon
              aria-label={Locale.get("close")}
              className={closeClass}
              condensed
              onClick={hide}
              size="small"
            >
              <CloseIcon fill="white" height={16} size="small" width={16} />
            </UI.ButtonIcon>
          </div>
          <div className={contentClass} style={{ flex: 1, minHeight: 0 }}>
            {props.children}
          </div>
        </div>
      ) : (
        props.children
      )}
    </Dialog>
  );
};
