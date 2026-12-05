import { fetchPage } from "./lib/source.ts";

const [url, ...flags] = process.argv.slice(2);
if (!url) {
  console.error("usage: node pipeline/read.ts <url> [--fresh]");
  process.exit(2);
}
const page = await fetchPage(url, { fresh: flags.includes("--fresh") });
console.log(`# ${page.title}\n# ${page.final_url}\n`);
console.log(page.text);
