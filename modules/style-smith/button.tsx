import { display } from "/modules/std/components/index.ts";
import { TopbarLeftButton } from "/modules/std/registers/index.ts";

import { StyleSmithModal } from "./modal/index.tsx";

import type { StyleSmithState } from "./src/state.ts";

const Icon = () => (
  <svg
    fill="currentcolor"
    height="24"
    version="1.0"
    viewBox="0 0 16 16"
    width="24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M11.472.279L2.583 10.686l-.887 4.786 4.588-1.625L15.173 3.44 11.472.279zM5.698 12.995l-2.703.957.523-2.819v-.001l2.18 1.863zm-1.53-2.623l7.416-8.683 2.18 1.862-7.415 8.683-2.181-1.862z" />
  </svg>
);

interface StyleSmithButtonProps {
  state: StyleSmithState;
}

export const StyleSmithButton = ({ state }: StyleSmithButtonProps) => (
  <TopbarLeftButton
    data-testid="top-bar-style-smith-button"
    icon={<Icon />}
    label="Style Smith"
    onClick={() =>
      display({
        title: "Style Smith",
        content: <StyleSmithModal state={state} />,
        isLarge: true
      })
    }
  />
);
