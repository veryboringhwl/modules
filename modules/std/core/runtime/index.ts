export * from "./types.ts";
export {
  emitModuleDefined,
  emitModuleExecuted,
  getExecutedModules,
  getExecutedVersion,
  isModuleExecuted,
  onModuleDefined,
  onModuleExecuted
} from "./events.ts";
export {
  addModuleTransform,
  diagnosePatches,
  getMissingRequiredPatches,
  getRequiredPatchFailures,
  getModulePatches,
  getExecutedPatchedSource,
  getPatchStats,
  invalidateModulePatches
} from "./factory.ts";
export {
  factorySource,
  normalizeFactorySource,
  ORIGINAL_FACTORY,
  sourceOf,
  WRAPPED_FACTORY
} from "./source.ts";
export type { ModuleTransformPatch, PatchDiagnosis, PatchHealth } from "./factory.ts";
export { testPatchDraft } from "./testPatch.ts";
export type { PatchDraft, PatchTestResult } from "./testPatch.ts";
export {
  getModuleRequire,
  moduleRequire,
  moduleRuntimeReady,
  onModuleRequireReady,
  setModuleRequire
} from "./instance.ts";
export {
  findChunkId,
  getChunkName,
  getChunkNames,
  getChunkUrl,
  getEntryId,
  getNonce,
  getPublicPath,
  isChunkLoaded,
  loadChunk,
  loadChunkById
} from "./chunks.ts";
export {
  findModuleBySource,
  findModuleIdsBySource,
  findModulesBySource,
  forEachModuleFactory,
  getModuleExports,
  getModuleFactory,
  getModuleSource,
  isModuleCached,
  requireModule
} from "./modules.ts";
export type { ModuleEntry, ModuleSourceMatch } from "./modules.ts";
