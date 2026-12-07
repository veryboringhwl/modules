export type ModuleId = string | number;

export interface ModuleRecord {
  id: ModuleId;
  loaded?: boolean;
  exports: any;
  [key: string]: any;
}

export type ModuleFactory = (
  this: unknown,
  module: ModuleRecord,
  exports: any,
  require: ModuleRequire
) => void;

export type ModuleMap = Record<string, ModuleFactory>;

export interface ChunkHandler {
  (result: unknown, chunkIds?: ModuleId[], callback?: () => unknown, priority?: number): unknown;

  j?: (id: ModuleId) => boolean;
}

export type ModuleCache = Record<string, ModuleRecord>;

export interface ModuleRequire {
  (id: ModuleId): any;
  m: ModuleMap;

  c?: ModuleCache;
  g?: typeof globalThis;
  p?: string;
  e?: (id: ModuleId) => unknown;
  u?: (id: ModuleId) => string;
  O?: ChunkHandler;
  nc?: string;
}
