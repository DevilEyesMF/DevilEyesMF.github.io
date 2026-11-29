import fs from "node:fs";
import path from "node:path";

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp"]);
const ROOT = "sources/images/gallery";

function scan(dir, rel, result) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    if (rel) {
        result[rel] = entries
            .filter((e) => e.isFile() && IMAGE_EXTENSIONS.has(path.extname(e.name).toLowerCase()))
            .map((e) => e.name)
            .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
    }
    for (const e of entries) {
        if (e.isDirectory()) scan(path.join(dir, e.name), rel ? `${rel}/${e.name}` : e.name, result);
    }
    return result;
}

export default function () {
    return scan(ROOT, "", {});
}