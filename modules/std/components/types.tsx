export interface TextProps extends React.ComponentPropsWithoutRef<"span"> {
  as?: React.ElementType;
  variant?: string;
  semanticColor?: string;
  paddingBottom?: string | number;
  lineClamp?: number;
}

export interface AdaptiveTitleProps extends React.ComponentPropsWithoutRef<"span"> {
  trackingRef?: React.RefObject<HTMLElement>;
  maxLines?: number;
  semanticColor?: string;
  unclampedMinimum?: boolean;
  minimumWidth?: number;
  minimumTextStyle?: string;
  maximumTextStyle?: string;
  forceExtraBold?: boolean;
  style?: React.CSSProperties;
}

export interface BoxProps extends React.ComponentPropsWithoutRef<"div"> {
  as?: React.ElementType;
  variant?: string;
  colorSet?: string;
  isInteractive?: boolean;
  href?: string;
  disabled?: boolean;
  borderRadius?: string | number;
  minBlockSize?: string | number;
  padding?: string | number;
  paddingBlockStart?: string | number;
  paddingBlockEnd?: string | number;
  paddingInlineStart?: string | number;
  paddingInlineEnd?: string | number;
  hoverBackgroundColor?: string;
  activeBackgroundColor?: string;
  hoverAnimationDuration?: string;
  hasFocus?: boolean;
}

export interface ButtonPrimaryProps extends React.ComponentPropsWithoutRef<"button"> {
  as?: React.ElementType;
  size?: "small" | "medium" | "large";
  buttonSize?: string;
  colorSet?: string;
  fullWidth?: boolean;
  iconLeading?: React.ReactNode;
  iconTrailing?: React.ReactNode;
  iconOnly?: React.ComponentType;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-hidden"?: boolean;
  href?: string;
  target?: string;
  UNSAFE_colorSet?: object;
}

export interface ButtonSecondaryProps extends React.ComponentPropsWithoutRef<"button"> {
  as?: React.ElementType;
  size?: "small" | "medium" | "large";
  buttonSize?: string;
  semanticColor?: string;
  fullWidth?: boolean;
  iconLeading?: React.ReactNode;
  iconTrailing?: React.ReactNode;
  iconOnly?: React.ComponentType;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-hidden"?: boolean;
  href?: string;
}

export interface ButtonTertiaryProps extends React.ComponentPropsWithoutRef<"button"> {
  as?: React.ElementType;
  size?: "small" | "medium" | "large";
  buttonSize?: string;
  semanticColor?: string;
  condensed?: boolean;
  condensedAll?: boolean;
  iconLeading?: React.ComponentType;
  iconTrailing?: React.ComponentType;
  iconOnly?: React.ComponentType;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-hidden"?: boolean;
  href?: string;
}

export interface CardProps extends Omit<React.ComponentPropsWithoutRef<"div">, "title"> {
  as?: React.ElementType;
  id: string;
  size?: "sm" | "md";
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  pretitle?: React.ReactNode;
  media?: React.ReactNode;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  body?: React.ReactNode;
  footer?: React.ReactNode;
  contentAlign?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  onClickHint?: string;
  onClickRole?: string;
  isRedundantOnClick?: boolean;
  isSelected?: boolean;
  disabled?: boolean;
  "aria-disabled"?: boolean;
  titleGap?: string;
  verticalGap?: string;
  horizontalGap?: string;
  draggable?: boolean;
  onDragEnd?: (e: React.DragEvent) => void;
}

export interface CardTitleProps extends React.ComponentPropsWithoutRef<"p"> {
  as?: React.ElementType;
  variant?: string;
  weight?: string;
  lineClamp?: number;
  href?: string;
  onClick?: React.MouseEventHandler;

  id?: string;
  "aria-describedby"?: string;
}

export interface CardSubtitleProps extends React.ComponentPropsWithoutRef<"p"> {
  id?: string;
}

export interface CardDetailsProps extends React.ComponentPropsWithoutRef<"p"> {
  as?: React.ElementType;
  variant?: string;
  semanticColor?: string;
  href?: string;
  weight?: string;
  lineClamp?: number;

  hasTextSeparator?: boolean;
}

export interface CardImageProps extends React.ComponentPropsWithoutRef<"img"> {
  size?: "sm" | "md";
  imageWidth?: string | number;
  imageHeight?: string | number;
  borderRadius?: string | number;
  alt?: string;
}

export interface ChipProps extends React.ComponentPropsWithoutRef<"button"> {
  as?: React.ElementType;
  href?: string;
  index?: number;
  size?: "sm" | "md";
  variant?: "tinted" | "contrasting" | "bordered";
  selected?: boolean;
  selectedColorSet?: string;
  secondary?: boolean;
  disabled?: boolean;
  imageSrc?: string;
  iconLeading?: React.ElementType;
  iconTrailing?: React.ElementType;
  iconLeadingIsHidden?: boolean;
  iconTrailingIsHidden?: boolean;
  role?: string;
  "aria-checked"?: boolean;
  "data-encore-chip-id"?: string;
}

export interface FormCheckboxProps extends Omit<React.ComponentPropsWithoutRef<"input">, "size"> {
  as?: React.ElementType;
  small?: boolean;
  size?: "small" | "medium";
  indeterminate?: boolean;
  semanticColor?: string;
  id?: string;
}

export interface FormInputProps extends Omit<React.ComponentPropsWithoutRef<"input">, "size"> {
  as?: React.ElementType;
  size?: "small" | "medium" | "large";
  error?: boolean;
}

export interface FormInputIconProps extends React.ComponentPropsWithoutRef<"div"> {
  as?: React.ElementType;
  iconLeading?: React.ReactElement;
  iconTrailing?: React.ReactElement;
  children: React.ReactNode;
}

export interface FormTextareaProps extends React.ComponentPropsWithoutRef<"textarea"> {
  as?: React.ElementType;
  size?: "small" | "medium";
  error?: boolean;
}
export interface HorizontalRuleProps extends React.ComponentPropsWithoutRef<"hr"> {
  as?: React.ElementType;
}
export interface IconProps extends React.ComponentPropsWithoutRef<"svg"> {
  as?: React.ElementType;
  size?: "xsmall" | "small" | "medium" | "large" | "xlarge" | "xxlarge" | "xxxlarge" | "xxxxlarge";
  iconSize?: number;
  semanticColor?: string;
  autoMirror?: boolean;
  title?: string;
  desc?: string;
}
export interface ImageProps extends React.ComponentPropsWithoutRef<"img"> {
  as?: React.ElementType;
  placeholderSrc?: string;
  placeholderIcon?: React.ElementType;
  imageWidth?: string | number;
  imageHeight?: string | number;
  borderRadius?: string | number;
  circle?: boolean;
  crop?: boolean;
  fluid?: boolean;
  onLoad?: React.ReactEventHandler<HTMLImageElement>;
}
export interface ListProps extends React.ComponentPropsWithoutRef<"div"> {
  as?: React.ElementType;
  orientation?: "row" | "column";
  hasDividers?: boolean;
  gap?: string | number;
}
export interface ListRowProps extends Omit<React.ComponentPropsWithoutRef<"div">, "title"> {
  as?: React.ElementType;
  id: string;
  size?: "sm" | "md" | "lg" | "xl" | "xxl";
  layout?: "regular" | "wide";

  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  pretitle?: React.ReactNode;
  media?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  body?: React.ReactNode;
  footer?: React.ReactNode;

  onClick?: (e: React.MouseEvent) => void;
  onClickHint?: string;
  onClickRole?: string;
  isRedundantOnClick?: boolean;
  isSelected?: boolean;
  disabled?: boolean;

  titleGap?: string;
  verticalGap?: string;
  horizontalGap?: string;
}

export interface ListRowTextProps extends React.ComponentPropsWithoutRef<"p"> {
  as?: React.ElementType;
  variant?: string;
  weight?: string;
  lineClamp?: number;
  semanticColor?: string;
}
export interface ListRowImageProps {
  size?: "sm" | "md" | "lg" | "xl" | "xxl";
  imageWidth?: string | number;
  imageHeight?: string | number;
  borderRadius?: string | number;
}
export interface LogoSpotifyProps extends React.ComponentPropsWithoutRef<"svg"> {
  as?: React.ElementType;

  condensed?: boolean;

  semanticColor?: string;

  useBrandColor?: boolean;

  label?: string;
}
export interface PopoverProps extends React.ComponentPropsWithoutRef<"div"> {
  as?: React.ElementType;

  colorSet?: string;
  popoverTitle?: string;
  popoverTitleId?: string;
  onClose?: () => void;

  large?: boolean;
  closeButtonAriaLabel?: string;

  closeButtonRef?: React.Ref<HTMLButtonElement>;

  arrow?: "top" | "bottom" | "left" | "right";
}
export interface ProgressCircleProps extends React.ComponentPropsWithoutRef<"div"> {
  as?: React.ElementType;

  value?: number;

  variant?: "determinate" | "indeterminate";

  size?: "xsmall" | "small" | "medium" | "large" | "xlarge" | "xxlarge";

  semanticColor?: string;

  showTrack?: boolean;

  hasMinimumFill?: boolean;

  valuetext?: string | ((value: number) => string);
  "aria-label"?: string;
  "aria-labelledby"?: string;
}
export interface ProgressDotsProps extends React.ComponentPropsWithoutRef<"svg"> {
  as?: React.ElementType;
  size?: "small" | "medium" | "large";
  role?: string;
  ariaValueText?: string;
}
export interface TextLinkProps extends React.ComponentPropsWithoutRef<"a"> {
  as?: React.ElementType;
  href?: string;

  component?: "a" | "button" | "span";

  variant?: string;

  semanticColor?: string;

  hasInheritColor?: boolean;

  standalone?: boolean;
  disabled?: boolean;
}
export interface TypeProps extends React.ComponentPropsWithoutRef<"span"> {
  as?: React.ElementType;

  weight?: string;

  variant?: string;
  semanticColor?: string;
  paddingBottom?: string | number;
}
export interface TypeListProps extends React.ComponentPropsWithoutRef<"ul"> {
  as?: React.ElementType;

  listStyleReset?: boolean;

  condensed?: boolean;

  condensedAll?: boolean;
  role?: string;
}
export interface VisuallyHiddenProps extends React.ComponentPropsWithoutRef<"span"> {
  as?: React.ElementType;

  component?: React.ElementType;
}

export type EncoreProps = React.ComponentPropsWithoutRef<"div"> & {
  as?: React.ElementType;
  children?: React.ReactNode;
  className?: string;
  semanticColor?: string;
  variant?: string;
  size?: string | number;
  colorSet?: string;
  disabled?: boolean;
};

export interface AccordionProps extends EncoreProps {
  condensedAll?: boolean;
  listStyleReset?: boolean;
}

export interface AccordionContentProps extends EncoreProps {
  isExpanded?: boolean;
}

export type AccordionItemProps = EncoreProps;

export interface AccordionTitleProps extends EncoreProps {
  isExpanded?: boolean;
  heading?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  textVariant?: string;
}

export interface ButtonProps extends EncoreProps {
  isFloating?: boolean;
  fullWidth?: boolean;
  isCondensedInline?: boolean;
  isCondensedBlock?: boolean;
  hasNoInteractiveBackground?: boolean;
  isVisuallyDisabled?: boolean;
  isLoading?: boolean;
  loadingAriaLabel?: string;
  isPending?: boolean;
  isDisabled?: boolean;
}

export interface ButtonIconProps extends ButtonProps {
  condensed?: boolean;
  condensedAll?: boolean;
  iconOnly?: React.ComponentType;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  type?: "button" | "submit" | "reset";
}

export interface CheckboxIndicatorProps extends EncoreProps {
  isSelected?: boolean;
  isIndeterminate?: boolean;
}

export interface ChipClearProps extends EncoreProps {
  iconLeading?: React.ReactNode;
}

export interface ChipGroupProps extends EncoreProps {
  mode?: "single" | "multiple";
  layout?: "horizontal" | "vertical";
  noItemsAssistiveText?: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLElement>;
}

export interface DialogConfirmationProps extends EncoreProps {
  dialogTitle?: React.ReactNode;
  body?: React.ReactNode;
  footer?: React.ReactNode;
  legal?: React.ReactNode;
  legalStrict?: boolean;
}

export interface EmptyStateProps extends Omit<EncoreProps, "title"> {
  background?: React.ReactNode;
  icon?: React.ComponentType;
  iconTitle?: string;
  iconId?: string;
  iconColorSet?: string;
  maxInlineSize?: string | number;
  backgroundImage?: string;
  minBlockSize?: string | number;
  title?: React.ReactNode;
  titleId?: string;
}

export interface EmptyStateTextProps extends EncoreProps {
  weight?: string;
}

export interface FlexProps extends EncoreProps {
  inline?: boolean;
  direction?: React.CSSProperties["flexDirection"];
  justifyContent?: React.CSSProperties["justifyContent"];
  alignItems?: React.CSSProperties["alignItems"];
  wrap?: React.CSSProperties["flexWrap"];
  gap?: string | number;
  padding?: string | number;
  paddingBlock?: string | number;
  paddingInline?: string | number;
  paddingBlockStart?: string | number;
  paddingBlockEnd?: string | number;
  paddingInlineStart?: string | number;
  paddingInlineEnd?: string | number;
  margin?: string | number;
  marginBlock?: string | number;
  marginInline?: string | number;
  marginBlockStart?: string | number;
  marginBlockEnd?: string | number;
  marginInlineStart?: string | number;
  marginInlineEnd?: string | number;
  borderRadius?: string | number;
  overflow?: React.CSSProperties["overflow"];
  width?: string | number;
  maxWidth?: string | number;
  minWidth?: string | number;
  height?: string | number;
  maxHeight?: string | number;
}

export interface FormGroupProps extends Omit<EncoreProps, "popover"> {
  withFieldset?: boolean;
  indicator?: React.ReactNode;
  inline?: boolean;
  label?: React.ReactNode;
  labelFor?: string;
  hideLabel?: boolean;
  helpText?: React.ReactNode;
  popover?: React.ReactNode;
  optionalIndicatorText?: string;
  requiredIndicatorTextForScreenReader?: string;
}

export interface FormHelpTextProps extends EncoreProps {
  error?: boolean;
  maxChars?: number;
  errorAriaLabel?: string;
}

export interface FormRadioProps extends EncoreProps {
  name?: string;
  value?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  htmlFor?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
}

export interface IconWithTextProps extends EncoreProps {
  icon?: React.ComponentType;
  iconColorSet?: string;
}

export interface LinkProps extends EncoreProps {
  isStandalone?: boolean;
  lineClamp?: number;
  isDisabled?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  download?: string | boolean;
  routerOptions?: unknown;
  render?: (props: Record<string, unknown>) => React.ReactNode;
}

export interface MenuProps extends EncoreProps {
  onClose?: () => void;
}

export interface MenuDividerProps extends EncoreProps {
  orientation?: "horizontal" | "vertical";
}

export interface MenuRowProps extends EncoreProps {
  onAction?: () => void;
  isDisabled?: boolean;
  height?: string | number;
  isCondensed?: boolean;
  alignItems?: string;
  href?: string;
  target?: string;
  rel?: string;
  shouldCloseOnSelect?: boolean;
  isInteractive?: boolean;
  isSelected?: boolean;
  routerOptions?: unknown;
  render?: (props: Record<string, unknown>) => React.ReactNode;
}

export interface MenuSectionProps extends Omit<EncoreProps, "title"> {
  title?: React.ReactNode;
}

export interface MenuSectionHeaderProps extends Omit<EncoreProps, "title"> {
  title?: React.ReactNode;
}

export interface OverlayTriggerProps extends EncoreProps {
  overlay?: React.ReactNode;
  placement?: string;
  onShow?: () => void;
  onHide?: () => void;
}

export interface OverlayPortalProps extends EncoreProps {
  overlayPosition?: { width: number; height: number; top: number; left: number };
  closeOverlay?: () => void;
  domNode?: HTMLElement;
}

export interface PopoverTriggerProps extends EncoreProps {
  overlay?: React.ReactNode;
  onHide?: () => void;
  onShow?: () => void;
  hideCloseButton?: boolean;
  withPortal?: boolean;
  placement?: string;
  domNode?: HTMLElement;
  portalProps?: Record<string, unknown>;
  overlayPosition?: string;
}

export interface ProgressBarProps extends EncoreProps {
  value?: number;
  color?: string;
  inlineSize?: string | number;
  role?: string;
}

export interface SkipLinkProps extends EncoreProps {
  href?: string;
}

export interface SnackbarProps extends EncoreProps {
  onExited?: () => void;
  showSnackbar?: boolean;
}

export interface TabItemProps extends EncoreProps {
  value?: string;
  iconLeading?: React.ComponentType;
  label?: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLElement>;
  type?: string;
}

export interface TabListProps extends EncoreProps {
  contentAlign?: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLElement>;
}

export interface TabPanelProps extends EncoreProps {
  value?: string;
}

export interface TabsProps extends EncoreProps {
  currentTab?: string;
  onTabChange?: (value: string) => void;
  allowTabChange?: boolean;
  value?: string;
}

export interface TagProps extends EncoreProps {
  colorSet?: string;
}

export interface TagIconProps extends EncoreProps {
  colorSet?: string;
}

export interface TooltipProps extends EncoreProps {
  colorSet?: string;
  isVisible?: boolean;
  role?: string;
}

export interface TooltipTriggerProps extends EncoreProps {
  overlay?: React.ReactNode;
  placement?: string;
  onShow?: () => void;
  onHide?: () => void;
  withPortal?: boolean;
  domNode?: HTMLElement;
  closeOverlay?: () => void;
  onFocus?: React.FocusEventHandler<HTMLElement>;
  onBlur?: React.FocusEventHandler<HTMLElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLElement>;
}

export interface TypeListItemProps extends EncoreProps {
  listStyleReset?: boolean;
  condensed?: boolean;
  weight?: string;
}

export interface VariableTextProps extends EncoreProps {
  fontWeight?: string | number;
  fontWidth?: string | number;
  paddingBottom?: string | number;
  paddingBlockEnd?: string | number;
  fontSize?: string | number;
  fontStretch?: string | number;
}

export interface VerifiedBadgeProps extends EncoreProps {
  title?: string;
  isOverImage?: boolean;
  position?: string;
  backgroundImage?: string;
  backgroundSize?: string;
  backgroundPosition?: string;
  backgroundRepeat?: string;
}
