import { UI } from "../components/encore.ts";
import { lazyComponent } from "../components/lazyComponent.ts";
import { selectFirst } from "../core/export.ts";
import { createApi, lateValue } from "../core/late.ts";
import { componentBySource, exportBySource, moduleBySource } from "../core/match.ts";
import { createStdPatcher, mappings } from "../core/scope.ts";
import { React as ReactRuntime } from "./react.ts";

import type { LazyComponent } from "../components/lazyComponent.ts";
import type {
  EnqueueSnackbar as EnqueueSnackbarT,
  OptionsObject as OptionsObjectT,
  useSnackbar as useSnackbarT
} from "notistack";
import type React from "react";

type CustomSnackbarOptions =
  | (Omit<OptionsObjectT, "key"> & { keyPrefix: string })
  | (OptionsObjectT & { identifier: string });
type CustomSnackbar = (
  element: React.ReactElement,
  options: CustomSnackbarOptions
) => ReturnType<EnqueueSnackbarT>;

type EnqueueImageSnackbarOptions = {
  message: string;
  imageSrc?: string | false;
};
type EnqueueImageSnackbar = (options: EnqueueImageSnackbarOptions) => ReturnType<EnqueueSnackbarT>;
type UseEnqueueImageSnackbar = () => EnqueueImageSnackbar;

type DirectEnqueueSnackbar = (
  message: Parameters<EnqueueSnackbarT>[0],
  options?: object
) => ReturnType<EnqueueSnackbarT>;
type CloseSnackbar = (key?: ReturnType<EnqueueSnackbarT>) => void;
type CloseSnackbarWithKeyPrefix = (prefix: string) => void;

type UseCustomSnackbar = () => {
  enqueueCustomSnackbar: CustomSnackbar;
  closeSnackbar: CloseSnackbar;
};
type UseCloseSnackbar = () => {
  closeSnackbar: CloseSnackbar;
  closeSnackbarWithKeyPrefix: CloseSnackbarWithKeyPrefix;
};
type UseDefaultSnackbar = () => {
  enqueueSnackbar: DirectEnqueueSnackbar;
  closeSnackbar: CloseSnackbar;
};

type NotistackProviderInstance = {
  enqueueSnackbar: DirectEnqueueSnackbar;
  closeSnackbar: CloseSnackbar;
  state: {
    snacks: Array<{ id: ReturnType<EnqueueSnackbarT> }>;
  };
};

export type SnackbarWrapperProps = { children?: React.ReactNode };
export type SnackbarLayoutProps = {
  leading?: React.ReactNode;
  center?: React.ReactNode;
  trailing?: React.ReactNode;
};
export type SnackbarCtaTextProps = {
  ctaText: React.ReactNode;
  onCtaClick?: () => void;
};
export type SnackbarImageProps = {
  src?: string | undefined;
  title: string;
  type: string;
};

export type NotistackApi = {
  enqueueSnackbar: DirectEnqueueSnackbar;
  enqueueCustomSnackbar: CustomSnackbar;
  enqueueImageSnackbar: EnqueueImageSnackbar;
  closeSnackbar: CloseSnackbar;
  closeSnackbarWithKeyPrefix: CloseSnackbarWithKeyPrefix;

  useSnackbar: typeof useSnackbarT;
  useDefaultSnackbar: UseDefaultSnackbar;
  useCustomSnackbar: UseCustomSnackbar;
  useCloseSnackbar: UseCloseSnackbar;
  useEnqueueImageSnackbar: UseEnqueueImageSnackbar;

  Snackbar: {
    Wrapper: LazyComponent<SnackbarWrapperProps>;
    Layout: LazyComponent<SnackbarLayoutProps>;
    CtaText: LazyComponent<SnackbarCtaTextProps>;
    Image: LazyComponent<SnackbarImageProps>;
  };
};

const patch = createStdPatcher("std/notistack");

export const notistackReady = patch.waitForGlobal<NotistackProviderInstance>(
  "__Internal.__NotistackProvider"
);

patch.file(/^\/xpui-modules\.js/, "provider", (source) =>
  source.replace(
    /(\w+\s*=\s*\w\.call\(this,[^)]+\)\s*\|\|\s*this\)\.enqueueSnackbar)/,
    "globalThis.__Internal.__NotistackProvider=$1"
  )
);

const requireProvider = lateValue("Notistack provider", notistackReady);

const enqueueSnackbar: DirectEnqueueSnackbar = (message, options) =>
  requireProvider().enqueueSnackbar(message, options);

const closeSnackbar: CloseSnackbar = (key) => {
  requireProvider().closeSnackbar(key);
};

const closeSnackbarWithKeyPrefix: CloseSnackbarWithKeyPrefix = (prefix) => {
  const { closeSnackbar: close, state } = requireProvider();

  for (const snack of state.snacks) {
    if (String(snack.id).startsWith(prefix)) {
      close(snack.id);
    }
  }
};

const createCustomKey = (prefix = "id") => prefix + "-" + Date.now() + Math.random();

const enqueueCustomSnackbar: CustomSnackbar = (element, options) => {
  if ("keyPrefix" in options) {
    const { keyPrefix, ...rest } = options;
    const key = createCustomKey(keyPrefix);
    return enqueueSnackbar(key, { variant: "headless", children: element, key, ...rest });
  }

  const { identifier, ...rest } = options;
  return enqueueSnackbar(identifier, { variant: "headless", children: element, ...rest });
};

const enqueueImageSnackbar: EnqueueImageSnackbar = ({ message, imageSrc }) => {
  const leading =
    imageSrc === false
      ? undefined
      : ReactRuntime.createElement(Notistack.Snackbar.Image, {
          src: imageSrc,
          title: message,
          type: "playlist"
        });

  return enqueueCustomSnackbar(
    ReactRuntime.createElement(
      Notistack.Snackbar.Wrapper,
      null,
      ReactRuntime.createElement(Notistack.Snackbar.Layout, {
        leading,
        center: ReactRuntime.createElement(
          UI.Text,
          { variant: "bodyMedium", semanticColor: "textBase" },
          message
        )
      })
    ),
    { identifier: message }
  );
};

export const Notistack: NotistackApi = createApi<NotistackApi>({
  enqueueSnackbar,
  enqueueCustomSnackbar,
  enqueueImageSnackbar,
  closeSnackbar,
  closeSnackbarWithKeyPrefix,

  useSnackbar: mappings.export<typeof useSnackbarT>(
    "notistack/useSnackbar",
    exportBySource(/^function\(\)\{return\(0,[a-zA-Z_$][\w$]*\.useContext\)\([a-zA-Z_$][\w$]*\)\}$/)
  ),
  useDefaultSnackbar: mappings.export<UseDefaultSnackbar>(
    "notistack/useDefaultSnackbar",
    exportBySource({
      matches: ["enqueueSnackbar", 'variant:"default"', "keyPrefix"],
      mode: "all"
    })
  ),
  useCustomSnackbar: mappings.export<UseCustomSnackbar>(
    "notistack/useCustomSnackbar",
    exportBySource({ matches: ["enqueueCustomSnackbar", "headless"], mode: "all" })
  ),
  useCloseSnackbar: mappings.export<UseCloseSnackbar>(
    "notistack/useCloseSnackbar",
    exportBySource("closeSnackbarWithKeyPrefix")
  ),
  useEnqueueImageSnackbar: mappings.export<UseEnqueueImageSnackbar>(
    "notistack/useEnqueueImageSnackbar",
    exportBySource(/\(\(\{[^}]*,\s*imageSrc/)
  ),

  Snackbar: {
    Wrapper: lazyComponent<SnackbarWrapperProps>(
      mappings.export<any>(
        "notistack/Snackbar/Wrapper",
        componentBySource({ matches: ["encore-light-theme", "elevated"], mode: "all" })
      )
    ),
    Layout: lazyComponent<SnackbarLayoutProps>(
      mappings.export<any>(
        "notistack/Snackbar/Layout",
        componentBySource({ matches: ["leading", "center", "trailing"], mode: "all" })
      )
    ),
    CtaText: lazyComponent<SnackbarCtaTextProps>(
      mappings.export<any>("notistack/Snackbar/CtaText", componentBySource("ctaText"))
    ),
    Image: lazyComponent<SnackbarImageProps>(
      mappings.module<any>(
        "notistack/Snackbar/Image",
        moduleBySource({ matches: ["fadeIn:!0,images:", "SIZE_24"], mode: "all" }),
        selectFirst
      )
    )
  }
});
