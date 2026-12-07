import {
  selectAny,
  selectComponent,
  selectFirst,
  selectFunction,
  selectWhere
} from "../core/export.ts";
import {
  componentByName,
  componentBySource,
  exportByProps,
  moduleBySource
} from "../core/match.ts";
import { mappings } from "../core/scope.ts";
import { lazyComponent } from "./lazyComponent.ts";

import type { LazyComponent } from "./lazyComponent.ts";
import type { IconProps } from "./types.tsx";
import type React from "react";

export const Slider = lazyComponent<any>(
  mappings.deferModule<any>("component/Slider", moduleBySource("progressBarRef"), selectFirst)
);

export const Toggle = lazyComponent<any>(
  mappings.deferExport<any>(
    "component/Toggle",
    componentBySource({ matches: ["onSelected", "condensed", 'type:"checkbox"'], mode: "all" })
  )
);

export const TracklistRow = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/TracklistRow",
    moduleBySource('"data-testid":"track-icon"'),
    selectFirst
  )
);

export const QRCode = lazyComponent<any>(
  mappings.deferExport<any>("component/QRCode", componentByName("QRCode"))
);

export const ProgressBarBase = lazyComponent<any>(
  mappings.deferExport<any>("component/ProgressBarBase", componentByName("ProgressBarBase"))
);

export const ScrollCardWrapper = lazyComponent<any>(
  mappings.deferExport<any>("component/ScrollCardWrapper", componentByName("ScrollCardWrapper"))
);

export const Cards = {
  Generic: lazyComponent<any>(
    mappings.deferExport<any>(
      "component/Cards/Generic",
      componentBySource({
        matches: [
          "OnMouseDown",
          /^[^;]*headerText/,
          /^[^;]*featureIdentifier/,
          /^[^;]*renderCardImage/
        ],
        mode: "all"
      })
    )
  ),
  HeroGeneric: lazyComponent<any>(
    mappings.deferExport<any>(
      "component/Cards/HeroGeneric",
      componentBySource("herocard-click-handler")
    )
  ),
  CardImage: lazyComponent<any>(
    mappings.deferExport<any>("component/Cards/CardImage", componentBySource('"card-image"'))
  )
};

export const Menus = {
  Album: lazyComponent<any>(
    mappings.deferExport<any>("component/Menus/Album", componentBySource(/value:"album"/))
  ),
  PodcastShow: lazyComponent<any>(
    mappings.deferExport<any>("component/Menus/PodcastShow", componentBySource(/value:"show"/))
  ),
  Artist: lazyComponent<any>(
    mappings.deferExport<any>("component/Menus/Artist", componentBySource(/value:"artist"/))
  ),
  Track: lazyComponent<any>(
    mappings.deferExport<any>("component/Menus/Track", componentBySource(/value:"track"/))
  ),
  Playlist: lazyComponent<any>(
    mappings.deferModule<any>(
      "component/Menus/Playlist",
      moduleBySource({
        matches: ["isRootlistable", "canAdministratePermissions", "isPublished"],
        mode: "all"
      }),
      selectAny
    )
  )
};

export const Nav = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/Nav",
    moduleBySource({ matches: ["navigationalRoot", "noLink"], mode: "all" }),
    selectFirst
  )
);

export const Link = lazyComponent<any>(
  mappings.deferExport<any>("component/Link", componentBySource("pageId"))
);

export const ContextMenu = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/ContextMenu",
    moduleBySource({
      matches: ["blockDismissClickPropagation", "portalContainer", "tippyInstance"],
      mode: "all"
    }),
    selectFirst,
    { needle: "blockDismissClickPropagation" }
  )
);

export const RightClickMenu = lazyComponent<any>(
  mappings.deferExport<any>(
    "component/RightClickMenu",
    componentBySource({ matches: ["action", "open", "trigger", "right-click"], mode: "all" })
  )
);

export const Tooltip = lazyComponent<any>(
  mappings.deferExport<any>(
    "component/Tooltip",
    componentBySource({
      matches: ['action:"open"', 'trigger:"hover-or-focus"', 'role:"tooltip"'],
      mode: "all"
    })
  )
);

export const Menu = lazyComponent<any>(
  mappings.deferExport<any>(
    "component/Menu",
    componentBySource({
      matches: ["useLegacyLayout", "onFocusVerticalItem", "getInitialFocusElement"],
      mode: "all"
    }),
    (value) => value,
    { needle: "useLegacyLayout" }
  )
);

export const MenuItem = lazyComponent<any>(
  mappings.deferExport<any>(
    "component/MenuItem",
    componentBySource({
      matches: ["textValue:e.textValue", "showFullTextOnHover:e.showFullTextOnHover"],
      mode: "all"
    })
  )
);

export const MenuItemSubMenu = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/MenuItemSubMenu",
    moduleBySource({ matches: ["subMenuIcon", "displayText"], mode: "all" }),
    selectFirst
  )
);

export const FilterBox = lazyComponent<any>(
  mappings.deferExport<any>("component/FilterBox", componentBySource("filterBoxApiRef"))
);

export const SortBox = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/SortBox",
    moduleBySource({ matches: ["useToolbarButtonStyle", "sortOptions"], mode: "all" }),
    selectFirst
  )
);

export const MenuTrigger = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/MenuTrigger",
    moduleBySource({ matches: ['action:"toggle"', 'trigger:"click"'], mode: "all" }),
    selectFirst
  )
);

export const ScrollableContainer = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/ScrollableContainer",
    moduleBySource({ matches: ["scrollLeft", "showButtons"], mode: "all" }),
    selectComponent
  )
);

export const ListBox = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/ListBox",
    moduleBySource({ matches: ["react-aria-ListBoxItem"], mode: "all" }),
    selectComponent
  )
);

export const CarouselItem = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/CarouselItem",
    moduleBySource(/data-carousel-item"\s*:\s*!0/),
    selectComponent
  )
);

export const DragToScroll = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/DragToScroll",
    moduleBySource({ matches: ["dragToScrollOptions", "scrollToStartKey"], mode: "all" }),
    selectFirst
  )
);

export const ListBoxItem = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/ListBoxItem",
    moduleBySource({ matches: ["react-aria-ListBoxItem"], mode: "all" }),
    selectWhere(exportByProps("$$typeof", "render", "displayName"))
  )
);

export const ConfirmDialog = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/ConfirmDialog",
    moduleBySource("confirm-dialog-description"),
    selectComponent
  )
);

export interface DialogProps {
  isOpen: boolean;
  contentLabel?: string;
  children?: React.ReactNode;
  animated?: boolean;
  animation?: unknown;
  className?: string | { base?: string; afterOpen?: string; beforeClose?: string };
  overlayClassName?: string | { base?: string; afterOpen?: string; beforeClose?: string };
  shouldFocusAfterRender?: boolean;
  shouldCloseOnEsc?: boolean;
  shouldCloseOnOverlayClick?: boolean;
  shouldReturnFocusAfterClose?: boolean;
  preventScroll?: boolean;
  onRequestClose?: (event: React.SyntheticEvent) => void;
  aria?: Record<string, string>;
  role?: string;
}

export const Dialog: LazyComponent<DialogProps> = lazyComponent<DialogProps>(
  mappings.deferExport<any>(
    "component/Dialog",
    componentBySource({
      matches: ["isOpen", "contentLabel", "shouldFocusAfterRender", "ariaHideApp"],
      mode: "all"
    })
  )
);

export interface NativeDialogProps {
  isOpen: boolean;
  children?: React.ReactNode;
  unmountWhenClose?: boolean;
  animated?: boolean;
  className?: string;
  "aria-label"?: string;
  onClose?: (event: React.SyntheticEvent<HTMLDialogElement>) => void;
  onCancel?: (event: React.SyntheticEvent<HTMLDialogElement>) => void;
  shouldCloseOnEsc?: boolean;
  shouldCloseOnBackdropClick?: boolean;
}

export const NativeDialog: LazyComponent<NativeDialogProps> = lazyComponent<NativeDialogProps>(
  mappings.deferExport<any>(
    "component/NativeDialog",
    componentBySource({ matches: ["isOpen", "unmountWhenClose"], mode: "all" })
  )
);

export const Tracklist = lazyComponent<any>(
  mappings.deferExport<any>("component/Tracklist", componentBySource("nrValidItems"))
);

export const IconWrapper = lazyComponent<any>(
  mappings.deferExport<any>("component/IconWrapper", componentBySource("button__icon-wrapper"))
);

export const CloseIcon: LazyComponent<IconProps> = lazyComponent<IconProps>(
  mappings.deferModule<any>("component/CloseIcon", moduleBySource("M2.47 2.47a.75.75"), selectFirst)
);

export const PanelContainer = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/PanelContainer",
    moduleBySource("Desktop_PanelContainer_Id"),
    selectFunction
  )
);

export const PanelContent = lazyComponent<any>(
  mappings.deferModule<any>("component/PanelContent", moduleBySource("fixedHeader"), selectFirst)
);

export const PanelHeader = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/PanelHeader",
    moduleBySource("PanelHeader_CloseButton"),
    selectFirst
  )
);

export const RemoteConfigProviderComponent = lazyComponent<any>(
  mappings.deferExport<any>(
    "component/RemoteConfigProvider",
    componentBySource({ matches: ["resolveSuspense", "configuration"], mode: "all" })
  )
);

export const TracklistColumnsContextProvider = lazyComponent<any>(
  mappings.deferModule<any>(
    "component/TracklistColumnsContextProvider",
    moduleBySource({ matches: ["columnPersistenceKey", "toggleHidden"], mode: "all" }),
    selectFunction
  )
);
