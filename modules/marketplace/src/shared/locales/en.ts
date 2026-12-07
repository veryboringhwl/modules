const en = {
  translation: {
    marketplace: {
      settings: {
        heading: "Marketplace",
        description:
          "Use Marketplace to install and enable modules. Enabling also loads modules automatically."
      },
      sort: {
        label: "Sort by:",
        default: "Default",
        "a-z": "A-Z",
        "z-a": "Z-A",
        random: "Random"
      },
      filters: {
        themes: "Themes",
        extensions: "Extensions",
        apps: "Apps",
        snippets: "Snippets",
        libs: "Libraries",
        enabled: "Enabled",
        clear: "Clear filters"
      },
      search: {
        placeholder: "Search modules"
      },
      toolbar: {
        refresh: "Refresh",
        selectVisible: "Select Visible",
        clearSelection: "Clear Selection",
        versionControls: "Version Controls",
        updateAll: "Update all ({{count}})",
        updating: "Updating..."
      },
      updates: {
        title: "Updates applied",
        body: "Updated {{count}} module(s). Reload Spotify to finish applying them.",
        reload: "Reload",
        later: "Later"
      },
      selection: {
        enableSelected: "Enable Selected",
        enableSelectedCount: "Enable Selected ({{count}})",
        enabling: "Enabling...",
        modulesCount: "{{count}} modules"
      },
      state: {
        working: "Working...",
        retry: "Retry",
        loadingCatalog: "Loading marketplace modules...",
        noResults: "No modules found for this query.",
        selectForVersionControls: "Select one or more modules to manage versions.",
        loadingModuleDetails: "Loading module details...",
        invalidModuleRoute: "Invalid module route.",
        loadingReadme: "Loading README...",
        failedReadme: "Failed to load README content.",
        noReadme: "No README available.",
        noDescription: "No description available yet."
      },
      card: {
        version: "Version",
        select: "Select",
        details: "Details",
        status: {
          local: "local",
          remote: "remote",
          installed: "installed",
          notInstalled: "not installed",
          enabled: "enabled",
          disabled: "disabled",
          loaded: "loaded",
          unloaded: "unloaded",
          reloadRequired: "reload required",
          restartRequired: "restart required"
        }
      },
      disableConfirm: {
        title: "Disable {{module}}?",
        body: "These enabled modules depend on {{module}} and will also be disabled:"
      },
      actions: {
        enable: "Enable",
        disable: "Disable",
        cancel: "Cancel",
        disableAll: "Disable all",
        install: "Install",
        uninstall: "Uninstall",
        forget: "Forget",
        load: "Load",
        unload: "Unload",
        reloadRequired: "Reload required",
        restartRequired: "Restart required",
        use: "Use",
        close: "Close",
        back: "Back"
      },
      batch: {
        enabledAndLoadedSingle: "Enabled and loaded 1 module with dependencies.",
        enabledAndLoadedMany: "Enabled and loaded {{count}} modules with dependencies."
      },
      errors: {
        loadCatalog: "Failed to load marketplace modules.",
        missingDependency: "Missing dependency {{dependency}}@{{range}} for {{module}}.",
        installFailed: "Failed to install {{module}}.",
        enableFailed: "Failed to enable {{module}}.",
        loadAfterEnableFailed: "Enabled {{module}} but failed to load it.",
        missingEnabledInstance: "Enabled {{module}} but could not resolve active instance to load.",
        actionFailed: "Failed to {{action}} {{module}}@{{version}}.",
        runModuleAction: "Failed to run module action.",
        updateFailed: "Failed to update modules.",
        loadModuleDetails: "Failed to load module details."
      },
      versionControls: {
        title: "Marketplace Version Controls",
        moduleNotFound: "Module not found in current catalog.",
        selectedVersion: "selected",
        range: "range",
        dependenciesFor: "Dependencies for {{version}}",
        cycleSkipped: "{{module}} (cycle skipped)",
        noneSelected: "No module selected",
        noneSelectedBody: "Select one or more modules to manage versions."
      },
      modulePage: {
        title: "Module page"
      }
    },
    module: {
      archived: "archived"
    }
  }
};

export default en;
