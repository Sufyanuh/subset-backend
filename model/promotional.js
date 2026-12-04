import { Schema, model } from "mongoose";

const PromotionalSchema = new Schema(
  {
    media: {
      mediaType: {
        type: String,
        enum: ["image", "video"],
        default: "image",
      },
      sourceType: {
        type: String,
        enum: ["upload", "discover"],
        default: "upload",
      },
      discover: {
        type: Schema.Types.ObjectId,
        ref: "discover",
        default: null,
      },
      url: {
        type: String,
        default: "",
      },
      thumbnail: {
        type: String,
        default: "",
      },
      alt: {
        type: String,
        default: "",
      },
    },
    text: {
      type: String,
      required: [true, "Promotional text is required"],
      trim: true,
    },
    redirectionUrl: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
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

export const Promotional = model("promotional", PromotionalSchema);
