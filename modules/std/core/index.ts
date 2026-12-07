export {
  createApi,
  defineLazyProperty,
  isPromiseLike,
  lateValue,
  liveCallable,
  lazyCallable,
  lazyObject
} from "./late.ts";
export type { ApiSpec, Disposer } from "./late.ts";

export {
  exportNow,
  exportsNow,
  findMatchingValue,
  findMatchingValues,
  onExport,
  selectAny,
  selectComponent,
  selectFirst,
  selectFunction,
  selectSource,
  selectWhere
} from "./export.ts";

export {
  componentByName,
  componentBySource,
  createExtendedRegExp,
  exportByProps,
  exportBySource,
  matchesExportSource,
  matchesSource,
  moduleBySource,
  sourceOf
} from "./match.ts";
export type { AnyMatch, ExportFilter, ExportSelector, Match, ModuleMatcher } from "./match.ts";

export { needleFor } from "./needle.ts";

export { countModules, moduleMatches, moduleNow, moduleSourceOf } from "./module.ts";
export type { Module } from "./module.ts";

export {
  defineMapping,
  getMappingCandidateMap,
  getMappingCandidates,
  getMappingReport,
  mappingNow,
  whenMapping,
  createMappings
} from "./mappings.ts";
export type {
  ExportMapping,
  MappingDefinition,
  MappingEntryOptions,
  MappingHandle,
  Mappings,
  MappingOptions,
  MappingRegistry,
  MappingReport,
  ModuleMapping
} from "./mappings.ts";

export { getDiagnostics } from "./diagnostics.ts";
export type {
  ChunkDiagnostic,
  Diagnostics,
  MappingDiagnostic,
  PatchDiagnostic
} from "./diagnostics.ts";

export { EventChannel } from "./eventChannel.ts";
export { getRegistry, registries, registerRegistry, Registry } from "./registry.ts";
export { createRegistrar, Registrar } from "./registrar.ts";

export {
  addModuleTransform,
  diagnosePatches,
  findChunkId,
  findModuleBySource,
  findModuleIdsBySource,
  findModulesBySource,
  forEachModuleFactory,
  getChunkName,
  getChunkNames,
  getChunkUrl,
  getEntryId,
  getModuleExports,
  getModuleFactory,
  getModuleRequire,
  getModulePatches,
  getModuleSource,
  getExecutedPatchedSource,
  getMissingRequiredPatches,
  getNonce,
  getRequiredPatchFailures,
  getPatchStats,
  getPublicPath,
  invalidateModulePatches,
  isChunkLoaded,
  isModuleCached,
  isModuleExecuted,
  loadChunk,
  loadChunkById,
  onModuleDefined,
  onModuleExecuted,
  requireModule
} from "./runtime/index.ts";
export type { ModuleEntry, ModuleSourceMatch } from "./runtime/index.ts";
export type { PatchDiagnosis, PatchHealth } from "./runtime/index.ts";
export type { ModuleFactory, ModuleId, ModuleRequire } from "./runtime/types.ts";

export { createLogger } from "./logger.ts";
export { getReactFiberKey, waitForElement } from "./dom.ts";
export { restartSpotify } from "./daemon.ts";
