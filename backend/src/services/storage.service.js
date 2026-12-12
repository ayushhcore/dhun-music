const { ImageKit } = require('@imagekit/nodejs');

const ImagekitClient = new ImageKit({
    privateKey: process.env.ImageKit_PRIVATE_KEY,
});

// file: base64 string. folder: "music" or "covers".
async function uploadFile(file, folder = "music") {
    return ImagekitClient.files.upload({
        file,
        fileName: folder + "_" + Date.now(),
        folder: "yt-complete-backend/" + folder
    });
}

module.exports = { uploadFile };
