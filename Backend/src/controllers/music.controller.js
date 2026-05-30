const albumModel = require("../models/album.model");
const musicModel = require("../models/music.model");
const uploadFile = require("../services/storage.service");
const jwt = require("jsonwebtoken");
async function createMusic(req, res) {
  try {
    const { title } = req.body;
    const file = req.file;

    const result = await uploadFile(file.buffer.toString("base64"));
    const music = await musicModel.create({
      uri: result.url,
      title,
      artist: req.user.id,
    });

    res.status(201).json({
      message: "Music Created Successfully",
      music: {
        id: music._id,
        uri: music.uri,
        title: music.title,
        artist: music.artist,
      },
    });
  } catch (err) {
    console.log(err);
    return res.status(401).json({ message: "Unauthorized" });
  }
}

async function createAlbum(req, res) {
  //
  try {
    const { title, musicIds } = req.body;

    const album = await albumModel.create({
      title,
      artist: req.user.id,
      musics: musicIds,
    });

    res.status(201).json({
      message: "Album Created Successfully",
      album: {
        id: album._id,
        title: album.title,
        artist: album.artist,
        musics: album.musics,
      },
    });
  } catch (err) {
    console.log(err);
    return res.status(401).json({ message: "Unauthorized" });
  }
}

async function getAllMusics(req, res) {
  try {
    const musics = await musicModel.find().populate("artist").limit(10);
    res
      .status(200)
      .json({ message: "Musics fetched successfully", musics: musics });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Failed to fetch musics" });
  }
}

async function getAllAlbums(req, res) {
  const albums = await albumModel
    .find()
    .select("title artist")
    .populate("artist", "username");
  res
    .status(200)
    .json({ message: "Album fetched successfully", albums: albums });
}

async function getAlbumById(req, res) {
  const albumId = req.params.albumId;
  const album = await albumModel
    .findById(albumId)
    .populate("artist", "username")
    .populate({
      path: "musics",
      populate: {
        path: "artist",
        select: "username",
      },
    });
  return res
    .status(201)
    .json({ message: "Album fetched successfully", album: album });
}

module.exports = {
  createMusic,
  createAlbum,
  getAllMusics,
  getAllAlbums,
  getAlbumById,
};
