import { replace } from "/hooks/patch.ts";

import { Tooltip } from "../components/app.ts";
import { UI } from "../components/encore.ts";
import { getStdInternal } from "../core/internal.ts";
import { Registry, registerRegistry } from "../core/registry.ts";
import { createStdPatcher, deferStd } from "../core/scope.ts";
import { classnames } from "../libs/classnames.ts";
import { React } from "../libs/react.ts";
import { ReactRouter } from "../libs/reactRouter.ts";
import { NavLinks } from "./render.tsx";

import type { IconProps } from "../components/types.tsx";

const registry = new Registry<React.ReactNode>();
deferStd(registerRegistry("navlink", registry));

getStdInternal().__renderNavLinks = () => React.createElement(NavLinks, { registry });

const patch = createStdPatcher("std/navlink");

patch.module(
  "spotify:app:home",
  "navlink",
  replace(
    /("spotify:app:home"[\s\S]*?,[a-zA-Z_$][\w$]*=\(\{children:([a-zA-Z_$][\w$]*)\}\)=>[^}]*?,children:)\2/,
    "$1[$2,globalThis.__Internal.__renderNavLinks()]"
  )
);

export type NavLinkProps = {
  localizedApp: string;
  appRoutePath: string;
  icon: React.ReactElement<IconProps>;
  activeIcon: React.ReactElement<IconProps>;
};

export const NavLink: React.FC<NavLinkProps> = ({
  localizedApp,
  appRoutePath,
  icon,
  activeIcon
}) => {
  const navigate = ReactRouter.useNavigate();
  const isActive = ReactRouter.useMatch({ path: appRoutePath, end: appRoutePath === "/" }) !== null;
  const currentIcon = isActive ? activeIcon : icon;

  return (
    <Tooltip label={localizedApp}>
      <UI.ButtonTertiary
        aria-label={localizedApp}
        className={classnames("globalNav__homeButtonMargin globalNav__homeButton", {
          globalNav__homeButtonActive: isActive
        })}
        iconOnly={(props: Partial<IconProps>) =>
          React.isValidElement<IconProps>(currentIcon)
            ? React.cloneElement(currentIcon, props)
            : null
        }
        onClick={() => navigate(appRoutePath)}
        size="medium"
      />
    </Tooltip>
  );
};
