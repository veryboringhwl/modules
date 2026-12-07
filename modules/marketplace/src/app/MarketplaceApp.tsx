import { ReactRouter } from "/modules/std/libs/index.ts";

import { MarketplacePage } from "../features/catalog/components/MarketplacePage.tsx";
import { ModulePage } from "../features/module/components/ModulePage.tsx";

import type { Setting } from "/modules/std/api/index.ts";

interface MarketplaceAppProps {
  hideRecommendedModules: Setting<boolean>;
}

export default function MarketplaceApp({ hideRecommendedModules }: MarketplaceAppProps) {
  return (
    <div className="marketplace-app" id="marketplace">
      <ReactRouter.Routes>
        <ReactRouter.Route
          element={<MarketplacePage hideRecommendedModules={hideRecommendedModules} />}
          path="/"
        />
        <ReactRouter.Route element={<ModulePage />} path="/module/:aurl" />
        <ReactRouter.Route
          element={<MarketplacePage hideRecommendedModules={hideRecommendedModules} />}
          path="*"
        />
      </ReactRouter.Routes>
    </div>
  );
}
