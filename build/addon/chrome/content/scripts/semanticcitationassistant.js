"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/zotero-plugin-toolkit/dist/utils/debugBridge.js
  var require_debugBridge = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/utils/debugBridge.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.DebugBridge = void 0;
      var basic_1 = require_basic();
      var toolkitGlobal_1 = __importDefault(require_toolkitGlobal());
      var DebugBridge = class {
        get version() {
          return DebugBridge.version;
        }
        get disableDebugBridgePassword() {
          return this._disableDebugBridgePassword;
        }
        set disableDebugBridgePassword(value) {
          this._disableDebugBridgePassword = value;
        }
        get password() {
          return basic_1.BasicTool.getZotero().Prefs.get(DebugBridge.passwordPref, true);
        }
        set password(v) {
          basic_1.BasicTool.getZotero().Prefs.set(DebugBridge.passwordPref, v, true);
        }
        constructor() {
          this._disableDebugBridgePassword = false;
          this.initializeDebugBridge();
        }
        static setModule(instance) {
          var _a;
          if (!((_a = instance.debugBridge) === null || _a === void 0 ? void 0 : _a.version) || instance.debugBridge.version < DebugBridge.version) {
            instance.debugBridge = new DebugBridge();
          }
        }
        initializeDebugBridge() {
          const debugBridgeExtension = {
            noContent: true,
            doAction: async (uri) => {
              var _a;
              const Zotero2 = basic_1.BasicTool.getZotero();
              const window2 = Zotero2.getMainWindow();
              const uriString = uri.spec.split("//").pop();
              if (!uriString) {
                return;
              }
              const params = {};
              (_a = uriString.split("?").pop()) === null || _a === void 0 ? void 0 : _a.split("&").forEach((p) => {
                params[p.split("=")[0]] = decodeURIComponent(p.split("=")[1]);
              });
              const skipPasswordCheck = toolkitGlobal_1.default.getInstance().debugBridge.disableDebugBridgePassword;
              let allowed = false;
              if (skipPasswordCheck) {
                allowed = true;
              } else {
                if (typeof params.password === "undefined" && typeof this.password === "undefined") {
                  allowed = window2.confirm(`External App ${params.app} wants to execute command without password.
Command:
${(params.run || params.file || "").slice(0, 100)}
If you do not know what it is, please click Cancel to deny.`);
                } else {
                  allowed = this.password === params.password;
                }
              }
              if (allowed) {
                if (params.run) {
                  try {
                    const AsyncFunction = Object.getPrototypeOf(async function() {
                    }).constructor;
                    const f = new AsyncFunction("Zotero,window", params.run);
                    await f(Zotero2, window2);
                  } catch (e) {
                    Zotero2.debug(e);
                    window2.console.log(e);
                  }
                }
                if (params.file) {
                  try {
                    Services.scriptloader.loadSubScript(params.file, {
                      Zotero: Zotero2,
                      window: window2
                    });
                  } catch (e) {
                    Zotero2.debug(e);
                    window2.console.log(e);
                  }
                }
              }
            },
            newChannel: function(uri) {
              this.doAction(uri);
            }
          };
          Services.io.getProtocolHandler("zotero").wrappedJSObject._extensions["zotero://ztoolkit-debug"] = debugBridgeExtension;
        }
      };
      exports.DebugBridge = DebugBridge;
      DebugBridge.version = 2;
      DebugBridge.passwordPref = "extensions.zotero.debug-bridge.password";
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/utils/pluginBridge.js
  var require_pluginBridge = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/utils/pluginBridge.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.PluginBridge = void 0;
      var basic_1 = require_basic();
      var PluginBridge = class {
        get version() {
          return PluginBridge.version;
        }
        constructor() {
          this.initializePluginBridge();
        }
        static setModule(instance) {
          var _a;
          if (!((_a = instance.pluginBridge) === null || _a === void 0 ? void 0 : _a.version) || instance.pluginBridge.version < PluginBridge.version) {
            instance.pluginBridge = new PluginBridge();
          }
        }
        initializePluginBridge() {
          const { AddonManager } = ChromeUtils.import("resource://gre/modules/AddonManager.jsm");
          const Zotero2 = basic_1.BasicTool.getZotero();
          const pluginBridgeExtension = {
            noContent: true,
            doAction: async (uri) => {
              var _a;
              try {
                const uriString = uri.spec.split("//").pop();
                if (!uriString) {
                  return;
                }
                const params = {};
                (_a = uriString.split("?").pop()) === null || _a === void 0 ? void 0 : _a.split("&").forEach((p) => {
                  params[p.split("=")[0]] = decodeURIComponent(p.split("=")[1]);
                });
                if (params.action === "install" && params.url) {
                  if (params.minVersion && Services.vc.compare(Zotero2.version, params.minVersion) < 0 || params.maxVersion && Services.vc.compare(Zotero2.version, params.maxVersion) > 0) {
                    throw new Error(`Plugin is not compatible with Zotero version ${Zotero2.version}.The plugin requires Zotero version between ${params.minVersion} and ${params.maxVersion}.`);
                  }
                  const addon2 = await AddonManager.getInstallForURL(params.url);
                  if (addon2 && addon2.state === AddonManager.STATE_AVAILABLE) {
                    addon2.install();
                    hint("Plugin installed successfully.", true);
                  } else {
                    throw new Error(`Plugin ${params.url} is not available.`);
                  }
                }
              } catch (e) {
                Zotero2.logError(e);
                hint(e.message, false);
              }
            },
            newChannel: function(uri) {
              this.doAction(uri);
            }
          };
          Services.io.getProtocolHandler("zotero").wrappedJSObject._extensions["zotero://plugin"] = pluginBridgeExtension;
        }
      };
      exports.PluginBridge = PluginBridge;
      PluginBridge.version = 1;
      function hint(content, success) {
        const progressWindow = new Zotero.ProgressWindow({ closeOnClick: true });
        progressWindow.changeHeadline("Plugin Toolkit");
        progressWindow.progress = new progressWindow.ItemProgress(success ? "chrome://zotero/skin/tick.png" : "chrome://zotero/skin/cross.png", content);
        progressWindow.progress.setProgress(100);
        progressWindow.show();
        progressWindow.startCloseTimer(5e3);
      }
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/managers/toolkitGlobal.js
  var require_toolkitGlobal = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/managers/toolkitGlobal.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.ToolkitGlobal = void 0;
      var basic_1 = require_basic();
      var debugBridge_1 = require_debugBridge();
      var pluginBridge_1 = require_pluginBridge();
      var ToolkitGlobal = class {
        constructor() {
          initializeModules(this);
          this.currentWindow = basic_1.BasicTool.getZotero().getMainWindow();
        }
        /**
         * Get the global unique instance of `class ToolkitGlobal`.
         * @returns An instance of `ToolkitGlobal`.
         */
        static getInstance() {
          const Zotero2 = basic_1.BasicTool.getZotero();
          let requireInit = false;
          if (!("_toolkitGlobal" in Zotero2)) {
            Zotero2._toolkitGlobal = new ToolkitGlobal();
            requireInit = true;
          }
          const currentGlobal = Zotero2._toolkitGlobal;
          if (currentGlobal.currentWindow !== Zotero2.getMainWindow()) {
            checkWindowDependentModules(currentGlobal);
            requireInit = true;
          }
          if (requireInit) {
            initializeModules(currentGlobal);
          }
          return currentGlobal;
        }
      };
      exports.ToolkitGlobal = ToolkitGlobal;
      function initializeModules(instance) {
        setModule(instance, "fieldHooks", {
          _ready: false,
          getFieldHooks: {},
          setFieldHooks: {},
          isFieldOfBaseHooks: {}
        });
        setModule(instance, "itemTree", {
          _ready: false,
          columns: [],
          renderCellHooks: {}
        });
        setModule(instance, "itemBox", {
          _ready: false,
          fieldOptions: {}
        });
        setModule(instance, "shortcut", {
          _ready: false,
          eventKeys: []
        });
        setModule(instance, "prompt", {
          _ready: false,
          instance: void 0
        });
        setModule(instance, "readerInstance", {
          _ready: false,
          initializedHooks: {}
        });
        debugBridge_1.DebugBridge.setModule(instance);
        pluginBridge_1.PluginBridge.setModule(instance);
      }
      function setModule(instance, key, module2) {
        var _a;
        var _b;
        if (!module2) {
          return;
        }
        if (!instance[key]) {
          instance[key] = module2;
        }
        for (const moduleKey in module2) {
          (_a = (_b = instance[key])[moduleKey]) !== null && _a !== void 0 ? _a : _b[moduleKey] = module2[moduleKey];
        }
      }
      function checkWindowDependentModules(instance) {
        instance.currentWindow = basic_1.BasicTool.getZotero().getMainWindow();
        instance.itemTree = void 0;
        instance.itemBox = void 0;
        instance.shortcut = void 0;
        instance.prompt = void 0;
        instance.readerInstance = void 0;
      }
      exports.default = ToolkitGlobal;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/basic.js
  var require_basic = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/basic.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.ManagerTool = exports.BasicTool = void 0;
      exports.unregister = unregister;
      exports.makeHelperTool = makeHelperTool;
      var toolkitGlobal_1 = __importDefault(require_toolkitGlobal());
      var BasicTool2 = class {
        get basicOptions() {
          return this._basicOptions;
        }
        /**
         *
         * @param basicTool Pass an BasicTool instance to copy its options.
         */
        constructor(data) {
          this.patchSign = "zotero-plugin-toolkit@2.0.0";
          this._basicOptions = {
            log: {
              _type: "toolkitlog",
              disableConsole: false,
              disableZLog: false,
              prefix: ""
            },
            debug: toolkitGlobal_1.default.getInstance().debugBridge,
            api: {
              pluginID: "zotero-plugin-toolkit@windingwind.com"
            },
            listeners: {
              callbacks: {
                onMainWindowLoad: /* @__PURE__ */ new Set(),
                onMainWindowUnload: /* @__PURE__ */ new Set(),
                onPluginUnload: /* @__PURE__ */ new Set()
              },
              _mainWindow: void 0,
              _plugin: void 0
            }
          };
          this.updateOptions(data);
          return;
        }
        getGlobal(k) {
          const _Zotero = typeof Zotero !== "undefined" ? Zotero : (
            // @ts-ignore
            Components.classes["@zotero.org/Zotero;1"].getService(Components.interfaces.nsISupports).wrappedJSObject
          );
          try {
            const window2 = _Zotero.getMainWindow();
            switch (k) {
              case "Zotero":
              case "zotero":
                return _Zotero;
              case "window":
                return window2;
              case "windows":
                return _Zotero.getMainWindows();
              case "document":
                return window2.document;
              case "ZoteroPane":
              case "ZoteroPane_Local":
                return _Zotero.getActiveZoteroPane();
              default:
                return window2[k];
            }
          } catch (e) {
            Zotero.logError(e);
          }
        }
        /**
         * Check if it's running on Zotero 7 (Firefox 102)
         */
        isZotero7() {
          return Zotero.platformMajorVersion >= 102;
        }
        isFX115() {
          return Zotero.platformMajorVersion >= 115;
        }
        /**
         * Get DOMParser.
         *
         * For Zotero 6: mainWindow.DOMParser or nsIDOMParser
         *
         * For Zotero 7: Firefox 102 support DOMParser natively
         */
        getDOMParser() {
          if (this.isZotero7()) {
            return new (this.getGlobal("DOMParser"))();
          }
          try {
            return new (this.getGlobal("DOMParser"))();
          } catch (e) {
            return Components.classes[
              "@mozilla.org/xmlextras/domparser;1"
              // @ts-ignore
            ].createInstance(Components.interfaces.nsIDOMParser);
          }
        }
        /**
         * If it's an XUL element
         * @param elem
         */
        isXULElement(elem) {
          return elem.namespaceURI === "http://www.mozilla.org/keymaster/gatekeeper/there.is.only.xul";
        }
        /**
         * Create an XUL element
         *
         * For Zotero 6, use `createElementNS`;
         *
         * For Zotero 7+, use `createXULElement`.
         * @param doc
         * @param type
         * @example
         * Create a `<menuitem>`:
         * ```ts
         * const compat = new ZoteroCompat();
         * const doc = compat.getWindow().document;
         * const elem = compat.createXULElement(doc, "menuitem");
         * ```
         */
        createXULElement(doc, type) {
          if (this.isZotero7()) {
            return doc.createXULElement(type);
          } else {
            return doc.createElementNS("http://www.mozilla.org/keymaster/gatekeeper/there.is.only.xul", type);
          }
        }
        /**
         * Output to both Zotero.debug and console.log
         * @param data e.g. string, number, object, ...
         */
        log(...data) {
          var _a;
          if (data.length === 0) {
            return;
          }
          const Zotero2 = this.getGlobal("Zotero");
          const console = this.getGlobal("console");
          let options;
          if (((_a = data[data.length - 1]) === null || _a === void 0 ? void 0 : _a._type) === "toolkitlog") {
            options = data.pop();
          } else {
            options = this._basicOptions.log;
          }
          try {
            if (options.prefix) {
              data.splice(0, 0, options.prefix);
            }
            if (!options.disableConsole) {
              console.groupCollapsed(...data);
              console.trace();
              console.groupEnd();
            }
            if (!options.disableZLog) {
              Zotero2.debug(data.map((d) => {
                try {
                  return typeof d === "object" ? JSON.stringify(d) : String(d);
                } catch (e) {
                  Zotero2.debug(d);
                  return "";
                }
              }).join("\n"));
            }
          } catch (e) {
            console.error(e);
            Zotero2.logError(e);
          }
        }
        /**
         * Patch a function
         * @deprecated Use {@link PatchHelper} instead.
         * @param object The owner of the function
         * @param funcSign The signature of the function(function name)
         * @param ownerSign The signature of patch owner to avoid patching again
         * @param patcher The new wrapper of the patched function
         */
        patch(object, funcSign, ownerSign, patcher) {
          if (object[funcSign][ownerSign]) {
            throw new Error(`${String(funcSign)} re-patched`);
          }
          this.log("patching", funcSign, `by ${ownerSign}`);
          object[funcSign] = patcher(object[funcSign]);
          object[funcSign][ownerSign] = true;
        }
        /**
         * Add a Zotero event listener callback
         * @param type Event type
         * @param callback Event callback
         */
        addListenerCallback(type, callback) {
          if (["onMainWindowLoad", "onMainWindowUnload"].includes(type)) {
            this._ensureMainWindowListener();
          }
          if (type === "onPluginUnload") {
            this._ensurePluginListener();
          }
          this._basicOptions.listeners.callbacks[type].add(callback);
        }
        /**
         * Remove a Zotero event listener callback
         * @param type Event type
         * @param callback Event callback
         */
        removeListenerCallback(type, callback) {
          this._basicOptions.listeners.callbacks[type].delete(callback);
          this._ensureRemoveListener();
        }
        /**
         * Remove all Zotero event listener callbacks when the last callback is removed.
         */
        _ensureRemoveListener() {
          const { listeners } = this._basicOptions;
          if (listeners._mainWindow && listeners.callbacks.onMainWindowLoad.size === 0 && listeners.callbacks.onMainWindowUnload.size === 0) {
            Services.wm.removeListener(listeners._mainWindow);
            delete listeners._mainWindow;
          }
          if (listeners._plugin && listeners.callbacks.onPluginUnload.size === 0) {
            Zotero.Plugins.removeObserver(listeners._plugin);
            delete listeners._plugin;
          }
        }
        /**
         * Ensure the main window listener is registered.
         */
        _ensureMainWindowListener() {
          if (this._basicOptions.listeners._mainWindow) {
            return;
          }
          const mainWindowListener = {
            onOpenWindow: (xulWindow) => {
              const domWindow = xulWindow.docShell.domWindow;
              const onload = async () => {
                domWindow.removeEventListener("load", onload, false);
                if (domWindow.location.href !== "chrome://zotero/content/zoteroPane.xhtml") {
                  return;
                }
                for (const cbk of this._basicOptions.listeners.callbacks.onMainWindowLoad) {
                  try {
                    cbk(domWindow);
                  } catch (e) {
                    this.log(e);
                  }
                }
              };
              domWindow.addEventListener("load", () => onload(), false);
            },
            onCloseWindow: async (xulWindow) => {
              const domWindow = xulWindow.docShell.domWindow;
              if (domWindow.location.href !== "chrome://zotero/content/zoteroPane.xhtml") {
                return;
              }
              for (const cbk of this._basicOptions.listeners.callbacks.onMainWindowUnload) {
                try {
                  cbk(domWindow);
                } catch (e) {
                  this.log(e);
                }
              }
            }
          };
          this._basicOptions.listeners._mainWindow = mainWindowListener;
          Services.wm.addListener(mainWindowListener);
        }
        /**
         * Ensure the plugin listener is registered.
         */
        _ensurePluginListener() {
          if (this._basicOptions.listeners._plugin) {
            return;
          }
          const pluginListener = {
            shutdown: (...args) => {
              for (const cbk of this._basicOptions.listeners.callbacks.onPluginUnload) {
                try {
                  cbk(...args);
                } catch (e) {
                  this.log(e);
                }
              }
            }
          };
          this._basicOptions.listeners._plugin = pluginListener;
          Zotero.Plugins.addObserver(pluginListener);
        }
        updateOptions(source) {
          if (!source) {
            return this;
          }
          if (source instanceof BasicTool2) {
            this._basicOptions = source._basicOptions;
          } else {
            this._basicOptions = source;
          }
          return this;
        }
        static getZotero() {
          return typeof Zotero !== "undefined" ? Zotero : (
            // @ts-ignore
            Components.classes["@zotero.org/Zotero;1"].getService(Components.interfaces.nsISupports).wrappedJSObject
          );
        }
      };
      exports.BasicTool = BasicTool2;
      var ManagerTool = class extends BasicTool2 {
        _ensureAutoUnregisterAll() {
          this.addListenerCallback("onPluginUnload", (params, reason) => {
            if (params.id !== this.basicOptions.api.pluginID) {
              return;
            }
            this.unregisterAll();
          });
        }
      };
      exports.ManagerTool = ManagerTool;
      function unregister(tools) {
        Object.values(tools).forEach((tool) => {
          if (tool instanceof ManagerTool || typeof (tool === null || tool === void 0 ? void 0 : tool.unregisterAll) === "function") {
            tool.unregisterAll();
          }
        });
      }
      function makeHelperTool(cls, options) {
        return new Proxy(cls, {
          construct(target, args) {
            const _origin = new cls(...args);
            if (_origin instanceof BasicTool2) {
              _origin.updateOptions(options);
            }
            return _origin;
          }
        });
      }
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/tools/ui.js
  var require_ui = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/tools/ui.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.UITool = void 0;
      var basic_1 = require_basic();
      var UITool = class extends basic_1.BasicTool {
        get basicOptions() {
          return this._basicOptions;
        }
        constructor(base) {
          super(base);
          this.elementCache = [];
          if (!this._basicOptions.ui) {
            this._basicOptions.ui = {
              enableElementRecord: true,
              enableElementJSONLog: false,
              enableElementDOMLog: true
            };
          }
        }
        /**
         * Remove all elements created by `createElement`.
         *
         * @remarks
         * > What is this for?
         *
         * In bootstrap plugins, elements must be manually maintained and removed on exiting.
         *
         * This API does this for you.
         */
        unregisterAll() {
          this.elementCache.forEach((e) => {
            var _a;
            try {
              (_a = e === null || e === void 0 ? void 0 : e.deref()) === null || _a === void 0 ? void 0 : _a.remove();
            } catch (e2) {
              this.log(e2);
            }
          });
        }
        createElement(...args) {
          var _a, _b, _c;
          const doc = args[0];
          const tagName = args[1].toLowerCase();
          let props = args[2] || {};
          if (!tagName) {
            return;
          }
          if (typeof args[2] === "string") {
            props = {
              namespace: args[2],
              enableElementRecord: args[3]
            };
          }
          if (typeof props.enableElementJSONLog !== "undefined" && props.enableElementJSONLog || this.basicOptions.ui.enableElementJSONLog) {
            this.log(props);
          }
          props.properties = props.properties || props.directAttributes;
          props.children = props.children || props.subElementOptions;
          let elem;
          if (tagName === "fragment") {
            const fragElem = doc.createDocumentFragment();
            elem = fragElem;
          } else {
            let realElem = props.id && (props.checkExistenceParent ? props.checkExistenceParent : doc).querySelector(`#${props.id}`);
            if (realElem && props.ignoreIfExists) {
              return realElem;
            }
            if (realElem && props.removeIfExists) {
              realElem.remove();
              realElem = void 0;
            }
            if (props.customCheck && !props.customCheck(doc, props)) {
              return void 0;
            }
            if (!realElem || !props.skipIfExists) {
              let namespace = props.namespace;
              if (!namespace) {
                const mightHTML = HTMLElementTagNames.includes(tagName);
                const mightXUL = XULElementTagNames.includes(tagName);
                const mightSVG = SVGElementTagNames.includes(tagName);
                if (Number(mightHTML) + Number(mightXUL) + Number(mightSVG) > 1) {
                  this.log(`[Warning] Creating element ${tagName} with no namespace specified. Found multiply namespace matches.`);
                }
                if (mightHTML) {
                  namespace = "html";
                } else if (mightXUL) {
                  namespace = "xul";
                } else if (mightSVG) {
                  namespace = "svg";
                } else {
                  namespace = "html";
                }
              }
              if (namespace === "xul") {
                realElem = this.createXULElement(doc, tagName);
              } else {
                realElem = doc.createElementNS({
                  html: "http://www.w3.org/1999/xhtml",
                  svg: "http://www.w3.org/2000/svg"
                }[namespace], tagName);
              }
              if (typeof props.enableElementRecord !== "undefined" ? props.enableElementRecord : this.basicOptions.ui.enableElementRecord) {
                this.elementCache.push(new WeakRef(realElem));
              }
            }
            if (props.id) {
              realElem.id = props.id;
            }
            if (props.styles && Object.keys(props.styles).length) {
              Object.keys(props.styles).forEach((k) => {
                const v = props.styles[k];
                typeof v !== "undefined" && (realElem.style[k] = v);
              });
            }
            if (props.properties && Object.keys(props.properties).length) {
              Object.keys(props.properties).forEach((k) => {
                const v = props.properties[k];
                typeof v !== "undefined" && (realElem[k] = v);
              });
            }
            if (props.attributes && Object.keys(props.attributes).length) {
              Object.keys(props.attributes).forEach((k) => {
                const v = props.attributes[k];
                typeof v !== "undefined" && realElem.setAttribute(k, String(v));
              });
            }
            if ((_a = props.classList) === null || _a === void 0 ? void 0 : _a.length) {
              realElem.classList.add(...props.classList);
            }
            if ((_b = props.listeners) === null || _b === void 0 ? void 0 : _b.length) {
              props.listeners.forEach(({ type, listener, options }) => {
                listener && realElem.addEventListener(type, listener, options);
              });
            }
            elem = realElem;
          }
          if ((_c = props.children) === null || _c === void 0 ? void 0 : _c.length) {
            const subElements = props.children.map((childProps) => {
              childProps.namespace = childProps.namespace || props.namespace;
              return this.createElement(doc, childProps.tag, childProps);
            }).filter((e) => e);
            elem.append(...subElements);
          }
          if (typeof props.enableElementDOMLog !== "undefined" ? props.enableElementDOMLog : this.basicOptions.ui.enableElementDOMLog) {
            this.log(elem);
          }
          return elem;
        }
        /**
         * Append element(s) to a node.
         * @param properties See {@link ElementProps}
         * @param container The parent node to append to.
         * @returns A Node that is the appended child (aChild),
         *          except when aChild is a DocumentFragment,
         *          in which case the empty DocumentFragment is returned.
         */
        appendElement(properties, container) {
          return container.appendChild(this.createElement(container.ownerDocument, properties.tag, properties));
        }
        /**
         * Inserts a node before a reference node as a child of its parent node.
         * @param properties See {@link ElementProps}
         * @param referenceNode The node before which newNode is inserted.
         * @returns
         */
        insertElementBefore(properties, referenceNode) {
          if (referenceNode.parentNode)
            return referenceNode.parentNode.insertBefore(this.createElement(referenceNode.ownerDocument, properties.tag, properties), referenceNode);
          else
            this.log(referenceNode.tagName + " has no parent, cannot insert " + properties.tag);
        }
        /**
         * Replace oldNode with a new one.
         * @param properties See {@link ElementProps}
         * @param oldNode The child to be replaced.
         * @returns The replaced Node. This is the same node as oldChild.
         */
        replaceElement(properties, oldNode) {
          if (oldNode.parentNode)
            return oldNode.parentNode.replaceChild(this.createElement(oldNode.ownerDocument, properties.tag, properties), oldNode);
          else
            this.log(oldNode.tagName + " has no parent, cannot replace it with " + properties.tag);
        }
        /**
         * Parse XHTML to XUL fragment. For Zotero 6.
         *
         * To load preferences from a Zotero 7's `.xhtml`, use this method to parse it.
         * @param str xhtml raw text
         * @param entities dtd file list ("chrome://xxx.dtd")
         * @param defaultXUL true for default XUL namespace
         */
        parseXHTMLToFragment(str, entities = [], defaultXUL = true) {
          let parser = this.getDOMParser();
          const xulns = "http://www.mozilla.org/keymaster/gatekeeper/there.is.only.xul";
          const htmlns = "http://www.w3.org/1999/xhtml";
          const wrappedStr = `${entities.length ? `<!DOCTYPE bindings [ ${entities.reduce((preamble, url, index) => {
            return preamble + `<!ENTITY % _dtd-${index} SYSTEM "${url}"> %_dtd-${index}; `;
          }, "")}]>` : ""}
      <html:div xmlns="${defaultXUL ? xulns : htmlns}"
          xmlns:xul="${xulns}" xmlns:html="${htmlns}">
      ${str}
      </html:div>`;
          this.log(wrappedStr, parser);
          let doc = parser.parseFromString(wrappedStr, "text/xml");
          this.log(doc);
          if (doc.documentElement.localName === "parsererror") {
            throw new Error("not well-formed XHTML");
          }
          let range = doc.createRange();
          range.selectNodeContents(doc.querySelector("div"));
          return range.extractContents();
        }
      };
      exports.UITool = UITool;
      var HTMLElementTagNames = [
        "a",
        "abbr",
        "address",
        "area",
        "article",
        "aside",
        "audio",
        "b",
        "base",
        "bdi",
        "bdo",
        "blockquote",
        "body",
        "br",
        "button",
        "canvas",
        "caption",
        "cite",
        "code",
        "col",
        "colgroup",
        "data",
        "datalist",
        "dd",
        "del",
        "details",
        "dfn",
        "dialog",
        "div",
        "dl",
        "dt",
        "em",
        "embed",
        "fieldset",
        "figcaption",
        "figure",
        "footer",
        "form",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "head",
        "header",
        "hgroup",
        "hr",
        "html",
        "i",
        "iframe",
        "img",
        "input",
        "ins",
        "kbd",
        "label",
        "legend",
        "li",
        "link",
        "main",
        "map",
        "mark",
        "menu",
        "meta",
        "meter",
        "nav",
        "noscript",
        "object",
        "ol",
        "optgroup",
        "option",
        "output",
        "p",
        "picture",
        "pre",
        "progress",
        "q",
        "rp",
        "rt",
        "ruby",
        "s",
        "samp",
        "script",
        "section",
        "select",
        "slot",
        "small",
        "source",
        "span",
        "strong",
        "style",
        "sub",
        "summary",
        "sup",
        "table",
        "tbody",
        "td",
        "template",
        "textarea",
        "tfoot",
        "th",
        "thead",
        "time",
        "title",
        "tr",
        "track",
        "u",
        "ul",
        "var",
        "video",
        "wbr"
      ];
      var XULElementTagNames = [
        "action",
        "arrowscrollbox",
        "bbox",
        "binding",
        "bindings",
        "box",
        "broadcaster",
        "broadcasterset",
        "button",
        "browser",
        "checkbox",
        "caption",
        "colorpicker",
        "column",
        "columns",
        "commandset",
        "command",
        "conditions",
        "content",
        "deck",
        "description",
        "dialog",
        "dialogheader",
        "editor",
        "grid",
        "grippy",
        "groupbox",
        "hbox",
        "iframe",
        "image",
        "key",
        "keyset",
        "label",
        "listbox",
        "listcell",
        "listcol",
        "listcols",
        "listhead",
        "listheader",
        "listitem",
        "member",
        "menu",
        "menubar",
        "menuitem",
        "menulist",
        "menupopup",
        "menuseparator",
        "observes",
        "overlay",
        "page",
        "popup",
        "popupset",
        "preference",
        "preferences",
        "prefpane",
        "prefwindow",
        "progressmeter",
        "radio",
        "radiogroup",
        "resizer",
        "richlistbox",
        "richlistitem",
        "row",
        "rows",
        "rule",
        "script",
        "scrollbar",
        "scrollbox",
        "scrollcorner",
        "separator",
        "spacer",
        "splitter",
        "stack",
        "statusbar",
        "statusbarpanel",
        "stringbundle",
        "stringbundleset",
        "tab",
        "tabbrowser",
        "tabbox",
        "tabpanel",
        "tabpanels",
        "tabs",
        "template",
        "textnode",
        "textbox",
        "titlebar",
        "toolbar",
        "toolbarbutton",
        "toolbargrippy",
        "toolbaritem",
        "toolbarpalette",
        "toolbarseparator",
        "toolbarset",
        "toolbarspacer",
        "toolbarspring",
        "toolbox",
        "tooltip",
        "tree",
        "treecell",
        "treechildren",
        "treecol",
        "treecols",
        "treeitem",
        "treerow",
        "treeseparator",
        "triple",
        "vbox",
        "window",
        "wizard",
        "wizardpage"
      ];
      var SVGElementTagNames = [
        "a",
        "animate",
        "animateMotion",
        "animateTransform",
        "circle",
        "clipPath",
        "defs",
        "desc",
        "ellipse",
        "feBlend",
        "feColorMatrix",
        "feComponentTransfer",
        "feComposite",
        "feConvolveMatrix",
        "feDiffuseLighting",
        "feDisplacementMap",
        "feDistantLight",
        "feDropShadow",
        "feFlood",
        "feFuncA",
        "feFuncB",
        "feFuncG",
        "feFuncR",
        "feGaussianBlur",
        "feImage",
        "feMerge",
        "feMergeNode",
        "feMorphology",
        "feOffset",
        "fePointLight",
        "feSpecularLighting",
        "feSpotLight",
        "feTile",
        "feTurbulence",
        "filter",
        "foreignObject",
        "g",
        "image",
        "line",
        "linearGradient",
        "marker",
        "mask",
        "metadata",
        "mpath",
        "path",
        "pattern",
        "polygon",
        "polyline",
        "radialGradient",
        "rect",
        "script",
        "set",
        "stop",
        "style",
        "svg",
        "switch",
        "symbol",
        "text",
        "textPath",
        "title",
        "tspan",
        "use",
        "view"
      ];
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/utils/wait.js
  var require_wait = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/utils/wait.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.waitUntil = waitUntil;
      exports.waitUtilAsync = waitUtilAsync;
      var basic_1 = require_basic();
      var basicTool2 = new basic_1.BasicTool();
      function waitUntil(condition, callback, interval = 100, timeout = 1e4) {
        const start = Date.now();
        const intervalId = basicTool2.getGlobal("setInterval")(() => {
          if (condition()) {
            basicTool2.getGlobal("clearInterval")(intervalId);
            callback();
          } else if (Date.now() - start > timeout) {
            basicTool2.getGlobal("clearInterval")(intervalId);
          }
        }, interval);
      }
      function waitUtilAsync(condition, interval = 100, timeout = 1e4) {
        return new Promise((resolve, reject) => {
          const start = Date.now();
          const intervalId = basicTool2.getGlobal("setInterval")(() => {
            if (condition()) {
              basicTool2.getGlobal("clearInterval")(intervalId);
              resolve();
            } else if (Date.now() - start > timeout) {
              basicTool2.getGlobal("clearInterval")(intervalId);
              reject();
            }
          }, interval);
        });
      }
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/tools/reader.js
  var require_reader = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/tools/reader.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.ReaderTool = void 0;
      var basic_1 = require_basic();
      var wait_1 = require_wait();
      var ReaderTool = class extends basic_1.BasicTool {
        /**
         * Get the selected tab reader.
         * @param waitTime Wait for n MS until the reader is ready
         */
        async getReader(waitTime = 5e3) {
          const Zotero_Tabs = this.getGlobal("Zotero_Tabs");
          if (Zotero_Tabs.selectedType !== "reader") {
            return void 0;
          }
          let reader = Zotero.Reader.getByTabID(Zotero_Tabs.selectedID);
          let delayCount = 0;
          const checkPeriod = 50;
          while (!reader && delayCount * checkPeriod < waitTime) {
            await Zotero.Promise.delay(checkPeriod);
            reader = Zotero.Reader.getByTabID(Zotero_Tabs.selectedID);
            delayCount++;
          }
          await (reader === null || reader === void 0 ? void 0 : reader._initPromise);
          return reader;
        }
        /**
         * Get all window readers.
         */
        getWindowReader() {
          const Zotero_Tabs = this.getGlobal("Zotero_Tabs");
          let windowReaders = [];
          let tabs = Zotero_Tabs._tabs.map((e) => e.id);
          for (let i = 0; i < Zotero.Reader._readers.length; i++) {
            let flag = false;
            for (let j = 0; j < tabs.length; j++) {
              if (Zotero.Reader._readers[i].tabID == tabs[j]) {
                flag = true;
                break;
              }
            }
            if (!flag) {
              windowReaders.push(Zotero.Reader._readers[i]);
            }
          }
          return windowReaders;
        }
        /**
         * Get Reader tabpanel deck element.
         * @deprecated - use item pane api
         * @alpha
         */
        getReaderTabPanelDeck() {
          var _a;
          const deck = (_a = this.getGlobal("window").document.querySelector(".notes-pane-deck")) === null || _a === void 0 ? void 0 : _a.previousElementSibling;
          return deck;
        }
        /**
         * Add a reader tabpanel deck selection change observer.
         * @deprecated - use item pane api
         * @alpha
         * @param callback
         */
        async addReaderTabPanelDeckObserver(callback) {
          await (0, wait_1.waitUtilAsync)(() => !!this.getReaderTabPanelDeck());
          const deck = this.getReaderTabPanelDeck();
          const observer = new (this.getGlobal("MutationObserver"))(async (mutations) => {
            mutations.forEach(async (mutation) => {
              const target = mutation.target;
              if (target.classList.contains("zotero-view-tabbox") || target.tagName === "deck") {
                callback();
              }
            });
          });
          observer.observe(deck, {
            attributes: true,
            attributeFilter: ["selectedIndex"],
            subtree: true
          });
          return observer;
        }
        /**
         * Get the selected annotation data.
         * @param reader Target reader
         * @returns The selected annotation data.
         */
        getSelectedAnnotationData(reader) {
          var _a;
          const annotation = (
            // @ts-ignore
            (_a = reader === null || reader === void 0 ? void 0 : reader._internalReader._lastView._selectionPopup) === null || _a === void 0 ? void 0 : _a.annotation
          );
          return annotation;
        }
        /**
         * Get the text selection of reader.
         * @param reader Target reader
         * @returns The text selection of reader.
         */
        getSelectedText(reader) {
          var _a, _b;
          return (_b = (_a = this.getSelectedAnnotationData(reader)) === null || _a === void 0 ? void 0 : _a.text) !== null && _b !== void 0 ? _b : "";
        }
      };
      exports.ReaderTool = ReaderTool;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/tools/extraField.js
  var require_extraField = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/tools/extraField.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.ExtraFieldTool = void 0;
      var basic_1 = require_basic();
      var ExtraFieldTool = class extends basic_1.BasicTool {
        /**
         * Get all extra fields
         * @param item
         */
        getExtraFields(item, backend = "custom") {
          const extraFiledRaw = item.getField("extra");
          if (backend === "default") {
            return this.getGlobal("Zotero").Utilities.Internal.extractExtraFields(extraFiledRaw).fields;
          } else {
            const map = /* @__PURE__ */ new Map();
            const nonStandardFields = [];
            extraFiledRaw.split("\n").forEach((line) => {
              const split = line.split(": ");
              if (split.length >= 2 && split[0]) {
                map.set(split[0], split.slice(1).join(": "));
              } else {
                nonStandardFields.push(line);
              }
            });
            map.set("__nonStandard__", nonStandardFields.join("\n"));
            return map;
          }
        }
        /**
         * Get extra field value by key. If it does not exists, return undefined.
         * @param item
         * @param key
         */
        getExtraField(item, key) {
          const fields = this.getExtraFields(item);
          return fields.get(key);
        }
        /**
         * Replace extra field of an item.
         * @param item
         * @param fields
         */
        async replaceExtraFields(item, fields) {
          let kvs = [];
          if (fields.has("__nonStandard__")) {
            kvs.push(fields.get("__nonStandard__"));
            fields.delete("__nonStandard__");
          }
          fields.forEach((v, k) => {
            kvs.push(`${k}: ${v}`);
          });
          item.setField("extra", kvs.join("\n"));
          await item.saveTx();
        }
        /**
         * Set an key-value pair to the item's extra field
         * @param item
         * @param key
         * @param value
         */
        async setExtraField(item, key, value) {
          const fields = this.getExtraFields(item);
          if (value === "" || typeof value === "undefined") {
            fields.delete(key);
          } else {
            fields.set(key, value);
          }
          await this.replaceExtraFields(item, fields);
        }
      };
      exports.ExtraFieldTool = ExtraFieldTool;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/helpers/patch.js
  var require_patch = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/helpers/patch.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.PatchHelper = void 0;
      var basic_1 = require_basic();
      var PatchHelper = class extends basic_1.BasicTool {
        constructor() {
          super();
          this.options = void 0;
        }
        setData(options) {
          this.options = options;
          const Zotero2 = this.getGlobal("Zotero");
          const { target, funcSign, patcher } = options;
          const origin = target[funcSign];
          this.log("patching ", funcSign);
          target[funcSign] = function(...args) {
            if (options.enabled)
              try {
                return patcher(origin).apply(this, args);
              } catch (e) {
                Zotero2.logError(e);
              }
            return origin.apply(this, args);
          };
          return this;
        }
        enable() {
          if (!this.options)
            throw new Error("No patch data set");
          this.options.enabled = true;
          return this;
        }
        disable() {
          if (!this.options)
            throw new Error("No patch data set");
          this.options.enabled = false;
          return this;
        }
      };
      exports.PatchHelper = PatchHelper;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/managers/fieldHook.js
  var require_fieldHook = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/managers/fieldHook.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.FieldHookManager = void 0;
      var patch_1 = require_patch();
      var basic_1 = require_basic();
      var FieldHookManager = class extends basic_1.ManagerTool {
        constructor(base) {
          super(base);
          this.data = {
            getField: {},
            setField: {},
            isFieldOfBase: {}
          };
          this.patchHelpers = {
            getField: new patch_1.PatchHelper(),
            setField: new patch_1.PatchHelper(),
            isFieldOfBase: new patch_1.PatchHelper()
          };
          const _thisHelper = this;
          for (const type of Object.keys(this.patchHelpers)) {
            const helper = this.patchHelpers[type];
            helper.setData({
              target: this.getGlobal("Zotero").Item.prototype,
              funcSign: type,
              patcher: (original) => function(field, ...args) {
                const originalThis = this;
                const handler = _thisHelper.data[type][field];
                if (typeof handler === "function") {
                  try {
                    return handler(field, args[0], args[1], originalThis, original);
                  } catch (e) {
                    return field + String(e);
                  }
                }
                return original.apply(originalThis, [field, ...args]);
              },
              enabled: true
            });
          }
        }
        register(type, field, hook) {
          this.data[type][field] = hook;
        }
        unregister(type, field) {
          delete this.data[type][field];
        }
        unregisterAll() {
          this.data.getField = {};
          this.data.setField = {};
          this.data.isFieldOfBase = {};
          this.patchHelpers.getField.disable();
          this.patchHelpers.setField.disable();
          this.patchHelpers.isFieldOfBase.disable();
        }
      };
      exports.FieldHookManager = FieldHookManager;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/managers/patch.js
  var require_patch2 = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/managers/patch.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.PatcherManager = void 0;
      var basic_1 = require_basic();
      var PatcherManager = class extends basic_1.ManagerTool {
        constructor(base) {
          super(base);
          this.patcherIDMap = /* @__PURE__ */ new Map();
        }
        /**
         * Patch a function
         * @param object The owner of the function
         * @param funcSign The signature of the function(function name)
         * @param patcher A function that returns the new wrapper of the patched function
         * @returns A unique ID of the patcher, which can be used to unregister the patcher
         */
        register(object, funcSign, patcher) {
          const Zotero2 = this.getGlobal("Zotero");
          const patchIDMap = this.patcherIDMap;
          let id = Zotero2.randomString();
          while (patchIDMap.has(id)) {
            id = Zotero2.randomString();
          }
          const origin = object[funcSign];
          patchIDMap.set(id, true);
          this.log("patching ", funcSign);
          object[funcSign] = function(...args) {
            if (patchIDMap.get(id))
              try {
                return patcher(origin).apply(this, args);
              } catch (e) {
                Zotero2.logError(e);
              }
            return origin.apply(this, args);
          };
          return id;
        }
        /**
         * Unregister a patcher
         * @param patcherID The ID of the patcher to be unregistered
         */
        unregister(patcherID) {
          this.patcherIDMap.delete(patcherID);
        }
        /**
         * Unregister all patchers
         */
        unregisterAll() {
          this.patcherIDMap.clear();
        }
      };
      exports.PatcherManager = PatcherManager;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/managers/itemTree.js
  var require_itemTree = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/managers/itemTree.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.ItemTreeManager = void 0;
      var basic_1 = require_basic();
      var fieldHook_1 = require_fieldHook();
      var toolkitGlobal_1 = __importDefault(require_toolkitGlobal());
      var patch_1 = require_patch2();
      var ItemTreeManager = class extends basic_1.ManagerTool {
        /**
         * Initialize Zotero._ItemTreeExtraColumnsGlobal if it doesn't exist.
         *
         * New columns and hooks are stored there.
         *
         * Then patch `require("zotero/itemTree").getColumns` and `Zotero.Item.getField`
         */
        constructor(base) {
          super(base);
          this.defaultPersist = [
            "width",
            "ordinal",
            "hidden",
            "sortActive",
            "sortDirection"
          ];
          this.backend = this.getGlobal("Zotero").ItemTreeManager;
          this.localColumnCache = [];
          this.localRenderCellCache = [];
          this.fieldHooks = new fieldHook_1.FieldHookManager(base);
          this.patcherManager = new patch_1.PatcherManager(base);
          this.initializationLock = this.getGlobal("Zotero").Promise.defer();
          if (!this.backend) {
            this.initializeGlobal();
          } else {
            this.initializationLock.resolve();
          }
        }
        unregisterAll() {
          [...this.localColumnCache].forEach((key) => this.unregister(key, { skipGetField: true }));
          [...this.localRenderCellCache].forEach(this.removeRenderCellHook.bind(this));
          this.fieldHooks.unregisterAll();
        }
        /**
         * Register a new column. Don't forget to call `unregister` on plugin exit.
         * @param key Column dataKey
         * @param label Column display label
         * @param getFieldHook Called when loading cell content.
         * If you registered the getField hook somewhere else (in ItemBox or FieldHooks), leave it undefined.
         * @param options See zotero source code:chrome/content/zotero/itemTreeColumns.jsx
         * @param options.renderCellHook Called when rendering cell. This will override
         *
         * @example
         * ```ts
         * const itemTree = new ItemTreeTool();
         * await itemTree.register(
         *   "test",
         *   "new column",
         *   (
         *     field: string,
         *     unformatted: boolean,
         *     includeBaseMapped: boolean,
         *     item: Zotero.Item
         *   ) => {
         *     return field + String(item.id);
         *   },
         *   {
         *     iconPath: "chrome://zotero/skin/cross.png",
         *   }
         * );
         * ```
         */
        async register(key, label, getFieldHook, options = {
          showInColumnPicker: true
        }) {
          var _a;
          await ((_a = this.initializationLock) === null || _a === void 0 ? void 0 : _a.promise);
          if (!this.backend) {
            if (this.globalCache.columns.map((_c) => _c.dataKey).includes(key)) {
              this.log(`ItemTreeTool: ${key} is already registered.`);
              return;
            }
          }
          const column = {
            dataKey: key,
            label,
            pluginID: this._basicOptions.api.pluginID,
            iconLabel: options.iconPath ? this.createIconLabel({
              iconPath: options.iconPath,
              name: label
            }) : void 0,
            iconPath: options.iconPath,
            htmlLabel: options.htmlLabel,
            zoteroPersist: options.zoteroPersist || (this.backend ? this.defaultPersist : new Set(this.defaultPersist)),
            defaultIn: options.defaultIn,
            disabledIn: options.disabledIn,
            enabledTreeIDs: options.enabledTreeIDs,
            defaultSort: options.defaultSort,
            sortReverse: options.sortReverse || options.defaultSort === -1,
            flex: typeof options.flex === "undefined" ? 1 : options.flex,
            width: options.width,
            fixedWidth: options.fixedWidth,
            staticWidth: options.staticWidth,
            minWidth: options.minWidth,
            ignoreInColumnPicker: options.ignoreInColumnPicker,
            showInColumnPicker: typeof options.ignoreInColumnPicker === "undefined" ? true : options.showInColumnPicker,
            submenu: options.submenu,
            columnPickerSubMenu: options.columnPickerSubMenu || options.submenu,
            dataProvider: options.dataProvider || ((item, _dataKey) => item.getField(key)),
            renderCell: options.renderCell || options.renderCellHook
          };
          if (getFieldHook) {
            this.fieldHooks.register("getField", key, getFieldHook);
          }
          if (this.backend) {
            return await this.backend.registerColumns(column);
          } else {
            this.globalCache.columns.push(column);
            this.localColumnCache.push(column.dataKey);
            if (options.renderCellHook) {
              await this.addRenderCellHook(key, options.renderCellHook);
            }
            await this.refresh();
          }
        }
        /**
         * Unregister an extra column. Call it on plugin exit.
         * @param key Column dataKey, should be same as the one used in `register`
         * @param options.skipGetField skip unregister of getField hook.
         * This is useful when the hook is not initialized by this instance
         */
        async unregister(key, options = {}) {
          await this.initializationLock.promise;
          if (this.backend) {
            await this.backend.unregisterColumns(key);
            if (!options.skipGetField) {
              this.fieldHooks.unregister("getField", key);
            }
            return;
          }
          const Zotero2 = this.getGlobal("Zotero");
          let persisted = Zotero2.Prefs.get("pane.persist");
          const persistedJSON = JSON.parse(persisted);
          delete persistedJSON[key];
          Zotero2.Prefs.set("pane.persist", JSON.stringify(persistedJSON));
          const idx = this.globalCache.columns.map((_c) => _c.dataKey).indexOf(key);
          if (idx >= 0) {
            this.globalCache.columns.splice(idx, 1);
          }
          if (!options.skipGetField) {
            this.fieldHooks.unregister("getField", key);
          }
          this.removeRenderCellHook(key);
          await this.refresh();
          const localKeyIdx = this.localColumnCache.indexOf(key);
          if (localKeyIdx >= 0) {
            this.localColumnCache.splice(localKeyIdx, 1);
          }
        }
        /**
         * Add a patch hook for `_renderCell`, which is called when cell is rendered.
         * @deprecated
         *
         * This also works for Zotero's built-in cells.
         * @remarks
         * Don't call it manually unless you understand what you are doing.
         * @param dataKey Cell `dataKey`, e.g. 'title'
         * @param renderCellHook patch hook
         */
        async addRenderCellHook(dataKey, renderCellHook) {
          await this.initializationLock.promise;
          if (dataKey in this.globalCache.renderCellHooks) {
            this.log("[WARNING] ItemTreeTool.addRenderCellHook overwrites an existing hook:", dataKey);
          }
          this.globalCache.renderCellHooks[dataKey] = renderCellHook;
          this.localRenderCellCache.push(dataKey);
        }
        /**
         * Remove a patch hook by `dataKey`.
         * @deprecated
         */
        async removeRenderCellHook(dataKey) {
          delete this.globalCache.renderCellHooks[dataKey];
          const idx = this.localRenderCellCache.indexOf(dataKey);
          if (idx >= 0) {
            this.localRenderCellCache.splice(idx, 1);
          }
          await this.refresh();
        }
        /**
         * Do initializations. Called in constructor to be async
         */
        async initializeGlobal() {
          const Zotero2 = this.getGlobal("Zotero");
          await Zotero2.uiReadyPromise;
          const window2 = this.getGlobal("window");
          this.globalCache = toolkitGlobal_1.default.getInstance().itemTree;
          const globalCache = this.globalCache;
          if (!globalCache._ready) {
            globalCache._ready = true;
            const itemTree = window2.require("zotero/itemTree");
            if (!this.backend) {
              this.patcherManager.register(itemTree.prototype, "getColumns", (original) => function() {
                const columns = original.apply(this, arguments);
                const insertAfter = columns.findIndex((column) => column.dataKey === "title");
                columns.splice(insertAfter + 1, 0, ...globalCache.columns);
                return columns;
              });
            }
            this.patcherManager.register(itemTree.prototype, "_renderCell", (original) => function(index, data, column) {
              if (!(column.dataKey in globalCache.renderCellHooks)) {
                return original.apply(this, arguments);
              }
              const hook = globalCache.renderCellHooks[column.dataKey];
              const elem = hook(index, data, column, original.bind(this));
              if (elem.classList.contains("cell")) {
                return elem;
              }
              const span = window2.document.createElementNS("http://www.w3.org/1999/xhtml", "span");
              span.classList.add("cell", column.dataKey, `${column.dataKey}-item-tree-main-default`);
              if (column.fixedWidth) {
                span.classList.add("fixed-width");
              }
              span.appendChild(elem);
              return span;
            });
          }
          this.initializationLock.resolve();
        }
        /**
         * Create a React Icon element
         * @param props
         */
        createIconLabel(props) {
          const _React = window.require("react");
          return _React.createElement("span", null, _React.createElement("img", {
            src: props.iconPath,
            height: "10px",
            width: "9px",
            style: {
              "margin-left": "6px"
            }
          }), " ", props.name);
        }
        /**
         * Refresh itemView. You don't need to call it manually.
         */
        async refresh() {
          var _a, _b;
          await this.initializationLock.promise;
          const ZoteroPane = this.getGlobal("ZoteroPane");
          const itemsView = ZoteroPane.itemsView;
          if (!itemsView)
            return;
          itemsView._columnsId = null;
          const virtualizedTable = (_a = itemsView.tree) === null || _a === void 0 ? void 0 : _a._columns;
          if (!virtualizedTable) {
            this.log("ItemTree is still loading. Refresh skipped.");
            return;
          }
          (_b = document.querySelector(`.${virtualizedTable._styleKey}`)) === null || _b === void 0 ? void 0 : _b.remove();
          await itemsView.refreshAndMaintainSelection();
          itemsView.tree._columns = new virtualizedTable.__proto__.constructor(itemsView.tree);
          await itemsView.refreshAndMaintainSelection();
        }
      };
      exports.ItemTreeManager = ItemTreeManager;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/managers/prompt.js
  var require_prompt = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/managers/prompt.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.PromptManager = exports.Prompt = void 0;
      var basic_1 = require_basic();
      var basic_2 = require_basic();
      var ui_1 = require_ui();
      var toolkitGlobal_1 = __importDefault(require_toolkitGlobal());
      var Prompt = class {
        get document() {
          return this.base.getGlobal("document");
        }
        /**
         * Initialize `Prompt` but do not create UI.
         */
        constructor() {
          this.lastInputText = "";
          this.defaultText = {
            placeholder: "Select a command...",
            empty: "No commands found."
          };
          this.maxLineNum = 12;
          this.maxSuggestionNum = 100;
          this.commands = [];
          this.base = new basic_1.BasicTool();
          this.ui = new ui_1.UITool();
          this.initializeUI();
        }
        /**
         * Initialize `Prompt` UI and then bind events on it.
         */
        initializeUI() {
          this.addStyle();
          this.createHTML();
          this.initInputEvents();
          this.registerShortcut();
        }
        createHTML() {
          this.promptNode = this.ui.createElement(this.document, "div", {
            styles: {
              display: "none"
            },
            children: [
              {
                tag: "div",
                styles: {
                  position: "fixed",
                  left: "0",
                  top: "0",
                  backgroundColor: "transparent",
                  width: "100%",
                  height: "100%"
                },
                listeners: [
                  {
                    type: "click",
                    listener: () => {
                      this.promptNode.style.display = "none";
                    }
                  }
                ]
              }
            ]
          });
          this.promptNode.appendChild(this.ui.createElement(this.document, "div", {
            id: `zotero-plugin-toolkit-prompt`,
            classList: ["prompt-container"],
            children: [
              {
                tag: "div",
                classList: ["input-container"],
                children: [
                  {
                    tag: "input",
                    classList: ["prompt-input"],
                    attributes: {
                      type: "text",
                      placeholder: this.defaultText.placeholder
                    }
                  },
                  {
                    tag: "div",
                    classList: ["cta"]
                  }
                ]
              },
              {
                tag: "div",
                classList: ["commands-containers"]
              },
              {
                tag: "div",
                classList: ["instructions"],
                children: [
                  {
                    tag: "div",
                    classList: ["instruction"],
                    children: [
                      {
                        tag: "span",
                        classList: ["key"],
                        properties: {
                          innerText: "\u2191\u2193"
                        }
                      },
                      {
                        tag: "span",
                        properties: {
                          innerText: "to navigate"
                        }
                      }
                    ]
                  },
                  {
                    tag: "div",
                    classList: ["instruction"],
                    children: [
                      {
                        tag: "span",
                        classList: ["key"],
                        properties: {
                          innerText: "enter"
                        }
                      },
                      {
                        tag: "span",
                        properties: {
                          innerText: "to trigger"
                        }
                      }
                    ]
                  },
                  {
                    tag: "div",
                    classList: ["instruction"],
                    children: [
                      {
                        tag: "span",
                        classList: ["key"],
                        properties: {
                          innerText: "esc"
                        }
                      },
                      {
                        tag: "span",
                        properties: {
                          innerText: "to exit"
                        }
                      }
                    ]
                  }
                ]
              }
            ]
          }));
          this.inputNode = this.promptNode.querySelector("input");
          this.document.documentElement.appendChild(this.promptNode);
        }
        /**
         * Show commands in a new `commandsContainer`
         * All other `commandsContainer` is hidden
         * @param commands Command[]
         * @param clear remove all `commandsContainer` if true
         */
        showCommands(commands, clear = false) {
          if (clear) {
            this.promptNode.querySelectorAll(".commands-container").forEach((e) => e.remove());
          }
          this.inputNode.placeholder = this.defaultText.placeholder;
          const commandsContainer = this.createCommandsContainer();
          for (let command of commands) {
            try {
              if (!command.name || command.when && !command.when()) {
                continue;
              }
            } catch (_a) {
              continue;
            }
            commandsContainer.appendChild(this.createCommandNode(command));
          }
        }
        /**
         * Create a `commandsContainer` div element, append to `commandsContainer` and hide others.
         * @returns commandsNode
         */
        createCommandsContainer() {
          const commandsContainer = this.ui.createElement(this.document, "div", {
            classList: ["commands-container"]
          });
          this.promptNode.querySelectorAll(".commands-container").forEach((e) => {
            e.style.display = "none";
          });
          this.promptNode.querySelector(".commands-containers").appendChild(commandsContainer);
          return commandsContainer;
        }
        /**
         * Return current displayed `commandsContainer`
         * @returns
         */
        getCommandsContainer() {
          return [
            ...Array.from(this.promptNode.querySelectorAll(".commands-container"))
          ].find((e) => {
            return e.style.display != "none";
          });
        }
        /**
         * Create a command item for `Prompt` UI.
         * @param command
         * @returns
         */
        createCommandNode(command) {
          const commandNode = this.ui.createElement(this.document, "div", {
            classList: ["command"],
            children: [
              {
                tag: "div",
                classList: ["content"],
                children: [
                  {
                    tag: "div",
                    classList: ["name"],
                    children: [
                      {
                        tag: "span",
                        properties: {
                          innerText: command.name
                        }
                      }
                    ]
                  },
                  {
                    tag: "div",
                    classList: ["aux"],
                    children: command.label ? [
                      {
                        tag: "span",
                        classList: ["label"],
                        properties: {
                          innerText: command.label
                        }
                      }
                    ] : []
                  }
                ]
              }
            ],
            listeners: [
              {
                type: "mousemove",
                listener: () => {
                  this.selectItem(commandNode);
                }
              },
              {
                type: "click",
                listener: async () => {
                  await this.execCallback(command.callback);
                }
              }
            ]
          });
          commandNode.command = command;
          return commandNode;
        }
        /**
         * Called when `enter` key is pressed.
         */
        trigger() {
          [...Array.from(this.promptNode.querySelectorAll(".commands-container"))].find((e) => e.style.display != "none").querySelector(".selected").click();
        }
        /**
         * Called when `escape` key is pressed.
         */
        exit() {
          this.inputNode.placeholder = this.defaultText.placeholder;
          if (this.promptNode.querySelectorAll(".commands-containers .commands-container").length >= 2) {
            this.promptNode.querySelector(".commands-container:last-child").remove();
            const commandsContainer = this.promptNode.querySelector(".commands-container:last-child");
            commandsContainer.style.display = "";
            commandsContainer.querySelectorAll(".commands").forEach((e) => e.style.display = "flex");
            this.inputNode.focus();
          } else {
            this.promptNode.style.display = "none";
          }
        }
        async execCallback(callback) {
          if (Array.isArray(callback)) {
            this.showCommands(callback);
          } else {
            await callback(this);
          }
        }
        /**
         * Match suggestions for user's entered text.
         */
        async showSuggestions(inputText) {
          var _w = /[\u2000-\u206F\u2E00-\u2E7F\\'!"#$%&()*+,\-.\/:;<=>?@\[\]^_`{|}~]/, jw = /\s/, Ww = /[\u0F00-\u0FFF\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff66-\uff9f]/;
          function Yw(e2, t, n, i) {
            if (0 === e2.length)
              return 0;
            var r = 0;
            r -= Math.max(0, e2.length - 1), r -= i / 10;
            var o = e2[0][0];
            return r -= (e2[e2.length - 1][1] - o + 1 - t) / 100, r -= o / 1e3, r -= n / 1e4;
          }
          function $w(e2, t, n, i) {
            if (0 === e2.length)
              return null;
            for (var r = n.toLowerCase(), o = 0, a = 0, s = [], l = 0; l < e2.length; l++) {
              var c = e2[l], u = r.indexOf(c, a);
              if (-1 === u)
                return null;
              var h = n.charAt(u);
              if (u > 0 && !_w.test(h) && !Ww.test(h)) {
                var p = n.charAt(u - 1);
                if (h.toLowerCase() !== h && p.toLowerCase() !== p || h.toUpperCase() !== h && !_w.test(p) && !jw.test(p) && !Ww.test(p))
                  if (i) {
                    if (u !== a) {
                      a += c.length, l--;
                      continue;
                    }
                  } else
                    o += 1;
              }
              if (0 === s.length)
                s.push([u, u + c.length]);
              else {
                var d = s[s.length - 1];
                d[1] < u ? s.push([u, u + c.length]) : d[1] = u + c.length;
              }
              a = u + c.length;
            }
            return {
              matches: s,
              score: Yw(s, t.length, r.length, o)
            };
          }
          function Gw(e2) {
            for (var t = e2.toLowerCase(), n = [], i = 0, r = 0; r < t.length; r++) {
              var o = t.charAt(r);
              jw.test(o) ? (i !== r && n.push(t.substring(i, r)), i = r + 1) : (_w.test(o) || Ww.test(o)) && (i !== r && n.push(t.substring(i, r)), n.push(o), i = r + 1);
            }
            return i !== t.length && n.push(t.substring(i, t.length)), {
              query: e2,
              tokens: n,
              fuzzy: t.split("")
            };
          }
          function Xw(e2, t) {
            if ("" === e2.query)
              return {
                score: 0,
                matches: []
              };
            var n = $w(e2.tokens, e2.query, t, false);
            return n || $w(e2.fuzzy, e2.query, t, true);
          }
          var e = Gw(inputText);
          let container = this.getCommandsContainer();
          if (container.classList.contains("suggestions")) {
            this.exit();
          }
          if (inputText.trim() == "") {
            return true;
          }
          let suggestions = [];
          this.getCommandsContainer().querySelectorAll(".command").forEach((commandNode) => {
            let spanNode = commandNode.querySelector(".name span");
            let spanText = spanNode.innerText;
            let res = Xw(e, spanText);
            if (res) {
              commandNode = this.createCommandNode(commandNode.command);
              let spanHTML = "";
              let i = 0;
              for (let j = 0; j < res.matches.length; j++) {
                let [start, end] = res.matches[j];
                if (start > i) {
                  spanHTML += spanText.slice(i, start);
                }
                spanHTML += `<span class="highlight">${spanText.slice(start, end)}</span>`;
                i = end;
              }
              if (i < spanText.length) {
                spanHTML += spanText.slice(i, spanText.length);
              }
              commandNode.querySelector(".name span").innerHTML = spanHTML;
              suggestions.push({ score: res.score, commandNode });
            }
          });
          if (suggestions.length > 0) {
            suggestions.sort((a, b) => b.score - a.score).slice(this.maxSuggestionNum);
            container = this.createCommandsContainer();
            container.classList.add("suggestions");
            suggestions.forEach((suggestion) => {
              container.appendChild(suggestion.commandNode);
            });
            return true;
          } else {
            const anonymousCommand = this.commands.find((c) => !c.name && (!c.when || c.when()));
            if (anonymousCommand) {
              await this.execCallback(anonymousCommand.callback);
            } else {
              this.showTip(this.defaultText.empty);
            }
            return false;
          }
        }
        /**
         * Bind events of pressing `keydown` and `keyup` key.
         */
        initInputEvents() {
          this.promptNode.addEventListener("keydown", (event) => {
            if (["ArrowUp", "ArrowDown"].indexOf(event.key) != -1) {
              event.preventDefault();
              let selectedIndex;
              let allItems = [
                ...Array.from(this.getCommandsContainer().querySelectorAll(".command"))
              ].filter((e) => e.style.display != "none");
              selectedIndex = allItems.findIndex((e) => e.classList.contains("selected"));
              if (selectedIndex != -1) {
                allItems[selectedIndex].classList.remove("selected");
                selectedIndex += event.key == "ArrowUp" ? -1 : 1;
              } else {
                if (event.key == "ArrowUp") {
                  selectedIndex = allItems.length - 1;
                } else {
                  selectedIndex = 0;
                }
              }
              if (selectedIndex == -1) {
                selectedIndex = allItems.length - 1;
              } else if (selectedIndex == allItems.length) {
                selectedIndex = 0;
              }
              allItems[selectedIndex].classList.add("selected");
              let commandsContainer = this.getCommandsContainer();
              commandsContainer.scrollTo(0, commandsContainer.querySelector(".selected").offsetTop - commandsContainer.offsetHeight + 7.5);
              allItems[selectedIndex].classList.add("selected");
            }
          });
          this.promptNode.addEventListener("keyup", async (event) => {
            if (event.key == "Enter") {
              this.trigger();
            } else if (event.key == "Escape") {
              if (this.inputNode.value.length > 0) {
                this.inputNode.value = "";
              } else {
                this.exit();
              }
            } else if (["ArrowUp", "ArrowDown"].indexOf(event.key) != -1) {
              return;
            }
            const currentInputText = this.inputNode.value;
            if (currentInputText == this.lastInputText) {
              return;
            }
            this.lastInputText = currentInputText;
            window.setTimeout(async () => {
              await this.showSuggestions(currentInputText);
            });
          });
        }
        /**
         * Create a commandsContainer and display a text
         */
        showTip(text) {
          const tipNode = this.ui.createElement(this.document, "div", {
            classList: ["tip"],
            properties: {
              innerText: text
            }
          });
          let container = this.createCommandsContainer();
          container.classList.add("suggestions");
          container.appendChild(tipNode);
          return tipNode;
        }
        /**
         * Mark the selected item with class `selected`.
         * @param item HTMLDivElement
         */
        selectItem(item) {
          this.getCommandsContainer().querySelectorAll(".command").forEach((e) => e.classList.remove("selected"));
          item.classList.add("selected");
        }
        addStyle() {
          const style = this.ui.createElement(this.document, "style", {
            namespace: "html",
            id: "prompt-style"
          });
          style.innerText = `
      .prompt-container * {
        box-sizing: border-box;
      }
      .prompt-container {
        ---radius---: 10px;
        position: fixed;
        left: 25%;
        top: 10%;
        width: 50%;
        border-radius: var(---radius---);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        font-size: 18px;
        box-shadow: 0px 1.8px 7.3px rgba(0, 0, 0, 0.071),
                    0px 6.3px 24.7px rgba(0, 0, 0, 0.112),
                    0px 30px 90px rgba(0, 0, 0, 0.2);
        font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Inter", "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Microsoft YaHei Light", sans-serif;
        background-color: var(--material-background) !important;
        border: var(--material-border-quarternary) !important;
      }
      
      /* input */
      .prompt-container .input-container  {
        width: 100%;
      }

      .input-container input {
        width: -moz-available;
        height: 40px;
        padding: 24px;
        border: none;
        outline: none;
        font-size: 18px;
        margin: 0 !important;
        border-radius: var(---radius---);
        background-color: var(--material-background);
      }
      
      .input-container .cta {
        border-bottom: var(--material-border-quarternary);
        margin: 5px auto;
      }
      
      /* results */
      .commands-containers {
        width: 100%;
        height: 100%;
      }
      .commands-container {
        max-height: calc(${this.maxLineNum} * 35.5px);
        width: calc(100% - 12px);
        margin-left: 12px;
        margin-right: 0%;
        overflow-y: auto;
        overflow-x: hidden;
      }
      
      .commands-container .command {
        display: flex;
        align-content: baseline;
        justify-content: space-between;
        border-radius: 5px;
        padding: 6px 12px;
        margin-right: 12px;
        margin-top: 2px;
        margin-bottom: 2px;
      }
      .commands-container .command .content {
        display: flex;
        width: 100%;
        justify-content: space-between;
        flex-direction: row;
        overflow: hidden;
      }
      .commands-container .command .content .name {
        white-space: nowrap; 
        text-overflow: ellipsis;
        overflow: hidden;
      }
      .commands-container .command .content .aux {
        display: flex;
        align-items: center;
        align-self: center;
        flex-shrink: 0;
      }
      
      .commands-container .command .content .aux .label {
        font-size: 15px;
        color: var(--fill-primary);
        padding: 2px 6px;
        background-color: var(--color-background);
        border-radius: 5px;
      }
      
      .commands-container .selected {
          background-color: var(--material-mix-quinary);
      }

      .commands-container .highlight {
        font-weight: bold;
      }

      .tip {
        color: var(--fill-primary);
        text-align: center;
        padding: 12px 12px;
        font-size: 18px;
      }

      /* instructions */
      .instructions {
        display: flex;
        align-content: center;
        justify-content: center;
        font-size: 15px;
        height: 2.5em;
        width: 100%;
        border-top: var(--material-border-quarternary);
        color: var(--fill-secondary);
        margin-top: 5px;
      }
      
      .instructions .instruction {
        margin: auto .5em;  
      }
      
      .instructions .key {
        margin-right: .2em;
        font-weight: 600;
      }
    `;
          this.document.documentElement.appendChild(style);
        }
        registerShortcut() {
          this.document.addEventListener("keydown", (event) => {
            if (event.shiftKey && event.key.toLowerCase() == "p") {
              if (event.originalTarget.isContentEditable || "value" in event.originalTarget || this.commands.length == 0) {
                return;
              }
              event.preventDefault();
              event.stopPropagation();
              if (this.promptNode.style.display == "none") {
                this.promptNode.style.display = "flex";
                if (this.promptNode.querySelectorAll(".commands-container").length == 1) {
                  this.showCommands(this.commands, true);
                }
                this.promptNode.focus();
                this.inputNode.focus();
              } else {
                this.promptNode.style.display = "none";
              }
            }
          }, true);
        }
      };
      exports.Prompt = Prompt;
      var PromptManager = class extends basic_2.ManagerTool {
        constructor(base) {
          super(base);
          this.commands = [];
          const globalCache = toolkitGlobal_1.default.getInstance().prompt;
          if (!globalCache._ready) {
            globalCache._ready = true;
            globalCache.instance = new Prompt();
          }
          this.prompt = globalCache.instance;
        }
        /**
         * Register commands. Don't forget to call `unregister` on plugin exit.
         * @param commands Command[]
         * @example
         * ```ts
         * let getReader = () => {
         *   return BasicTool.getZotero().Reader.getByTabID(
         *     (Zotero.getMainWindow().Zotero_Tabs).selectedID
         *   )
         * }
         *
         * register([
         *   {
         *     name: "Split Horizontally",
         *     label: "Zotero",
         *     when: () => getReader() as boolean,
         *     callback: (prompt: Prompt) => getReader().menuCmd("splitHorizontally")
         *   },
         *   {
         *     name: "Split Vertically",
         *     label: "Zotero",
         *     when: () => getReader() as boolean,
         *     callback: (prompt: Prompt) => getReader().menuCmd("splitVertically")
         *   }
         * ])
         * ```
         */
        register(commands) {
          commands.forEach((c) => {
            var _a;
            return (_a = c.id) !== null && _a !== void 0 ? _a : c.id = c.name;
          });
          this.prompt.commands = [...this.prompt.commands, ...commands];
          this.commands = [...this.commands, ...commands];
          this.prompt.showCommands(this.commands, true);
        }
        /**
         * You can delete a command registed before by its name.
         * @remarks
         * There is a premise here that the names of all commands registered by a single plugin are not duplicated.
         * @param id Command.name
         */
        unregister(id) {
          this.prompt.commands = this.prompt.commands.filter((c) => c.id != id);
          this.commands = this.commands.filter((c) => c.id != id);
        }
        /**
         * Call `unregisterAll` on plugin exit.
         */
        unregisterAll() {
          this.prompt.commands = this.prompt.commands.filter((c) => {
            return this.commands.every((_c) => _c.id != c.id);
          });
          this.commands = [];
        }
      };
      exports.PromptManager = PromptManager;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/managers/libraryTabPanel.js
  var require_libraryTabPanel = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/managers/libraryTabPanel.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.LibraryTabPanelManager = void 0;
      var ui_1 = require_ui();
      var basic_1 = require_basic();
      var LibraryTabPanelManager = class extends basic_1.ManagerTool {
        constructor(base) {
          super(base);
          this.ui = new ui_1.UITool(this);
          this.libraryTabCache = {
            optionsList: []
          };
        }
        /**
         * Register a tabpanel in library.
         * @remarks
         * If you don't want to remove the tab & panel in runtime, `unregisterLibraryTabPanel` is not a must.
         *
         * The elements wiil be removed by `removeAddonElements`.
         * @param tabLabel Label of panel tab.
         * @param renderPanelHook Called when panel is ready. Add elements to the panel.
         * @param options Other optional parameters.
         * @param options.tabId ID of panel tab. Also used as unregister query. If not set, generate a random one.
         * @param options.panelId ID of panel container (XUL.TabPanel). If not set, generate a random one.
         * @param options.targetIndex Index of the inserted tab. Default the end of tabs.
         * @param options.selectPanel If the panel should be selected immediately.
         * @returns tabId. Use it for unregister.
         * @example
         * Register an extra library tabpanel into index 1.
         * ```ts
         * const libPaneManager = new LibraryTabPanelManager();
         * const libTabId = libPaneManager.registerLibraryTabPanel(
         *   "test",
         *   (panel: XUL.Element, win: Window) => {
         *     const elem = ui.creatElementsFromJSON(
         *       win.document,
         *       {
         *         tag: "vbox",
         *         namespace: "xul",
         *         subElementOptions: [
         *           {
         *             tag: "h2",
         *             directAttributes: {
         *               innerText: "Hello World!",
         *             },
         *           },
         *           {
         *             tag: "label",
         *             namespace: "xul",
         *             directAttributes: {
         *               value: "This is a library tab.",
         *             },
         *           },
         *           {
         *             tag: "button",
         *             directAttributes: {
         *               innerText: "Unregister",
         *             },
         *             listeners: [
         *               {
         *                 type: "click",
         *                 listener: () => {
         *                   ui.unregisterLibraryTabPanel(
         *                     libTabId
         *                   );
         *                 },
         *               },
         *             ],
         *           },
         *         ],
         *       }
         *     );
         *     panel.append(elem);
         *   },
         *   {
         *     targetIndex: 1,
         *   }
         * );
         * ```
         */
        register(tabLabel, renderPanelHook, options) {
          options = options || {
            tabId: void 0,
            panelId: void 0,
            targetIndex: -1,
            selectPanel: false
          };
          const window2 = this.getGlobal("window");
          const tabbox = window2.document.querySelector("#zotero-view-tabbox");
          const randomId = `${Zotero.Utilities.randomString()}-${(/* @__PURE__ */ new Date()).getTime()}`;
          const tabId = options.tabId || `toolkit-readertab-${randomId}`;
          const panelId = options.panelId || `toolkit-readertabpanel-${randomId}`;
          const tab = this.ui.createElement(window2.document, "tab", {
            id: tabId,
            classList: [`toolkit-ui-tabs-${tabId}`],
            attributes: {
              label: tabLabel
            },
            ignoreIfExists: true
          });
          const tabpanel = this.ui.createElement(window2.document, "tabpanel", {
            id: panelId,
            classList: [`toolkit-ui-tabs-${tabId}`],
            ignoreIfExists: true
          });
          const tabs = tabbox.querySelector("tabs");
          const tabpanels = tabbox.querySelector("tabpanels");
          const targetIndex = typeof options.targetIndex === "number" ? options.targetIndex : -1;
          if (targetIndex >= 0) {
            tabs.querySelectorAll("tab")[targetIndex].before(tab);
            tabpanels.querySelectorAll("tabpanel")[targetIndex].before(tabpanel);
          } else {
            tabs.appendChild(tab);
            tabpanels.appendChild(tabpanel);
          }
          if (options.selectPanel) {
            tabbox.selectedTab = tab;
          }
          this.libraryTabCache.optionsList.push({
            tabId,
            tabLabel,
            panelId,
            renderPanelHook,
            targetIndex,
            selectPanel: options.selectPanel
          });
          renderPanelHook(tabpanel, window2);
          return tabId;
        }
        /**
         * Unregister the library tabpanel.
         * @param tabId tab id
         */
        unregister(tabId) {
          const idx = this.libraryTabCache.optionsList.findIndex((v) => v.tabId === tabId);
          if (idx >= 0) {
            this.libraryTabCache.optionsList.splice(idx, 1);
          }
          this.removeTabPanel(tabId);
        }
        /**
         * Unregister all library tabpanel.
         */
        unregisterAll() {
          const tabIds = this.libraryTabCache.optionsList.map((options) => options.tabId);
          tabIds.forEach(this.unregister.bind(this));
        }
        removeTabPanel(tabId) {
          const doc = this.getGlobal("document");
          Array.prototype.forEach.call(doc.querySelectorAll(`.toolkit-ui-tabs-${tabId}`), (e) => {
            e.remove();
          });
        }
      };
      exports.LibraryTabPanelManager = LibraryTabPanelManager;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/managers/readerTabPanel.js
  var require_readerTabPanel = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/managers/readerTabPanel.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.ReaderTabPanelManager = void 0;
      var ui_1 = require_ui();
      var reader_1 = require_reader();
      var basic_1 = require_basic();
      var ReaderTabPanelManager = class extends basic_1.ManagerTool {
        constructor(base) {
          super(base);
          this.ui = new ui_1.UITool(this);
          this.readerTool = new reader_1.ReaderTool(this);
          this.readerTabCache = {
            optionsList: [],
            observer: void 0,
            initializeLock: void 0
          };
        }
        /**
         * Register a tabpanel for every reader.
         * @remarks
         * Don't forget to call `unregisterReaderTabPanel` on exit.
         * @remarks
         * Every time a tab reader is selected/opened, the hook will be called.
         * @param tabLabel Label of panel tab.
         * @param renderPanelHook Called when panel is ready. Add elements to the panel.
         *
         * The panel might be `undefined` when opening a PDF without parent item.
         *
         * The owner deck is the top container of right-side bar.
         *
         * The readerInstance is the reader of current tabpanel.
         * @param options Other optional parameters.
         * @param options.tabId ID of panel tab. Also used as unregister query. If not set, generate a random one.
         * @param options.panelId ID of panel container (XUL.TabPanel). If not set, generate a random one.
         * @param options.targetIndex Index of the inserted tab. Default the end of tabs.
         * @param options.selectPanel If the panel should be selected immediately.
         * @returns tabId. Use it for unregister.
         * @example
         * Register an extra reader tabpanel into index 1.
         * ```ts
         * const readerTabId = `${config.addonRef}-extra-reader-tab`;
         * this._Addon.toolkit.UI.registerReaderTabPanel(
         *   "test",
         *   (
         *     panel: XUL.Element,
         *     deck: XUL.Deck,
         *     win: Window,
         *     reader: _ZoteroReaderInstance
         *   ) => {
         *     if (!panel) {
         *       this._Addon.toolkit.Tool.log(
         *         "This reader do not have right-side bar. Adding reader tab skipped."
         *       );
         *       return;
         *     }
         *     this._Addon.toolkit.Tool.log(reader);
         *     const elem = this._Addon.toolkit.UI.creatElementsFromJSON(
         *       win.document,
         *       {
         *         tag: "vbox",
         *         id: `${config.addonRef}-${reader._instanceID}-extra-reader-tab-div`,
         *         namespace: "xul",
         *         // This is important! Don't create content for multiple times
         *         ignoreIfExists: true,
         *         subElementOptions: [
         *           {
         *             tag: "h2",
         *             directAttributes: {
         *               innerText: "Hello World!",
         *             },
         *           },
         *           {
         *             tag: "label",
         *             namespace: "xul",
         *             directAttributes: {
         *               value: "This is a reader tab.",
         *             },
         *           },
         *           {
         *             tag: "label",
         *             namespace: "xul",
         *             directAttributes: {
         *               value: `Reader: ${reader._title.slice(0, 20)}`,
         *             },
         *           },
         *           {
         *             tag: "label",
         *             namespace: "xul",
         *             directAttributes: {
         *               value: `itemID: ${reader.itemID}.`,
         *             },
         *           },
         *           {
         *             tag: "button",
         *             directAttributes: {
         *               innerText: "Unregister",
         *             },
         *             listeners: [
         *               {
         *                 type: "click",
         *                 listener: () => {
         *                   this._Addon.toolkit.UI.unregisterReaderTabPanel(
         *                     readerTabId
         *                   );
         *                 },
         *               },
         *             ],
         *           },
         *         ],
         *       }
         *     );
         *     panel.append(elem);
         *   },
         *   {
         *     tabId: readerTabId,
         *   }
         * );
         * ```
         */
        async register(tabLabel, renderPanelHook, options) {
          var _a;
          options = options || {
            tabId: void 0,
            panelId: void 0,
            targetIndex: -1,
            selectPanel: false
          };
          if (typeof this.readerTabCache.initializeLock === "undefined") {
            await this.initializeReaderTabObserver();
          }
          await ((_a = this.readerTabCache.initializeLock) === null || _a === void 0 ? void 0 : _a.promise);
          const randomId = `${Zotero.Utilities.randomString()}-${(/* @__PURE__ */ new Date()).getTime()}`;
          const tabId = options.tabId || `toolkit-readertab-${randomId}`;
          const panelId = options.panelId || `toolkit-readertabpanel-${randomId}`;
          const targetIndex = typeof options.targetIndex === "number" ? options.targetIndex : -1;
          this.readerTabCache.optionsList.push({
            tabId,
            tabLabel,
            panelId,
            renderPanelHook,
            targetIndex,
            selectPanel: options.selectPanel
          });
          await this.addReaderTabPanel();
          return tabId;
        }
        /**
         * Unregister the reader tabpanel.
         * @param tabId tab id
         */
        unregister(tabId) {
          var _a;
          const idx = this.readerTabCache.optionsList.findIndex((v) => v.tabId === tabId);
          if (idx >= 0) {
            this.readerTabCache.optionsList.splice(idx, 1);
          }
          if (this.readerTabCache.optionsList.length === 0) {
            (_a = this.readerTabCache.observer) === null || _a === void 0 ? void 0 : _a.disconnect();
            this.readerTabCache = {
              optionsList: [],
              observer: void 0,
              initializeLock: void 0
            };
          }
          this.removeTabPanel(tabId);
        }
        /**
         * Unregister all library tabpanel.
         */
        unregisterAll() {
          const tabIds = this.readerTabCache.optionsList.map((options) => options.tabId);
          tabIds.forEach(this.unregister.bind(this));
        }
        changeTabPanel(tabId, options) {
          const idx = this.readerTabCache.optionsList.findIndex((v) => v.tabId === tabId);
          if (idx >= 0) {
            Object.assign(this.readerTabCache.optionsList[idx], options);
          }
        }
        removeTabPanel(tabId) {
          const doc = this.getGlobal("document");
          Array.prototype.forEach.call(doc.querySelectorAll(`.toolkit-ui-tabs-${tabId}`), (e) => {
            e.remove();
          });
        }
        async initializeReaderTabObserver() {
          this.readerTabCache.initializeLock = this.getGlobal("Zotero").Promise.defer();
          await Promise.all([
            Zotero.initializationPromise,
            Zotero.unlockPromise,
            Zotero.uiReadyPromise
          ]);
          let lock = Zotero.Promise.defer();
          lock.resolve();
          const observer = await this.readerTool.addReaderTabPanelDeckObserver(async () => {
            await lock.promise;
            lock = Zotero.Promise.defer();
            try {
              this.addReaderTabPanel();
            } catch (e) {
            }
            lock.resolve();
          });
          this.readerTabCache.observer = observer;
          this.readerTabCache.initializeLock.resolve();
        }
        async addReaderTabPanel() {
          var _a, _b;
          const window2 = this.getGlobal("window");
          const deck = this.readerTool.getReaderTabPanelDeck();
          const reader = await this.readerTool.getReader();
          if (!reader) {
            return;
          }
          if (((_a = deck.selectedPanel) === null || _a === void 0 ? void 0 : _a.children[0].tagName) === "vbox") {
            const container = deck.selectedPanel;
            container.innerHTML = "";
            this.ui.appendElement({
              tag: "tabbox",
              classList: ["zotero-view-tabbox"],
              attributes: {
                flex: "1"
              },
              enableElementRecord: false,
              children: [
                {
                  tag: "tabs",
                  classList: ["zotero-editpane-tabs"],
                  attributes: {
                    orient: "horizontal"
                  },
                  enableElementRecord: false
                },
                {
                  tag: "tabpanels",
                  classList: ["zotero-view-item"],
                  attributes: {
                    flex: "1"
                  },
                  enableElementRecord: false
                }
              ]
            }, container);
          }
          let tabbox = (_b = deck.selectedPanel) === null || _b === void 0 ? void 0 : _b.querySelector("tabbox");
          if (!tabbox) {
            return;
          }
          const tabs = tabbox.querySelector("tabs");
          const tabpanels = tabbox.querySelector("tabpanels");
          this.readerTabCache.optionsList.forEach((options) => {
            const tabId = `${options.tabId}-${reader._instanceID}`;
            const tabClass = `toolkit-ui-tabs-${options.tabId}`;
            if (tabs === null || tabs === void 0 ? void 0 : tabs.querySelector(`.${tabClass}`)) {
              return;
            }
            const tab = this.ui.createElement(window2.document, "tab", {
              id: tabId,
              classList: [tabClass],
              attributes: {
                label: options.tabLabel
              },
              ignoreIfExists: true
            });
            const tabpanel = this.ui.createElement(window2.document, "tabpanel", {
              id: `${options.panelId}-${reader._instanceID}`,
              classList: [tabClass],
              ignoreIfExists: true
            });
            if (options.targetIndex >= 0) {
              tabs === null || tabs === void 0 ? void 0 : tabs.querySelectorAll("tab")[options.targetIndex].before(tab);
              tabpanels === null || tabpanels === void 0 ? void 0 : tabpanels.querySelectorAll("tabpanel")[options.targetIndex].before(tabpanel);
              if (tabbox.getAttribute("toolkit-select-fixed") !== "true") {
                tabbox.tabpanels.addEventListener("select", () => {
                  this.getGlobal("setTimeout")(() => {
                    tabbox.tabpanels.selectedPanel = tabbox.tabs.getRelatedElement(tabbox === null || tabbox === void 0 ? void 0 : tabbox.tabs.selectedItem);
                  }, 0);
                });
                tabbox.setAttribute("toolkit-select-fixed", "true");
              }
            } else {
              tabs === null || tabs === void 0 ? void 0 : tabs.appendChild(tab);
              tabpanels === null || tabpanels === void 0 ? void 0 : tabpanels.appendChild(tabpanel);
            }
            if (options.selectPanel) {
              tabbox.selectedTab = tab;
            }
            options.renderPanelHook(tabpanel, deck, window2, reader);
          });
        }
      };
      exports.ReaderTabPanelManager = ReaderTabPanelManager;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/managers/menu.js
  var require_menu = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/managers/menu.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.MenuManager = void 0;
      var ui_1 = require_ui();
      var basic_1 = require_basic();
      var MenuManager = class extends basic_1.ManagerTool {
        constructor(base) {
          super(base);
          this.ui = new ui_1.UITool(this);
        }
        /**
         * Insert an menu item/menu(with popup)/menuseprator into a menupopup
         * @remarks
         * options:
         * ```ts
         * export interface MenuitemOptions {
         *   tag: "menuitem" | "menu" | "menuseparator";
         *   id?: string;
         *   label?: string;
         *   // data url (chrome://xxx.png) or base64 url (data:image/png;base64,xxx)
         *   icon?: string;
         *   class?: string;
         *   styles?: { [key: string]: string };
         *   hidden?: boolean;
         *   disabled?: boolean;
         *   oncommand?: string;
         *   commandListener?: EventListenerOrEventListenerObject;
         *   // Attributes below are used when type === "menu"
         *   popupId?: string;
         *   onpopupshowing?: string;
         *   subElementOptions?: Array<MenuitemOptions>;
         * }
         * ```
         * @param menuPopup
         * @param options
         * @param insertPosition
         * @param anchorElement The menuitem will be put before/after `anchorElement`. If not set, put at start/end of the menupopup.
         * @example
         * Insert menuitem with icon into item menupopup
         * ```ts
         * // base64 or chrome:// url
         * const menuIcon = "chrome://addontemplate/content/icons/favicon@0.5x.png";
         * ztoolkit.Menu.register("item", {
         *   tag: "menuitem",
         *   id: "zotero-itemmenu-addontemplate-test",
         *   label: "Addon Template: Menuitem",
         *   oncommand: "alert('Hello World! Default Menuitem.')",
         *   icon: menuIcon,
         * });
         * ```
         * @example
         * Insert menu into file menupopup
         * ```ts
         * ztoolkit.Menu.register(
         *   "menuFile",
         *   {
         *     tag: "menu",
         *     label: "Addon Template: Menupopup",
         *     subElementOptions: [
         *       {
         *         tag: "menuitem",
         *         label: "Addon Template",
         *         oncommand: "alert('Hello World! Sub Menuitem.')",
         *       },
         *     ],
         *   },
         *   "before",
         *   Zotero.getMainWindow().document.querySelector(
         *     "#zotero-itemmenu-addontemplate-test"
         *   )
         * );
         * ```
         */
        register(menuPopup, options, insertPosition = "after", anchorElement) {
          let popup;
          if (typeof menuPopup === "string") {
            popup = this.getGlobal("document").querySelector(MenuSelector[menuPopup]);
          } else {
            popup = menuPopup;
          }
          if (!popup) {
            return false;
          }
          const doc = popup.ownerDocument;
          const genMenuElement = (menuitemOption) => {
            var _a, _b;
            const elementOption = {
              tag: menuitemOption.tag,
              id: menuitemOption.id,
              namespace: "xul",
              attributes: {
                label: menuitemOption.label || "",
                hidden: Boolean(menuitemOption.hidden),
                disaled: Boolean(menuitemOption.disabled),
                class: menuitemOption.class || "",
                oncommand: menuitemOption.oncommand || ""
              },
              classList: menuitemOption.classList,
              styles: menuitemOption.styles || {},
              listeners: [],
              children: []
            };
            if (menuitemOption.icon) {
              if (!this.getGlobal("Zotero").isMac) {
                if (menuitemOption.tag === "menu") {
                  elementOption.attributes["class"] += " menu-iconic";
                } else {
                  elementOption.attributes["class"] += " menuitem-iconic";
                }
              }
              elementOption.styles["list-style-image"] = `url(${menuitemOption.icon})`;
            }
            if (menuitemOption.commandListener) {
              (_a = elementOption.listeners) === null || _a === void 0 ? void 0 : _a.push({
                type: "command",
                listener: menuitemOption.commandListener
              });
            }
            const menuItem = this.ui.createElement(doc, menuitemOption.tag, elementOption);
            if (menuitemOption.getVisibility) {
              popup.addEventListener("popupshowing", (ev) => {
                const showing = menuitemOption.getVisibility(menuItem, ev);
                if (showing) {
                  menuItem.removeAttribute("hidden");
                } else {
                  menuItem.setAttribute("hidden", "true");
                }
              });
            }
            if (menuitemOption.tag === "menu") {
              const subPopup = this.ui.createElement(doc, "menupopup", {
                id: menuitemOption.popupId,
                attributes: { onpopupshowing: menuitemOption.onpopupshowing || "" }
              });
              (_b = menuitemOption.children) === null || _b === void 0 ? void 0 : _b.forEach((childOption) => {
                subPopup.append(genMenuElement(childOption));
              });
              menuItem.append(subPopup);
            }
            return menuItem;
          };
          const topMenuItem = genMenuElement(options);
          if (!anchorElement) {
            anchorElement = insertPosition === "after" ? popup.lastElementChild : popup.firstElementChild;
          }
          anchorElement[insertPosition](topMenuItem);
        }
        unregister(menuId) {
          var _a;
          (_a = this.getGlobal("document").querySelector(`#${menuId}`)) === null || _a === void 0 ? void 0 : _a.remove();
        }
        unregisterAll() {
          this.ui.unregisterAll();
        }
      };
      exports.MenuManager = MenuManager;
      var MenuSelector;
      (function(MenuSelector2) {
        MenuSelector2["menuFile"] = "#menu_FilePopup";
        MenuSelector2["menuEdit"] = "#menu_EditPopup";
        MenuSelector2["menuView"] = "#menu_viewPopup";
        MenuSelector2["menuGo"] = "#menu_goPopup";
        MenuSelector2["menuTools"] = "#menu_ToolsPopup";
        MenuSelector2["menuHelp"] = "#menu_HelpPopup";
        MenuSelector2["collection"] = "#zotero-collectionmenu";
        MenuSelector2["item"] = "#zotero-itemmenu";
      })(MenuSelector || (MenuSelector = {}));
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/managers/preferencePane.js
  var require_preferencePane = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/managers/preferencePane.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.PreferencePaneManager = void 0;
      var ui_1 = require_ui();
      var basic_1 = require_basic();
      var PreferencePaneManager = class extends basic_1.ManagerTool {
        constructor(base) {
          super(base);
          this.alive = true;
          this.ui = new ui_1.UITool(this);
          this.prefPaneCache = { win: void 0, listeners: {} };
        }
        /**
         * Register a preference pane from an xhtml, for Zotero 6 & 7.
         * @remarks
         * Don't forget to call `unregisterPrefPane` on exit.
         * @remarks
         * options:
         * ```ts
         * export interface PrefPaneOptions {
         *   pluginID: string;
         *   src: string;
         *   id?: string;
         *   parent?: string;
         *   label?: string;
         *   image?: string;
         *   extraDTD?: string[];
         *   scripts?: string[];
         *   defaultXUL?: boolean;
         *   // Only for Zotero 6
         *   onload?: (win: Window) => any;
         * }
         * ```
         *
         * @param options See {@link PrefPaneOptions}
         * @example
         * ```ts
         * const prefsManager = new PreferencePaneManager();
         * function initPrefs() {
         *   const prefOptions = {
         *     pluginID: addonID,
         *     src: rootURI + "chrome/content/preferences.xhtml",
         *     label: "Template",
         *     image: `chrome://${addonRef}/content/icons/favicon.png`,
         *     extraDTD: [`chrome://${addonRef}/locale/overlay.dtd`],
         *     defaultXUL: true
         *   };
         *   prefsManager.register(prefOptions);
         * };
         *
         * function unInitPrefs() {
         *   prefsManager.unregisterAll();
         * };
         * ```
         * // bootstrap.js:startup
         * initPrefs();
         *
         * // bootstrap.js:shutdown
         * unInitPrefs();
         */
        register(options) {
          if (this.isZotero7()) {
            this.getGlobal("Zotero").PreferencePanes.register(options);
            return;
          }
          const _initImportedNodesPostInsert = (container) => {
            var _a;
            const _observerSymbols = /* @__PURE__ */ new Map();
            const Zotero2 = this.getGlobal("Zotero");
            const window2 = container.ownerGlobal;
            let useChecked = (elem) => elem instanceof window2.HTMLInputElement && elem.type == "checkbox" || elem.tagName == "checkbox";
            let syncFromPref = (elem, preference) => {
              let value = Zotero2.Prefs.get(preference, true);
              if (useChecked(elem)) {
                elem.checked = value;
              } else {
                elem.value = value;
              }
              elem.dispatchEvent(new window2.Event("syncfrompreference"));
            };
            let syncToPrefOnModify = (event) => {
              const targetNode = event.currentTarget;
              if (targetNode === null || targetNode === void 0 ? void 0 : targetNode.getAttribute("preference")) {
                let value = useChecked(targetNode) ? targetNode.checked : targetNode.value;
                Zotero2.Prefs.set(targetNode.getAttribute("preference") || "", value, true);
                targetNode.dispatchEvent(new window2.Event("synctopreference"));
              }
            };
            let attachToPreference = (elem, preference) => {
              Zotero2.debug(`Attaching <${elem.tagName}> element to ${preference}`);
              let symbol = Zotero2.Prefs.registerObserver(preference, () => syncFromPref(elem, preference), true);
              _observerSymbols.set(elem, symbol);
            };
            let detachFromPreference = (elem) => {
              if (_observerSymbols.has(elem)) {
                Zotero2.debug(`Detaching <${elem.tagName}> element from preference`);
                Zotero2.Prefs.unregisterObserver(this._observerSymbols.get(elem));
                _observerSymbols.delete(elem);
              }
            };
            for (let elem of Array.from(container.querySelectorAll("[preference]"))) {
              let preference = elem.getAttribute("preference");
              if (container.querySelector("preferences > preference#" + preference)) {
                this.log("<preference> is deprecated -- `preference` attribute values should be full preference keys, not <preference> IDs");
                preference = (_a = container.querySelector("preferences > preference#" + preference)) === null || _a === void 0 ? void 0 : _a.getAttribute("name");
              }
              attachToPreference(elem, preference);
              elem.addEventListener(this.isXULElement(elem) ? "command" : "input", syncToPrefOnModify);
              window2.setTimeout(() => {
                syncFromPref(elem, preference);
              });
            }
            new window2.MutationObserver((mutations) => {
              for (let mutation of mutations) {
                if (mutation.type == "attributes") {
                  let target = mutation.target;
                  detachFromPreference(target);
                  if (target.hasAttribute("preference")) {
                    attachToPreference(target, target.getAttribute("preference") || "");
                    target.addEventListener(this.isXULElement(target) ? "command" : "input", syncToPrefOnModify);
                  }
                } else if (mutation.type == "childList") {
                  for (let node of Array.from(mutation.removedNodes)) {
                    detachFromPreference(node);
                  }
                  for (let node of Array.from(mutation.addedNodes)) {
                    if (node.nodeType == window2.Node.ELEMENT_NODE && node.hasAttribute("preference")) {
                      attachToPreference(node, node.getAttribute("preference") || "");
                      node.addEventListener(this.isXULElement(node) ? "command" : "input", syncToPrefOnModify);
                    }
                  }
                }
              }
            }).observe(container, {
              childList: true,
              subtree: true,
              attributeFilter: ["preference"]
            });
            for (let elem of Array.from(container.querySelectorAll("[oncommand]"))) {
              elem.oncommand = elem.getAttribute("oncommand");
            }
            for (let child of Array.from(container.children)) {
              child.dispatchEvent(new window2.Event("load"));
            }
          };
          const windowListener = {
            onOpenWindow: (xulWindow) => {
              if (!this.alive) {
                return;
              }
              const win = xulWindow.QueryInterface(Components.interfaces.nsIInterfaceRequestor).getInterface(Components.interfaces.nsIDOMWindow);
              win.addEventListener("load", async () => {
                var _a;
                if (win.location.href === "chrome://zotero/content/preferences/preferences.xul") {
                  this.log("registerPrefPane:detected", options);
                  const Zotero2 = this.getGlobal("Zotero");
                  options.id || (options.id = `plugin-${Zotero2.Utilities.randomString()}-${(/* @__PURE__ */ new Date()).getTime()}`);
                  const contentOrXHR = await Zotero2.File.getContentsAsync(options.src);
                  const content = typeof contentOrXHR === "string" ? contentOrXHR : contentOrXHR.response;
                  const src = `<prefpane xmlns="http://www.mozilla.org/keymaster/gatekeeper/there.is.only.xul" id="${options.id}" insertafter="zotero-prefpane-advanced" label="${options.label || options.pluginID}" image="${options.image || ""}">
                ${content}
                </prefpane>`;
                  const frag = this.ui.parseXHTMLToFragment(src, options.extraDTD, options.defaultXUL);
                  this.log(frag);
                  const prefWindow = win.document.querySelector("prefwindow");
                  prefWindow.appendChild(frag);
                  const prefPane = win.document.querySelector(`#${options.id}`);
                  prefWindow.addPane(prefPane);
                  const contentBox = win.document.getAnonymousNodes(win.document.querySelector(`#${options.id}`))[0];
                  contentBox.style.overflowY = "scroll";
                  contentBox.style.height = "440px";
                  win.sizeToContent();
                  if (contentBox.scrollHeight === contentBox.clientHeight) {
                    contentBox.style.overflowY = "hidden";
                  }
                  this.prefPaneCache.win = win;
                  this.prefPaneCache.listeners[options.id] = windowListener;
                  _initImportedNodesPostInsert(prefPane);
                  if ((_a = options.scripts) === null || _a === void 0 ? void 0 : _a.length) {
                    options.scripts.forEach((script) => Services.scriptloader.loadSubScript(script, win));
                  }
                  if (options.onload) {
                    options.onload(win);
                  }
                }
              }, false);
            },
            onCloseWindow: () => {
            }
          };
          Services.wm.addListener(windowListener);
        }
        unregister(id) {
          var _a;
          const idx = Object.keys(this.prefPaneCache.listeners).indexOf(id);
          if (idx < 0) {
            return false;
          }
          const listener = this.prefPaneCache.listeners[id];
          Services.wm.removeListener(listener);
          listener.onOpenWindow = void 0;
          const win = this.prefPaneCache.win;
          if (win && !win.closed) {
            (_a = win.document.querySelector(`#${id}`)) === null || _a === void 0 ? void 0 : _a.remove();
          }
          delete this.prefPaneCache.listeners[id];
          return true;
        }
        /**
         * Unregister all preference panes added with this instance
         *
         * Called on exiting
         */
        unregisterAll() {
          this.alive = false;
          for (const id in this.prefPaneCache.listeners) {
            this.unregister(id);
          }
        }
      };
      exports.PreferencePaneManager = PreferencePaneManager;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/managers/shortcut.js
  var require_shortcut = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/managers/shortcut.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.ShortcutManager = void 0;
      var basic_1 = require_basic();
      var ui_1 = require_ui();
      var basic_2 = require_basic();
      var toolkitGlobal_1 = __importDefault(require_toolkitGlobal());
      var ShortcutManager = class extends basic_2.ManagerTool {
        constructor(base) {
          super(base);
          this.ui = new ui_1.UITool(this);
          this.creatorId = `${Zotero.Utilities.randomString()}-${(/* @__PURE__ */ new Date()).getTime()}`;
          this.initializeGlobal();
        }
        register(type, keyOptions) {
          const _keyOptions = keyOptions;
          _keyOptions.type = type;
          switch (_keyOptions.type) {
            case "event":
              this.registerEventKey(_keyOptions);
              return true;
            case "element":
              this.registerElementKey(_keyOptions);
              return true;
            case "prefs":
              this.getGlobal("Zotero").Prefs.set(_keyOptions.id, _keyOptions.key || "");
              return true;
            default:
              try {
                if (_keyOptions.register) {
                  return _keyOptions.register(_keyOptions);
                } else {
                  return false;
                }
              } catch (e) {
                this.log(e);
                return false;
              }
          }
        }
        /**
         * Get all shortcuts(element, event, prefs, builtin)
         */
        getAll() {
          return Array.prototype.concat(this.getMainWindowElementKeys(), this.getEventKeys(), this.getPrefsKeys(), this.getBuiltinKeys());
        }
        /**
         * Check key conflicting of `inputKeyOptions`.
         * @param inputKeyOptions
         * @param options
         * @returns conflicting keys array
         */
        checkKeyConflicting(inputKeyOptions, options = { includeEmpty: false, customKeys: [] }) {
          var _a;
          inputKeyOptions.modifiers = new KeyModifier(inputKeyOptions.modifiers || "").getRaw();
          let allKeys = this.getAll();
          if ((_a = options.customKeys) === null || _a === void 0 ? void 0 : _a.length) {
            allKeys = allKeys.concat(options.customKeys);
          }
          if (!options.includeEmpty) {
            allKeys = allKeys.filter((_keyOptions) => _keyOptions.key);
          }
          return allKeys.filter((_keyOptions) => {
            var _a2, _b;
            return _keyOptions.id !== inputKeyOptions.id && ((_a2 = _keyOptions.key) === null || _a2 === void 0 ? void 0 : _a2.toLowerCase()) === ((_b = inputKeyOptions.key) === null || _b === void 0 ? void 0 : _b.toLowerCase()) && _keyOptions.modifiers === inputKeyOptions.modifiers;
          });
        }
        /**
         * Find all key conflicting.
         * @param options
         * @returns An array of conflicting keys arrays. Same conflicting keys are put together.
         */
        checkAllKeyConflicting(options = { includeEmpty: false, customKeys: [] }) {
          var _a;
          let allKeys = this.getAll();
          if ((_a = options.customKeys) === null || _a === void 0 ? void 0 : _a.length) {
            allKeys = allKeys.concat(options.customKeys);
          }
          if (!options.includeEmpty) {
            allKeys = allKeys.filter((_keyOptions) => _keyOptions.key);
          }
          const conflicting = [];
          while (allKeys.length > 0) {
            const checkKey = allKeys.pop();
            const conflictKeys = allKeys.filter((_keyOptions) => {
              var _a2, _b;
              return ((_a2 = _keyOptions.key) === null || _a2 === void 0 ? void 0 : _a2.toLowerCase()) === ((_b = checkKey.key) === null || _b === void 0 ? void 0 : _b.toLowerCase()) && _keyOptions.modifiers === checkKey.modifiers;
            });
            if (conflictKeys.length) {
              conflictKeys.push(checkKey);
              conflicting.push(conflictKeys);
              const conflictingKeyIds = conflictKeys.map((key) => key.id);
              const toRemoveIds = [];
              allKeys.forEach((key, i) => conflictingKeyIds.includes(key.id) && toRemoveIds.push(i));
              toRemoveIds.sort((a, b) => b - a).forEach((id) => allKeys.splice(id, 1));
            }
          }
          return conflicting;
        }
        /**
         * Unregister a key.
         * @remarks
         * `builtin` keys cannot be unregistered.
         * @param keyOptions
         * @returns `true` for success and `false` for failure.
         */
        async unregister(keyOptions) {
          var _a;
          switch (keyOptions.type) {
            case "element":
              (_a = (keyOptions.xulData.document || this.getGlobal("document")).querySelector(`#${keyOptions.id}`)) === null || _a === void 0 ? void 0 : _a.remove();
              return true;
            case "prefs":
              this.getGlobal("Zotero").Prefs.set(keyOptions.id, "");
              return true;
            case "builtin":
              return false;
            case "event":
              let idx = this.globalCache.eventKeys.findIndex((currentKey) => currentKey.id === keyOptions.id);
              while (idx >= 0) {
                this.globalCache.eventKeys.splice(idx, 1);
                idx = this.globalCache.eventKeys.findIndex((currentKey) => currentKey.id === keyOptions.id);
              }
              return true;
            default:
              try {
                if (keyOptions.unregister) {
                  return await keyOptions.unregister(keyOptions);
                } else {
                  return false;
                }
              } catch (e) {
                this.log(e);
                return false;
              }
          }
        }
        /**
         * Unregister all keys created by this instance.
         */
        unregisterAll() {
          this.ui.unregisterAll();
          this.globalCache.eventKeys.filter((keyOptions) => keyOptions.creatorId === this.creatorId).forEach((keyOptions) => this.unregister(keyOptions));
        }
        initializeGlobal() {
          const Zotero2 = this.getGlobal("Zotero");
          const window2 = this.getGlobal("window");
          this.globalCache = toolkitGlobal_1.default.getInstance().shortcut;
          if (!this.globalCache._ready) {
            this.globalCache._ready = true;
            window2.addEventListener("keypress", (event) => {
              let eventMods = [];
              let eventModsWithAccel = [];
              if (event.altKey) {
                eventMods.push("alt");
                eventModsWithAccel.push("alt");
              }
              if (event.shiftKey) {
                eventMods.push("shift");
                eventModsWithAccel.push("shift");
              }
              if (event.metaKey) {
                eventMods.push("meta");
                Zotero2.isMac && eventModsWithAccel.push("accel");
              }
              if (event.ctrlKey) {
                eventMods.push("control");
                !Zotero2.isMac && eventModsWithAccel.push("accel");
              }
              const eventModStr = new KeyModifier(eventMods.join(",")).getRaw();
              const eventModStrWithAccel = new KeyModifier(eventMods.join(",")).getRaw();
              this.globalCache.eventKeys.forEach((keyOptions) => {
                var _a;
                if (keyOptions.disabled) {
                  return;
                }
                const modStr = new KeyModifier(keyOptions.modifiers || "").getRaw();
                if ((modStr === eventModStr || modStr === eventModStrWithAccel) && ((_a = keyOptions.key) === null || _a === void 0 ? void 0 : _a.toLowerCase()) === event.key.toLowerCase()) {
                  keyOptions.callback();
                }
              });
            });
          }
        }
        registerEventKey(keyOptions) {
          keyOptions.creatorId = this.creatorId;
          this.globalCache.eventKeys.push(keyOptions);
        }
        /**
         * Register Element \<commandset\>. In general, use `registerElementKey` or `registerKey`.
         * @param commandSetOptions
         */
        registerElementCommandset(commandSetOptions) {
          var _a;
          (_a = commandSetOptions.document.querySelector("window")) === null || _a === void 0 ? void 0 : _a.appendChild(this.ui.createElement(commandSetOptions.document, "commandset", {
            id: commandSetOptions.id,
            skipIfExists: true,
            children: commandSetOptions.commands.map((cmd) => ({
              tag: "command",
              id: cmd.id,
              attributes: {
                oncommand: cmd.oncommand,
                disabled: cmd.disabled,
                label: cmd.label
              }
            }))
          }));
        }
        /**
         * Register Element \<command\>. In general, use `registerElementKey` or `registerKey`.
         * @param commandOptions
         */
        registerElementCommand(commandOptions) {
          var _a;
          if (commandOptions._parentId) {
            this.registerElementCommandset({
              id: commandOptions._parentId,
              document: commandOptions.document,
              commands: []
            });
          }
          (_a = commandOptions.document.querySelector(`commandset#${commandOptions._parentId}`)) === null || _a === void 0 ? void 0 : _a.appendChild(this.ui.createElement(commandOptions.document, "command", {
            id: commandOptions.id,
            skipIfExists: true,
            attributes: {
              oncommand: commandOptions.oncommand,
              disabled: commandOptions.disabled,
              label: commandOptions.label
            }
          }));
        }
        /**
         * Register Element \<keyset\>. In general, use `registerElementKey` or `registerKey`.
         * @param keySetOptions
         */
        registerElementKeyset(keySetOptions) {
          var _a;
          (_a = keySetOptions.document.querySelector("window")) === null || _a === void 0 ? void 0 : _a.appendChild(this.ui.createElement(keySetOptions.document, "keyset", {
            id: keySetOptions.id,
            skipIfExists: true,
            children: keySetOptions.keys.map((keyOptions) => ({
              tag: "key",
              id: keyOptions.id,
              attributes: {
                oncommand: keyOptions.xulData.oncommand || "//",
                command: keyOptions.xulData.command,
                modifiers: keyOptions.modifiers,
                key: this.getXULKey(keyOptions.key),
                keycode: this.getXULKeyCode(keyOptions.key),
                disabled: keyOptions.disabled
              }
            }))
          }));
        }
        /**
         * Register a shortcut key element \<key\>.
         * @remarks
         * Provide `_parentId` to register a \<keyset\>;
         *
         * Provide `_commandOptions` to register a \<command\>;
         *
         * Provide `_parentId` in `_commandOptions` to register a \<commandset\>.
         *
         * See examples for more details.
         * @param keyOptions
         * @example
         */
        registerElementKey(keyOptions) {
          var _a;
          const doc = keyOptions.xulData.document || this.getGlobal("document");
          if (keyOptions.xulData._parentId) {
            this.registerElementKeyset({
              id: keyOptions.xulData._parentId,
              document: doc,
              keys: []
            });
          }
          (_a = doc.querySelector(`keyset#${keyOptions.xulData._parentId}`)) === null || _a === void 0 ? void 0 : _a.appendChild(this.ui.createElement(doc, "key", {
            id: keyOptions.id,
            skipIfExists: true,
            attributes: {
              oncommand: keyOptions.xulData.oncommand || "//",
              command: keyOptions.xulData.command,
              modifiers: keyOptions.modifiers,
              key: this.getXULKey(keyOptions.key),
              keycode: this.getXULKeyCode(keyOptions.key),
              disabled: keyOptions.disabled
            }
          }));
          if (keyOptions.xulData._commandOptions) {
            this.registerElementCommand(keyOptions.xulData._commandOptions);
          }
        }
        getXULKey(standardKey) {
          if (standardKey.length === 1) {
            return standardKey;
          }
          return void 0;
        }
        getXULKeyCode(standardKey) {
          const idx = Object.values(XUL_KEYCODE_MAPS).findIndex((value) => value === standardKey);
          if (idx >= 0) {
            return Object.values(XUL_KEYCODE_MAPS)[idx];
          }
          return void 0;
        }
        getStandardKey(XULKey, XULKeyCode) {
          if (XULKeyCode && Object.keys(XUL_KEYCODE_MAPS).includes(XULKeyCode)) {
            return XUL_KEYCODE_MAPS[XULKeyCode];
          } else {
            return XULKey;
          }
        }
        /**
         * Get all \<commandset\> details.
         * @param doc
         */
        getElementCommandSets(doc) {
          return Array.from((doc || this.getGlobal("document")).querySelectorAll("commandset")).map((cmdSet) => ({
            id: cmdSet.id,
            commands: Array.from(cmdSet.querySelectorAll("command")).map((cmd) => ({
              id: cmd.id,
              oncommand: cmd.getAttribute("oncommand"),
              disabled: cmd.getAttribute("disabled") === "true",
              label: cmd.getAttribute("label"),
              _parentId: cmdSet.id
            }))
          }));
        }
        /**
         * Get all \<command\> details.
         * @param doc
         */
        getElementCommands(doc) {
          return Array.prototype.concat(...this.getElementCommandSets(doc).map((cmdSet) => cmdSet.commands));
        }
        /**
         * Get all \<keyset\> details.
         * @param doc
         * @param options
         */
        getElementKeySets(doc) {
          let allCommends = this.getElementCommands(doc);
          return Array.from((doc || this.getGlobal("document")).querySelectorAll("keyset")).map((keysetElem) => ({
            id: keysetElem.id,
            document: doc,
            keys: Array.from(keysetElem.querySelectorAll("key")).map((keyElem) => {
              const oncommand = keyElem.getAttribute("oncommand") || "";
              const commandId = keyElem.getAttribute("command") || "";
              const commandOptions = allCommends.find((cmd) => cmd.id === commandId);
              const key = {
                type: "element",
                id: keyElem.id,
                key: this.getStandardKey(keyElem.getAttribute("key") || "", keyElem.getAttribute("keycode") || ""),
                modifiers: new KeyModifier(keyElem.getAttribute("modifiers") || "").getRaw(),
                disabled: keyElem.getAttribute("disabled") === "true",
                xulData: {
                  document: doc,
                  oncommand,
                  command: commandId,
                  _parentId: keysetElem.id,
                  _commandOptions: commandOptions
                },
                callback: () => {
                  const win = doc.ownerGlobal;
                  const _eval = win.eval;
                  _eval(oncommand);
                  _eval((commandOptions === null || commandOptions === void 0 ? void 0 : commandOptions.oncommand) || "");
                }
              };
              return key;
            })
          }));
        }
        /**
         * Get all \<key\> details.
         * @param doc
         * @param options
         */
        getElementKeys(doc) {
          return Array.prototype.concat(...this.getElementKeySets(doc).map((keyset) => keyset.keys)).filter((elemKey) => !ELEM_KEY_IGNORE.includes(elemKey.id));
        }
        /**
         * Get \<key\> details in main window.
         * @param options
         */
        getMainWindowElementKeys() {
          return this.getElementKeys(this.getGlobal("document"));
        }
        getEventKeys() {
          return this.globalCache.eventKeys;
        }
        /**
         * Get Zotero builtin keys defined in preferences.
         */
        getPrefsKeys() {
          const Zotero2 = this.getGlobal("Zotero");
          return PREF_KEYS.map((pref) => ({
            id: pref.id,
            modifiers: pref.modifiers,
            key: Zotero2.Prefs.get(pref.id),
            callback: pref.callback,
            type: "prefs"
          }));
        }
        /**
         * Get Zotero builtin keys not defined in preferences.
         */
        getBuiltinKeys() {
          return BUILTIN_KEYS.map((builtin) => ({
            id: builtin.id,
            modifiers: builtin.modifiers,
            key: builtin.key,
            callback: builtin.callback,
            type: "builtin"
          }));
        }
      };
      exports.ShortcutManager = ShortcutManager;
      var KeyModifier = class {
        constructor(raw) {
          raw = raw || "";
          this.accel = raw.includes("accel");
          this.shift = raw.includes("shift");
          this.control = raw.includes("control");
          this.meta = raw.includes("meta");
          this.alt = raw.includes("alt");
        }
        equals(newMod) {
          this.accel === newMod.accel;
          this.shift === newMod.shift;
          this.control === newMod.control;
          this.meta === newMod.meta;
          this.alt === newMod.alt;
        }
        getRaw() {
          const enabled = [];
          this.accel && enabled.push("accel");
          this.shift && enabled.push("shift");
          this.control && enabled.push("control");
          this.meta && enabled.push("meta");
          this.alt && enabled.push("alt");
          return enabled.join(",");
        }
      };
      var XUL_KEYCODE_MAPS;
      (function(XUL_KEYCODE_MAPS2) {
        XUL_KEYCODE_MAPS2["VK_CANCEL"] = "Unidentified";
        XUL_KEYCODE_MAPS2["VK_BACK"] = "Backspace";
        XUL_KEYCODE_MAPS2["VK_TAB"] = "Tab";
        XUL_KEYCODE_MAPS2["VK_CLEAR"] = "Clear";
        XUL_KEYCODE_MAPS2["VK_RETURN"] = "Enter";
        XUL_KEYCODE_MAPS2["VK_ENTER"] = "Enter";
        XUL_KEYCODE_MAPS2["VK_SHIFT"] = "Shift";
        XUL_KEYCODE_MAPS2["VK_CONTROL"] = "Control";
        XUL_KEYCODE_MAPS2["VK_ALT"] = "Alt";
        XUL_KEYCODE_MAPS2["VK_PAUSE"] = "Pause";
        XUL_KEYCODE_MAPS2["VK_CAPS_LOCK"] = "CapsLock";
        XUL_KEYCODE_MAPS2["VK_ESCAPE"] = "Escape";
        XUL_KEYCODE_MAPS2["VK_SPACE"] = " ";
        XUL_KEYCODE_MAPS2["VK_PAGE_UP"] = "PageUp";
        XUL_KEYCODE_MAPS2["VK_PAGE_DOWN"] = "PageDown";
        XUL_KEYCODE_MAPS2["VK_END"] = "End";
        XUL_KEYCODE_MAPS2["VK_HOME"] = "Home";
        XUL_KEYCODE_MAPS2["VK_LEFT"] = "ArrowLeft";
        XUL_KEYCODE_MAPS2["VK_UP"] = "ArrowUp";
        XUL_KEYCODE_MAPS2["VK_RIGHT"] = "ArrowRight";
        XUL_KEYCODE_MAPS2["VK_DOWN"] = "ArrowDown";
        XUL_KEYCODE_MAPS2["VK_PRINTSCREEN"] = "PrintScreen";
        XUL_KEYCODE_MAPS2["VK_INSERT"] = "Insert";
        XUL_KEYCODE_MAPS2["VK_DELETE"] = "Backspace";
        XUL_KEYCODE_MAPS2["VK_0"] = "0";
        XUL_KEYCODE_MAPS2["VK_1"] = "1";
        XUL_KEYCODE_MAPS2["VK_2"] = "2";
        XUL_KEYCODE_MAPS2["VK_3"] = "3";
        XUL_KEYCODE_MAPS2["VK_4"] = "4";
        XUL_KEYCODE_MAPS2["VK_5"] = "5";
        XUL_KEYCODE_MAPS2["VK_6"] = "6";
        XUL_KEYCODE_MAPS2["VK_7"] = "7";
        XUL_KEYCODE_MAPS2["VK_8"] = "8";
        XUL_KEYCODE_MAPS2["VK_9"] = "9";
        XUL_KEYCODE_MAPS2["VK_A"] = "A";
        XUL_KEYCODE_MAPS2["VK_B"] = "B";
        XUL_KEYCODE_MAPS2["VK_C"] = "C";
        XUL_KEYCODE_MAPS2["VK_D"] = "D";
        XUL_KEYCODE_MAPS2["VK_E"] = "E";
        XUL_KEYCODE_MAPS2["VK_F"] = "F";
        XUL_KEYCODE_MAPS2["VK_G"] = "G";
        XUL_KEYCODE_MAPS2["VK_H"] = "H";
        XUL_KEYCODE_MAPS2["VK_I"] = "I";
        XUL_KEYCODE_MAPS2["VK_J"] = "J";
        XUL_KEYCODE_MAPS2["VK_K"] = "K";
        XUL_KEYCODE_MAPS2["VK_L"] = "L";
        XUL_KEYCODE_MAPS2["VK_M"] = "M";
        XUL_KEYCODE_MAPS2["VK_N"] = "N";
        XUL_KEYCODE_MAPS2["VK_O"] = "O";
        XUL_KEYCODE_MAPS2["VK_P"] = "P";
        XUL_KEYCODE_MAPS2["VK_Q"] = "Q";
        XUL_KEYCODE_MAPS2["VK_R"] = "R";
        XUL_KEYCODE_MAPS2["VK_S"] = "S";
        XUL_KEYCODE_MAPS2["VK_T"] = "T";
        XUL_KEYCODE_MAPS2["VK_U"] = "U";
        XUL_KEYCODE_MAPS2["VK_V"] = "V";
        XUL_KEYCODE_MAPS2["VK_W"] = "W";
        XUL_KEYCODE_MAPS2["VK_X"] = "X";
        XUL_KEYCODE_MAPS2["VK_Y"] = "Y";
        XUL_KEYCODE_MAPS2["VK_Z"] = "Z";
        XUL_KEYCODE_MAPS2["VK_SEMICOLON"] = "Unidentified";
        XUL_KEYCODE_MAPS2["VK_EQUALS"] = "Unidentified";
        XUL_KEYCODE_MAPS2["VK_NUMPAD0"] = "0";
        XUL_KEYCODE_MAPS2["VK_NUMPAD1"] = "1";
        XUL_KEYCODE_MAPS2["VK_NUMPAD2"] = "2";
        XUL_KEYCODE_MAPS2["VK_NUMPAD3"] = "3";
        XUL_KEYCODE_MAPS2["VK_NUMPAD4"] = "4";
        XUL_KEYCODE_MAPS2["VK_NUMPAD5"] = "5";
        XUL_KEYCODE_MAPS2["VK_NUMPAD6"] = "6";
        XUL_KEYCODE_MAPS2["VK_NUMPAD7"] = "7";
        XUL_KEYCODE_MAPS2["VK_NUMPAD8"] = "8";
        XUL_KEYCODE_MAPS2["VK_NUMPAD9"] = "9";
        XUL_KEYCODE_MAPS2["VK_MULTIPLY"] = "Multiply";
        XUL_KEYCODE_MAPS2["VK_ADD"] = "Add";
        XUL_KEYCODE_MAPS2["VK_SEPARATOR"] = "Separator";
        XUL_KEYCODE_MAPS2["VK_SUBTRACT"] = "Subtract";
        XUL_KEYCODE_MAPS2["VK_DECIMAL"] = "Decimal";
        XUL_KEYCODE_MAPS2["VK_DIVIDE"] = "Divide";
        XUL_KEYCODE_MAPS2["VK_F1"] = "F1";
        XUL_KEYCODE_MAPS2["VK_F2"] = "F2";
        XUL_KEYCODE_MAPS2["VK_F3"] = "F3";
        XUL_KEYCODE_MAPS2["VK_F4"] = "F4";
        XUL_KEYCODE_MAPS2["VK_F5"] = "F5";
        XUL_KEYCODE_MAPS2["VK_F6"] = "F6";
        XUL_KEYCODE_MAPS2["VK_F7"] = "F7";
        XUL_KEYCODE_MAPS2["VK_F8"] = "F8";
        XUL_KEYCODE_MAPS2["VK_F9"] = "F9";
        XUL_KEYCODE_MAPS2["VK_F10"] = "F10";
        XUL_KEYCODE_MAPS2["VK_F11"] = "F11";
        XUL_KEYCODE_MAPS2["VK_F12"] = "F12";
        XUL_KEYCODE_MAPS2["VK_F13"] = "F13";
        XUL_KEYCODE_MAPS2["VK_F14"] = "F14";
        XUL_KEYCODE_MAPS2["VK_F15"] = "F15";
        XUL_KEYCODE_MAPS2["VK_F16"] = "F16";
        XUL_KEYCODE_MAPS2["VK_F17"] = "F17";
        XUL_KEYCODE_MAPS2["VK_F18"] = "F18";
        XUL_KEYCODE_MAPS2["VK_F19"] = "F19";
        XUL_KEYCODE_MAPS2["VK_F20"] = "F20";
        XUL_KEYCODE_MAPS2["VK_F21"] = "Soft1";
        XUL_KEYCODE_MAPS2["VK_F22"] = "Soft2";
        XUL_KEYCODE_MAPS2["VK_F23"] = "Soft3";
        XUL_KEYCODE_MAPS2["VK_F24"] = "Soft4";
        XUL_KEYCODE_MAPS2["VK_NUM_LOCK"] = "NumLock";
        XUL_KEYCODE_MAPS2["VK_SCROLL_LOCK"] = "ScrollLock";
        XUL_KEYCODE_MAPS2["VK_COMMA"] = ",";
        XUL_KEYCODE_MAPS2["VK_PERIOD"] = ".";
        XUL_KEYCODE_MAPS2["VK_SLASH"] = "Divide";
        XUL_KEYCODE_MAPS2["VK_BACK_QUOTE"] = "`";
        XUL_KEYCODE_MAPS2["VK_OPEN_BRACKET"] = "[";
        XUL_KEYCODE_MAPS2["VK_CLOSE_BRACKET"] = "]";
        XUL_KEYCODE_MAPS2["VK_QUOTE"] = "\\";
        XUL_KEYCODE_MAPS2["VK_HELP"] = "Help";
      })(XUL_KEYCODE_MAPS || (XUL_KEYCODE_MAPS = {}));
      function getElementKeyCallback(keyId) {
        return function() {
          var _a;
          const win = basic_1.BasicTool.getZotero().getMainWindow();
          const keyElem = win.document.querySelector(`#${keyId}`);
          if (!keyElem) {
            return function() {
            };
          }
          const _eval = win.eval;
          _eval(keyElem.getAttribute("oncommand") || "//");
          const cmdId = keyElem.getAttribute("command");
          if (!cmdId) {
            return;
          }
          _eval(((_a = win.document.querySelector(`#${cmdId}`)) === null || _a === void 0 ? void 0 : _a.getAttribute("oncommand")) || "//");
        };
      }
      function getBuiltinEventKeyCallback(eventId) {
        return function() {
          const Zotero2 = basic_1.BasicTool.getZotero();
          const ZoteroPane = Zotero2.getActiveZoteroPane();
          ZoteroPane.handleKeyPress({
            metaKey: true,
            ctrlKey: true,
            shiftKey: true,
            originalTarget: { id: "" },
            preventDefault: () => {
            },
            key: Zotero2.Prefs.get(`extensions.zotero.keys.${eventId}`, true)
          });
        };
      }
      var ELEM_KEY_IGNORE = ["key_copyCitation", "key_copyBibliography"];
      var PREF_KEYS = [
        {
          id: "extensions.zotero.keys.copySelectedItemCitationsToClipboard",
          modifiers: "accel,shift",
          elemId: "key_copyCitation",
          callback: getElementKeyCallback("key_copyCitation")
        },
        {
          id: "extensions.zotero.keys.copySelectedItemsToClipboard",
          modifiers: "accel,shift",
          elemId: "key_copyBibliography",
          callback: getElementKeyCallback("key_copyBibliography")
        },
        {
          id: "extensions.zotero.keys.library",
          modifiers: "accel,shift",
          callback: getBuiltinEventKeyCallback("library")
        },
        {
          id: "extensions.zotero.keys.newItem",
          modifiers: "accel,shift",
          callback: getBuiltinEventKeyCallback("newItem")
        },
        {
          id: "extensions.zotero.keys.newNote",
          modifiers: "accel,shift",
          callback: getBuiltinEventKeyCallback("newNote")
        },
        {
          id: "extensions.zotero.keys.quicksearch",
          modifiers: "accel,shift",
          callback: getBuiltinEventKeyCallback("quicksearch")
        },
        {
          id: "extensions.zotero.keys.saveToZotero",
          modifiers: "accel,shift",
          callback: getBuiltinEventKeyCallback("saveToZotero")
        },
        {
          id: "extensions.zotero.keys.sync",
          modifiers: "accel,shift",
          callback: getBuiltinEventKeyCallback("sync")
        },
        {
          id: "extensions.zotero.keys.toggleAllRead",
          modifiers: "accel,shift",
          callback: getBuiltinEventKeyCallback("toggleAllRead")
        },
        {
          id: "extensions.zotero.keys.toggleRead",
          modifiers: "accel,shift",
          callback: getBuiltinEventKeyCallback("toggleRead")
        }
      ];
      var BUILTIN_KEYS = [
        {
          id: "showItemCollection",
          modifiers: "",
          key: "Ctrl",
          callback: () => {
            const Zotero2 = basic_1.BasicTool.getZotero();
            const ZoteroPane = Zotero2.getActiveZoteroPane();
            ZoteroPane.handleKeyUp({
              originalTarget: {
                id: ZoteroPane.itemsView ? ZoteroPane.itemsView.id : ""
              },
              keyCode: Zotero2.isWin ? 17 : 18
            });
          }
        },
        {
          id: "closeSelectedTab",
          modifiers: "accel",
          key: "W",
          callback: () => {
            const ztabs = basic_1.BasicTool.getZotero().getMainWindow().Zotero_Tabs;
            if (ztabs.selectedIndex > 0) {
              ztabs.close("");
            }
          }
        },
        {
          id: "undoCloseTab",
          modifiers: "accel,shift",
          key: "T",
          callback: () => {
            const ztabs = basic_1.BasicTool.getZotero().getMainWindow().Zotero_Tabs;
            ztabs.undoClose();
          }
        },
        {
          id: "selectNextTab",
          modifiers: "control",
          key: "Tab",
          callback: () => {
            const ztabs = basic_1.BasicTool.getZotero().getMainWindow().Zotero_Tabs;
            ztabs.selectPrev();
          }
        },
        {
          id: "selectPreviousTab",
          modifiers: "control,shift",
          key: "Tab",
          callback: () => {
            const ztabs = basic_1.BasicTool.getZotero().getMainWindow().Zotero_Tabs;
            ztabs.selectNext();
          }
        },
        {
          id: "selectTab1",
          modifiers: "accel",
          key: "1",
          callback: () => {
            const ztabs = basic_1.BasicTool.getZotero().getMainWindow().Zotero_Tabs;
            ztabs.jump(0);
          }
        },
        {
          id: "selectTab2",
          modifiers: "accel",
          key: "2",
          callback: () => {
            const ztabs = basic_1.BasicTool.getZotero().getMainWindow().Zotero_Tabs;
            ztabs.jump(1);
          }
        },
        {
          id: "selectTab3",
          modifiers: "accel",
          key: "3",
          callback: () => {
            const ztabs = basic_1.BasicTool.getZotero().getMainWindow().Zotero_Tabs;
            ztabs.jump(2);
          }
        },
        {
          id: "selectTab4",
          modifiers: "accel",
          key: "4",
          callback: () => {
            const ztabs = basic_1.BasicTool.getZotero().getMainWindow().Zotero_Tabs;
            ztabs.jump(3);
          }
        },
        {
          id: "selectTab5",
          modifiers: "accel",
          key: "5",
          callback: () => {
            const ztabs = basic_1.BasicTool.getZotero().getMainWindow().Zotero_Tabs;
            ztabs.jump(4);
          }
        },
        {
          id: "selectTab6",
          modifiers: "accel",
          key: "6",
          callback: () => {
            const ztabs = basic_1.BasicTool.getZotero().getMainWindow().Zotero_Tabs;
            ztabs.jump(5);
          }
        },
        {
          id: "selectTab7",
          modifiers: "accel",
          key: "7",
          callback: () => {
            const ztabs = basic_1.BasicTool.getZotero().getMainWindow().Zotero_Tabs;
            ztabs.jump(6);
          }
        },
        {
          id: "selectTab8",
          modifiers: "accel",
          key: "8",
          callback: () => {
            const ztabs = basic_1.BasicTool.getZotero().getMainWindow().Zotero_Tabs;
            ztabs.jump(7);
          }
        },
        {
          id: "selectTabLast",
          modifiers: "accel",
          key: "9",
          callback: () => {
            const ztabs = basic_1.BasicTool.getZotero().getMainWindow().Zotero_Tabs;
            ztabs.selectLast();
          }
        }
      ];
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/helpers/clipboard.js
  var require_clipboard = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/helpers/clipboard.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.ClipboardHelper = void 0;
      var basic_1 = require_basic();
      var ClipboardHelper = class extends basic_1.BasicTool {
        constructor() {
          super();
          this.filePath = "";
          this.transferable = Components.classes["@mozilla.org/widget/transferable;1"].createInstance(Components.interfaces.nsITransferable);
          this.clipboardService = Components.classes["@mozilla.org/widget/clipboard;1"].getService(Components.interfaces.nsIClipboard);
          this.transferable.init(null);
        }
        addText(source, type = "text/plain") {
          const str = Components.classes["@mozilla.org/supports-string;1"].createInstance(Components.interfaces.nsISupportsString);
          str.data = source;
          if (this.isFX115() && type === "text/unicode")
            type = "text/plain";
          this.transferable.addDataFlavor(type);
          this.transferable.setTransferData(type, str, source.length * 2);
          return this;
        }
        addImage(source) {
          let parts = source.split(",");
          if (!parts[0].includes("base64")) {
            return this;
          }
          let mime = parts[0].match(/:(.*?);/)[1];
          let bstr = this.getGlobal("window").atob(parts[1]);
          let n = bstr.length;
          let u8arr = new Uint8Array(n);
          while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
          }
          let imgTools = Components.classes["@mozilla.org/image/tools;1"].getService(Components.interfaces.imgITools);
          let mimeType;
          let img;
          if (this.getGlobal("Zotero").platformMajorVersion >= 102) {
            img = imgTools.decodeImageFromArrayBuffer(u8arr.buffer, mime);
            mimeType = "application/x-moz-nativeimage";
          } else {
            mimeType = `image/png`;
            img = Components.classes["@mozilla.org/supports-interface-pointer;1"].createInstance(Components.interfaces.nsISupportsInterfacePointer);
            img.data = imgTools.decodeImageFromArrayBuffer(u8arr.buffer, mimeType);
          }
          this.transferable.addDataFlavor(mimeType);
          this.transferable.setTransferData(mimeType, img, 0);
          return this;
        }
        addFile(path) {
          const file = Components.classes["@mozilla.org/file/local;1"].createInstance(Components.interfaces.nsIFile);
          file.initWithPath(path);
          this.transferable.addDataFlavor("application/x-moz-file");
          this.transferable.setTransferData("application/x-moz-file", file);
          this.filePath = path;
          return this;
        }
        copy() {
          try {
            this.clipboardService.setData(this.transferable, null, Components.interfaces.nsIClipboard.kGlobalClipboard);
          } catch (e) {
            if (this.filePath && Zotero.isMac) {
              Zotero.Utilities.Internal.exec(`/usr/bin/osascript`, [
                `-e`,
                `set the clipboard to POSIX file "${this.filePath}"`
              ]);
            } else {
              throw e;
            }
          }
          return this;
        }
      };
      exports.ClipboardHelper = ClipboardHelper;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/helpers/filePicker.js
  var require_filePicker = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/helpers/filePicker.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.FilePickerHelper = void 0;
      var basic_1 = require_basic();
      var FilePickerHelper = class extends basic_1.BasicTool {
        constructor(title, mode, filters, suggestion, window2, filterMask, directory) {
          super();
          this.title = title;
          this.mode = mode;
          this.filters = filters;
          this.suggestion = suggestion;
          this.directory = directory;
          this.window = window2;
          this.filterMask = filterMask;
        }
        async open() {
          let backend;
          if (this.isFX115()) {
            backend = ChromeUtils.importESModule("chrome://zotero/content/modules/filePicker.mjs").FilePicker;
          } else {
            backend = this.getGlobal("require")("zotero/modules/filePicker").default;
          }
          const fp = new backend();
          fp.init(this.window || this.getGlobal("window"), this.title, this.getMode(fp));
          for (const [label, ext] of this.filters || []) {
            fp.appendFilter(label, ext);
          }
          if (this.filterMask)
            fp.appendFilters(this.getFilterMask(fp));
          if (this.suggestion)
            fp.defaultString = this.suggestion;
          if (this.directory)
            fp.displayDirectory = this.directory;
          const userChoice = await fp.show();
          switch (userChoice) {
            case fp.returnOK:
            case fp.returnReplace:
              return this.mode === "multiple" ? fp.files : fp.file;
            default:
              return false;
          }
        }
        getMode(fp) {
          switch (this.mode) {
            case "open":
              return fp.modeOpen;
            case "save":
              return fp.modeSave;
            case "folder":
              return fp.modeGetFolder;
            case "multiple":
              return fp.modeOpenMultiple;
            default:
              return 0;
          }
        }
        getFilterMask(fp) {
          switch (this.filterMask) {
            case "all":
              return fp.filterAll;
            case "html":
              return fp.filterHTML;
            case "text":
              return fp.filterText;
            case "images":
              return fp.filterImages;
            case "xml":
              return fp.filterXML;
            case "apps":
              return fp.filterApps;
            case "urls":
              return fp.filterAllowURLs;
            case "audio":
              return fp.filterAudio;
            case "video":
              return fp.filterVideo;
            default:
              return 1;
          }
        }
      };
      exports.FilePickerHelper = FilePickerHelper;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/helpers/progressWindow.js
  var require_progressWindow = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/helpers/progressWindow.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.ProgressWindowHelper = void 0;
      var basic_1 = require_basic();
      var ProgressWindowHelper = class extends Zotero.ProgressWindow {
        /**
         *
         * @param header window header
         * @param options
         */
        constructor(header, options = {
          closeOnClick: true,
          closeTime: 5e3
        }) {
          super(options);
          this.lines = [];
          this.closeTime = options.closeTime || 5e3;
          this.changeHeadline(header);
          this.originalShow = this.show;
          this.show = this.showWithTimer;
          if (options.closeOtherProgressWindows) {
            basic_1.BasicTool.getZotero().ProgressWindowSet.closeAll();
          }
        }
        /**
         * Create a new line
         * @param options
         */
        createLine(options) {
          const icon = this.getIcon(options.type, options.icon);
          const line = new this.ItemProgress(icon || "", options.text || "");
          if (typeof options.progress === "number") {
            line.setProgress(options.progress);
          }
          this.lines.push(line);
          this.updateIcons();
          return this;
        }
        /**
         * Change the line content
         * @param options
         */
        changeLine(options) {
          var _a;
          if (((_a = this.lines) === null || _a === void 0 ? void 0 : _a.length) === 0) {
            return this;
          }
          const idx = typeof options.idx !== "undefined" && options.idx >= 0 && options.idx < this.lines.length ? options.idx : 0;
          const icon = this.getIcon(options.type, options.icon);
          if (icon) {
            this.lines[idx].setItemTypeAndIcon(icon);
          }
          options.text && this.lines[idx].setText(options.text);
          typeof options.progress === "number" && this.lines[idx].setProgress(options.progress);
          this.updateIcons();
          return this;
        }
        showWithTimer(closeTime = void 0) {
          this.originalShow();
          typeof closeTime !== "undefined" && (this.closeTime = closeTime);
          if (this.closeTime && this.closeTime > 0) {
            this.startCloseTimer(this.closeTime);
          }
          setTimeout(this.updateIcons.bind(this), 50);
          return this;
        }
        /**
         * Set custom icon uri for progress window
         * @param key
         * @param uri
         */
        static setIconURI(key, uri) {
          icons[key] = uri;
        }
        getIcon(type, defaultIcon) {
          return type && type in icons ? icons[type] : defaultIcon;
        }
        updateIcons() {
          try {
            this.lines.forEach((line) => {
              const box = line._image;
              const icon = box.dataset.itemType;
              if (icon && icon.startsWith("chrome://") && !box.style.backgroundImage.includes("progress_arcs")) {
                box.style.backgroundImage = `url(${box.dataset.itemType})`;
              }
            });
          } catch (e) {
          }
        }
      };
      exports.ProgressWindowHelper = ProgressWindowHelper;
      var icons = {
        success: "chrome://zotero/skin/tick.png",
        fail: "chrome://zotero/skin/cross.png"
      };
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/helpers/virtualizedTable.js
  var require_virtualizedTable = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/helpers/virtualizedTable.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.VirtualizedTableHelper = void 0;
      var basic_1 = require_basic();
      var VirtualizedTableHelper = class extends basic_1.BasicTool {
        constructor(win) {
          super();
          this.window = win;
          const Zotero2 = this.getGlobal("Zotero");
          const _require = win.require;
          this.React = _require("react");
          this.ReactDOM = _require("react-dom");
          this.VirtualizedTable = _require("components/virtualized-table");
          this.IntlProvider = _require("react-intl").IntlProvider;
          this.props = {
            id: `${Zotero2.Utilities.randomString()}-${(/* @__PURE__ */ new Date()).getTime()}`,
            getRowCount: () => 0
          };
          this.localeStrings = Zotero2.Intl.strings;
        }
        setProp(...args) {
          if (args.length === 1) {
            Object.assign(this.props, args[0]);
          } else if (args.length === 2) {
            this.props[args[0]] = args[1];
          }
          return this;
        }
        /**
         * Set locale strings, which replaces the table header's label if matches. Default it's `Zotero.Intl.strings`
         * @param localeStrings
         */
        setLocale(localeStrings) {
          Object.assign(this.localeStrings, localeStrings);
          return this;
        }
        /**
         * Set container element id that the table will be rendered on.
         * @param id element id
         */
        setContainerId(id) {
          this.containerId = id;
          return this;
        }
        /**
         * Render the table.
         * @param selectId Which row to select after rendering
         * @param onfulfilled callback after successfully rendered
         * @param onrejected callback after rendering with error
         */
        render(selectId, onfulfilled, onrejected) {
          const refreshSelection = () => {
            this.treeInstance.invalidate();
            if (typeof selectId !== "undefined" && selectId >= 0) {
              this.treeInstance.selection.select(selectId);
            } else {
              this.treeInstance.selection.clearSelection();
            }
          };
          if (!this.treeInstance) {
            const vtableProps = Object.assign({}, this.props, {
              ref: (ref) => this.treeInstance = ref
            });
            if (vtableProps.getRowData && !vtableProps.renderItem) {
              Object.assign(vtableProps, {
                renderItem: this.VirtualizedTable.makeRowRenderer(vtableProps.getRowData)
              });
            }
            const elem = this.React.createElement(this.IntlProvider, { locale: Zotero.locale, messages: Zotero.Intl.strings }, this.React.createElement(this.VirtualizedTable, vtableProps));
            const container = this.window.document.getElementById(this.containerId);
            new Promise((resolve) => this.ReactDOM.render(elem, container, resolve)).then(() => {
              this.getGlobal("setTimeout")(() => {
                refreshSelection();
              });
            }).then(onfulfilled, onrejected);
          } else {
            refreshSelection();
          }
          return this;
        }
      };
      exports.VirtualizedTableHelper = VirtualizedTableHelper;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/helpers/dialog.js
  var require_dialog = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/helpers/dialog.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.DialogHelper = void 0;
      var ui_1 = require_ui();
      var DialogHelper = class extends ui_1.UITool {
        /**
         * Create a dialog helper with row \* column grids.
         * @param row
         * @param column
         */
        constructor(row, column) {
          super();
          if (row <= 0 || column <= 0) {
            throw Error(`row and column must be positive integers.`);
          }
          this.elementProps = {
            tag: "vbox",
            attributes: { flex: 1 },
            styles: {
              width: "100%",
              height: "100%"
            },
            children: []
          };
          for (let i = 0; i < Math.max(row, 1); i++) {
            this.elementProps.children.push({
              tag: "hbox",
              attributes: { flex: 1 },
              children: []
            });
            for (let j = 0; j < Math.max(column, 1); j++) {
              this.elementProps.children[i].children.push({
                tag: "vbox",
                attributes: { flex: 1 },
                children: []
              });
            }
          }
          this.elementProps.children.push({
            tag: "hbox",
            attributes: { flex: 0, pack: "end" },
            children: []
          });
          this.dialogData = {};
        }
        /**
         * Add a cell at (row, column). Index starts from 0.
         * @param row
         * @param column
         * @param elementProps Cell element props. See {@link ElementProps}
         * @param cellFlex If the cell is flex. Default true.
         */
        addCell(row, column, elementProps, cellFlex = true) {
          if (row >= this.elementProps.children.length || column >= this.elementProps.children[row].children.length) {
            throw Error(`Cell index (${row}, ${column}) is invalid, maximum (${this.elementProps.children.length}, ${this.elementProps.children[0].children.length})`);
          }
          this.elementProps.children[row].children[column].children = [
            elementProps
          ];
          this.elementProps.children[row].children[column].attributes.flex = cellFlex ? 1 : 0;
          return this;
        }
        /**
         * Add a control button to the bottom of the dialog.
         * @param label Button label
         * @param id Button id.
         * The corresponding id of the last button user clicks before window exit will be set to `dialogData._lastButtonId`.
         * @param options.noClose Don't close window when clicking this button.
         * @param options.callback Callback of button click event.
         */
        addButton(label, id, options = {}) {
          id = id || `${Zotero.Utilities.randomString()}-${(/* @__PURE__ */ new Date()).getTime()}`;
          this.elementProps.children[this.elementProps.children.length - 1].children.push({
            tag: "vbox",
            styles: {
              margin: "10px"
            },
            children: [
              {
                tag: "button",
                namespace: "html",
                id,
                attributes: {
                  type: "button",
                  "data-l10n-id": label
                },
                properties: {
                  innerHTML: label
                },
                listeners: [
                  {
                    type: "click",
                    listener: (e) => {
                      this.dialogData._lastButtonId = id;
                      if (options.callback) {
                        options.callback(e);
                      }
                      if (!options.noClose) {
                        this.window.close();
                      }
                    }
                  }
                ]
              }
            ]
          });
          return this;
        }
        /**
         * Dialog data.
         * @remarks
         * This object is passed to the dialog window.
         *
         * The control button id is in `dialogData._lastButtonId`;
         *
         * The data-binding values are in `dialogData`.
         * ```ts
         * interface DialogData {
         *   [key: string | number | symbol]: any;
         *   loadLock?: _ZoteroTypes.PromiseObject; // resolve after window load (auto-generated)
         *   loadCallback?: Function; // called after window load
         *   unloadLock?: _ZoteroTypes.PromiseObject; // resolve after window unload (auto-generated)
         *   unloadCallback?: Function; // called after window unload
         *   beforeUnloadCallback?: Function; // called before window unload when elements are accessable.
         * }
         * ```
         * @param dialogData
         */
        setDialogData(dialogData) {
          this.dialogData = dialogData;
          return this;
        }
        /**
         * Open the dialog
         * @param title Window title
         * @param windowFeatures.width Ignored if fitContent is `true`.
         * @param windowFeatures.height Ignored if fitContent is `true`.
         * @param windowFeatures.left
         * @param windowFeatures.top
         * @param windowFeatures.centerscreen Open window at the center of screen.
         * @param windowFeatures.resizable If window is resizable.
         * @param windowFeatures.fitContent Resize the window to content size after elements are loaded.
         * @param windowFeatures.noDialogMode Dialog mode window only has a close button. Set `true` to make maximize and minimize button visible.
         * @param windowFeatures.alwaysRaised Is the window always at the top.
         */
        open(title, windowFeatures = {
          centerscreen: true,
          resizable: true,
          fitContent: true
        }) {
          this.window = openDialog(this, `${Zotero.Utilities.randomString()}-${(/* @__PURE__ */ new Date()).getTime()}`, title, this.elementProps, this.dialogData, windowFeatures);
          return this;
        }
      };
      exports.DialogHelper = DialogHelper;
      function openDialog(dialogHelper, targetId, title, elementProps, dialogData, windowFeatures = {
        centerscreen: true,
        resizable: true,
        fitContent: true
      }) {
        var _a, _b, _c;
        const Zotero2 = dialogHelper.getGlobal("Zotero");
        dialogData = dialogData || {};
        if (!dialogData.loadLock) {
          dialogData.loadLock = Zotero2.Promise.defer();
        }
        if (!dialogData.unloadLock) {
          dialogData.unloadLock = Zotero2.Promise.defer();
        }
        let featureString = `resizable=${windowFeatures.resizable ? "yes" : "no"},`;
        if (windowFeatures.width || windowFeatures.height) {
          featureString += `width=${windowFeatures.width || 100},height=${windowFeatures.height || 100},`;
        }
        if (windowFeatures.left) {
          featureString += `left=${windowFeatures.left},`;
        }
        if (windowFeatures.top) {
          featureString += `top=${windowFeatures.top},`;
        }
        if (windowFeatures.centerscreen) {
          featureString += "centerscreen,";
        }
        if (windowFeatures.noDialogMode) {
          featureString += "dialog=no,";
        }
        if (windowFeatures.alwaysRaised) {
          featureString += "alwaysRaised=yes,";
        }
        const win = dialogHelper.getGlobal("openDialog")("about:blank", targetId || "_blank", featureString, dialogData);
        (_a = dialogData.loadLock) === null || _a === void 0 ? void 0 : _a.promise.then(() => {
          win.document.head.appendChild(dialogHelper.createElement(win.document, "title", {
            properties: { innerText: title },
            attributes: { "data-l10n-id": title }
          }));
          let l10nFiles = dialogData.l10nFiles || [];
          if (typeof l10nFiles === "string") {
            l10nFiles = [l10nFiles];
          }
          l10nFiles.forEach((file) => {
            win.document.head.appendChild(dialogHelper.createElement(win.document, "link", {
              properties: {
                rel: "localization",
                href: file
              }
            }));
          });
          dialogHelper.appendElement({
            tag: "fragment",
            children: [
              {
                tag: "style",
                properties: {
                  innerHTML: style
                }
              },
              {
                tag: "link",
                properties: {
                  rel: "stylesheet",
                  href: "chrome://zotero-platform/content/zotero.css"
                }
              }
            ]
          }, win.document.head);
          replaceElement(elementProps, dialogHelper);
          win.document.body.appendChild(dialogHelper.createElement(win.document, "fragment", {
            children: [elementProps]
          }));
          Array.from(win.document.querySelectorAll("*[data-bind]")).forEach((elem) => {
            const bindKey = elem.getAttribute("data-bind");
            const bindAttr = elem.getAttribute("data-attr");
            const bindProp = elem.getAttribute("data-prop");
            if (bindKey && dialogData && dialogData[bindKey]) {
              if (bindProp) {
                elem[bindProp] = dialogData[bindKey];
              } else {
                elem.setAttribute(bindAttr || "value", dialogData[bindKey]);
              }
            }
          });
          if (windowFeatures.fitContent) {
            setTimeout(() => {
              win.sizeToContent();
            }, 300);
          }
          win.focus();
        }).then(() => {
          (dialogData === null || dialogData === void 0 ? void 0 : dialogData.loadCallback) && dialogData.loadCallback();
        });
        dialogData.unloadLock.promise.then(() => {
          (dialogData === null || dialogData === void 0 ? void 0 : dialogData.unloadCallback) && dialogData.unloadCallback();
        });
        win.addEventListener("DOMContentLoaded", function onWindowLoad(ev) {
          var _a2, _b2;
          (_b2 = (_a2 = win.arguments[0]) === null || _a2 === void 0 ? void 0 : _a2.loadLock) === null || _b2 === void 0 ? void 0 : _b2.resolve();
          win.removeEventListener("DOMContentLoaded", onWindowLoad, false);
        }, false);
        win.addEventListener("beforeunload", function onWindowBeforeUnload(ev) {
          Array.from(win.document.querySelectorAll("*[data-bind]")).forEach((elem) => {
            const dialogData2 = this.window.arguments[0];
            const bindKey = elem.getAttribute("data-bind");
            const bindAttr = elem.getAttribute("data-attr");
            const bindProp = elem.getAttribute("data-prop");
            if (bindKey && dialogData2) {
              if (bindProp) {
                dialogData2[bindKey] = elem[bindProp];
              } else {
                dialogData2[bindKey] = elem.getAttribute(bindAttr || "value");
              }
            }
          });
          this.window.removeEventListener("beforeunload", onWindowBeforeUnload, false);
          (dialogData === null || dialogData === void 0 ? void 0 : dialogData.beforeUnloadCallback) && dialogData.beforeUnloadCallback();
        });
        win.addEventListener("unload", function onWindowUnload(ev) {
          var _a2, _b2, _c2;
          if ((_a2 = this.window.arguments[0]) === null || _a2 === void 0 ? void 0 : _a2.loadLock.promise.isPending()) {
            return;
          }
          (_c2 = (_b2 = this.window.arguments[0]) === null || _b2 === void 0 ? void 0 : _b2.unloadLock) === null || _c2 === void 0 ? void 0 : _c2.resolve();
          this.window.removeEventListener("unload", onWindowUnload, false);
        });
        if (win.document.readyState === "complete") {
          (_c = (_b = win.arguments[0]) === null || _b === void 0 ? void 0 : _b.loadLock) === null || _c === void 0 ? void 0 : _c.resolve();
        }
        return win;
      }
      function replaceElement(elementProps, uiTool) {
        var _a, _b, _c, _d, _e, _f, _g;
        let checkChildren = true;
        if (elementProps.tag === "select" && uiTool.isZotero7()) {
          checkChildren = false;
          const customSelectProps = {
            tag: "div",
            classList: ["dropdown"],
            listeners: [
              {
                type: "mouseleave",
                listener: (ev) => {
                  const select = ev.target.querySelector("select");
                  select === null || select === void 0 ? void 0 : select.blur();
                }
              }
            ],
            children: [
              Object.assign({}, elementProps, {
                tag: "select",
                listeners: [
                  {
                    type: "focus",
                    listener: (ev) => {
                      var _a2;
                      const select = ev.target;
                      const dropdown = (_a2 = select.parentElement) === null || _a2 === void 0 ? void 0 : _a2.querySelector(".dropdown-content");
                      dropdown && (dropdown.style.display = "block");
                      select.setAttribute("focus", "true");
                    }
                  },
                  {
                    type: "blur",
                    listener: (ev) => {
                      var _a2;
                      const select = ev.target;
                      const dropdown = (_a2 = select.parentElement) === null || _a2 === void 0 ? void 0 : _a2.querySelector(".dropdown-content");
                      dropdown && (dropdown.style.display = "none");
                      select.removeAttribute("focus");
                    }
                  }
                ]
              }),
              {
                tag: "div",
                classList: ["dropdown-content"],
                children: (_a = elementProps.children) === null || _a === void 0 ? void 0 : _a.map((option) => {
                  var _a2, _b2, _c2;
                  return {
                    tag: "p",
                    attributes: {
                      value: (_a2 = option.properties) === null || _a2 === void 0 ? void 0 : _a2.value
                    },
                    properties: {
                      innerHTML: ((_b2 = option.properties) === null || _b2 === void 0 ? void 0 : _b2.innerHTML) || ((_c2 = option.properties) === null || _c2 === void 0 ? void 0 : _c2.innerText)
                    },
                    classList: ["dropdown-item"],
                    listeners: [
                      {
                        type: "click",
                        listener: (ev) => {
                          var _a3;
                          const select = (_a3 = ev.target.parentElement) === null || _a3 === void 0 ? void 0 : _a3.previousElementSibling;
                          select && (select.value = ev.target.getAttribute("value") || "");
                          select === null || select === void 0 ? void 0 : select.blur();
                        }
                      }
                    ]
                  };
                })
              }
            ]
          };
          for (const key in elementProps) {
            delete elementProps[key];
          }
          Object.assign(elementProps, customSelectProps);
        } else if (elementProps.tag === "a") {
          const href = ((_b = elementProps === null || elementProps === void 0 ? void 0 : elementProps.properties) === null || _b === void 0 ? void 0 : _b.href) || "";
          (_c = elementProps.properties) !== null && _c !== void 0 ? _c : elementProps.properties = {};
          elementProps.properties.href = "javascript:void(0);";
          (_d = elementProps.attributes) !== null && _d !== void 0 ? _d : elementProps.attributes = {};
          elementProps.attributes["zotero-href"] = href;
          (_e = elementProps.listeners) !== null && _e !== void 0 ? _e : elementProps.listeners = [];
          elementProps.listeners.push({
            type: "click",
            listener: (ev) => {
              var _a2;
              const href2 = (_a2 = ev.target) === null || _a2 === void 0 ? void 0 : _a2.getAttribute("zotero-href");
              href2 && uiTool.getGlobal("Zotero").launchURL(href2);
            }
          });
          (_f = elementProps.classList) !== null && _f !== void 0 ? _f : elementProps.classList = [];
          elementProps.classList.push("zotero-text-link");
        }
        if (checkChildren) {
          (_g = elementProps.children) === null || _g === void 0 ? void 0 : _g.forEach((child) => replaceElement(child, uiTool));
        }
      }
      var style = `
.zotero-text-link {
  -moz-user-focus: normal;
  color: -moz-nativehyperlinktext;
  text-decoration: underline;
  border: 1px solid transparent;
  cursor: pointer;
}
.dropdown {
  position: relative;
  display: inline-block;
}
.dropdown-content {
  display: none;
  position: absolute;
  background-color: var(--material-toolbar);
  min-width: 160px;
  box-shadow: 0px 0px 5px 0px rgba(0, 0, 0, 0.5);
  border-radius: 5px;
  padding: 5px 0 5px 0;
  z-index: 999;
}
.dropdown-item {
  margin: 0px;
  padding: 5px 10px 5px 10px;
}
.dropdown-item:hover {
  background-color: var(--fill-quinary);
}
`;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/managers/readerInstance.js
  var require_readerInstance = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/managers/readerInstance.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.ReaderInstanceManager = void 0;
      var basic_1 = require_basic();
      var toolkitGlobal_1 = __importDefault(require_toolkitGlobal());
      var ReaderInstanceManager = class extends basic_1.ManagerTool {
        constructor(base) {
          super(base);
          this.cachedHookIds = [];
          this.initializeGlobal();
        }
        /**
         * Register a reader instance hook
         * @deprecated
         * @remarks
         * initialized: called when reader instance is ready
         * @param type hook type
         * @param id hook id
         * @param hook
         */
        register(type, id, hook) {
          const Zotero2 = this.getGlobal("Zotero");
          switch (type) {
            case "initialized":
              {
                this.globalCache.initializedHooks[id] = hook;
                Zotero2.Reader._readers.forEach(hook);
              }
              break;
            default:
              break;
          }
          this.cachedHookIds.push(id);
        }
        /**
         * Unregister hook by id
         * @param id
         */
        unregister(id) {
          delete this.globalCache.initializedHooks[id];
        }
        /**
         * Unregister all hooks
         */
        unregisterAll() {
          this.cachedHookIds.forEach((id) => this.unregister(id));
        }
        initializeGlobal() {
          this.globalCache = toolkitGlobal_1.default.getInstance().readerInstance;
          if (!this.globalCache._ready) {
            this.globalCache._ready = true;
            const Zotero2 = this.getGlobal("Zotero");
            const _this = this;
            Zotero2.Reader._readers = new (this.getGlobal("Proxy"))(Zotero2.Reader._readers, {
              set(target, p, newValue, receiver) {
                target[p] = newValue;
                if (!isNaN(Number(p))) {
                  Object.values(_this.globalCache.initializedHooks).forEach((hook) => {
                    try {
                      hook(newValue);
                    } catch (e) {
                      _this.log(e);
                    }
                  });
                }
                return true;
              }
            });
          }
        }
      };
      exports.ReaderInstanceManager = ReaderInstanceManager;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/managers/itemBox.js
  var require_itemBox = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/managers/itemBox.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.ItemBoxManager = void 0;
      var basic_1 = require_basic();
      var fieldHook_1 = require_fieldHook();
      var patch_1 = require_patch2();
      var toolkitGlobal_1 = __importDefault(require_toolkitGlobal());
      var ItemBoxManager = class extends basic_1.ManagerTool {
        constructor(base) {
          super(base);
          this.initializationLock = this.getGlobal("Zotero").Promise.defer();
          this.localCache = [];
          this.fieldHooks = new fieldHook_1.FieldHookManager();
          this.patcherManager = new patch_1.PatcherManager();
          this.initializeGlobal();
        }
        /**
         * Register a custom row
         * @param field Field name. Used in `getField` and `setField`.
         * @param displayName The row header display text.
         * @param getFieldHook Called when loading row content.
         * If you registered the getField hook somewhere else (in ItemBox or FieldHooks), leave it undefined.
         * @param options
         * @param options.editable If the row is editable.
         * To edit a row, either the `options.setFieldHook` or a custom hook for `setField` created by FieldHookManager is required.
         * @param options.setFieldHook The `setField` hook.
         * @param options.index Target index. By default it's placed at the end of rows.
         * @param options.multiline If the row content is multiline.
         * @param options.collapsible If the row content is collapsible (like abstract field).
         */
        async register(field, displayName, getFieldHook, options = {}) {
          this.fieldHooks.register("isFieldOfBase", field, () => false);
          if (getFieldHook) {
            this.fieldHooks.register("getField", field, getFieldHook);
          }
          if (options.editable && options.setFieldHook) {
            this.fieldHooks.register("setField", field, options.setFieldHook);
          }
          this.globalCache.fieldOptions[field] = {
            field,
            displayName,
            editable: options.editable || false,
            index: options.index || -1,
            multiline: options.multiline || false,
            collapsible: options.collapsible || false
          };
          this.localCache.push(field);
          await this.initializationLock.promise;
          this.refresh();
        }
        /**
         * Unregister a row of specific field.
         * @param field
         * @param options Skip unregister of certain hooks.
         * This is useful when the hook is not initialized by this instance
         * @param options.skipRefresh Skip refresh after unregister.
         */
        unregister(field, options = {}) {
          delete this.globalCache.fieldOptions[field];
          if (!options.skipIsFieldOfBase) {
            this.fieldHooks.unregister("isFieldOfBase", field);
          }
          if (!options.skipGetField) {
            this.fieldHooks.unregister("getField", field);
          }
          if (!options.skipSetField) {
            this.fieldHooks.unregister("setField", field);
          }
          const idx = this.localCache.indexOf(field);
          if (idx > -1) {
            this.localCache.splice(idx, 1);
          }
          if (!options.skipRefresh) {
            this.refresh();
          }
        }
        unregisterAll() {
          [...this.localCache].forEach((field) => this.unregister(field, {
            skipGetField: true,
            skipSetField: true,
            skipIsFieldOfBase: true,
            skipRefresh: true
          }));
          this.fieldHooks.unregisterAll();
          this.refresh();
        }
        /**
         * Refresh all item boxes.
         */
        refresh() {
          try {
            Array.from(this.getGlobal("document").querySelectorAll(this.isZotero7() ? "item-box" : "zoteroitembox")).forEach((elem) => elem.refresh());
          } catch (e) {
            this.log(e);
          }
        }
        async initializeGlobal() {
          const Zotero2 = this.getGlobal("Zotero");
          await Zotero2.uiReadyPromise;
          const window2 = this.getGlobal("window");
          this.globalCache = toolkitGlobal_1.default.getInstance().itemBox;
          const globalCache = this.globalCache;
          const inZotero7 = this.isZotero7();
          if (!globalCache._ready) {
            globalCache._ready = true;
            let itemBoxInstance;
            if (inZotero7) {
              itemBoxInstance = new (this.getGlobal("customElements").get("item-box"))();
            } else {
              itemBoxInstance = window2.document.querySelector("#zotero-editpane-item-box");
              const wait = 5e3;
              let t = 0;
              while (!itemBoxInstance && t < wait) {
                itemBoxInstance = window2.document.querySelector("#zotero-editpane-item-box");
                await Zotero2.Promise.delay(10);
                t += 10;
              }
              if (!itemBoxInstance) {
                globalCache._ready = false;
                this.log("ItemBox initialization failed");
                return;
              }
            }
            this.patcherManager.register(itemBoxInstance.__proto__, "refresh", (original) => function() {
              const originalThis = this;
              original.apply(originalThis, arguments);
              for (const extraField of Object.values(globalCache.fieldOptions)) {
                const fieldHeader = document.createElement(inZotero7 ? "th" : "label");
                fieldHeader.setAttribute("fieldname", extraField.field);
                const prefKey = `extensions.zotero.pluginToolkit.fieldCollapsed.${extraField.field}`;
                const collapsed = extraField.multiline && extraField.collapsible && Zotero2.Prefs.get(prefKey, true);
                let headerContent = extraField.displayName;
                if (collapsed) {
                  headerContent = `(...)${headerContent}`;
                }
                if (inZotero7) {
                  let label = document.createElement("label");
                  label.className = "key";
                  label.textContent = headerContent;
                  fieldHeader.appendChild(label);
                } else {
                  fieldHeader.setAttribute("value", headerContent);
                }
                const _clickable = originalThis.clickable;
                originalThis.clickable = extraField.editable;
                const fieldValue = originalThis.createValueElement(originalThis.item.getField(extraField.field), extraField.field, 1099);
                originalThis.clickable = _clickable;
                if (extraField.multiline && !Zotero2.Prefs.get(prefKey, true)) {
                  fieldValue.classList.add("multiline");
                } else if (!inZotero7) {
                  fieldValue.setAttribute("crop", "end");
                  fieldValue.setAttribute("value", fieldValue.innerHTML);
                  fieldValue.innerHTML = "";
                }
                if (extraField.collapsible) {
                  fieldHeader.addEventListener("click", function(ev) {
                    Zotero2.Prefs.set(prefKey, !(Zotero2.Prefs.get(prefKey, true) || false), true);
                    originalThis.refresh();
                  });
                }
                fieldHeader.addEventListener("click", inZotero7 ? function(ev) {
                  var _a;
                  const inputField = (_a = ev.currentTarget.nextElementSibling) === null || _a === void 0 ? void 0 : _a.querySelector("input, textarea");
                  if (inputField) {
                    inputField.blur();
                  }
                } : function(ev) {
                  var _a;
                  const inputField = (_a = ev.currentTarget.nextElementSibling) === null || _a === void 0 ? void 0 : _a.inputField;
                  if (inputField) {
                    inputField.blur();
                  }
                });
                const table = inZotero7 ? originalThis._infoTable : originalThis._dynamicFields;
                let fieldIndex = extraField.index;
                if (fieldIndex === 0) {
                  fieldIndex = 1;
                }
                if (fieldIndex && fieldIndex >= 0 && fieldIndex < table.children.length) {
                  originalThis._beforeRow = table.children[fieldIndex];
                  originalThis.addDynamicRow(fieldHeader, fieldValue, true);
                } else {
                  originalThis.addDynamicRow(fieldHeader, fieldValue);
                }
              }
            });
          }
          this.initializationLock.resolve();
        }
      };
      exports.ItemBoxManager = ItemBoxManager;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/helpers/largePref.js
  var require_largePref = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/helpers/largePref.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.LargePrefHelper = void 0;
      var basic_1 = require_basic();
      var LargePrefHelper = class extends basic_1.BasicTool {
        /**
         *
         * @param keyPref The preference name for storing the keys of the data.
         * @param valuePrefPrefix The preference name prefix for storing the values of the data.
         * @param hooks Hooks for parsing the values of the data.
         * - `afterGetValue`: A function that takes the value of the data as input and returns the parsed value.
         * - `beforeSetValue`: A function that takes the key and value of the data as input and returns the parsed key and value.
         * If `hooks` is `"default"`, no parsing will be done.
         * If `hooks` is `"parser"`, the values will be parsed as JSON.
         * If `hooks` is an object, the values will be parsed by the hooks.
         */
        constructor(keyPref, valuePrefPrefix, hooks = "default") {
          super();
          this.keyPref = keyPref;
          this.valuePrefPrefix = valuePrefPrefix;
          if (hooks === "default") {
            this.hooks = defaultHooks;
          } else if (hooks === "parser") {
            this.hooks = parserHooks;
          } else {
            this.hooks = Object.assign(Object.assign({}, defaultHooks), hooks);
          }
          this.innerObj = {};
        }
        /**
         * Get the object that stores the data.
         * @returns The object that stores the data.
         */
        asObject() {
          return this.constructTempObj();
        }
        /**
         * Get the Map that stores the data.
         * @returns The Map that stores the data.
         */
        asMapLike() {
          const mapLike = {
            get: (key) => this.getValue(key),
            set: (key, value) => {
              this.setValue(key, value);
              return mapLike;
            },
            has: (key) => this.hasKey(key),
            delete: (key) => this.deleteKey(key),
            clear: () => {
              for (const key of this.getKeys()) {
                this.deleteKey(key);
              }
            },
            forEach: (callback) => {
              return this.constructTempMap().forEach(callback);
            },
            get size() {
              return this._this.getKeys().length;
            },
            entries: () => {
              return this.constructTempMap().values();
            },
            keys: () => {
              const keys = this.getKeys();
              return keys[Symbol.iterator]();
            },
            values: () => {
              return this.constructTempMap().values();
            },
            [Symbol.iterator]: () => {
              return this.constructTempMap()[Symbol.iterator]();
            },
            [Symbol.toStringTag]: "MapLike",
            _this: this
          };
          return mapLike;
        }
        /**
         * Get the keys of the data.
         * @returns The keys of the data.
         */
        getKeys() {
          const rawKeys = Zotero.Prefs.get(this.keyPref, true);
          const keys = rawKeys ? JSON.parse(rawKeys) : [];
          for (const key of keys) {
            const value = "placeholder";
            this.innerObj[key] = value;
          }
          return keys;
        }
        /**
         * Set the keys of the data.
         * @param keys The keys of the data.
         */
        setKeys(keys) {
          keys = [...new Set(keys.filter((key) => key))];
          Zotero.Prefs.set(this.keyPref, JSON.stringify(keys), true);
          for (const key of keys) {
            const value = "placeholder";
            this.innerObj[key] = value;
          }
        }
        /**
         * Get the value of a key.
         * @param key The key of the data.
         * @returns The value of the key.
         */
        getValue(key) {
          const value = Zotero.Prefs.get(`${this.valuePrefPrefix}${key}`, true);
          if (typeof value === "undefined") {
            return;
          }
          let { value: newValue } = this.hooks.afterGetValue({ value });
          this.innerObj[key] = newValue;
          return newValue;
        }
        /**
         * Set the value of a key.
         * @param key The key of the data.
         * @param value The value of the key.
         */
        setValue(key, value) {
          let { key: newKey, value: newValue } = this.hooks.beforeSetValue({
            key,
            value
          });
          this.setKey(newKey);
          Zotero.Prefs.set(`${this.valuePrefPrefix}${newKey}`, newValue, true);
          this.innerObj[newKey] = newValue;
        }
        /**
         * Check if a key exists.
         * @param key The key of the data.
         * @returns Whether the key exists.
         */
        hasKey(key) {
          return this.getKeys().includes(key);
        }
        /**
         * Add a key.
         * @param key The key of the data.
         */
        setKey(key) {
          const keys = this.getKeys();
          if (!keys.includes(key)) {
            keys.push(key);
            this.setKeys(keys);
          }
        }
        /**
         * Delete a key.
         * @param key The key of the data.
         */
        deleteKey(key) {
          const keys = this.getKeys();
          const index = keys.indexOf(key);
          if (index > -1) {
            keys.splice(index, 1);
            delete this.innerObj[key];
            this.setKeys(keys);
          }
          Zotero.Prefs.clear(`${this.valuePrefPrefix}${key}`, true);
          return true;
        }
        constructTempObj() {
          return new Proxy(this.innerObj, {
            get: (target, prop, receiver) => {
              this.getKeys();
              if (typeof prop === "string" && prop in target) {
                this.getValue(prop);
              }
              return Reflect.get(target, prop, receiver);
            },
            set: (target, p, newValue, receiver) => {
              if (typeof p === "string") {
                if (newValue === void 0) {
                  this.deleteKey(p);
                  return true;
                }
                this.setValue(p, newValue);
                return true;
              }
              return Reflect.set(target, p, newValue, receiver);
            },
            has: (target, p) => {
              this.getKeys();
              return Reflect.has(target, p);
            },
            deleteProperty: (target, p) => {
              if (typeof p === "string") {
                this.deleteKey(p);
                return true;
              }
              return Reflect.deleteProperty(target, p);
            }
          });
        }
        constructTempMap() {
          const map = /* @__PURE__ */ new Map();
          for (const key of this.getKeys()) {
            map.set(key, this.getValue(key));
          }
          return map;
        }
      };
      exports.LargePrefHelper = LargePrefHelper;
      var defaultHooks = {
        afterGetValue: ({ value }) => ({ value }),
        beforeSetValue: ({ key, value }) => ({ key, value })
      };
      var parserHooks = {
        afterGetValue: ({ value }) => {
          try {
            value = JSON.parse(value);
          } catch (e) {
            return { value };
          }
          return { value };
        },
        beforeSetValue: ({ key, value }) => {
          value = JSON.stringify(value);
          return { key, value };
        }
      };
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/managers/keyboard.js
  var require_keyboard = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/managers/keyboard.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.KeyModifier = exports.KeyboardManager = void 0;
      var basic_1 = require_basic();
      var wait_1 = require_wait();
      var KeyboardManager = class extends basic_1.ManagerTool {
        constructor(base) {
          super(base);
          this._keyboardCallbacks = /* @__PURE__ */ new Set();
          this.initKeyboardListener = this._initKeyboardListener.bind(this);
          this.unInitKeyboardListener = this._unInitKeyboardListener.bind(this);
          this.triggerKeydown = (e) => {
            if (!this._cachedKey) {
              this._cachedKey = new KeyModifier(e);
            } else {
              this._cachedKey.merge(new KeyModifier(e), { allowOverwrite: false });
            }
            this.dispatchCallback(e, {
              type: "keydown"
            });
          };
          this.triggerKeyup = async (e) => {
            if (!this._cachedKey) {
              return;
            }
            const currentShortcut = new KeyModifier(this._cachedKey);
            this._cachedKey = void 0;
            this.dispatchCallback(e, {
              keyboard: currentShortcut,
              type: "keyup"
            });
          };
          this.id = Zotero.Utilities.randomString();
          this._ensureAutoUnregisterAll();
          this.addListenerCallback("onMainWindowLoad", this.initKeyboardListener);
          this.addListenerCallback("onMainWindowUnload", this.unInitKeyboardListener);
          this.initReaderKeyboardListener();
          for (const win of Zotero.getMainWindows()) {
            this.initKeyboardListener(win);
          }
        }
        /**
         * Register a keyboard event listener.
         * @param callback The callback function.
         */
        register(callback) {
          this._keyboardCallbacks.add(callback);
        }
        /**
         * Unregister a keyboard event listener.
         * @param callback The callback function.
         */
        unregister(callback) {
          this._keyboardCallbacks.delete(callback);
        }
        /**
         * Unregister all keyboard event listeners.
         */
        unregisterAll() {
          this._keyboardCallbacks.clear();
          this.removeListenerCallback("onMainWindowLoad", this.initKeyboardListener);
          this.removeListenerCallback("onMainWindowUnload", this.unInitKeyboardListener);
          for (const win of Zotero.getMainWindows()) {
            this.unInitKeyboardListener(win);
          }
        }
        initReaderKeyboardListener() {
          Zotero.Reader.registerEventListener("renderToolbar", (event) => this.addReaderKeyboardCallback(event), this._basicOptions.api.pluginID);
          Zotero.Reader._readers.forEach((reader) => this.addReaderKeyboardCallback({ reader }));
        }
        addReaderKeyboardCallback(event) {
          const reader = event.reader;
          let initializedKey = `_ztoolkitKeyboard${this.id}Initialized`;
          if (reader._iframeWindow[initializedKey]) {
            return;
          }
          this._initKeyboardListener(reader._iframeWindow);
          (0, wait_1.waitUntil)(() => {
            var _a, _b;
            return !Components.utils.isDeadWrapper(reader._internalReader) && ((_b = (_a = reader._internalReader) === null || _a === void 0 ? void 0 : _a._primaryView) === null || _b === void 0 ? void 0 : _b._iframeWindow);
          }, () => {
            var _a;
            return this._initKeyboardListener((_a = reader._internalReader._primaryView) === null || _a === void 0 ? void 0 : _a._iframeWindow);
          });
          reader._iframeWindow[initializedKey] = true;
        }
        _initKeyboardListener(win) {
          if (!win) {
            return;
          }
          win.addEventListener("keydown", this.triggerKeydown);
          win.addEventListener("keyup", this.triggerKeyup);
        }
        _unInitKeyboardListener(win) {
          if (!win) {
            return;
          }
          win.removeEventListener("keydown", this.triggerKeydown);
          win.removeEventListener("keyup", this.triggerKeyup);
        }
        dispatchCallback(...args) {
          this._keyboardCallbacks.forEach((cbk) => cbk(...args));
        }
      };
      exports.KeyboardManager = KeyboardManager;
      var KeyModifier = class {
        constructor(raw, options) {
          this.accel = false;
          this.shift = false;
          this.control = false;
          this.meta = false;
          this.alt = false;
          this.key = "";
          this.useAccel = false;
          this.useAccel = (options === null || options === void 0 ? void 0 : options.useAccel) || false;
          if (typeof raw === "undefined") {
            return;
          } else if (typeof raw === "string") {
            raw = raw || "";
            raw = this.unLocalized(raw);
            this.accel = raw.includes("accel");
            this.shift = raw.includes("shift");
            this.control = raw.includes("control");
            this.meta = raw.includes("meta");
            this.alt = raw.includes("alt");
            this.key = raw.replace(/(accel|shift|control|meta|alt| |,|-)/g, "").toLocaleLowerCase();
          } else if (raw instanceof KeyModifier) {
            this.merge(raw, { allowOverwrite: true });
          } else {
            if (options === null || options === void 0 ? void 0 : options.useAccel) {
              if (Zotero.isMac) {
                this.accel = raw.metaKey;
              } else {
                this.accel = raw.ctrlKey;
              }
            }
            this.shift = raw.shiftKey;
            this.control = raw.ctrlKey;
            this.meta = raw.metaKey;
            this.alt = raw.altKey;
            if (!["Shift", "Meta", "Ctrl", "Alt", "Control"].includes(raw.key)) {
              this.key = raw.key;
            }
          }
        }
        /**
         * Merge another KeyModifier into this one.
         * @param newMod the new KeyModifier
         * @param options
         * @returns
         */
        merge(newMod, options) {
          const allowOverwrite = (options === null || options === void 0 ? void 0 : options.allowOverwrite) || false;
          this.mergeAttribute("accel", newMod.accel, allowOverwrite);
          this.mergeAttribute("shift", newMod.shift, allowOverwrite);
          this.mergeAttribute("control", newMod.control, allowOverwrite);
          this.mergeAttribute("meta", newMod.meta, allowOverwrite);
          this.mergeAttribute("alt", newMod.alt, allowOverwrite);
          this.mergeAttribute("key", newMod.key, allowOverwrite);
          return this;
        }
        /**
         * Check if the current KeyModifier equals to another KeyModifier.
         * @param newMod the new KeyModifier
         * @returns true if equals
         */
        equals(newMod) {
          if (typeof newMod === "string") {
            newMod = new KeyModifier(newMod);
          }
          if (this.shift !== newMod.shift || this.alt !== newMod.alt || this.key.toLowerCase() !== newMod.key.toLowerCase()) {
            return false;
          }
          if (this.accel || newMod.accel) {
            if (Zotero.isMac) {
              if ((this.accel || this.meta) !== (newMod.accel || newMod.meta) || this.control !== newMod.control) {
                return false;
              }
            } else {
              if ((this.accel || this.control) !== (newMod.accel || newMod.control) || this.meta !== newMod.meta) {
                return false;
              }
            }
          } else {
            if (this.control !== newMod.control || this.meta !== newMod.meta) {
              return false;
            }
          }
          return true;
        }
        /**
         * Get the raw string representation of the KeyModifier.
         */
        getRaw() {
          const enabled = [];
          this.accel && enabled.push("accel");
          this.shift && enabled.push("shift");
          this.control && enabled.push("control");
          this.meta && enabled.push("meta");
          this.alt && enabled.push("alt");
          this.key && enabled.push(this.key);
          return enabled.join(",");
        }
        /**
         * Get the localized string representation of the KeyModifier.
         */
        getLocalized() {
          const raw = this.getRaw();
          if (Zotero.isMac) {
            return raw.replaceAll("control", "\u2303").replaceAll("alt", "\u2325").replaceAll("shift", "\u21E7").replaceAll("meta", "\u2318");
          } else {
            return raw.replaceAll("control", "Ctrl").replaceAll("alt", "Alt").replaceAll("shift", "Shift").replaceAll("meta", "Win");
          }
        }
        /**
         * Get the un-localized string representation of the KeyModifier.
         */
        unLocalized(raw) {
          if (Zotero.isMac) {
            return raw.replaceAll("\u2303", "control").replaceAll("\u2325", "alt").replaceAll("\u21E7", "shift").replaceAll("\u2318", "meta");
          } else {
            return raw.replaceAll("Ctrl", "control").replaceAll("Alt", "alt").replaceAll("Shift", "shift").replaceAll("Win", "meta");
          }
        }
        mergeAttribute(attribute, value, allowOverwrite) {
          if (allowOverwrite || !this[attribute]) {
            this[attribute] = value;
          }
        }
      };
      exports.KeyModifier = KeyModifier;
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/helpers/guide.js
  var require_guide = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/helpers/guide.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.GuideHelper = void 0;
      var basic_1 = require_basic();
      var GuideHelper = class extends basic_1.BasicTool {
        constructor() {
          super();
          this._steps = [];
        }
        addStep(step) {
          this._steps.push(step);
          return this;
        }
        addSteps(steps) {
          this._steps.push(...steps);
          return this;
        }
        async show(doc) {
          if (!(doc === null || doc === void 0 ? void 0 : doc.ownerGlobal)) {
            throw new Error("Document is required.");
          }
          const guide = new Guide(doc.ownerGlobal);
          await guide.show(this._steps);
          const promise = new Promise((resolve) => {
            guide._panel.addEventListener("guide-finished", () => resolve(guide));
          });
          await promise;
          return guide;
        }
        async highlight(doc, step) {
          if (!(doc === null || doc === void 0 ? void 0 : doc.ownerGlobal)) {
            throw new Error("Document is required.");
          }
          const guide = new Guide(doc.ownerGlobal);
          await guide.show([step]);
          const promise = new Promise((resolve) => {
            guide._panel.addEventListener("guide-finished", () => resolve(guide));
          });
          await promise;
          return guide;
        }
      };
      exports.GuideHelper = GuideHelper;
      var Guide = class {
        get content() {
          return this._window.MozXULElement.parseXULToFragment(`
      <panel id="${this._id}" class="guide-panel" type="arrow" align="top" noautohide="true">
          <html:div class="guide-panel-content">
              <html:div class="guide-panel-header"></html:div>
              <html:div class="guide-panel-body"></html:div>
              <html:div class="guide-panel-footer">
                  <html:div class="guide-panel-progress"></html:div>
                  <html:div class="guide-panel-buttons">
                      <button id="prev-button" class="guide-panel-button" hidden="true"></button>
                      <button id="next-button" class="guide-panel-button" hidden="true"></button>
                      <button id="close-button" class="guide-panel-button" hidden="true"></button>
                  </html:div>
              </html:div>
          </html:div>
          <html:style>
              .guide-panel {
                  background-color: var(--material-menu);
                  color: var(--fill-primary);
              }
              .guide-panel-content {
                  display: flex;
                  flex-direction: column;
                  padding: 0;
              }
              .guide-panel-header {
                  font-size: 1.2em;
                  font-weight: bold;
                  margin-bottom: 10px;
              }
              .guide-panel-header:empty {
                display: none;
              }
              .guide-panel-body {
                  align-items: center;
                  display: flex;
                  flex-direction: column;
                  white-space: pre-wrap;
              }
              .guide-panel-body:empty {
                display: none;
              }
              .guide-panel-footer {
                  display: flex;
                  flex-direction: row;
                  align-items: center;
                  justify-content: space-between;
                  margin-top: 10px;
              }
              .guide-panel-progress {
                  font-size: 0.8em;
              }
              .guide-panel-buttons {
                  display: flex;
                  flex-direction: row;
                  flex-grow: 1;
                  justify-content: flex-end;
              }
          </html:style>
      </panel>
  `);
        }
        get currentStep() {
          if (!this._steps)
            return void 0;
          return this._steps[this._currentIndex];
        }
        get currentTarget() {
          const step = this.currentStep;
          if (!(step === null || step === void 0 ? void 0 : step.element))
            return void 0;
          let elem;
          if (typeof step.element === "function") {
            elem = step.element();
          } else if (typeof step.element === "string") {
            elem = document.querySelector(step.element);
          } else if (!step.element) {
            elem = document.documentElement;
          } else {
            elem = step.element;
          }
          return elem;
        }
        get hasNext() {
          return this._steps && this._currentIndex < this._steps.length - 1;
        }
        get hasPrevious() {
          return this._steps && this._currentIndex > 0;
        }
        get hookProps() {
          return {
            config: this.currentStep,
            state: {
              step: this._currentIndex,
              steps: this._steps,
              controller: this
            }
          };
        }
        get panel() {
          return this._panel;
        }
        constructor(win) {
          this._id = `guide-${Zotero.Utilities.randomString()}`;
          this._cachedMasks = [];
          this._centerPanel = () => {
            const win2 = this._window;
            this._panel.moveTo(win2.screenX + win2.innerWidth / 2 - this._panel.clientWidth / 2, win2.screenY + win2.innerHeight / 2 - this._panel.clientHeight / 2);
          };
          this._window = win;
          this._noClose = false;
          this._closed = false;
          this._autoNext = true;
          this._currentIndex = 0;
          const doc = win.document;
          let content = this.content;
          if (content) {
            doc.documentElement.append(doc.importNode(content, true));
          }
          this._panel = doc.querySelector(`#${this._id}`);
          this._header = this._panel.querySelector(".guide-panel-header");
          this._body = this._panel.querySelector(".guide-panel-body");
          this._footer = this._panel.querySelector(".guide-panel-footer");
          this._progress = this._panel.querySelector(".guide-panel-progress");
          this._closeButton = this._panel.querySelector("#close-button");
          this._prevButton = this._panel.querySelector("#prev-button");
          this._nextButton = this._panel.querySelector("#next-button");
          this._closeButton.addEventListener("click", async () => {
            var _a;
            if ((_a = this.currentStep) === null || _a === void 0 ? void 0 : _a.onCloseClick) {
              await this.currentStep.onCloseClick(this.hookProps);
            }
            this.abort();
          });
          this._prevButton.addEventListener("click", async () => {
            var _a;
            if ((_a = this.currentStep) === null || _a === void 0 ? void 0 : _a.onPrevClick) {
              await this.currentStep.onPrevClick(this.hookProps);
            }
            this.movePrevious();
          });
          this._nextButton.addEventListener("click", async () => {
            var _a;
            if ((_a = this.currentStep) === null || _a === void 0 ? void 0 : _a.onNextClick) {
              await this.currentStep.onNextClick(this.hookProps);
            }
            this.moveNext();
          });
          this._panel.addEventListener("popupshown", this._handleShown.bind(this));
          this._panel.addEventListener("popuphidden", this._handleHidden.bind(this));
          this._window.addEventListener("resize", this._centerPanel);
        }
        async show(steps) {
          if (steps) {
            this._steps = steps;
            this._currentIndex = 0;
          }
          let index = this._currentIndex;
          this._noClose = false;
          this._closed = false;
          this._autoNext = true;
          const step = this.currentStep;
          if (!step)
            return;
          const elem = this.currentTarget;
          if (step.onBeforeRender) {
            await step.onBeforeRender(this.hookProps);
            if (index !== this._currentIndex) {
              await this.show();
              return;
            }
          }
          if (step.onMask) {
            step.onMask({ mask: (_e) => this._createMask(_e) });
          } else {
            this._createMask(elem);
          }
          let x, y = 0;
          let position = step.position || "after_start";
          if (position === "center") {
            position = "overlap";
            x = window.innerWidth / 2;
            y = window.innerHeight / 2;
          }
          this._panel.openPopup(elem, step.position || "after_start", x, y, false, false);
        }
        hide() {
          this._panel.hidePopup();
        }
        abort() {
          this._closed = true;
          this.hide();
          this._steps = void 0;
        }
        moveTo(stepIndex) {
          if (!this._steps) {
            this.hide();
            return;
          }
          if (stepIndex < 0)
            stepIndex = 0;
          if (!this._steps[stepIndex]) {
            this._currentIndex = this._steps.length;
            this.hide();
            return;
          }
          this._autoNext = false;
          this._noClose = true;
          this.hide();
          this._noClose = false;
          this._autoNext = true;
          this._currentIndex = stepIndex;
          this.show();
        }
        moveNext() {
          this.moveTo(this._currentIndex + 1);
        }
        movePrevious() {
          this.moveTo(this._currentIndex - 1);
        }
        _handleShown() {
          if (!this._steps)
            return;
          const step = this.currentStep;
          if (!step)
            return;
          this._header.innerHTML = step.title || "";
          this._body.innerHTML = step.description || "";
          this._panel.querySelectorAll(".guide-panel-button").forEach((elem) => {
            elem.hidden = true;
            elem.disabled = false;
          });
          let showButtons = step.showButtons;
          if (!showButtons) {
            showButtons = [];
            if (this.hasPrevious) {
              showButtons.push("prev");
            }
            if (this.hasNext) {
              showButtons.push("next");
            } else {
              showButtons.push("close");
            }
          }
          if (showButtons === null || showButtons === void 0 ? void 0 : showButtons.length) {
            showButtons.forEach((btn) => {
              this._panel.querySelector(`#${btn}-button`).hidden = false;
            });
          }
          if (step.disableButtons) {
            step.disableButtons.forEach((btn) => {
              this._panel.querySelector(`#${btn}-button`).disabled = true;
            });
          }
          if (step.showProgress) {
            this._progress.hidden = false;
            this._progress.textContent = step.progressText || `${this._currentIndex + 1}/${this._steps.length}`;
          } else {
            this._progress.hidden = true;
          }
          this._closeButton.label = step.closeBtnText || "Done";
          this._nextButton.label = step.nextBtnText || "Next";
          this._prevButton.label = step.prevBtnText || "Previous";
          if (step.onRender) {
            step.onRender(this.hookProps);
          }
          if (step.position === "center") {
            this._centerPanel();
            this._window.setTimeout(this._centerPanel, 10);
          }
        }
        async _handleHidden() {
          this._removeMask();
          this._header.innerHTML = "";
          this._body.innerHTML = "";
          this._progress.textContent = "";
          if (!this._steps)
            return;
          const step = this.currentStep;
          if (step && step.onExit) {
            await step.onExit(this.hookProps);
          }
          if (!this._noClose && (this._closed || !this.hasNext)) {
            this._panel.dispatchEvent(new this._window.CustomEvent("guide-finished"));
            this._panel.remove();
            this._window.removeEventListener("resize", this._centerPanel);
            return;
          }
          if (this._autoNext) {
            this.moveNext();
          }
        }
        _createMask(targetElement) {
          const doc = (targetElement === null || targetElement === void 0 ? void 0 : targetElement.ownerDocument) || this._window.document;
          const NS = "http://www.w3.org/2000/svg";
          const svg = doc.createElementNS(NS, "svg");
          svg.id = "guide-panel-mask";
          svg.style.position = "fixed";
          svg.style.top = "0";
          svg.style.left = "0";
          svg.style.width = "100%";
          svg.style.height = "100%";
          svg.style.zIndex = "9999";
          const mask = doc.createElementNS(NS, "mask");
          mask.id = "mask";
          const fullRect = doc.createElementNS(NS, "rect");
          fullRect.setAttribute("x", "0");
          fullRect.setAttribute("y", "0");
          fullRect.setAttribute("width", "100%");
          fullRect.setAttribute("height", "100%");
          fullRect.setAttribute("fill", "white");
          mask.appendChild(fullRect);
          if (targetElement) {
            const rect = targetElement.getBoundingClientRect();
            const targetRect = doc.createElementNS(NS, "rect");
            targetRect.setAttribute("x", rect.left.toString());
            targetRect.setAttribute("y", rect.top.toString());
            targetRect.setAttribute("width", rect.width.toString());
            targetRect.setAttribute("height", rect.height.toString());
            targetRect.setAttribute("fill", "black");
            mask.appendChild(targetRect);
          }
          const maskedRect = doc.createElementNS(NS, "rect");
          maskedRect.setAttribute("x", "0");
          maskedRect.setAttribute("y", "0");
          maskedRect.setAttribute("width", "100%");
          maskedRect.setAttribute("height", "100%");
          maskedRect.setAttribute("mask", "url(#mask)");
          maskedRect.setAttribute("opacity", "0.7");
          svg.appendChild(mask);
          svg.appendChild(maskedRect);
          this._cachedMasks.push(new WeakRef(svg));
          doc.documentElement.appendChild(svg);
        }
        _removeMask() {
          this._cachedMasks.forEach((ref) => {
            const mask = ref.deref();
            if (mask) {
              mask.remove();
            }
          });
          this._cachedMasks = [];
        }
      };
    }
  });

  // node_modules/zotero-plugin-toolkit/dist/index.js
  var require_dist = __commonJS({
    "node_modules/zotero-plugin-toolkit/dist/index.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.ZoteroToolkit = void 0;
      var basic_1 = require_basic();
      var ui_1 = require_ui();
      var reader_1 = require_reader();
      var extraField_1 = require_extraField();
      var itemTree_1 = require_itemTree();
      var prompt_1 = require_prompt();
      var libraryTabPanel_1 = require_libraryTabPanel();
      var readerTabPanel_1 = require_readerTabPanel();
      var menu_1 = require_menu();
      var preferencePane_1 = require_preferencePane();
      var shortcut_1 = require_shortcut();
      var clipboard_1 = require_clipboard();
      var filePicker_1 = require_filePicker();
      var progressWindow_1 = require_progressWindow();
      var virtualizedTable_1 = require_virtualizedTable();
      var dialog_1 = require_dialog();
      var readerInstance_1 = require_readerInstance();
      var fieldHook_1 = require_fieldHook();
      var itemBox_1 = require_itemBox();
      var largePref_1 = require_largePref();
      var keyboard_1 = require_keyboard();
      var patch_1 = require_patch();
      var guide_1 = require_guide();
      var ZoteroToolkit2 = class extends basic_1.BasicTool {
        constructor() {
          super();
          this.UI = new ui_1.UITool(this);
          this.Reader = new reader_1.ReaderTool(this);
          this.ExtraField = new extraField_1.ExtraFieldTool(this);
          this.FieldHooks = new fieldHook_1.FieldHookManager(this);
          this.ItemTree = new itemTree_1.ItemTreeManager(this);
          this.ItemBox = new itemBox_1.ItemBoxManager(this);
          this.Keyboard = new keyboard_1.KeyboardManager(this);
          this.Prompt = new prompt_1.PromptManager(this);
          this.LibraryTabPanel = new libraryTabPanel_1.LibraryTabPanelManager(this);
          this.ReaderTabPanel = new readerTabPanel_1.ReaderTabPanelManager(this);
          this.ReaderInstance = new readerInstance_1.ReaderInstanceManager(this);
          this.Menu = new menu_1.MenuManager(this);
          this.PreferencePane = new preferencePane_1.PreferencePaneManager(this);
          this.Shortcut = new shortcut_1.ShortcutManager(this);
          this.Clipboard = (0, basic_1.makeHelperTool)(clipboard_1.ClipboardHelper, this);
          this.FilePicker = (0, basic_1.makeHelperTool)(filePicker_1.FilePickerHelper, this);
          this.Patch = (0, basic_1.makeHelperTool)(patch_1.PatchHelper, this);
          this.ProgressWindow = (0, basic_1.makeHelperTool)(progressWindow_1.ProgressWindowHelper, this);
          this.VirtualizedTable = (0, basic_1.makeHelperTool)(virtualizedTable_1.VirtualizedTableHelper, this);
          this.Dialog = (0, basic_1.makeHelperTool)(dialog_1.DialogHelper, this);
          this.LargePrefObject = (0, basic_1.makeHelperTool)(largePref_1.LargePrefHelper, this);
          this.Guide = (0, basic_1.makeHelperTool)(guide_1.GuideHelper, this);
        }
        /**
         * Unregister everything created by managers.
         */
        unregisterAll() {
          (0, basic_1.unregister)(this);
        }
      };
      exports.ZoteroToolkit = ZoteroToolkit2;
      exports.default = ZoteroToolkit2;
    }
  });

  // src/index.ts
  var import_basic = __toESM(require_basic());

  // package.json
  var config = {
    addonName: "Semantic Citation Assistant",
    addonID: "semantic-citation-assistant@polygon.org",
    addonRef: "semanticcitationassistant",
    addonInstance: "SemanticCitationAssistant",
    releasepage: "https://github.com/Vaikri-costume/semantic-citation-assistant/releases/latest/download/semantic-citation-assistant.xpi",
    updaterdf: "https://raw.githubusercontent.com/Vaikri-costume/semantic-citation-assistant/main/update.json"
  };

  // src/utils/locale.ts
  function initLocale() {
    const l10n = new (typeof Localization === "undefined" ? ztoolkit.getGlobal("Localization") : Localization)([`${config.addonRef}-addon.ftl`], true);
    addon.data.locale = {
      current: l10n
    };
  }
  function getString(...inputs) {
    if (inputs.length === 1) {
      return _getString(inputs[0]);
    } else if (inputs.length === 2) {
      if (typeof inputs[1] === "string") {
        return _getString(inputs[0], { branch: inputs[1] });
      } else {
        return _getString(inputs[0], inputs[1]);
      }
    } else {
      throw new Error("Invalid arguments");
    }
  }
  function _getString(localeString, options = {}) {
    const localStringWithPrefix = `${config.addonRef}-${localeString}`;
    if (!addon.data.locale?.current) {
      return localStringWithPrefix;
    }
    const { branch, args } = options;
    const pattern = addon.data.locale.current.formatMessagesSync([
      { id: localStringWithPrefix, args }
    ])[0];
    if (!pattern) {
      return localStringWithPrefix;
    }
    if (branch && pattern.attributes) {
      const attr = pattern.attributes.find((a) => a.name === branch);
      return attr ? attr.value : localStringWithPrefix;
    } else {
      return pattern.value || localStringWithPrefix;
    }
  }

  // src/modules/prefs.ts
  function registerPrefs() {
    const prefOptions = {
      pluginID: config.addonID,
      src: `chrome://${config.addonRef}/content/preferences.xhtml`,
      label: getString("prefs-label"),
      image: `chrome://${config.addonRef}/content/icons/favicon.png`
      // extraDTD: [`chrome://${config.addonRef}/locale/overlay.dtd`],
      // defaultXUL: true,
    };
    ztoolkit.PreferencePane.register(prefOptions);
  }
  function registerPrefsScripts(_window) {
    if (!addon.data.prefs) {
      addon.data.prefs = {
        window: _window
      };
    } else {
      addon.data.prefs.window = _window;
    }
    const doc = addon.data.prefs.window.document;
  }

  // src/modules/requests.ts
  var Requests = class {
    constructor() {
      /**
       * Record api response
       */
      this.cache = {};
      this.cacheKeys = [];
    }
    clearCache() {
      this.cache = {};
      this.cacheKeys = [];
    }
    async get(url, responseType = "json", headers = {}) {
      const k = JSON.stringify({ method: "GET", url, headers });
      if (this.cache[k]) {
        return this.cache[k];
      }
      let res = await Zotero.HTTP.request(
        "GET",
        url,
        {
          responseType,
          headers,
          credentials: "include",
          timeout: 1e4
        }
      );
      if (res.status == 200) {
        if (this.cacheKeys.length >= 200) {
          const oldest = this.cacheKeys.shift();
          if (oldest)
            delete this.cache[oldest];
        }
        this.cacheKeys.push(k);
        this.cache[k] = res.response;
        return res.response;
      } else {
        ztoolkit.log(`get ${url} error`, res);
        throw new Error(`GET request failed with status ${res.status}`);
      }
    }
    async post(url, body = {}, responseType = "json", headers = {}) {
      const k = JSON.stringify({ method: "POST", url, body, headers });
      if (this.cache[k]) {
        return this.cache[k];
      }
      const requestHeaders = Object.assign(
        { "Content-Type": "application/json" },
        headers
      );
      let res = await Zotero.HTTP.request(
        "POST",
        url,
        {
          responseType,
          headers: requestHeaders,
          body: JSON.stringify(body),
          credentials: "include",
          timeout: 1e4
        }
      );
      if (res.status == 200) {
        if (this.cacheKeys.length >= 200) {
          const oldest = this.cacheKeys.shift();
          if (oldest)
            delete this.cache[oldest];
        }
        this.cacheKeys.push(k);
        this.cache[k] = res.response;
        return res.response;
      } else {
        ztoolkit.log(`post ${url} error`, res);
        throw new Error(`POST request failed with status ${res.status}`);
      }
    }
  };

  // src/modules/api.ts
  var ApiClient = class {
    constructor() {
      this.requests = new Requests();
    }
    clearCache() {
      this.requests.clearCache();
    }
    /**
     * Helper to construct auth headers with custom Semantic Scholar API key
     */
    getHeaders() {
      const headers = {
        "User-Agent": "Semantic-Citation-Assistant/1.0"
      };
      try {
        const apiKey = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.apiKey`);
        if (apiKey && apiKey.trim().length > 0) {
          headers["x-api-key"] = apiKey.trim();
        }
      } catch (e) {
        Zotero.debug("[Semantic Citation] Error retrieving API Key pref: " + e);
      }
      return headers;
    }
    /**
     * Translates a DOI, arXiv ID, or title to Semantic Scholar Paper ID
     */
    async getPaperId(identifiers) {
      if (identifiers.doi) {
        let cleanDoi = identifiers.doi.trim();
        try {
          cleanDoi = decodeURIComponent(cleanDoi);
        } catch (e) {
        }
        cleanDoi = cleanDoi.replace(/^(https?:\/\/)?(dx\.)?doi\.org\//i, "");
        cleanDoi = cleanDoi.replace(/^doi:/i, "").trim();
        if (cleanDoi.length > 0) {
          return `DOI:${cleanDoi}`;
        }
      }
      if (identifiers.arxiv) {
        let cleanArxiv = identifiers.arxiv.trim();
        try {
          cleanArxiv = decodeURIComponent(cleanArxiv);
        } catch (e) {
        }
        cleanArxiv = cleanArxiv.replace(/^(https?:\/\/)?arxiv\.org\/(abs|pdf|html)\//i, "");
        cleanArxiv = cleanArxiv.replace(/^arxiv:/i, "").trim();
        cleanArxiv = cleanArxiv.replace(/v\d+$/i, "");
        if (cleanArxiv.length > 0) {
          return `ARXIV:${cleanArxiv}`;
        }
      }
      if (identifiers.title) {
        try {
          const searchUrl = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(identifiers.title)}&limit=1&fields=paperId`;
          const response = await this.requests.get(searchUrl, "json", this.getHeaders());
          if (response && response.data && response.data.length > 0) {
            return response.data[0].paperId;
          }
        } catch (e) {
          Zotero.debug("[Semantic Citation] Error searching paper ID by title: " + e);
        }
      }
      return null;
    }
    /**
     * Fetches detailed paper metadata
     */
    async getPaperMetadata(paperId) {
      try {
        const fields = "title,authors,abstract,year,venue,externalIds,citationCount,referenceCount";
        const url = `https://api.semanticscholar.org/graph/v1/paper/${paperId}?fields=${fields}`;
        const response = await this.requests.get(url, "json", this.getHeaders());
        if (!response)
          return null;
        return this.parsePaper(response);
      } catch (e) {
        Zotero.debug("[Semantic Citation] Error fetching paper metadata: " + e);
        return null;
      }
    }
    /**
     * Fetches papers cited by the given paper (References)
     */
    async getReferences(paperId, limit = 50) {
      try {
        const fields = "citedPaper.title,citedPaper.authors,citedPaper.abstract,citedPaper.year,citedPaper.venue,citedPaper.externalIds,citedPaper.citationCount,citedPaper.referenceCount";
        const url = `https://api.semanticscholar.org/graph/v1/paper/${paperId}/references?fields=${fields}&limit=${limit}`;
        const response = await this.requests.get(url, "json", this.getHeaders());
        if (!response || !response.data)
          return [];
        return response.data.map((item) => item.citedPaper ? this.parsePaper(item.citedPaper) : null).filter((p) => p !== null);
      } catch (e) {
        Zotero.debug("[Semantic Citation] Error fetching references: " + e);
        return [];
      }
    }
    /**
     * Fetches papers citing the given paper (Citations)
     */
    async getCitations(paperId, limit = 50) {
      try {
        const fields = "citingPaper.title,citingPaper.authors,citingPaper.abstract,citingPaper.year,citingPaper.venue,citingPaper.externalIds,citingPaper.citationCount,citingPaper.referenceCount,contexts,intents";
        const url = `https://api.semanticscholar.org/graph/v1/paper/${paperId}/citations?fields=${fields}&limit=${limit}`;
        const response = await this.requests.get(url, "json", this.getHeaders());
        if (!response || !response.data)
          return [];
        return response.data.map((item) => {
          if (!item.citingPaper)
            return null;
          const paper = this.parsePaper(item.citingPaper);
          if (item.contexts && item.contexts.length > 0) {
            const intentStr = item.intents && item.intents.length > 0 ? ` [${item.intents[0]}]` : "";
            paper.description = `"${item.contexts[0]}"${intentStr}`;
          }
          return paper;
        }).filter((p) => p !== null);
      } catch (e) {
        Zotero.debug("[Semantic Citation] Error fetching citations: " + e);
        return [];
      }
    }
    /**
     * Fetches similar recommended papers (Related)
     */
    async getRecommendations(paperId, limit = 20) {
      try {
        const fields = "title,authors,abstract,year,venue,externalIds,citationCount,referenceCount";
        const url = `https://api.semanticscholar.org/graph/v1/paper/${paperId}/recommendations?fields=${fields}&limit=${limit}`;
        const response = await this.requests.get(url, "json", this.getHeaders());
        if (!response || !response.data)
          return [];
        return response.data.map((item) => this.parsePaper(item)).filter((p) => p !== null);
      } catch (e) {
        Zotero.debug("[Semantic Citation] Error fetching recommendations: " + e);
        return [];
      }
    }
    /**
     * Parser mapper helper
     */
    parsePaper(raw) {
      if (!raw) {
        return { paperId: "", title: "Untitled Paper", authors: [] };
      }
      const authors = Array.isArray(raw.authors) ? raw.authors.map((a) => a.name || "") : [];
      const ext = raw.externalIds || {};
      let url = void 0;
      if (ext.DOI) {
        url = `https://doi.org/${ext.DOI}`;
      } else if (ext.ArXiv) {
        url = `https://arxiv.org/abs/${ext.ArXiv}`;
      }
      return {
        paperId: raw.paperId || "",
        title: raw.title || "Untitled Paper",
        year: typeof raw.year === "number" ? raw.year : void 0,
        authors,
        abstract: raw.abstract || "",
        venue: raw.venue || raw.journal?.name || "",
        doi: ext.DOI || void 0,
        arxiv: ext.ArXiv || void 0,
        url,
        citationCount: raw.citationCount || 0,
        referenceCount: raw.referenceCount || 0
      };
    }
  };

  // src/modules/library.ts
  var LibraryManager = class {
    constructor() {
      this.cache = /* @__PURE__ */ new Map();
    }
    clearCache() {
      this.cache.clear();
    }
    /**
     * Search Zotero library for an item matching DOI, arXiv, or title
     */
    async searchLibraryItem(identifiers) {
      const cacheKey = JSON.stringify(identifiers);
      if (this.cache.has(cacheKey)) {
        return this.cache.get(cacheKey) || null;
      }
      if (identifiers.doi) {
        const doi = identifiers.doi.trim().toLowerCase();
        const s = new Zotero.Search();
        s.addCondition("DOI", "is", doi);
        const ids = await s.search();
        const items = await this.filterRegularItems(ids);
        if (items.length > 0) {
          this.cache.set(cacheKey, items[0]);
          return items[0];
        }
      }
      if (identifiers.arxiv) {
        const arxiv = identifiers.arxiv.trim().toLowerCase();
        const s = new Zotero.Search();
        s.addCondition("url", "contains", arxiv);
        const ids = await s.search();
        let items = await this.filterRegularItems(ids);
        if (items.length > 0) {
          this.cache.set(cacheKey, items[0]);
          return items[0];
        }
        const sExtra = new Zotero.Search();
        sExtra.addCondition("extra", "contains", arxiv);
        const idsExtra = await sExtra.search();
        items = await this.filterRegularItems(idsExtra);
        if (items.length > 0) {
          this.cache.set(cacheKey, items[0]);
          return items[0];
        }
      }
      if (identifiers.title && identifiers.title.trim().length > 5) {
        const title = identifiers.title.trim().toLowerCase();
        const s = new Zotero.Search();
        s.addCondition("title", "is", title);
        const ids = await s.search();
        let items = await this.filterRegularItems(ids);
        if (items.length > 0) {
          this.cache.set(cacheKey, items[0]);
          return items[0];
        }
        const s2 = new Zotero.Search();
        s2.addCondition("title", "contains", title);
        const ids2 = await s2.search();
        items = await this.filterRegularItems(ids2);
        if (items.length > 0) {
          this.cache.set(cacheKey, items[0]);
          return items[0];
        }
      }
      this.cache.set(cacheKey, null);
      return null;
    }
    /**
     * Helper to filter regular library items
     */
    async filterRegularItems(ids) {
      if (!ids || ids.length === 0)
        return [];
      const items = await Zotero.Items.getAsync(ids);
      return items.filter((item) => {
        return item && item.isRegularItem();
      });
    }
    /**
     * Imports an item into Zotero via DOI/arXiv search translation
     */
    async createItemFromIdentifiers(identifiers, collections, libraryID) {
      const translate = new Zotero.Translate.Search();
      translate.setIdentifier(identifiers);
      const translators = await translate.getTranslators();
      if (!translators || translators.length === 0) {
        throw new Error("No translator found for identifiers: " + JSON.stringify(identifiers));
      }
      translate.setTranslator(translators[0]);
      if (collections && collections.length > 0) {
        const collection = await Zotero.Collections.getAsync(collections[0]);
        if (collection) {
          translate.setCollection(collection);
        }
      }
      const win = Zotero.getActiveWindow();
      const ZoteroPane = win && win.ZoteroPane;
      const finalLibraryID = typeof libraryID === "number" ? libraryID : ZoteroPane ? ZoteroPane.getSelectedLibraryID() : Zotero.Libraries.userLibraryID;
      const imported = [];
      translate.setHandler("itemDone", (translateObj, item) => {
        if (item) {
          imported.push(item);
        }
      });
      await translate.translate({
        libraryID: finalLibraryID,
        saveAttachments: true
      });
      if (imported.length > 0) {
        return imported[0];
      }
      return null;
    }
    /**
     * Connects two Zotero items bidirectionally inside a SQLite transaction
     */
    async linkBidirectionalRelations(itemA, itemB) {
      if (!itemA || !itemB)
        return;
      if (itemA.libraryID !== itemB.libraryID) {
        Zotero.debug("[Semantic Citation] Cannot link items across different libraries.");
        throw new Error("Cannot link items across different libraries.");
      }
      const uriA = Zotero.URI.getItemURI(itemA);
      const uriB = Zotero.URI.getItemURI(itemB);
      if (itemA.relatedItems.includes(uriB) && itemB.relatedItems.includes(uriA)) {
        return;
      }
      await Zotero.DB.executeTransaction(async () => {
        itemA.addRelatedItem(itemB);
        itemB.addRelatedItem(itemA);
        await itemA.save();
        await itemB.save();
      });
    }
    /**
     * Unlinks two Zotero items bidirectionally inside a SQLite transaction
     */
    async unlinkBidirectionalRelations(itemA, itemB) {
      if (!itemA || !itemB)
        return;
      if (itemA.libraryID !== itemB.libraryID) {
        return;
      }
      const uriA = Zotero.URI.getItemURI(itemA);
      const uriB = Zotero.URI.getItemURI(itemB);
      if (!itemA.relatedItems.includes(uriB) && !itemB.relatedItems.includes(uriA)) {
        return;
      }
      await Zotero.DB.executeTransaction(async () => {
        itemA.removeRelatedItem(itemB);
        itemB.removeRelatedItem(itemA);
        await itemA.save();
        await itemB.save();
      });
    }
    isRelated(itemA, itemB) {
      if (!itemA || !itemB)
        return false;
      const relations = itemA.relatedItems;
      return relations.includes(Zotero.URI.getItemURI(itemB));
    }
  };

  // src/modules/views.ts
  var Views = class {
    constructor() {
      // Tab-specific states Map to prevent shared singleton contamination
      this.tabStates = /* @__PURE__ */ new Map();
      // Loading lock Map to prevent API request spamming
      this.loadingStates = /* @__PURE__ */ new Map();
      this.activeGraphLoops = /* @__PURE__ */ new Map();
      this.citationListeners = /* @__PURE__ */ new Map();
      this.readerListenerId = null;
      this.api = new ApiClient();
      this.library = new LibraryManager();
      this.readerListenerId = Zotero.Reader.registerListener("close", (reader) => {
        this.stopGraphSimulation(reader);
        this.removeInTextCitationHooks(reader);
        if (reader.itemID) {
          this.tabStates.delete(reader.itemID);
          this.loadingStates.delete(reader.itemID);
        }
      });
    }
    /**
     * Called per window to inject CSS stylesheet into main document
     */
    onMainWindowLoad(win) {
      this.injectStyles(win.document);
    }
    injectStyles(doc) {
      if (doc.getElementById("semantic-citation-assistant-styles"))
        return;
      const styleEl = doc.createElementNS("http://www.w3.org/1999/xhtml", "style");
      styleEl.id = "semantic-citation-assistant-styles";
      styleEl.textContent = `
      .sca-container {
        display: flex;
        flex-direction: column;
        height: 100%;
        padding: 8px;
        overflow-y: auto;
        font-family: var(--font-family, sans-serif);
      }
      .sca-section-header {
        font-weight: bold;
        padding: 6px 0;
        margin-top: 10px;
        border-bottom: 1px solid var(--border-color, #ccc);
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .sca-paper-list {
        display: flex;
        flex-direction: column;
        margin-bottom: 10px;
      }
      .sca-paper-row {
        display: flex;
        align-items: center;
        padding: 4px;
        border-bottom: 1px dashed var(--border-color, #eee);
        font-size: 12px;
      }
      .sca-paper-row:hover {
        background-color: var(--background-hover, #f0f0f0);
      }
      .sca-paper-title {
        flex-grow: 1;
        cursor: pointer;
        padding-right: 6px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .sca-action-btn {
        cursor: pointer;
        font-weight: bold;
        font-size: 14px;
        width: 18px;
        height: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 3px;
        border: 1px solid #ccc;
        user-select: none;
      }
      .sca-action-btn:hover {
        background-color: #ddd;
      }
      .sca-tooltip {
        position: absolute;
        background-color: white;
        border: 1px solid #999;
        box-shadow: 2px 2px 8px rgba(0,0,0,0.25);
        padding: 8px;
        border-radius: 4px;
        font-size: 12px;
        max-width: 320px;
        z-index: 10000;
        pointer-events: none;
      }
      .sca-graph-container {
        width: 100%;
        height: 250px;
        border: 1px solid #ccc;
        background-color: #fafafa;
        margin-top: 8px;
      }
    `;
      doc.documentElement.appendChild(styleEl);
    }
    /**
     * Initializes sidebar panel
     */
    async onInit() {
      ztoolkit.ReaderTabPanel.register(
        getString("tabpanel-reader-tab-label"),
        (panel, deck, win, reader) => {
          if (!panel)
            return;
          if (panel.querySelector(".sca-container")) {
            return;
          }
          this.injectStyles(win.document);
          const container = win.document.createElementNS("http://www.w3.org/1999/xhtml", "div");
          container.className = "sca-container";
          container.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <h3 style="margin: 0;">Semantic Citation Assistant</h3>
            <button id="sca-refresh-btn" style="padding: 2px 6px;">Refresh</button>
          </div>
          
          <div class="sca-section-header">
            <span>References</span>
            <span id="sca-refs-count" style="font-size: 11px; font-weight: normal;">(0)</span>
          </div>
          <div id="sca-refs-list" class="sca-paper-list"></div>
          
          <div class="sca-section-header">
            <span>Citations</span>
            <span id="sca-cits-count" style="font-size: 11px; font-weight: normal;">(0)</span>
          </div>
          <div id="sca-cits-list" class="sca-paper-list"></div>

          <div class="sca-section-header">
            <span>Related Papers</span>
            <span id="sca-related-count" style="font-size: 11px; font-weight: normal;">(0)</span>
          </div>
          <div id="sca-related-list" class="sca-paper-list"></div>

          <div class="sca-section-header" style="cursor: pointer;" id="sca-graph-toggle">
            <span>Citation Network Graph</span>
            <span style="font-size: 11px; font-weight: normal;">[Show/Hide]</span>
          </div>
          <div id="sca-graph-panel" style="display: none;">
            <svg id="sca-graph-svg" class="sca-graph-container"></svg>
          </div>
        `;
          panel.appendChild(container);
          const refreshBtn = container.querySelector("#sca-refresh-btn");
          refreshBtn.addEventListener("click", () => {
            this.library.clearCache();
            this.api.clearCache();
            this.refreshData(panel, reader);
          });
          const graphToggle = container.querySelector("#sca-graph-toggle");
          const graphPanel = container.querySelector("#sca-graph-panel");
          graphToggle.addEventListener("click", () => {
            if (graphPanel.style.display === "none") {
              graphPanel.style.display = "block";
              this.startGraphSimulation(panel, reader);
            } else {
              graphPanel.style.display = "none";
              this.stopGraphSimulation(reader);
            }
          });
          this.registerSplitButtons(reader);
          this.registerInTextCitationHooks(reader, panel);
          this.refreshData(panel, reader);
        },
        {
          tabId: "semantic-citation-assistant-tab",
          selectPanel: false
        }
      );
    }
    /**
     * Refreshes metadata from Semantic Scholar API or falls back to PDF parsing
     */
    async refreshData(panel, reader) {
      const itemID = reader.itemID;
      if (!itemID)
        return;
      if (this.loadingStates.get(itemID))
        return;
      this.loadingStates.set(itemID, true);
      const parentItem = Zotero.Items.get(itemID);
      if (!parentItem) {
        this.loadingStates.set(itemID, false);
        return;
      }
      const refsList = panel.querySelector("#sca-refs-list");
      const citsList = panel.querySelector("#sca-cits-list");
      const relatedList = panel.querySelector("#sca-related-list");
      refsList.innerHTML = "<div style='font-size: 11px; padding: 4px;'>Loading...</div>";
      citsList.innerHTML = "";
      relatedList.innerHTML = "";
      const doi = parentItem.getField("DOI");
      const title = parentItem.getField("title");
      let paperId = null;
      try {
        paperId = await this.api.getPaperId({ doi, title });
      } catch (e) {
        Zotero.debug("[Semantic Citation] getPaperId failed (offline?): " + e);
      }
      let tabData = {
        references: [],
        citations: [],
        related: []
      };
      if (!paperId) {
        refsList.innerHTML = "<div style='font-size: 11px; padding: 4px;'>Parsing local PDF...</div>";
        const parsedRefs = await this.parsePdfReferences(reader);
        tabData.references = parsedRefs;
      } else {
        try {
          const [refs, cits, related] = await Promise.all([
            this.api.getReferences(paperId),
            this.api.getCitations(paperId),
            this.api.getRecommendations(paperId)
          ]);
          let orderedRefs = refs;
          try {
            const localRefs = await this.parsePdfReferences(reader);
            if (localRefs.length > 0) {
              orderedRefs = localRefs.map((local) => {
                const matched = this.matchPaper(local, refs);
                if (matched) {
                  return {
                    ...matched,
                    paperId: local.paperId,
                    // Keep local paperId for consistency
                    description: local.description
                    // Preserve raw context if needed
                  };
                }
                return local;
              });
            }
          } catch (err) {
            Zotero.debug("[Semantic Citation] Error ordering references: " + err);
          }
          tabData = { references: orderedRefs, citations: cits, related };
        } catch (e) {
          Zotero.debug("[Semantic Citation] API Fetch error: " + e);
          refsList.innerHTML = "<div style='font-size: 11px; color: red;'>API Query Limit / Error.</div>";
          this.loadingStates.set(itemID, false);
          return;
        }
      }
      this.tabStates.set(itemID, {
        currentItem: parentItem,
        cachedPapers: tabData
      });
      this.loadingStates.set(itemID, false);
      this.populateList(refsList, panel.querySelector("#sca-refs-count"), tabData.references, parentItem);
      this.populateList(citsList, panel.querySelector("#sca-cits-count"), tabData.citations, parentItem);
      this.populateList(relatedList, panel.querySelector("#sca-related-count"), tabData.related, parentItem);
      const graphPanel = panel.querySelector("#sca-graph-panel");
      if (graphPanel.style.display !== "none") {
        this.startGraphSimulation(panel, reader);
      }
    }
    /**
     * Helper to parse references directly from PDF text layer
     */
    async parsePdfReferences(reader) {
      try {
        const PDFViewerApplication = reader?._internalReader?._lastView?._iframeWindow?.PDFViewerApplication;
        if (!PDFViewerApplication)
          return [];
        await PDFViewerApplication.pdfLoadingTask.promise;
        await PDFViewerApplication.pdfViewer.pagesPromise;
        const pdfDocument = PDFViewerApplication.pdfDocument;
        const numPages = pdfDocument.numPages;
        const prefPages = parseInt(Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.preLoadingPageNum`), 10) || 4;
        const pagesToScan = Math.min(numPages, prefPages);
        let fullText = "";
        for (let i = numPages; i > numPages - pagesToScan && i >= 1; i--) {
          try {
            const page = await pdfDocument.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item) => item.str).join(" ");
            fullText = pageText + "\n" + fullText;
          } catch (e) {
            Zotero.debug("[Semantic Citation] Error reading PDF page: " + e);
          }
        }
        const refStart = fullText.search(/(?:^|\n)\s*(References|Bibliography|参考文献|References and Notes|Literature Cited|Works Cited|Références|Literaturverzeichnis|Bibliografía)\s*(?:\n|$)/i);
        if (refStart === -1)
          return [];
        const refText = fullText.slice(refStart);
        const parsed = [];
        const entries = refText.split(/(?=\[\d+\]|\(\d+\)|\d+\.\s+[A-Z])/);
        entries.slice(1).forEach((entry, idx) => {
          const cleanText = entry.replace(/[\n\r]/g, " ").trim();
          if (cleanText.length < 20)
            return;
          const yearMatch = cleanText.match(/\b(19|20)\d{2}\b/);
          const year = yearMatch ? parseInt(yearMatch[0], 10) : void 0;
          let cleanTitle = cleanText.replace(/^(\[\d+\]|\(\d+\)|\d+\.)\s*/, "");
          const titleMatch = cleanTitle.match(/(?:19|20)\d{2}\)?\.\s*(.+?)(?:\.|\?|:|$)/);
          if (titleMatch && titleMatch[1] && titleMatch[1].trim().length > 10) {
            cleanTitle = titleMatch[1].trim();
          } else {
            cleanTitle = cleanTitle.replace(/^[^.?!]+?(?:\.\s*|\?\s*|:\s*)/, "");
          }
          const title = cleanTitle.substring(0, 120).trim() || "Untitled Paper";
          const doiMatch = cleanText.match(/\b(10\.\d{4,9}\/[-._;()/:a-z0-9]+)/i);
          const doi = doiMatch ? doiMatch[1].replace(/[,.;]$/, "") : void 0;
          const arxivMatch = cleanText.match(/\b(arxiv:)?(\d{4}\.\d{4,5})\b/i);
          const arxiv = arxivMatch ? arxivMatch[2] : void 0;
          parsed.push({
            paperId: `local-${idx}`,
            title,
            year,
            authors: ["Unknown Author"],
            description: cleanText,
            doi,
            arxiv
          });
        });
        return parsed;
      } catch (e) {
        Zotero.debug("[Semantic Citation] parsePdfReferences failed: " + e);
        return [];
      }
    }
    /**
     * Helper to populate standard list subsections with year-based colors and opacities
     */
    async populateList(listDiv, countSpan, papers, parentItem) {
      listDiv.innerHTML = "";
      countSpan.textContent = `(${papers.length})`;
      if (papers.length === 0) {
        listDiv.innerHTML = "<div style='font-size: 11px; padding: 4px; color: #888;'>No records found.</div>";
        return;
      }
      listDiv.addEventListener("scroll", () => {
        const tooltips = listDiv.ownerDocument.querySelectorAll(".sca-tooltip");
        tooltips.forEach((t) => t.remove());
      });
      for (const paper of papers) {
        const row = listDiv.ownerDocument.createElementNS("http://www.w3.org/1999/xhtml", "div");
        row.className = "sca-paper-row";
        let localItem = await this.library.searchLibraryItem({
          doi: paper.doi,
          arxiv: paper.arxiv,
          title: paper.title
        });
        let inLibrary = localItem !== null;
        let isRelated = inLibrary && localItem ? this.library.isRelated(parentItem, localItem) : false;
        const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
        const pubYear = paper.year || currentYear - 20;
        const age = Math.min(20, Math.max(0, currentYear - pubYear));
        const factor = age / 20;
        let itemColor = "#333";
        if (inLibrary) {
          const fromVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorInLibraryFrom`);
          const toVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorInLibraryTo`);
          itemColor = this.interpolateHexColors(fromVal, toVal, 1 - factor);
        } else {
          const fromVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorNotInLibraryFrom`);
          const toVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorNotInLibraryTo`);
          itemColor = this.interpolateHexColors(fromVal, toVal, 1 - factor);
        }
        if (!inLibrary) {
          const opacity = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.notInLibraryOpacity`);
          row.style.opacity = opacity;
        }
        const cleanTitle = paper.title.length > 50 ? paper.title.slice(0, 50) + "..." : paper.title;
        row.innerHTML = `
        <span class="sca-paper-title" style="color: ${itemColor};" title="${paper.title}">${cleanTitle}</span>
        <span class="sca-action-btn" id="sca-act-${paper.paperId}">${isRelated ? "-" : "+"}</span>
      `;
        listDiv.appendChild(row);
        const titleSpan = row.querySelector(".sca-paper-title");
        titleSpan.addEventListener("click", () => {
          if (inLibrary && localItem) {
            const win = Zotero.getActiveWindow();
            if (win && win.ZoteroPane) {
              win.ZoteroPane.selectItem(localItem.id);
            }
          } else if (paper.url) {
            Zotero.launchURL(paper.url);
          }
        });
        this.bindTooltipCard(titleSpan, paper, inLibrary);
        const actBtn = row.querySelector(`#sca-act-${paper.paperId}`);
        actBtn.addEventListener("click", async () => {
          if (isRelated) {
            if (parentItem && localItem) {
              await this.library.unlinkBidirectionalRelations(parentItem, localItem);
              actBtn.textContent = "+";
              isRelated = false;
              row.style.opacity = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.notInLibraryOpacity`);
            }
          } else {
            if (inLibrary && localItem) {
              await this.library.linkBidirectionalRelations(parentItem, localItem);
              actBtn.textContent = "-";
              isRelated = true;
              row.style.opacity = "1";
            } else {
              actBtn.textContent = "Loading...";
              try {
                let imported = null;
                if (paper.doi) {
                  imported = await this.library.createItemFromIdentifiers(
                    { DOI: paper.doi },
                    parentItem ? parentItem.getCollections() : [],
                    parentItem ? parentItem.libraryID : void 0
                    // Pass group library constraints
                  );
                } else if (paper.arxiv) {
                  imported = await this.library.createItemFromIdentifiers(
                    { arXiv: paper.arxiv },
                    parentItem ? parentItem.getCollections() : [],
                    parentItem ? parentItem.libraryID : void 0
                  );
                }
                if (imported && parentItem) {
                  await this.library.linkBidirectionalRelations(parentItem, imported);
                  actBtn.textContent = "-";
                  inLibrary = true;
                  isRelated = true;
                  localItem = imported;
                  row.style.opacity = "1";
                } else {
                  actBtn.textContent = "+";
                }
              } catch (err) {
                Zotero.debug("[Semantic Citation] Import error: " + err);
                actBtn.textContent = "+";
              }
            }
          }
        });
      }
    }
    /**
     * Helper to interpolate colors
     */
    interpolateHexColors(color1, color2, factor) {
      const c1 = this.parseHex(color1 || "#888888");
      const c2 = this.parseHex(color2 || "#222222");
      const r = Math.round(c1.r + (c2.r - c1.r) * factor);
      const g = Math.round(c1.g + (c2.g - c1.g) * factor);
      const b = Math.round(c1.b + (c2.b - c1.b) * factor);
      return `rgb(${r}, ${g}, ${b})`;
    }
    parseHex(hex) {
      let clean = (hex || "#888888").replace("#", "").trim();
      if (clean.length === 3) {
        clean = clean.split("").map((c) => c + c).join("");
      }
      const num = parseInt(clean, 16);
      if (isNaN(num)) {
        return { r: 136, g: 136, b: 136 };
      }
      return {
        r: num >> 16 & 255,
        g: num >> 8 & 255,
        b: num & 255
      };
    }
    /**
     * Hover details tooltip card binding
     */
    bindTooltipCard(element, paper, inLibrary) {
      let tooltip = null;
      let timer = null;
      const win = element.ownerDocument?.defaultView || window;
      const doc = element.ownerDocument || win.document;
      element.addEventListener("mouseenter", (event) => {
        const waitTime = parseInt(Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.showTipAfterMillisecond`), 10) || 200;
        timer = win.setTimeout(() => {
          tooltip = doc.createElementNS("http://www.w3.org/1999/xhtml", "div");
          tooltip.className = "sca-tooltip";
          const authorsText = paper.authors.join(", ") || "Unknown Authors";
          tooltip.innerHTML = `
          <div style="font-weight: bold; margin-bottom: 4px;">${paper.title}</div>
          <div style="color: #555; margin-bottom: 4px; font-size: 11px;">${authorsText} (${paper.year || "N/A"}) - ${paper.venue || "No Venue"}</div>
          <div style="margin-bottom: 6px; font-style: italic; font-size: 11px;">Citations: ${paper.citationCount || 0} | References: ${paper.referenceCount || 0}</div>
          <div style="font-size: 11px; max-height: 100px; overflow-y: auto; border-top: 1px solid #ccc; padding-top: 4px;">
            ${paper.abstract || paper.description || "No abstract available."}
          </div>
          <div style="margin-top: 4px; font-weight: bold; color: ${inLibrary ? "green" : "red"}">${inLibrary ? "[In Zotero Library]" : "[Not in Library]"}</div>
        `;
          doc.documentElement.appendChild(tooltip);
          const rect = element.getBoundingClientRect();
          const tooltipWidth = 320;
          let left = rect.left + win.scrollX;
          if (left + tooltipWidth > win.innerWidth) {
            left = Math.max(10, win.innerWidth - tooltipWidth - 10);
          }
          tooltip.style.left = `${left}px`;
          tooltip.style.top = `${rect.bottom + win.scrollY + 5}px`;
        }, waitTime);
      });
      element.addEventListener("mouseleave", () => {
        if (timer)
          win.clearTimeout(timer);
        if (tooltip) {
          tooltip.remove();
          tooltip = null;
        }
      });
    }
    /**
     * PDF split screen buttons
     */
    async registerSplitButtons(reader) {
      let _win;
      let retries = 0;
      while (!(_win = reader?._iframeWindow?.wrappedJSObject)) {
        if (retries++ > 100 || !Zotero.Reader.getByTabID(reader.tabID)) {
          return;
        }
        await Zotero.Promise.delay(10);
      }
      const parent = _win.document.querySelector("#toolbarViewerLeft");
      const ref = _win.document.querySelector("#pageNumber");
      if (!parent || !ref || _win.document.querySelector("#sca-split-horizontally"))
        return;
      const styles = "width: 18px; height: 18px; margin: 0 2px; border: 1px solid #ccc; cursor: pointer; background-position: center; background-repeat: no-repeat; background-size: 12px 12px;";
      const splitBtnContainer = _win.document.createElement("div");
      splitBtnContainer.style.display = "inline-flex";
      splitBtnContainer.style.alignItems = "center";
      splitBtnContainer.innerHTML = `
      <button id="sca-split-horizontally" style="${styles} background-image: url('chrome://${config.addonRef}/content/icons/horizontally.png');" title="Split Horizontally"></button>
      <button id="sca-split-vertically" style="${styles} background-image: url('chrome://${config.addonRef}/content/icons/split.png');" title="Split Vertically"></button>
    `;
      parent.insertBefore(splitBtnContainer, ref);
      _win.document.querySelector("#sca-split-horizontally").addEventListener("click", () => reader.menuCmd("splitHorizontally"));
      _win.document.querySelector("#sca-split-vertically").addEventListener("click", () => reader.menuCmd("splitVertically"));
    }
    /**
     * Registers hover and click overrides for in-text citation markers (delegated and leak-safe)
     */
    async registerInTextCitationHooks(reader, panel) {
      let _win;
      let retries = 0;
      while (!(_win = reader?._iframeWindow?.wrappedJSObject)) {
        if (retries++ > 100 || !Zotero.Reader.getByTabID(reader.tabID)) {
          return;
        }
        await Zotero.Promise.delay(50);
      }
      const readerID = reader.itemID.toString();
      this.removeInTextCitationHooks(reader);
      this.injectStyles(_win.document);
      let tooltip = null;
      let timer = null;
      let currentHoveredTarget = null;
      const hoverListener = (event) => {
        const target = event.target;
        if (target.tagName === "A" && target.getAttribute("href")?.startsWith("#")) {
          if (currentHoveredTarget === target)
            return;
          currentHoveredTarget = target;
          const href = target.getAttribute("href");
          const idxMatch = href.match(/\d+/);
          if (idxMatch) {
            const idx = parseInt(idxMatch[0], 10) - 1;
            const state = this.tabStates.get(reader.itemID);
            const paper = state?.cachedPapers.references[idx];
            if (paper && Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.hoverLink`)) {
              const waitTime = parseInt(Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.showTipAfterMillisecond`), 10) || 200;
              if (timer)
                _win.clearTimeout(timer);
              timer = _win.setTimeout(() => {
                tooltip = _win.document.createElementNS("http://www.w3.org/1999/xhtml", "div");
                tooltip.className = "sca-tooltip";
                const authorsText = paper.authors.join(", ") || "Unknown Authors";
                tooltip.innerHTML = `
                <div style="font-weight: bold; margin-bottom: 4px;">${paper.title}</div>
                <div style="color: #555; margin-bottom: 4px; font-size: 11px;">${authorsText} (${paper.year || "N/A"}) - ${paper.venue || "No Venue"}</div>
                <div style="margin-bottom: 6px; font-style: italic; font-size: 11px;">Citations: ${paper.citationCount || 0} | References: ${paper.referenceCount || 0}</div>
                <div style="font-size: 11px; max-height: 100px; overflow-y: auto; border-top: 1px solid #ccc; padding-top: 4px;">
                  ${paper.abstract || paper.description || "No abstract available."}
                </div>
              `;
                _win.document.documentElement.appendChild(tooltip);
                const rect = target.getBoundingClientRect();
                tooltip.style.left = `${rect.left + _win.scrollX}px`;
                tooltip.style.top = `${rect.bottom + _win.scrollY + 5}px`;
              }, waitTime);
            }
          }
        }
      };
      const mouseOutListener = (event) => {
        const target = event.target;
        if (target.tagName === "A" && target.getAttribute("href")?.startsWith("#")) {
          if (currentHoveredTarget === target) {
            currentHoveredTarget = null;
            if (timer)
              _win.clearTimeout(timer);
            if (tooltip) {
              tooltip.remove();
              tooltip = null;
            }
          }
        }
      };
      const clickListener = async (event) => {
        const target = event.target;
        if (target.tagName === "A" && target.getAttribute("href")?.startsWith("#")) {
          const href = target.getAttribute("href");
          if (Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.clickLink`)) {
            event.preventDefault();
            event.stopPropagation();
            const hasSecondView = !!(_win.secondViewIframeWindow || _win.wrappedJSObject?.secondViewIframeWindow);
            if (!hasSecondView) {
              const cmd = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.clickLink.cmd`);
              await reader.menuCmd(cmd);
            }
            let secondWin;
            let clickRetries = 0;
            while (!(secondWin = _win.secondViewIframeWindow || _win.wrappedJSObject?.secondViewIframeWindow)) {
              if (clickRetries++ > 100 || !Zotero.Reader.getByTabID(reader.tabID))
                return;
              await Zotero.Promise.delay(50);
            }
            const app = secondWin.wrappedJSObject?.PDFViewerApplication || secondWin.PDFViewerApplication;
            if (app && app.pdfViewer && app.pdfViewer.linkService) {
              app.pdfViewer.linkService.goToDestination(href.slice(1));
            }
          }
        }
      };
      _win.document.addEventListener("mouseover", hoverListener);
      _win.document.addEventListener("mouseout", mouseOutListener);
      _win.document.addEventListener("click", clickListener);
      this.citationListeners.set(readerID, {
        hover: hoverListener,
        click: clickListener,
        win: _win,
        mouseout: mouseOutListener
      });
    }
    removeInTextCitationHooks(reader) {
      const readerID = reader.itemID.toString();
      const hooks = this.citationListeners.get(readerID);
      if (hooks) {
        try {
          hooks.win.document.removeEventListener("mouseover", hooks.hover);
          if (hooks.mouseout) {
            hooks.win.document.removeEventListener("mouseout", hooks.mouseout);
          }
          hooks.win.document.removeEventListener("click", hooks.click);
        } catch (e) {
          Zotero.debug("[Semantic Citation] Error unlinking citation listeners: " + e);
        }
        this.citationListeners.delete(readerID);
      }
    }
    /**
     * Forces layouts of citation network nodes inside SVG pane (Safe from async race conditions)
     */
    async startGraphSimulation(panel, reader) {
      const readerID = reader.itemID.toString();
      this.stopGraphSimulation(reader);
      const svg = panel.querySelector("#sca-graph-svg");
      if (!svg)
        return;
      svg.innerHTML = "";
      const state = this.tabStates.get(reader.itemID);
      if (!state)
        return;
      const currentItem = state.currentItem;
      const cachedPapers = state.cachedPapers;
      const mode = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.graphMode`);
      const width = svg.clientWidth || 250;
      const height = svg.clientHeight || 250;
      const rawNodes = [
        ...currentItem ? [{ paperId: "root", title: currentItem.getField("title"), year: parseInt(currentItem.getField("year"), 10) || (/* @__PURE__ */ new Date()).getFullYear(), authors: [] }] : [],
        ...cachedPapers.references,
        ...cachedPapers.citations,
        ...cachedPapers.related
      ];
      const nodesMap = /* @__PURE__ */ new Map();
      const links = [];
      const uniquePapers = Array.from(new Map(rawNodes.map((p) => [p.paperId, p])).values());
      const win = panel.ownerDocument?.defaultView || window;
      this.activeGraphLoops.set(readerID, { loopId: -1, win });
      await Promise.all(uniquePapers.map(async (paper) => {
        const localItem = await this.library.searchLibraryItem({
          doi: paper.doi,
          arxiv: paper.arxiv,
          title: paper.title
        });
        const inLibrary = localItem !== null || paper.paperId === "root";
        if (mode === "library" && !inLibrary)
          return;
        const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
        const pubYear = paper.year || currentYear - 20;
        const age = Math.min(20, Math.max(0, currentYear - pubYear));
        const factor = age / 20;
        let color = "#888";
        if (inLibrary) {
          const fromVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorInLibraryFrom`);
          const toVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorInLibraryTo`);
          color = this.interpolateHexColors(fromVal, toVal, 1 - factor);
        } else {
          const fromVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorNotInLibraryFrom`);
          const toVal = Zotero.Prefs.get(`extensions.zotero.${config.addonRef}.colorNotInLibraryTo`);
          color = this.interpolateHexColors(fromVal, toVal, 1 - factor);
        }
        nodesMap.set(paper.paperId, {
          id: paper.paperId,
          title: paper.title,
          year: paper.year,
          inLibrary,
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 0,
          vy: 0,
          color
        });
      }));
      if (!this.activeGraphLoops.has(readerID)) {
        return;
      }
      nodesMap.forEach((node) => {
        if (node.id !== "root" && nodesMap.has("root")) {
          links.push({ source: "root", target: node.id });
        }
      });
      const nodes = Array.from(nodesMap.values());
      const doc = panel.ownerDocument || win.document;
      const linkGroup = svg.appendChild(doc.createElementNS("http://www.w3.org/2000/svg", "g"));
      const nodeGroup = svg.appendChild(doc.createElementNS("http://www.w3.org/2000/svg", "g"));
      const linkElements = links.map(() => {
        const line = doc.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("stroke", "#ccc");
        line.setAttribute("stroke-width", "1.5");
        return linkGroup.appendChild(line);
      });
      const nodeElements = nodes.map((node) => {
        const circle = doc.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("r", node.id === "root" ? "8" : "5");
        circle.setAttribute("fill", node.color);
        circle.setAttribute("stroke", "#fff");
        circle.setAttribute("stroke-width", "1.5");
        circle.style.opacity = node.inLibrary ? "1.0" : "0.5";
        circle.style.cursor = "pointer";
        const title = doc.createElementNS("http://www.w3.org/2000/svg", "title");
        title.textContent = `${node.title} (${node.year || "N/A"})`;
        circle.appendChild(title);
        return nodeGroup.appendChild(circle);
      });
      let alpha = 1;
      const stepSimulation = () => {
        if (alpha < 0.05) {
          this.activeGraphLoops.delete(readerID);
          return;
        }
        alpha *= 0.98;
        const k = 0.04;
        const rep = 160;
        const damp = 0.85;
        for (let i = 0; i < nodes.length; i++) {
          for (let j = i + 1; j < nodes.length; j++) {
            const n1 = nodes[i];
            const n2 = nodes[j];
            const dx = n2.x - n1.x;
            const dy = n2.y - n1.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            if (dist < 120) {
              const force = rep / (dist * dist + 100);
              const fx = dx / dist * force;
              const fy = dy / dist * force;
              n1.vx -= fx;
              n1.vy -= fy;
              n2.vx += fx;
              n2.vy += fy;
            }
          }
        }
        links.forEach((link, idx) => {
          const n1 = nodesMap.get(link.source);
          const n2 = nodesMap.get(link.target);
          if (n1 && n2) {
            const dx = n2.x - n1.x;
            const dy = n2.y - n1.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            const force = k * (dist - 50);
            const fx = dx / dist * force;
            const fy = dy / dist * force;
            n1.vx += fx;
            n1.vy += fy;
            n2.vx -= fx;
            n2.vy -= fy;
          }
        });
        const cx = width / 2;
        const cy = height / 2;
        nodes.forEach((node, idx) => {
          if (node.id === "root") {
            node.x = cx;
            node.y = cy;
            node.vx = 0;
            node.vy = 0;
          } else {
            node.vx += (cx - node.x) * 0.015;
            node.vy += (cy - node.y) * 0.015;
            node.x += node.vx;
            node.y += node.vy;
            node.vx *= damp;
            node.vy *= damp;
          }
          node.x = Math.max(10, Math.min(width - 10, node.x));
          node.y = Math.max(10, Math.min(height - 10, node.y));
          nodeElements[idx].setAttribute("cx", node.x.toString());
          nodeElements[idx].setAttribute("cy", node.y.toString());
        });
        links.forEach((link, idx) => {
          const n1 = nodesMap.get(link.source);
          const n2 = nodesMap.get(link.target);
          if (n1 && n2) {
            linkElements[idx].setAttribute("x1", n1.x.toString());
            linkElements[idx].setAttribute("y1", n1.y.toString());
            linkElements[idx].setAttribute("x2", n2.x.toString());
            linkElements[idx].setAttribute("y2", n2.y.toString());
          }
        });
        const nextLoop = win.requestAnimationFrame(stepSimulation);
        this.activeGraphLoops.set(readerID, { loopId: nextLoop, win });
      };
      stepSimulation();
    }
    stopGraphSimulation(reader) {
      const readerID = reader.itemID.toString();
      const entry = this.activeGraphLoops.get(readerID);
      if (entry) {
        entry.win.cancelAnimationFrame(entry.loopId);
        this.activeGraphLoops.delete(readerID);
      }
    }
    /**
     * Called during bootstrap shutdown to clean up all active listeners and UI buttons
     */
    onShutdown() {
      if (this.readerListenerId) {
        Zotero.Reader.unregisterListener(this.readerListenerId);
        this.readerListenerId = null;
      }
      for (const [readerID, entry] of this.activeGraphLoops.entries()) {
        try {
          if (entry.loopId !== -1) {
            entry.win.cancelAnimationFrame(entry.loopId);
          }
        } catch (e) {
        }
      }
      this.activeGraphLoops.clear();
      for (const [readerID, hooks] of this.citationListeners.entries()) {
        try {
          hooks.win.document.removeEventListener("mouseover", hooks.hover);
          if (hooks.mouseout) {
            hooks.win.document.removeEventListener("mouseout", hooks.mouseout);
          }
          hooks.win.document.removeEventListener("click", hooks.click);
        } catch (e) {
        }
      }
      this.citationListeners.clear();
      try {
        const readers = Zotero.Reader.getReaders();
        for (const reader of readers) {
          const _win = reader._iframeWindow?.wrappedJSObject;
          if (_win) {
            const container = _win.document.getElementById("sca-split-horizontally")?.parentElement;
            if (container) {
              container.remove();
            }
            const styleEl = _win.document.getElementById("semantic-citation-assistant-styles");
            if (styleEl) {
              styleEl.remove();
            }
          }
        }
      } catch (e) {
        Zotero.debug("[Semantic Citation] Error removing split buttons or styles on shutdown: " + e);
      }
      this.tabStates.clear();
      this.loadingStates.clear();
    }
    /**
     * Fuzzy matches a locally parsed reference against the list of API reference items
     */
    matchPaper(local, apiPapers) {
      if (local.doi) {
        const doi = local.doi.toLowerCase().trim();
        const match = apiPapers.find((p) => p.doi?.toLowerCase().trim() === doi);
        if (match)
          return match;
      }
      if (local.arxiv) {
        const arxiv = local.arxiv.toLowerCase().trim();
        const match = apiPapers.find((p) => p.arxiv?.toLowerCase().trim() === arxiv);
        if (match)
          return match;
      }
      const cleanStr = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
      const cleanLocal = cleanStr(local.title.replace(/\.\.\.$/, ""));
      if (cleanLocal.length < 10)
        return null;
      for (const paper of apiPapers) {
        const cleanApi = cleanStr(paper.title);
        if (cleanApi.includes(cleanLocal) || cleanLocal.includes(cleanApi)) {
          return paper;
        }
      }
      return null;
    }
  };

  // src/hooks.ts
  var views = null;
  async function onStartup() {
    await Promise.all([
      Zotero.initializationPromise,
      Zotero.unlockPromise,
      Zotero.uiReadyPromise
    ]);
    views = new Views();
    await views.onInit();
    Zotero[config.addonInstance].views = views;
    try {
      const windows = Zotero.getMainWindows();
      for (const win of windows) {
        views.onMainWindowLoad(win);
      }
    } catch (e) {
      Zotero.debug("[Semantic Citation] Error retroactively calling onMainWindowLoad: " + e);
    }
  }
  async function onMainWindowLoad(win) {
    initLocale();
    registerPrefs();
    await Promise.all([
      Zotero.initializationPromise,
      Zotero.unlockPromise,
      Zotero.uiReadyPromise
    ]);
    if (views) {
      views.onMainWindowLoad(win);
    }
  }
  async function onMainWindowUnload(win) {
    try {
      addon.data.dialog?.window?.close();
    } catch (e) {
      Zotero.debug("[Semantic Citation] Error closing dialog on unload: " + e);
    }
  }
  function onShutdown() {
    try {
      ztoolkit.unregisterAll();
    } catch (e) {
      Zotero.debug("[Semantic Citation] Error during unregisterAll on shutdown: " + e);
    }
    if (views) {
      try {
        views.onShutdown();
      } catch (e) {
        Zotero.debug("[Semantic Citation] Error during views.onShutdown on shutdown: " + e);
      }
    }
    try {
      const windows = Zotero.getMainWindows();
      for (const win of windows) {
        const styleEl = win.document.getElementById("semantic-citation-assistant-styles");
        if (styleEl)
          styleEl.remove();
      }
    } catch (e) {
      Zotero.debug("[Semantic Citation] Error cleaning styles on shutdown: " + e);
    }
    try {
      addon.data.alive = false;
      addon.data.dialog?.window?.close();
    } catch (e) {
      Zotero.debug("[Semantic Citation] Error closing dialog on shutdown: " + e);
    }
    delete Zotero[config.addonInstance];
  }
  async function onPrefsEvent(type, data) {
    switch (type) {
      case "load":
        registerPrefsScripts(data.window);
        break;
      default:
        return;
    }
  }
  var hooks_default = {
    onStartup,
    onShutdown,
    onPrefsEvent,
    onMainWindowLoad,
    onMainWindowUnload
  };

  // src/utils/ztoolkit.ts
  var import_zotero_plugin_toolkit = __toESM(require_dist());
  function createZToolkit() {
    const _ztoolkit = new import_zotero_plugin_toolkit.default();
    initZToolkit(_ztoolkit);
    return _ztoolkit;
  }
  function initZToolkit(_ztoolkit) {
    const env = "production";
    _ztoolkit.basicOptions.log.prefix = `[${config.addonName}]`;
    _ztoolkit.basicOptions.log.disableConsole = env === "production";
    _ztoolkit.UI.basicOptions.ui.enableElementJSONLog = false;
    _ztoolkit.UI.basicOptions.ui.enableElementDOMLog = false;
    _ztoolkit.basicOptions.debug.disableDebugBridgePassword = false;
    _ztoolkit.basicOptions.api.pluginID = config.addonID;
    _ztoolkit.ProgressWindow.setIconURI(
      "default",
      `chrome://${config.addonRef}/content/icons/favicon.png`
    );
    _ztoolkit.ProgressWindow.setIconURI(
      "connectedpapers",
      `chrome://${config.addonRef}/content/icons/connectedpapers.png`
    );
  }

  // src/addon.ts
  var Addon = class {
    constructor() {
      this.data = {
        alive: true,
        env: "production",
        ztoolkit: createZToolkit()
      };
      this.hooks = hooks_default;
      this.api = {};
    }
  };
  var addon_default = Addon;

  // src/index.ts
  var basicTool = new import_basic.BasicTool();
  if (!basicTool.getGlobal("Zotero")[config.addonInstance]) {
    _globalThis.Zotero = basicTool.getGlobal("Zotero");
    defineGlobal("window");
    defineGlobal("document");
    defineGlobal("ZoteroPane");
    defineGlobal("Zotero_Tabs");
    _globalThis.addon = new addon_default();
    defineGlobal("ztoolkit", () => {
      return _globalThis.addon.data.ztoolkit;
    });
    Zotero[config.addonInstance] = addon;
    addon.hooks.onStartup();
  }
  function defineGlobal(name, getter) {
    Object.defineProperty(_globalThis, name, {
      get() {
        return getter ? getter() : basicTool.getGlobal(name);
      }
    });
  }
})();
