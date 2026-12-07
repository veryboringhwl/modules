import { SPOTIFY_VERSION } from "/hooks/env.ts";
import {
  compare,
  loadCatalogModules,
  type Module,
  type ModuleInstance,
  fetchDisablePlan,
  parse,
  refreshLocalModules,
  RootModule
} from "/hooks/module.ts";

import { t } from "../../../shared/i18n.ts";
import { confirmDisable } from "../components/ConfirmDisableDialog.tsx";
import { getPendingReloadActionLabel } from "../lifecycle.ts";

import type {
  MarketplaceActionDescriptor,
  MarketplaceActionKind,
  MarketplaceBatchResult,
  MarketplaceCatalogItem
} from "../types.ts";

let remoteCatalogPromise: Promise<void> | null = null;

const compareVersionsDesc = (leftVersion: string, rightVersion: string) => {
  try {
    return compare(parse(rightVersion), parse(leftVersion));
  } catch {
    return rightVersion.localeCompare(leftVersion, undefined, {
      numeric: true,
      sensitivity: "base"
    });
  }
};

const ensureRemoteCatalogLoaded = async () => {
  if (!remoteCatalogPromise) {
    remoteCatalogPromise = loadCatalogModules()
      .then((loaded) => {
        if (!loaded) {
          remoteCatalogPromise = null;
        }
      })
      .catch((error) => {
        remoteCatalogPromise = null;
        throw error;
      });
  }

  await remoteCatalogPromise;
};

const isExcludedModule = (identifier: string) => {
  return identifier === "Spotify";
};

const sortInstancesByPreference = (instances: ModuleInstance[]) => {
  return [...instances].sort((left, right) => {
    if (left.isEnabled() !== right.isEnabled()) {
      return left.isEnabled() ? -1 : 1;
    }

    if (left.isInstalled() !== right.isInstalled()) {
      return left.isInstalled() ? -1 : 1;
    }

    return compareVersionsDesc(left.getVersion(), right.getVersion());
  });
};

const selectDisplayInstance = (
  module: Module,
  instances: ModuleInstance[]
): ModuleInstance | null => {
  const enabled = module.getEnabledInstance();
  if (enabled) {
    return enabled;
  }

  if (!instances.length) {
    return null;
  }

  const installed = instances.find((instance) => instance.isInstalled());
  return installed ?? instances[0] ?? null;
};

const buildTargetOf = (instance: ModuleInstance) => {
  const artifact = instance.getRemoteArtifactURL();
  const artifactTarget = artifact?.match(/\+\d+(?:\.\d+)+/)?.[0];
  if (artifactTarget) {
    return artifactTarget.slice(1);
  }

  return instance.getVersion().split("+")[1];
};

const shouldHydrateMetadata = (instance: ModuleInstance) => {
  const target = buildTargetOf(instance);
  if (!target || SPOTIFY_VERSION === "unknown") {
    return true;
  }

  return target === SPOTIFY_VERSION;
};

const hydrateMetadata = async (instance: ModuleInstance) => {
  if (instance.metadata) {
    return;
  }

  try {
    await instance.ensureMetadata();
  } catch {}
};

export const getDisplayName = (item: MarketplaceCatalogItem) => {
  return item.metadata?.displayName ?? item.metadata?.name ?? item.identifier;
};

export const getCatalogKey = (item: Pick<MarketplaceCatalogItem, "identifier" | "version">) =>
  `${item.identifier}@${item.version}`;

export const enableItemsWithDependencies = async (
  selectedItems: MarketplaceCatalogItem[]
): Promise<MarketplaceBatchResult> => {
  if (!selectedItems.length) {
    return { ok: true, enabledCount: 0 };
  }

  let enabledCount = 0;

  for (const item of selectedItems) {
    const { instance } = item;

    if (!instance.isInstalled()) {
      const installed = await instance.installFromCatalog();
      if (!installed) {
        return {
          ok: false,
          error: t("marketplace.errors.installFailed", {
            module: instance.getIdentifier()
          }),
          enabledCount
        };
      }
    }

    if (!instance.isEnabled()) {
      const enabled = await item.module.enable(instance);
      if (!enabled) {
        return {
          ok: false,
          error: t("marketplace.errors.enableFailed", {
            module: instance.getIdentifier()
          }),
          enabledCount
        };
      }
    }

    enabledCount += 1;
  }

  await refreshLocalModules();

  for (const item of selectedItems) {
    const enabledInstance = item.module.getEnabledInstance();
    if (!enabledInstance) {
      return {
        ok: false,
        error: t("marketplace.errors.missingEnabledInstance", {
          module: item.identifier
        }),
        enabledCount
      };
    }

    if (enabledInstance.isLoaded()) {
      continue;
    }

    if (
      enabledInstance.metadata?.entries.patches !== undefined ||
      enabledInstance.metadata?.entries.preload !== undefined
    ) {
      continue;
    }

    const loaded = await enabledInstance.load();
    if (!loaded) {
      return {
        ok: false,
        error: t("marketplace.errors.loadAfterEnableFailed", {
          module: item.identifier
        }),
        enabledCount
      };
    }
  }

  return { ok: true, enabledCount };
};

export const loadMarketplaceCatalog = async (): Promise<MarketplaceCatalogItem[]> => {
  await ensureRemoteCatalogLoaded();

  const modules = Array.from(RootModule.INSTANCE.getDescendantsByDepth()) as Module[];

  const items = modules
    .filter((module) => !isExcludedModule(module.getIdentifier()))
    .map((module) => {
      const instances = sortInstancesByPreference(Array.from(module.instances.values()));
      const instance = selectDisplayInstance(module, instances);
      if (!instance) {
        return null;
      }

      return {
        identifier: module.getIdentifier(),
        module,
        instance,
        instances,
        metadata: instance.metadata,
        version: instance.getVersion()
      } as MarketplaceCatalogItem;
    })
    .filter((item): item is MarketplaceCatalogItem => item !== null);

  await Promise.allSettled(
    items
      .filter((item) => shouldHydrateMetadata(item.instance))
      .map((item) => hydrateMetadata(item.instance))
  );

  return items
    .map((item) => ({
      ...item,
      metadata: item.instance.metadata,
      version: item.instance.getVersion()
    }))
    .sort((left, right) => {
      const nameCmp = getDisplayName(left).localeCompare(getDisplayName(right), undefined, {
        sensitivity: "base"
      });
      if (nameCmp !== 0) {
        return nameCmp;
      }

      return compareVersionsDesc(left.version, right.version);
    });
};

export const getActionLabel = (kind: MarketplaceActionKind): string => {
  switch (kind) {
    case "install":
      return t("marketplace.actions.install");
    case "enable":
      return t("marketplace.actions.enable");
    case "disable":
      return t("marketplace.actions.disable");
    case "load":
      return t("marketplace.actions.load");
    case "unload":
      return t("marketplace.actions.unload");
    case "uninstall":
      return t("marketplace.actions.uninstall");
    case "forget":
      return t("marketplace.actions.forget");
    case "none":
      return "";
  }
};

export const getPrimaryAction = (item: MarketplaceCatalogItem): MarketplaceActionDescriptor => {
  if (item.instance.isEnabled()) {
    return { kind: "disable", label: getActionLabel("disable") };
  }

  if (item.instance.isInstalled()) {
    return { kind: "enable", label: getActionLabel("enable") };
  }

  return { kind: "install", label: getActionLabel("install") };
};

export const getSecondaryAction = (
  item: MarketplaceCatalogItem
): MarketplaceActionDescriptor | null => {
  if (item.instance.isInstalled()) {
    return { kind: "uninstall", label: getActionLabel("uninstall") };
  }

  if (item.instance.canForget()) {
    return { kind: "forget", label: getActionLabel("forget") };
  }

  return null;
};

export const getRuntimeAction = (
  item: MarketplaceCatalogItem
): MarketplaceActionDescriptor | null => {
  if (!item.instance.isInstalled() || !item.instance.isEnabled()) {
    return null;
  }

  if (item.instance.isLoaded()) {
    return {
      kind: "unload",
      label: getActionLabel("unload"),
      disabled: !item.instance.canUnload()
    };
  }

  const pendingReloadLabel = getPendingReloadActionLabel(item.instance);
  if (pendingReloadLabel !== null) {
    return { kind: "none", label: pendingReloadLabel, disabled: true };
  }

  return {
    kind: "load",
    label: getActionLabel("load"),
    disabled: !item.instance.canLoad()
  };
};

const ensureUnloaded = async (instance: ModuleInstance): Promise<boolean> => {
  if (!instance.isLoaded()) {
    return true;
  }

  if (!instance.canUnload()) {
    return false;
  }

  await instance.unload();
  return !instance.isLoaded();
};

export type MarketplaceActionOutcome = boolean | "canceled";

const disableInstance = async (item: MarketplaceCatalogItem): Promise<MarketplaceActionOutcome> => {
  if (!item.instance.isEnabled()) {
    return true;
  }

  const dependants = await fetchDisablePlan(item.identifier);
  let cascade = false;

  if (dependants.length) {
    const confirmed = await confirmDisable(item.identifier, dependants);
    if (!confirmed) {
      return "canceled";
    }
    cascade = true;
  }

  if (!(await ensureUnloaded(item.instance))) {
    return false;
  }

  if (!item.module.canDisable(item.instance)) {
    return false;
  }

  return await item.module.disable(cascade);
};

const uninstallInstance = async (
  item: MarketplaceCatalogItem
): Promise<MarketplaceActionOutcome> => {
  const disabled = await disableInstance(item);
  if (disabled === "canceled") {
    return "canceled";
  }
  if (!disabled) {
    return false;
  }

  if (!(await ensureUnloaded(item.instance))) {
    return false;
  }

  if (item.instance.canUninstall()) {
    return !!(await item.instance.uninstall());
  }

  if (item.instance.canForget()) {
    return !!(await item.instance.forget());
  }

  return false;
};

export const executeMarketplaceAction = async (
  item: MarketplaceCatalogItem,
  actionKind: MarketplaceActionKind
): Promise<MarketplaceActionOutcome> => {
  switch (actionKind) {
    case "install": {
      if (item.instance.isInstalled()) {
        return true;
      }

      const installed = await item.instance.installFromCatalog();
      if (installed) {
        await refreshLocalModules();
      }
      return !!installed;
    }
    case "enable": {
      const result = await enableItemsWithDependencies([item]);
      if (!result.ok && result.error) {
        throw new Error(result.error);
      }
      return result.ok;
    }
    case "disable": {
      return await disableInstance(item);
    }
    case "load": {
      if (item.instance.isLoaded()) {
        return true;
      }

      if (!item.instance.canLoad()) {
        return false;
      }

      return !!(await item.instance.load());
    }
    case "unload": {
      if (!item.instance.isLoaded()) {
        return true;
      }

      if (!item.instance.canUnload()) {
        return false;
      }

      return !!(await item.instance.unload());
    }
    case "uninstall": {
      return await uninstallInstance(item);
    }
    case "forget": {
      if (item.instance.isInstalled()) {
        const disabled = await disableInstance(item);
        if (disabled === "canceled") {
          return "canceled";
        }
        if (!disabled) {
          return false;
        }

        if (!(await ensureUnloaded(item.instance))) {
          return false;
        }

        if (item.instance.canUninstall()) {
          if (!(await item.instance.uninstall())) {
            return false;
          }
        }

        if (item.instance.canForget() && (await item.instance.forget())) {
          return true;
        }
      }

      if (item.instance.canForget()) {
        return !!(await item.instance.forget());
      }

      return false;
    }
    case "none": {
      return false;
    }
  }
};
