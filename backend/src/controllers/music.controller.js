const musicModel = require('../models/music.model.js');
const albumModel = require('../models/album.model.js');
const { uploadFile } = require('../services/storage.service');

async function createMusic(req, res) {
    const { title } = req.body;
    const audio = req.files?.music?.[0];
    const cover = req.files?.cover?.[0];

    if (!title || !audio) return res.status(400).json({ message: "Title and an audio file are required" });
    if (!audio.mimetype.startsWith('audio/')) return res.status(400).json({ message: "The music file must be audio" });
    if (cover && !cover.mimetype.startsWith('image/')) return res.status(400).json({ message: "The cover must be an image" });

    const song = await uploadFile(audio.buffer.toString('base64'), 'music');
    const art = cover ? await uploadFile(cover.buffer.toString('base64'), 'covers') : null;

    const music = await musicModel.create({
        uri: song.url,
        coverUrl: art?.url,
        title,
        artist: req.user.id
    });

    res.status(201).json({
        message: "Music created successfully",
        music: { id: music._id, uri: music.uri, coverUrl: music.coverUrl, title: music.title, artist: music.artist }
    });
}

async function createAlbum(req, res) {
    const { title, musics } = req.body;
    if (!title) return res.status(400).json({ message: "Album title is required" });

    const album = await albumModel.create({ title, musics: musics || [], artist: req.user.id });
    res.status(201).json({
        message: "Album created successfully",
        album: { id: album._id, title: album.title, musics: album.musics, artist: album.artist }
    });
}

async function getAllMusics(req, res) {
    const q = (req.query.q || '').trim();
    const filter = q ? { title: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } } : {};
    const musics = await musicModel.find(filter).sort({ _id: -1 }).populate('artist', 'username');
    res.status(200).json({ message: "Musics fetched successfully", musics });
}

async function getAlbums(req, res) {
    const albums = await albumModel.find().sort({ _id: -1 })
        .populate('artist', 'username').populate('musics', 'coverUrl title');
    res.status(200).json({ albums });
}

async function getAlbumById(req, res) {
    const album = await albumModel.findById(req.params.id)
        .populate('artist', 'username')
        .populate({ path: 'musics', populate: { path: 'artist', select: 'username' } });
    if (!album) return res.status(404).json({ message: "Album not found" });
    res.status(200).json({ album });
}

module.exports = { createMusic, createAlbum, getAllMusics, getAlbums, getAlbumById };
