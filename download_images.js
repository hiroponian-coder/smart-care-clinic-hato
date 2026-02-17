const https = require('https');
const fs = require('fs');
const path = require('path');

const accessKey = 'zU-7A6VqGInX9P8l_yI00y7m_OQx4E25Y5tG07mO7pI'; // Unsplash Access Key
const targetDir = path.join(__dirname, 'images');

const images = [
    { name: 'hero.jpg', query: 'dentist' },
    { name: 'cleaning.jpg', query: 'dental' },
    { name: 'ortho.jpg', query: 'teeth' },
    { name: 'white.jpg', query: 'smile' },
    { name: 'doctor.jpg', query: 'doctor' }
];

function download(url, dest) {
    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            if (res.statusCode === 302 || res.statusCode === 301) {
                download(res.headers.location, dest).then(resolve).catch(reject);
                return;
            }
            if (res.statusCode !== 200) {
                reject(new Error(`Failed to download: ${res.statusCode}`));
                return;
            }
            const file = fs.createWriteStream(dest);
            res.pipe(file);
            file.on('finish', () => {
                file.close();
                resolve();
            });
        }).on('error', (err) => {
            reject(err);
        });
    });
}

function request(options) {
    return new Promise((resolve, reject) => {
        https.get(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => resolve(JSON.parse(data)));
        }).on('error', reject);
    });
}

async function main() {
    if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir);
    }

    for (const img of images) {
        try {
            console.log(`Searching for ${img.name}...`);
            const searchUrl = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(img.query)}&per_page=1&orientation=landscape&client_id=${accessKey}`;
            
            const result = await request(searchUrl);

            if (result.results && result.results.length > 0) {
                const url = result.results[0].urls.regular;
                console.log(`Downloading ${img.name} from ${url}...`);
                await download(url, path.join(targetDir, img.name));
            } else {
                console.log(`No images found for ${img.query}`);
            }
        } catch (error) {
            console.error(`Error processing ${img.name}:`, error.message);
        }
    }
}

main();
