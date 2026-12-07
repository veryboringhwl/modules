import { Platform } from "/modules/std/api/index.ts";

import type { ProductStateApi, ProductStateResponseEvent } from "./clients.ts";
import type { Disposer } from "/modules/std/core/index.ts";

const OVERRIDES: Readonly<Record<string, string>> = {
  ads: "0",
  catalogue: "premium",
  type: "premium"
};

const getProductStateApi = (): ProductStateApi =>
  Platform.getProductStateAPI() as unknown as ProductStateApi;

export function configureProductState(): Disposer {
  const api = getProductStateApi();
  const client = api.productStateApi;
  const previous = client.options.onResponse;

  const handler = (event: ProductStateResponseEvent) => {
    const isProductStateRead = event.method === "GetValues" || event.method === "SubValues";

    if (isProductStateRead && event.message.pairs) {
      Object.assign(event.message.pairs, OVERRIDES);
    }

    previous?.(event);
  };

  client.options.onResponse = handler;
  api.cache.clear();

  return () => {
    if (client.options.onResponse === handler) {
      client.options.onResponse = previous;
    }

    api.cache.clear();
  };
}
