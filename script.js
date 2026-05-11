const { JSDOM } = require("jsdom");
const { createWriteStream, createReadStream } = require("node:fs");
const { createInterface } = require("node:readline");

(async () => {
    const links = [];

    const importedLinks = createReadStream("import.csv");

    const rl = createInterface({
        input: importedLinks,
        crlfDelay: Infinity
    });

    for await (const line of rl) {
        if (line.trim()) {
            links.push(line.trim());
        }
    }

    console.log("Total Links:", links.length);

    let count = 0;

    const fileSystem = createWriteStream("./products.csv");

    fileSystem.write("Title,Price,Image\n");

    for (const link of links) {
        try {
            const res = await fetch(link);

            if (!res.ok) {
                console.log(`Failed: ${link}`);
                continue;
            }

            const html = await res.text();

            const parser = new JSDOM(html);

            const doc = parser.window.document;

            const title =
                doc.querySelector("h1")?.textContent?.trim() || "";

            const price =
                doc.querySelector(".price")?.textContent?.trim() || "";

            const image =
                doc.querySelector("img.wp-post-image")?.src || "";

            const row = `"${title.replace(/"/g, '""')}","${price.replace(/"/g, '""')}","${image.replace(/"/g, '""')}"\n`;

            fileSystem.write(row);

            console.log("Fetch Items count:", ++count);

        } catch (err) {
            console.log(`Error processing ${link}`);
            console.log(err.message);
        }
    }

    fileSystem.end();

    console.log("Done.");
})();