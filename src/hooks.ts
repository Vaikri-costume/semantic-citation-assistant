import { config } from "../package.json";
import { registerPrefsScripts, registerPrefs } from "./modules/prefs";
import Views from "./modules/views";
import { initLocale } from "./utils/locale";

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
  
  // Retroactively load views on main windows if any got loaded before startup finished
  try {
    const windows = Zotero.getMainWindows();
    for (const win of windows) {
      views.onMainWindowLoad(win);
    }
  } catch (e) {
    Zotero.debug("[Semantic Citation] Error retroactively calling onMainWindowLoad: " + e);
  }
}

async function onMainWindowLoad(win: Window): Promise<void> {
  initLocale();
  registerPrefs();

  await Promise.all([
    Zotero.initializationPromise,
    Zotero.unlockPromise,
    Zotero.uiReadyPromise,
  ]);
  
  if (views) {
    views.onMainWindowLoad(win);
  }
}

async function onMainWindowUnload(win: Window): Promise<void> {
  try {
    addon.data.dialog?.window?.close();
  } catch (e) {
    Zotero.debug("[Semantic Citation] Error closing dialog on unload: " + e);
  }
}


function onShutdown(): void {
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
  try {
    addon.data.alive = false;
    addon.data.dialog?.window?.close();
  } catch (e) {
    Zotero.debug("[Semantic Citation] Error closing dialog on shutdown: " + e);
  }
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
