const fs = require('fs');
const path = require('path');
const https = require('https');
const { exec } = require('child_process');

const productsFile = path.join(__dirname, 'data', 'products.json');
const imagesDir = path.join(__dirname, 'assets', 'images');

// Ensure directory exists
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
}

const products = JSON.parse(fs.readFileSync(productsFile, 'utf8'));

const downloadImage = (url, filename) => {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(filename);
        https.get(url, (response) => {
            if (response.statusCode !== 200) {
                file.close();
                fs.unlink(filename, () => { }); // Delete if failed
                reject(`Status code: ${response.statusCode}`);
                return;
            }
            response.pipe(file);
            file.on('finish', () => {
                file.close();
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(filename, () => { });
            reject(err.message);
        });
    });
};

// Fallback image (1x1 pixel transparent gif or similar, but here we'll just use a reliable placeholder)
const fallbackUrl = "https://dummyimage.com/600x800/e0e0e0/333333.jpg&text=Kaftan+Elegance";

async function processImages() {
    console.log('Starting image download...');

    for (const product of products) {
        const localFilename = `product-${product.id}.jpg`;
        const localPath = path.join(imagesDir, localFilename);
        const publicPath = `assets/images/${localFilename}`;

        console.log(`Processing Product ${product.id}...`);

        try {
            await downloadImage(product.image, localPath);
            console.log(`  Downloaded to ${localPath}`);
        } catch (error) {
            console.error(`  Failed to download original: ${error}`);
            console.log(`  Trying fallback...`);
            try {
                await downloadImage(fallbackUrl, localPath);
                console.log(`  Downloaded fallback.`);
            } catch (fbError) {
                console.error(`  Failed to download fallback: ${fbError}`);
            }
        }

        // Update product image path
        product.image = publicPath;
    }

    // Save updated products.json
    fs.writeFileSync(productsFile, JSON.stringify(products, null, 2), 'utf8');
    console.log('Updated products.json with local paths.');
}

processImages();
