const fs = require('fs');
const path = require('path');

function build() {
    const publicDir = path.join(__dirname, 'public');
    const distDir = path.join(__dirname, 'dist');
    const dataDir = path.join(__dirname, 'data');

    if (!fs.existsSync(distDir)) {
        fs.mkdirSync(distDir);
    }

    let html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
    const css = fs.readFileSync(path.join(publicDir, 'style.css'), 'utf8');
    let js = fs.readFileSync(path.join(publicDir, 'app.js'), 'utf8');
    const talks = fs.readFileSync(path.join(dataDir, 'talks.json'), 'utf8');

    // Inline CSS
    html = html.replace(
        '<link rel="stylesheet" href="style.css">',
        `<style>${css}</style>`
    );

    // Embed data and Inline JS
    const embeddedDataScript = `<script>window.EMBEDDED_DATA = ${talks};</script>`;
    html = html.replace(
        '<script src="app.js"></script>',
        `${embeddedDataScript}<script>${js}</script>`
    );

    fs.writeFileSync(path.join(distDir, 'index.html'), html);
    console.log('Build complete! Single file generated at dist/index.html');
}

build();
