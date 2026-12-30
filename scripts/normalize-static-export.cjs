// Next 16.5.3 on Windows uses path.relative() in collectSegmentPaths, but its
// export filename encoder only replaces "/" separators. Preserve original data
// and copy the flat aliases requested by the browser. No-op on correct exports.
const fs = require("node:fs");
const path = require("node:path");

function normalizeStaticExport(directory) {
  const root = path.resolve(directory);
  const files = [];
  function collect(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) collect(file);
      else if (entry.isFile()) files.push(file);
    }
  }
  collect(root);
  let copied = 0;
  for (const source of files) {
    const parts = path.relative(root, source).split(path.sep);
    const marker = parts.findIndex((part, index) => index < parts.length - 1 && part.startsWith("__next."));
    if (marker < 0 || !source.endsWith(".txt")) continue;
    const target = path.resolve(root, ...parts.slice(0, marker), parts.slice(marker).join("."));
    if (!target.startsWith(root + path.sep)) throw new Error("Export target escaped output directory");
    const data = fs.readFileSync(source);
    if (fs.existsSync(target)) {
      if (!data.equals(fs.readFileSync(target))) throw new Error("Conflicting static segment: " + target);
      continue;
    }
    fs.copyFileSync(source, target);
    copied++;
  }
  return copied;
}

if (require.main === module) {
  const count = normalizeStaticExport(path.resolve(__dirname, "../out"));
  console.log("Static export navigation: " + count + " missing segment aliases added.");
}
module.exports = { normalizeStaticExport };
