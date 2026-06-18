const express = require("express");
const Movie = require("../models/Movie");
const { cloudinary, uploadImage } = require("../config/cloudinary");
const { requireAuth } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router.use(requireAuth);

router.get("/", asyncHandler(async (req, res) => {
  const movies = await Movie.find({ createdBy: req.session.user.id }).sort({ createdAt: -1 }).lean();
  res.json({ movies });
}));

router.post("/", upload.single("poster"), asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Poster image is required." });
  }

  const uploadedPoster = await uploadImage(req.file.buffer);

  const movie = await Movie.create({
    ...moviePayload(req.body),
    posterUrl: uploadedPoster.secure_url,
    posterPublicId: uploadedPoster.public_id,
    createdBy: req.session.user.id
  });

  return res.status(201).json({
    message: "Movie created successfully.",
    movie
  });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const movie = await findOwnedMovie(req.params.id, req.session.user.id);
  if (!movie) return notFound(req, res);

  return res.json({ movie });
}));

router.patch("/:id", upload.single("poster"), asyncHandler(updateMovie));
router.put("/:id", upload.single("poster"), asyncHandler(updateMovie));

async function updateMovie(req, res) {
  const movie = await findOwnedMovie(req.params.id, req.session.user.id);
  if (!movie) return notFound(req, res);

  Object.assign(movie, moviePayload(req.body));

  if (req.file) {
    const uploadedPoster = await uploadImage(req.file.buffer);
    await cloudinary.uploader.destroy(movie.posterPublicId);
    movie.posterUrl = uploadedPoster.secure_url;
    movie.posterPublicId = uploadedPoster.public_id;
  }

  await movie.save();
  return res.json({
    message: "Movie updated successfully.",
    movie
  });
}

router.delete("/:id", asyncHandler(async (req, res) => {
  const movie = await findOwnedMovie(req.params.id, req.session.user.id);
  if (!movie) return notFound(req, res);

  await cloudinary.uploader.destroy(movie.posterPublicId);
  await movie.deleteOne();

  return res.json({ message: "Movie deleted successfully." });
}));

function moviePayload(body) {
  const payload = {};

  if (body.title !== undefined) payload.title = body.title;
  if (body.director !== undefined) payload.director = body.director;
  if (body.releaseYear !== undefined) payload.releaseYear = Number(body.releaseYear);
  if (body.genre !== undefined) payload.genre = body.genre;
  if (body.rating !== undefined) payload.rating = Number(body.rating);
  if (body.description !== undefined) payload.description = body.description;

  return payload;
}

function findOwnedMovie(id, userId) {
  return Movie.findOne({ _id: id, createdBy: userId });
}

function notFound(req, res) {
  return res.status(404).json({ message: "Movie not found." });
}

module.exports = router;

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}
