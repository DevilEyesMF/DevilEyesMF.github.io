export default function (eleventyConfig) {
    eleventyConfig.addPassthroughCopy("bootstrap");
    eleventyConfig.addPassthroughCopy("bootstrap-icons");
    eleventyConfig.addPassthroughCopy("fancybox");
    eleventyConfig.addPassthroughCopy("justifiedgallery");
    eleventyConfig.addPassthroughCopy("js");
    eleventyConfig.addPassthroughCopy("scss");
    eleventyConfig.addPassthroughCopy("sources");
    eleventyConfig.addPassthroughCopy("favicon.ico");
    eleventyConfig.addPassthroughCopy("CNAME");
    eleventyConfig.addPassthroughCopy("robots.txt");

    eleventyConfig.addFilter("galleryPath", (url) =>
        url.split("/").filter(Boolean).slice(2).join("/")
    );

    eleventyConfig.addFilter("thumbName", (file) =>
        file.replace(/\.[^.]+$/, "") + "-thumbnail.webp"
    );

    eleventyConfig.addFilter("breadcrumbs", (url, pages) => {
        const parts = url.split("/").filter(Boolean); // e.g. ["en", "gallery", "motorsports", "f1"]
        const crumbs = [];
        for (let i = 2; i <= parts.length; i++) {
            const crumbUrl = "/" + parts.slice(0, i).join("/") + "/";
            const found = pages.find((p) => p.url === crumbUrl);
            crumbs.push({ url: crumbUrl, title: found ? found.data.title : parts[i - 1] });
        }
        return crumbs;
    });

    eleventyConfig.addFilter("childPages", (pages, url, direction = "desc") => {
        const depth = url.split("/").filter(Boolean).length + 1;
        const dir = direction === "asc" ? 1 : -1;
        return pages
            .filter((p) => p.url.startsWith(url) && p.url !== url && p.url.split("/").filter(Boolean).length === depth)
            .sort(
                (a, b) =>
                    dir * ((Number(a.data.order) || 999) - (Number(b.data.order) || 999)) ||
                    (a.data.title ?? "").localeCompare(b.data.title ?? "")
            );
    });

    return {
        htmlTemplateEngine: "njk",
        dir: {
            input: "src",
            output: "_site",
            includes: "_includes",
        },
    };
}