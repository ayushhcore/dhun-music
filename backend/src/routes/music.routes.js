const express = require('express');
const musicController = require('../controllers/music.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 30 * 1024 * 1024 } });

const router = express.Router();

router.post('/upload', authMiddleware.authArtist,
    upload.fields([{ name: 'music', maxCount: 1 }, { name: 'cover', maxCount: 1 }]),
    musicController.createMusic);
router.post('/album', authMiddleware.authArtist, musicController.createAlbum);
router.get('/', authMiddleware.authUser, musicController.getAllMusics);
router.get('/albums', authMiddleware.authUser, musicController.getAlbums);
router.get('/albums/:id', authMiddleware.authUser, musicController.getAlbumById);

module.exports = router;
