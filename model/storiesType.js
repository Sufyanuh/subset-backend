import { Schema, model } from "mongoose";

const StoriesTypeSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    position: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const StoriesType = model("storiesTypes", StoriesTypeSchema);
