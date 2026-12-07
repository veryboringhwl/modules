import { lazyCallable } from "../core/late.ts";
import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type React from "react";

export type ReactModalClassName =
  | string
  | {
      base?: string;
      afterOpen?: string;
      beforeClose?: string;
    };

export interface ReactModalProps {
  isOpen: boolean;
  children?: React.ReactNode;
  contentLabel?: string;
  aria?: Record<string, string>;
  role?: string;
  onAfterOpen?: (instance: { overlayEl: HTMLElement; contentEl: HTMLElement }) => void;
  onRequestClose?: (event: React.SyntheticEvent) => void;
  closeTimeoutMS?: number;
  ariaHideApp?: boolean;
  shouldFocusAfterRender?: boolean;
  shouldCloseOnEsc?: boolean;
  shouldCloseOnOverlayClick?: boolean;
  shouldReturnFocusAfterClose?: boolean;
  preventScroll?: boolean;
  parentSelector?: () => HTMLElement;
  portalClassName?: string;
  bodyOpenClassName?: string;
  overlayClassName?: ReactModalClassName;
  className?: ReactModalClassName;
  overlayRef?: (node: HTMLElement | null) => void;
  contentRef?: (node: HTMLElement | null) => void;
  id?: string;
  appElement?: HTMLElement | HTMLElement[];
  overlayElement?: (props: Record<string, unknown>, content: React.ReactNode) => React.ReactNode;
  contentElement?: (props: Record<string, unknown>, children: React.ReactNode) => React.ReactNode;
  style?: {
    overlay?: React.CSSProperties;
    content?: React.CSSProperties;
  };
}

export interface ReactModalAPI {
  (props: ReactModalProps): React.ReactElement | null;
  setAppElement(element: HTMLElement | HTMLElement[] | string): void;
  defaultProps: Record<string, unknown>;
  defaultStyles: Record<string, unknown>;
  propTypes: Record<string, unknown>;
}

const ready = mappings.export<ReactModalAPI>(
  "lib/react-modal",
  exportByProps("setAppElement", "defaultProps", "defaultStyles")
);

export const ReactModal: ReactModalAPI = lazyCallable("ReactModal", ready);
