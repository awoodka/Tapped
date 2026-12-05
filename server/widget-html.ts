import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const widgetDir = fileURLToPath(new URL("../widget/", import.meta.url));
const nodeModules = fileURLToPath(new URL("./node_modules/", import.meta.url));
const cache = new Map<string, Promise<string>>();

async function bundle(name: string): Promise<string> {
  const [template, result] = await Promise.all([
    readFile(`${widgetDir}${name}.html`, "utf8"),
    build({
      entryPoints: [`${widgetDir}${name}.ts`],
      bundle: true,
      write: false,
      format: "iife",
      target: "es2022",
      minify: true,
      nodePaths: [nodeModules],
    }),
  ]);
  const js = result.outputFiles[0].text.replaceAll("</script", "<\\/script");
  return template.replace("<!--SCRIPT-->", () => `<script>${js}</script>`);
}

export function widgetHtml(name: string): Promise<string> {
  let html = cache.get(name);
  if (!html) {
    html = bundle(name);
    cache.set(name, html);
  }
  return html;
}
