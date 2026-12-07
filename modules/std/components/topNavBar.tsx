import { UI } from "../components/encore.ts";
import { Link } from "./app.ts";

import type React from "react";

interface LinkChipProps {
  to: string;
  title: string;
  selected: boolean;
  onClick?: () => void;
}

const LinkChip: React.FC<LinkChipProps> = (props) => (
  <Link className="std-topNavBar__chip" onClick={props.onClick} replace tabIndex={-1} to={props.to}>
    <UI.Chip selected={props.selected} selectedColorSet="invertedLight" tabIndex={-1}>
      {props.title}
    </UI.Chip>
  </Link>
);

export interface NavBarProps {
  namespace: string;
  categories: string[];
  selectedCategory: string;
}

const NavBar = ({ namespace, categories, selectedCategory }: NavBarProps) => (
  <div className="std-topNavBar">
    <div className="std-topNavBar__content contentSpacing">
      <div className="std-topNavBar__chips filterChips__container">
        {categories.map((category) => (
          <LinkChip
            key={category}
            selected={category === selectedCategory}
            title={category}
            to={`spotify:app:bespoke:${namespace}:${category}`}
          />
        ))}
      </div>
    </div>
  </div>
);

export const TopNavBar = (props: NavBarProps) => (
  <div className="std-topNavBar__root">
    <NavBar {...props} />
  </div>
);
