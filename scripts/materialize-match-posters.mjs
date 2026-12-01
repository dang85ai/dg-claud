import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import ts from "typescript";
const code = ts.transpileModule(await readFile("lib/match-posters.ts", "utf8"), {compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const { matchPosters } = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
await mkdir("public/assets/match-posters", { recursive: true });
for (const match of matchPosters) {
  const encoded = await readFile(join("assets/match-posters", match.date + ".png.base64"), "utf8");
  const input = Buffer.from(encoded.trim(), "base64");
  const meta = await sharp(input).metadata();
  if (!meta.width || !meta.height || meta.width < 1000 || meta.width !== meta.height) throw new Error("Invalid poster: " + match.date);
  await sharp(input).resize({width:1254,withoutEnlargement:true}).webp({quality:92,effort:6}).toFile("public" + match.poster);
}
console.log("Prepared " + matchPosters.length + " match posters.");
