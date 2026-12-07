interface BridgeGlobals {
  getCosmosMessages?: () => unknown;
  getEsperantoMessages?: () => unknown;
  sendCosmosRequest?: (request: unknown) => unknown;
  cancelCosmosRequest?: (token: unknown) => void;
  executeEsperantoCall?: (call: unknown) => unknown;
  cancelEsperantoCall?: (token: unknown) => void;
}

const globals = globalThis as unknown as BridgeGlobals;

function requireGlobal<K extends keyof BridgeGlobals>(name: K): NonNullable<BridgeGlobals[K]> {
  const value = globals[name];

  if (typeof value !== "function") {
    throw new Error(`[std:bridge] ${String(name)} is not available yet`);
  }

  return value as NonNullable<BridgeGlobals[K]>;
}

export const Bridge = {
  getCosmosMessages(): unknown {
    return requireGlobal("getCosmosMessages")();
  },

  getEsperantoMessages(): unknown {
    return requireGlobal("getEsperantoMessages")();
  },

  sendCosmosRequest(request: unknown): unknown {
    return requireGlobal("sendCosmosRequest")(request);
  },

  cancelCosmosRequest(token: unknown): void {
    requireGlobal("cancelCosmosRequest")(token);
  },

  executeEsperantoCall(call: unknown): unknown {
    return requireGlobal("executeEsperantoCall")(call);
  },

  cancelEsperantoCall(token: unknown): void {
    requireGlobal("cancelEsperantoCall")(token);
  }
};

export type BridgeApi = typeof Bridge;
