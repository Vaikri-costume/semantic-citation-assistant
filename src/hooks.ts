import { config } from "../package.json";
import { registerPrefsScripts, registerPrefs } from "./modules/prefs";
import Views from "./modules/views";
import { initLocale } from "./utils/locale";

let originalShow: Function | null = null;
let views: Views | null = null;

async function onStartup() {
  await Promise.all([
    Zotero.initializationPromise,
    Zotero.unlockPromise,
    Zotero.uiReadyPromise,
  ]);
  views = new Views();
  await views.onInit();
  Zotero[config.addonInstance].views = views;
}

async function onMainWindowLoad(win: Window): Promise<void> {
  initLocale();
  registerPrefs();

  await Promise.all([
    Zotero.initializationPromise,
    Zotero.unlockPromise,
    Zotero.uiReadyPromise,
  ]);
  
  if (!originalShow) {
    originalShow = ztoolkit.ProgressWindow.prototype.show;
    ztoolkit.ProgressWindow.prototype.show = function () {
      Zotero.ProgressWindowSet.closeAll();
      return originalShow!.call(this, ...arguments);
    };
  }
  
  if (views) {
    views.onMainWindowLoad(win);
  }
}

async function onMainWindowUnload(win: Window): Promise<void> {
  ztoolkit.unregisterAll();
  addon.data.dialog?.window?.close();
}


function onShutdown(): void {
  ztoolkit.unregisterAll();
  
  if (views) {
    views.onShutdown();
  }

  if (originalShow) {
    ztoolkit.ProgressWindow.prototype.show = originalShow as any;
    originalShow = null;
  }
  
  // Remove styling from all main windows without using global document
  try {
    const windows = Zotero.getMainWindows();
    for (const win of windows) {
      const styleEl = win.document.getElementById("semantic-citation-assistant-styles");
      if (styleEl) styleEl.remove();
    }
  } catch (e) {
    Zotero.debug("[Semantic Citation] Error cleaning styles on shutdown: " + e);
  }

  // Remove addon object
  addon.data.alive = false;
  addon.data.dialog?.window?.close();
  delete Zotero[config.addonInstance];
}

/**
 * This function is just an example of dispatcher for Preference UI events.
 * Any operations should be placed in a function to keep this funcion clear.
 * @param type event type
 * @param data event data
 */
async function onPrefsEvent(type: string, data: { [key: string]: any }) {
  switch (type) {
    case "load":
      registerPrefsScripts(data.window);
      break;
    default:
      return;
  }
}

// Add your hooks here. For element click, etc.
// Keep in mind hooks only do dispatch. Don't add code that does real jobs in hooks.
// Otherwise the code would be hard to read and maintian.

export default {
  onStartup,
  onShutdown,
  onPrefsEvent,
  onMainWindowLoad,
  onMainWindowUnload
};
