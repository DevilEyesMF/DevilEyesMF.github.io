import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = "sources/images/gallery";
const OUT = "sources/images/gallery-thumbs";
const EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);

async function* walk(dir) {
    for (const e of await fs.readdir(dir, { withFileTypes: true })) {
        if (e.name.startsWith("_")) continue; // skips _thumb itself
        const p = path.join(dir, e.name);
        if (e.isDirectory()) yield* walk(p);
        else if (EXT.has(path.extname(e.name).toLowerCase())) yield p;
    }
}

let made = 0;
let skipped = 0;

for await (const file of walk(ROOT)) {
    const rel = path.relative(ROOT, file);
    const { dir, name } = path.parse(rel);
    const outFile = path.join(OUT, dir, `${name}-thumbnail.webp`);

    // skip if the thumbnail exists and is newer than the source
    try {
        const [src, dst] = await Promise.all([fs.stat(file), fs.stat(outFile)]);
        if (dst.mtimeMs >= src.mtimeMs) {
            skipped++;
            continue;
        }
    } catch { }

    await fs.mkdir(path.dirname(outFile), { recursive: true });
    await sharp(file)
        .rotate()
        .resize(512, 512, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 85 })
        .toFile(outFile);
    made++;
}

console.log(`Thumbnails: ${made} created, ${skipped} up to date`);