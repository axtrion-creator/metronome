import { app as e, BrowserWindow as n } from "electron";
import { dirname as r, join as t } from "node:path";
import { fileURLToPath as d } from "node:url";
const i = r(d(import.meta.url)), o = () => {
  new n({
    width: 420,
    height: 640,
    minWidth: 360,
    minHeight: 520,
    titleBarStyle: "hiddenInset",
    autoHideMenuBar: !0,
    webPreferences: {
      preload: t(i, "preload.js"),
      contextIsolation: !0,
      nodeIntegration: !1
    }
  }).loadFile(t(i, "../dist/index.html"));
};
e.whenReady().then(() => {
  o(), e.on("activate", () => {
    n.getAllWindows().length === 0 && o();
  });
});
e.on("window-all-closed", () => {
  process.platform !== "darwin" && e.quit();
});
//# sourceMappingURL=main.js.map
