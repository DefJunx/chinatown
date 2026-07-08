import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const source = readFileSync("lib/menu-data.ts", "utf8");
const ids = [...source.matchAll(/id: "([^"]+)"/g)].map((match) => match[1]);

const missing = ids.flatMap((id) => {
  const image = `/menu-images/${id}.webp`;

  if (!source.includes(`image: "${image}"`)) return [`${id}: missing image`];
  if (!existsSync(join("public", image.replace(/^\//, "")))) {
    return [`${id}: missing file ${image}`];
  }
  return [];
});

if (missing.length) {
  console.error(missing.join("\n"));
  process.exit(1);
}

console.log(`${ids.length} menu images ok`);
