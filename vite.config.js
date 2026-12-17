import {execFileSync} from 'node:child_process';
import {readFileSync} from "node:fs";
import {VERSION} from "./src/data.js";
import { defineConfig } from "vite";
import { RELEASE_NOTES } from "./src/releases.js";
import { nextReleaseHistory, migrateReleaseBranding } from "./src/release-history.js";
export default defineConfig(async ({ command }) => {
  const packageInfo=JSON.parse(readFileSync(new URL("./package.json",import.meta.url),"utf8"));
  const build = process.env.GITHUB_SHA || `local-${Date.now()}`;
  let previous;
  if (command === "build" && process.env.GITHUB_REPOSITORY) {
    const [owner, repo] = process.env.GITHUB_REPOSITORY.split("/");
    const response = await fetch(`https://${owner.toLowerCase()}.github.io/${repo}/release-history.json?t=${Date.now()}`, { signal: AbortSignal.timeout(20000), cache: "no-store" });
    if (response.ok) previous = await response.json();
    else if (response.status !== 404) throw new Error(`Cannot read published release history: ${response.status}`);
  }
  const showcaseOnly = previous && execFileSync('git',['log','-1','--format=%s'],{encoding:'utf8'}).trim()==='Add classroom presenter mode [silent showcase]';
  const history = showcaseOnly ? {...previous,build} : migrateReleaseBranding(nextReleaseHistory(build, RELEASE_NOTES, previous));
  const version = JSON.stringify({ build, protocol:VERSION, appVersion:JSON.parse(readFileSync(new URL("./package.json",import.meta.url),"utf8")).version, release: history.releases[0].number });
  return {
    base: "./",
    define: { __APP_VERSION__: JSON.stringify(packageInfo.version), __RUNTIME_LIBRARIES__:JSON.stringify(Object.entries(packageInfo.dependencies)), __BUILD_ID__: JSON.stringify(build), __RELEASE_HISTORY__: JSON.stringify(history.releases) },
    plugins: [{
      name: "ravelfront-build-version",
      transformIndexHtml(html) { return command === "serve" ? html.replace("https://0.peerjs.com wss://0.peerjs.com", "https://0.peerjs.com wss://0.peerjs.com http://127.0.0.1:9000 ws://127.0.0.1:9000 http://127.0.0.1:9002 ws://127.0.0.1:9002") : html; },
      configureServer(server) {
        server.middlewares.use("/version.json", (_req, res) => {
          res.setHeader("Content-Type", "application/json");
          res.setHeader("Cache-Control", "no-store");
          res.end(version);
        });
      },
      generateBundle() {
        this.emitFile({ type: "asset", fileName: "version.json", source: version });
        this.emitFile({ type: "asset", fileName: "release-history.json", source: JSON.stringify(history) });
      },
    }],
    build: { target: "es2022", chunkSizeWarningLimit: 750, rollupOptions: { input: { index: "index.html", wren: "wren-study.html", operators: "operators.html" } } },
  };
});
