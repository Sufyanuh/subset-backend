import { Schema, model } from "mongoose";

const StoriesCategorySchema = new Schema(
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
  },
);

export const StoriesCategory = model(
  "storiesCategories",
  StoriesCategorySchema,
);
