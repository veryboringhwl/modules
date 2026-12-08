import { ModuleInstance } from "./instance.js";
import type { CatalogVersion, ModuleIdentifier, ModuleRecord, Version, VersionRecord } from "./types.js";
export declare abstract class ModuleNode<C extends ModuleNode<C>> {
    parent: ModuleNode<any> | null;
    protected children: Record<ModuleIdentifier, C>;
    private readonly identifier;
    readonly instances: Map<string, ModuleInstance>;
    constructor(parent: ModuleNode<any> | null, children: Record<ModuleIdentifier, C>, identifier: ModuleIdentifier);
    getIdentifier(): ModuleIdentifier;
    getRoot(): RootModule;
    getDescendant(identifier: ModuleIdentifier): C | null;
    getParentFor(identifier: ModuleIdentifier): ModuleNode<C>;
    getDescendantOrNew(identifier: ModuleIdentifier): Promise<C>;
    newDescendant(identifier: ModuleIdentifier, stored: ModuleRecord, fromVault?: boolean): Promise<C>;
    init(versions: Record<Version, VersionRecord>, fromVault: boolean): Promise<this>;
    initCatalog(versions: Record<Version, CatalogVersion>): Promise<this>;
    abstract newInstance(version: Version, record: VersionRecord, fromVault?: boolean): Promise<ModuleInstance>;
    abstract getEnabledVersion(): Version | null;
    getEnabledInstance(): ModuleInstance | null;
    removeChild(identifier: ModuleIdentifier): void;
    getChildren(): C[];
    getDescendantsByDepth(): Generator<C>;
    getDescendantsByBreadth(): Generator<C>;
    protected adopt(child: C): void;
}
export declare class Module extends ModuleNode<Module> {
    #private;
    enabled: Version | null;
    constructor(parent: ModuleNode<Module>, children: Record<ModuleIdentifier, Module>, identifier: ModuleIdentifier, enabled: Version | null);
    getEnabledVersion(): Version | null;
    reconcileEnabled(): void;
    newInstance(version: Version, { artifacts, installed, checksum }: VersionRecord, fromVault?: boolean): Promise<ModuleInstance>;
    canEnable(instance: ModuleInstance): boolean;
    enable(instance: ModuleInstance): Promise<boolean>;
    forceEnable(instance: ModuleInstance): Promise<void>;
    canDisable(instance: ModuleInstance): boolean;
    disable(cascade?: boolean): Promise<boolean>;
    private unloadLoadedChildren;
    forceDisable(): void;
}
export declare class RootModule extends ModuleNode<Module> {
    static readonly INSTANCE: RootModule;
    private constructor();
    getEnabledVersion(): null;
    newInstance(): Promise<never>;
}
