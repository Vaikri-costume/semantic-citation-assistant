import { execSync } from "child_process";
import { exit } from "process";
import { existsSync, writeFileSync, readFileSync, mkdirSync } from "fs";
import path from "path";
import details from "../package.json" with { type: "json" };
import cmd from "./zotero-cmd.json" with { type: "json" };


const { addonID } = details.config;
const { zoteroBinPath, profilePath, dataDir } = cmd.exec;

if (!existsSync(zoteroBinPath)) {
  throw new Error("Zotero binary does not exist.");
}

// Auto-create profile and data directories if they don't exist
if (!existsSync(profilePath)) {
  mkdirSync(profilePath, { recursive: true });
  console.log(`[info] Created fresh Zotero profile directory at: ${profilePath}`);
}
if (dataDir !== "" && !existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
  console.log(`[info] Created fresh Zotero data directory at: ${dataDir}`);
}

const addonProxyFilePath = path.join(profilePath, `extensions/${addonID}`);
const buildPath = path.resolve("build/addon");

if (!existsSync(path.join(buildPath, "./manifest.json"))) {
  throw new Error(
    `The built file does not exist, maybe you need to build the addon first.`,
  );
}

function writeAddonProxyFile() {
  writeFileSync(addonProxyFilePath, buildPath);
  console.log(
    `[info] Addon proxy file has been updated. 
    File path: ${addonProxyFilePath} 
    Addon path: ${buildPath} `,
  );
}

if (existsSync(addonProxyFilePath)) {
  if (readFileSync(addonProxyFilePath, "utf-8") !== buildPath) {
    writeAddonProxyFile();
  }
} else {
  if (!existsSync(path.join(profilePath, "extensions"))) {
    mkdirSync(path.join(profilePath, "extensions"));
  }
  writeAddonProxyFile();
}

const prefsPath = path.join(profilePath, "prefs.js");
if (existsSync(prefsPath)) {
  const PrefsLines = readFileSync(prefsPath, "utf-8").split("\n");
  let hasAutoDisable = false;
  let hasStartupScan = false;
  const filteredLines = PrefsLines.map((line) => {
    if (
      line.includes("extensions.lastAppBuildId") ||
      line.includes("extensions.lastAppVersion")
    ) {
      return;
    }
    if (line.includes("extensions.autoDisableScopes")) {
      hasAutoDisable = true;
      return `user_pref("extensions.autoDisableScopes", 0);`;
    }
    if (line.includes("extensions.startupScanScopes")) {
      hasStartupScan = true;
      return `user_pref("extensions.startupScanScopes", 15);`;
    }
    if (line.includes("extensions.zotero.dataDir") && dataDir !== "") {
      return `user_pref("extensions.zotero.dataDir", "${dataDir.replace(/\\/g, "\\\\")}");`;
    }
    return line;
  }).filter(Boolean);

  if (!hasAutoDisable) {
    filteredLines.push(`user_pref("extensions.autoDisableScopes", 0);`);
  }
  if (!hasStartupScan) {
    filteredLines.push(`user_pref("extensions.startupScanScopes", 15);`);
  }

  const updatedPrefs = filteredLines.join("\n");
  writeFileSync(prefsPath, updatedPrefs, "utf-8");
  console.log("[info] The <profile>/prefs.js has been modified.");
} else if (dataDir !== "") {
  // If prefs.js doesn't exist, create it with the custom preferences preloaded
  const initialPrefs = [
    `user_pref("extensions.zotero.dataDir", "${dataDir.replace(/\\/g, "\\\\")}");`,
    `user_pref("extensions.autoDisableScopes", 0);`,
    `user_pref("extensions.startupScanScopes", 15);`
  ].join("\n") + "\n";
  writeFileSync(prefsPath, initialPrefs, "utf-8");
  console.log("[info] Preloaded new prefs.js with custom dataDir and auto-enable preferences.");
}

const startZotero = `"${zoteroBinPath}" -no-remote --debugger --purgecaches -profile "${profilePath}"`;

execSync(startZotero);
exit(0);
