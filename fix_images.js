const fs = require('fs');
const https = require('https');
const path = require('path');

const imagesDir = path.join(__dirname, 'assets', 'images');

const replacements = [
    {
        id: 1,
        filename: 'product-1.jpg',
        url: 'https://images.unsplash.com/photo-1596783437086-e0013056d16f?q=80&w=1000&auto=format&fit=crop' // Green dress
    },
    {
        id: 10,
        filename: 'product-10.jpg',
        url: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?q=80&w=1000&auto=format&fit=crop' // Dark/Gold dress (reusing a valid style if needed, or new one)
    }
];

const downloadImage = (url, filename) => {
    return new Promise((resolve, reject) => {
        const filePath = path.join(imagesDir, filename);
        const file = fs.createWriteStream(filePath);

        console.log(`Downloading ${filename} from ${url}...`);

        https.get(url, (response) => {
            if (response.statusCode !== 200) {
                file.close();
                fs.unlink(filePath, () => { });
                reject(`Failed to download ${filename}: Status ${response.statusCode}`);
                return;
            }
            response.pipe(file);
            file.on('finish', () => {
                file.close();
                console.log(`Successfully saved ${filename}`);
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(filePath, () => { });
            reject(`Error downloading ${filename}: ${err.message}`);
        });
    });
};

async function fixImages() {
    for (const item of replacements) {
        try {
            await downloadImage(item.url, item.filename);
        } catch (error) {
            console.error(error);
            // If that fails, try a backup generic fashion image
            console.log(`Retrying ${item.filename} with backup URL...`);
            try {
                await downloadImage('https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?q=80&w=1000&auto=format&fit=crop', item.filename);
            } catch (e) {
                console.error('Backup failed too.');
            }
        }
    }
}

fixImages();
