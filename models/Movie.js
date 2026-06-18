const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    director: {
      type: String,
      required: true,
      trim: true
    },
    releaseYear: {
      type: Number,
      required: true,
      min: 1900,
      max: 2100
    },
    genre: {
      type: String,
      required: true,
      trim: true
    },
    rating: {
      type: Number,
      min: 0,
      max: 10,
      default: 8
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    posterUrl: {
      type: String,
      required: true
    },
    posterPublicId: {
      type: String,
      required: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movie", movieSchema);
