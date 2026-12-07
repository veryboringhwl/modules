import { componentByName, componentBySource } from "../core/match.ts";
import { mappings } from "../core/scope.ts";
import { lazyComponent } from "./lazyComponent.ts";

import type {
  AdaptiveTitleProps,
  BoxProps,
  ButtonPrimaryProps,
  ButtonSecondaryProps,
  ButtonTertiaryProps,
  CardDetailsProps,
  CardImageProps,
  CardProps,
  CardSubtitleProps,
  CardTitleProps,
  ChipProps,
  FormCheckboxProps,
  FormInputIconProps,
  FormInputProps,
  FormTextareaProps,
  HorizontalRuleProps,
  IconProps,
  ImageProps,
  ListProps,
  ListRowImageProps,
  ListRowProps,
  ListRowTextProps,
  LogoSpotifyProps,
  PopoverProps,
  ProgressCircleProps,
  ProgressDotsProps,
  TextLinkProps,
  TextProps,
  TypeListProps,
  TypeProps,
  VisuallyHiddenProps,
  AccordionProps,
  AccordionContentProps,
  AccordionItemProps,
  AccordionTitleProps,
  ButtonProps,
  ButtonIconProps,
  CheckboxIndicatorProps,
  ChipClearProps,
  ChipGroupProps,
  DialogConfirmationProps,
  EmptyStateProps,
  EmptyStateTextProps,
  FlexProps,
  FormGroupProps,
  FormHelpTextProps,
  FormRadioProps,
  IconWithTextProps,
  LinkProps,
  MenuProps,
  MenuDividerProps,
  MenuRowProps,
  MenuSectionProps,
  MenuSectionHeaderProps,
  OverlayPortalProps,
  OverlayTriggerProps,
  PopoverTriggerProps,
  ProgressBarProps,
  SkipLinkProps,
  SnackbarProps,
  TabItemProps,
  TabListProps,
  TabPanelProps,
  TabsProps,
  TagProps,
  TagIconProps,
  TooltipProps,
  TooltipTriggerProps,
  TypeListItemProps,
  VariableTextProps,
  VerifiedBadgeProps
} from "./types.tsx";

export const UI = {
  Accordion: lazyComponent<AccordionProps>(
    mappings.deferExport<any>("ui/Accordion", componentByName("Accordion"))
  ),
  AccordionContent: lazyComponent<AccordionContentProps>(
    mappings.deferExport<any>("ui/AccordionContent", componentByName("AccordionContent"))
  ),
  AccordionItem: lazyComponent<AccordionItemProps>(
    mappings.deferExport<any>("ui/AccordionItem", componentByName("AccordionItem"))
  ),
  AccordionTitle: lazyComponent<AccordionTitleProps>(
    mappings.deferExport<any>("ui/AccordionTitle", componentByName("AccordionTitle"))
  ),
  AdaptiveTitle: lazyComponent<AdaptiveTitleProps>(
    mappings.deferExport<any>("ui/AdaptiveTitle", componentByName("AdaptiveTitle"))
  ),
  Box: lazyComponent<BoxProps>(mappings.deferExport<any>("ui/Box", componentByName("Box"))),
  Button: lazyComponent<ButtonProps>(
    mappings.deferExport<any>("ui/Button", componentByName("Button"))
  ),
  ButtonIcon: lazyComponent<ButtonIconProps>(
    mappings.deferExport<any>("ui/ButtonIcon", componentByName("ButtonIcon"))
  ),
  ButtonPrimary: lazyComponent<ButtonPrimaryProps>(
    mappings.deferExport<any>("ui/ButtonPrimary", componentByName("ButtonPrimary"))
  ),
  ButtonSecondary: lazyComponent<ButtonSecondaryProps>(
    mappings.deferExport<any>("ui/ButtonSecondary", componentByName("ButtonSecondary"))
  ),
  ButtonTertiary: lazyComponent<ButtonTertiaryProps>(
    mappings.deferExport<any>("ui/ButtonTertiary", componentByName("ButtonTertiary"))
  ),
  Card: lazyComponent<CardProps>(mappings.deferExport<any>("ui/Card", componentByName("Card"))),
  CardDetails: lazyComponent<CardDetailsProps>(
    mappings.deferExport<any>("ui/CardDetails", componentByName("CardDetails"))
  ),
  CardImage: lazyComponent<CardImageProps>(
    mappings.deferExport<any>("ui/CardImage", componentByName("CardImage"))
  ),
  CardSubtitle: lazyComponent<CardSubtitleProps>(
    mappings.deferExport<any>("ui/CardSubtitle", componentByName("CardSubtitle"))
  ),
  CardTitle: lazyComponent<CardTitleProps>(
    mappings.deferExport<any>("ui/CardTitle", componentByName("CardTitle"))
  ),
  CheckboxIndicator: lazyComponent<CheckboxIndicatorProps>(
    mappings.deferExport<any>("ui/CheckboxIndicator", componentByName("CheckboxIndicator"))
  ),
  Chip: lazyComponent<ChipProps>(mappings.deferExport<any>("ui/Chip", componentByName("Chip"))),
  ChipClear: lazyComponent<ChipClearProps>(
    mappings.deferExport<any>("ui/ChipClear", componentByName("ChipClear"))
  ),
  ChipGroup: lazyComponent<ChipGroupProps>(
    mappings.deferExport<any>("ui/ChipGroup", componentByName("ChipGroup"))
  ),
  DialogConfirmation: lazyComponent<DialogConfirmationProps>(
    mappings.deferExport<any>("ui/DialogConfirmation", componentByName("DialogConfirmation"))
  ),
  EmptyState: lazyComponent<EmptyStateProps>(
    mappings.deferExport<any>("ui/EmptyState", componentByName("EmptyState"))
  ),
  EmptyStateText: lazyComponent<EmptyStateTextProps>(
    mappings.deferExport<any>("ui/EmptyStateText", componentByName("EmptyStateText"))
  ),
  Flex: lazyComponent<FlexProps>(mappings.deferExport<any>("ui/Flex", componentByName("Flex"))),
  FormCheckbox: lazyComponent<FormCheckboxProps>(
    mappings.deferExport<any>("ui/FormCheckbox", componentByName("FormCheckbox"))
  ),
  FormGroup: lazyComponent<FormGroupProps>(
    mappings.deferExport<any>("ui/FormGroup", componentByName("FormGroup"))
  ),
  FormHelpText: lazyComponent<FormHelpTextProps>(
    mappings.deferExport<any>("ui/FormHelpText", componentByName("FormHelpText"))
  ),
  FormInput: lazyComponent<FormInputProps>(
    mappings.deferExport<any>("ui/FormInput", componentByName("FormInput"))
  ),
  FormInputIcon: lazyComponent<FormInputIconProps>(
    mappings.deferExport<any>("ui/FormInputIcon", componentByName("FormInputIcon"))
  ),
  FormRadio: lazyComponent<FormRadioProps>(
    mappings.deferExport<any>("ui/FormRadio", componentByName("FormRadio"))
  ),
  FormTextarea: lazyComponent<FormTextareaProps>(
    mappings.deferExport<any>("ui/FormTextarea", componentByName("FormTextarea"))
  ),
  HorizontalRule: lazyComponent<HorizontalRuleProps>(
    mappings.deferExport<any>("ui/HorizontalRule", componentByName("HorizontalRule"))
  ),
  Icon: lazyComponent<IconProps>(mappings.deferExport<any>("ui/Icon", componentByName("Icon"))),
  IconWithText: lazyComponent<IconWithTextProps>(
    mappings.deferExport<any>("ui/IconWithText", componentByName("IconWithText"))
  ),
  Image: lazyComponent<ImageProps>(mappings.deferExport<any>("ui/Image", componentByName("Image"))),
  Link: lazyComponent<LinkProps>(mappings.deferExport<any>("ui/Link", componentByName("Link"))),
  List: lazyComponent<ListProps>(mappings.deferExport<any>("ui/List", componentByName("List"))),
  ListRow: lazyComponent<ListRowProps>(
    mappings.deferExport<any>("ui/ListRow", componentByName("ListRow"))
  ),
  ListRowDetails: lazyComponent<ListRowTextProps>(
    mappings.deferExport<any>("ui/ListRowDetails", componentByName("ListRowDetails"))
  ),
  ListRowImage: lazyComponent<ListRowImageProps>(
    mappings.deferExport<any>("ui/ListRowImage", componentByName("ListRowImage"))
  ),
  ListRowSubtitle: lazyComponent<ListRowTextProps>(
    mappings.deferExport<any>("ui/ListRowSubtitle", componentByName("ListRowSubtitle"))
  ),
  ListRowTitle: lazyComponent<ListRowTextProps>(
    mappings.deferExport<any>("ui/ListRowTitle", componentByName("ListRowTitle"))
  ),
  LogoSpotify: lazyComponent<LogoSpotifyProps>(
    mappings.deferExport<any>("ui/LogoSpotify", componentByName("LogoSpotify"))
  ),
  Menu: lazyComponent<MenuProps>(
    mappings.deferExport<any>(
      "ui/Menu",
      componentBySource({ matches: ["getInitialFocusElement", "EncoreMenu"], mode: "all" }),
      (value) => value,
      { needle: "EncoreMenu" }
    )
  ),
  MenuDivider: lazyComponent<MenuDividerProps>(
    mappings.deferExport<any>("ui/MenuDivider", componentByName("MenuDivider"))
  ),
  MenuRow: lazyComponent<MenuRowProps>(
    mappings.deferExport<any>("ui/MenuRow", componentByName("MenuRow"))
  ),
  MenuSection: lazyComponent<MenuSectionProps>(
    mappings.deferExport<any>("ui/MenuSection", componentByName("MenuSection"))
  ),
  MenuSectionHeader: lazyComponent<MenuSectionHeaderProps>(
    mappings.deferExport<any>("ui/MenuSectionHeader", componentByName("MenuSectionHeader"))
  ),
  OverlayPortal: lazyComponent<OverlayPortalProps>(
    mappings.deferExport<any>("ui/OverlayPortal", componentByName("OverlayPortal"))
  ),
  OverlayTrigger: lazyComponent<OverlayTriggerProps>(
    mappings.deferExport<any>("ui/OverlayTrigger", componentByName("OverlayTrigger"))
  ),
  Popover: lazyComponent<PopoverProps>(
    mappings.deferExport<any>("ui/Popover", componentByName("Popover"))
  ),
  PopoverTrigger: lazyComponent<PopoverTriggerProps>(
    mappings.deferExport<any>("ui/PopoverTrigger", componentByName("PopoverTrigger"))
  ),
  ProgressBar: lazyComponent<ProgressBarProps>(
    mappings.deferExport<any>("ui/ProgressBar", componentByName("ProgressBar"))
  ),
  ProgressCircle: lazyComponent<ProgressCircleProps>(
    mappings.deferExport<any>("ui/ProgressCircle", componentByName("ProgressCircle"))
  ),
  ProgressDots: lazyComponent<ProgressDotsProps>(
    mappings.deferExport<any>("ui/ProgressDots", componentByName("ProgressDots"))
  ),
  SkipLink: lazyComponent<SkipLinkProps>(
    mappings.deferExport<any>("ui/SkipLink", componentByName("SkipLink"))
  ),
  Snackbar: lazyComponent<SnackbarProps>(
    mappings.deferExport<any>("ui/Snackbar", componentByName("Snackbar"))
  ),
  TabItem: lazyComponent<TabItemProps>(
    mappings.deferExport<any>("ui/TabItem", componentByName("TabItem"))
  ),
  TabList: lazyComponent<TabListProps>(
    mappings.deferExport<any>("ui/TabList", componentByName("TabList"))
  ),
  TabPanel: lazyComponent<TabPanelProps>(
    mappings.deferExport<any>("ui/TabPanel", componentByName("TabPanel"))
  ),
  Tabs: lazyComponent<TabsProps>(mappings.deferExport<any>("ui/Tabs", componentByName("Tabs"))),
  Tag: lazyComponent<TagProps>(mappings.deferExport<any>("ui/Tag", componentByName("Tag"))),
  TagIcon: lazyComponent<TagIconProps>(
    mappings.deferExport<any>("ui/TagIcon", componentByName("TagIcon"))
  ),
  Text: lazyComponent<TextProps>(mappings.deferExport<any>("ui/Text", componentByName("Text"))),
  TextLink: lazyComponent<TextLinkProps>(
    mappings.deferExport<any>("ui/TextLink", componentByName("TextLink"))
  ),
  Tooltip: lazyComponent<TooltipProps>(
    mappings.deferExport<any>("ui/Tooltip", componentByName("Tooltip"))
  ),
  TooltipTrigger: lazyComponent<TooltipTriggerProps>(
    mappings.deferExport<any>("ui/TooltipTrigger", componentByName("TooltipTrigger"))
  ),
  Type: lazyComponent<TypeProps>(mappings.deferExport<any>("ui/Type", componentByName("Type"))),
  TypeList: lazyComponent<TypeListProps>(
    mappings.deferExport<any>("ui/TypeList", componentByName("TypeList"))
  ),
  TypeListItem: lazyComponent<TypeListItemProps>(
    mappings.deferExport<any>("ui/TypeListItem", componentByName("TypeListItem"))
  ),
  VariableText: lazyComponent<VariableTextProps>(
    mappings.deferExport<any>("ui/VariableText", componentByName("VariableText"))
  ),
  VerifiedBadge: lazyComponent<VerifiedBadgeProps>(
    mappings.deferExport<any>("ui/VerifiedBadge", componentByName("VerifiedBadge"))
  ),
  VisuallyHidden: lazyComponent<VisuallyHiddenProps>(
    mappings.deferExport<any>("ui/VisuallyHidden", componentByName("VisuallyHidden"))
  )
};
