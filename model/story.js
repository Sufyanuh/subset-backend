import crypto from "crypto";
import { Schema, model } from "mongoose";

/**
 * Content Item Schema
 * Represents either a text block (HTML/RichText) or an image block.
 * Images can be manually uploaded or picked from the existing DB Discover collection.
 */
const contentItemSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["text", "image", "audio"],
      required: true,
      default: "text",
    },
    // If type === 'text'
    text: {
      type: String,
      default: "",
    },
    // If type === 'image'
    image: {
      sourceType: {
        type: String,
        enum: ["upload", "discover"],
        default: "upload",
      },
      url: {
        type: String,
        default: "",
      },
      discover: {
        type: Schema.Types.ObjectId,
        ref: "discover",
        default: null,
      },
      caption: {
        type: String,
        default: "",
      },
      alt: {
        type: String,
        default: "",
      },
    },
    // If type === 'audio'
    audio: {
      url: {
        type: String,
        default: "",
      },
      title: {
        type: String,
        default: "",
      },
      caption: {
        type: String,
        default: "",
      },
    },
  },
  { _id: false }
);

/**
 * Section Schema
 * Supports:
 * - 'center': Single centered column
 * - 'left': Left-aligned content
 * - 'right': Right-aligned content
 * - 'left-right': Two-column split layout
 */
const sectionSchema = new Schema(
  {
    layoutType: {
      type: String,
      enum: ["center", "left", "right", "left-right"],
      required: true,
      default: "center",
    },
    order: {
      type: Number,
      default: 0,
    },
    // For single layouts: 'center', 'left', 'right'
    content: {
      type: contentItemSchema,
      default: () => ({ type: "text", text: "" }),
    },
    // For two-column split layout: 'left-right'
    leftContent: {
      type: contentItemSchema,
      default: null,
    },
    rightContent: {
      type: contentItemSchema,
      default: null,
    },
    // Optional column width percentages for 'left-right' split (left + right <= 100)
    splitRatio: {
      left: {
        type: Number,
        min: 10,
        max: 90,
        default: 50,
      },
      right: {
        type: Number,
        min: 10,
        max: 90,
        default: 50,
      },
    },
  },
  { _id: true }
);

/**
 * Main Stories / Blog Schema
 */
const storiesSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Story title is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    subtitle: {
      type: String,
      trim: true,
      default: "",
    },
    coverImage: {
      mediaType: {
        type: String,
        enum: ["image", "video"],
        default: "image",
      },
      sourceType: {
        type: String,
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
      caption: {
        type: String,
        default: "",
      },
    },
    readTime: {
      type: String,
      default: "3 min read",
    },

    // Optional dedicated Story Audio ("Listen to this story")
    storyAudio: {
      url: {
        type: String,
        default: "",
      },
      duration: {
        type: String,
        default: "",
      },
    },

    // Categories (Multiple categories from the categories collection)
    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: "storiesCategories",
        required: true,
      },
    ],

    // Story Type (Linked by ID from storiesTypes collection)
    storyType: {
      type: Schema.Types.ObjectId,
      ref: "storiesTypes",
      default: null,
    },

    // Granular search and filter tags
    tags: {
      type: [String],
      default: [],
      index: true,
    },

    // Author details
    author: {
      type: Schema.Types.ObjectId,
      ref: "user",
      default: null,
    },
    authorType: {
      type: String,
      enum: ["Admin", "User", "Guest"],
      default: "Admin",
    },
    guestAuthor: {
      name: { type: String, default: "" },
      avatar: { type: String, default: "" },
      bio: { type: String, default: "" },
    },

    // Credits (name, website link, social link)
    credits: [
      {
        name: { type: String, trim: true, default: "" },
        website: { type: String, trim: true, default: "" },
        social: { type: String, trim: true, default: "" },
      },
    ],

    // Modular layout-based sections (Unlimited)
    sections: {
      type: [sectionSchema],
      default: [],
    },

    // Publishing workflow
    status: {
      type: String,
      enum: ["draft", "published", "scheduled", "archived"],
      default: "draft",
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },

    // Real-time preview token for admin live preview without public exposure
    previewToken: {
      type: String,
      default: () => crypto.randomUUID(),
      index: true,
    },

    // SEO & Social OpenGraph Metadata
    metaTitle: {
      type: String,
      default: "",
    },
    metaDescription: {
      type: String,
      default: "",
    },
    ogImage: {
      type: String,
      default: "",
    },

    // Stats & Engagement
    viewsCount: {
      type: Number,
      default: 0,
    },
    likesCount: {
      type: Number,
      default: 0,
    },
    savedByUsers: [
      {
        type: Schema.Types.ObjectId,
        ref: "user",
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Auto-generate clean slug before validation if not explicitly provided
storiesSchema.pre("validate", function (next) {
  if (this.title && !this.slug) {
    const plainTitle = this.title.replace(/<[^>]*>?/gm, "").trim();
    this.slug = plainTitle
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  next();
});

export const Stories = model("stories", storiesSchema);
export const Story = Stories;
export default Stories;

