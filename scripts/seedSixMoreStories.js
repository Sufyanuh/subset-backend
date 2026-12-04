import mongoose from "mongoose";
import dotenv from "dotenv";
import { Stories } from "../model/story.js";
import { StoriesCategory } from "../model/storiesCategory.js";
import { Discover } from "../model/discover.js";
import { User } from "../model/user.js";

dotenv.config();

async function seedSixMoreStories() {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected successfully.");

    const categories = await StoriesCategory.find({}).lean();
    const catMap = {};
    categories.forEach((c) => {
      catMap[c.name.toLowerCase().trim()] = c._id;
    });

    const getCatId = (name, fallback = "editorial") =>
      catMap[name.toLowerCase().trim()] ||
      catMap[fallback] ||
      categories[0]?._id;

    const authorUser =
      (await User.findOne({ username: "nitinbudhiraja" }).lean()) ||
      (await User.findOne({}).lean());
    const authorId = authorUser?._id || null;

    // Sample 18 real image Discover items so every cover and section image is authentic & valid
    const sampledImages = await Discover.aggregate([
      {
        $match: {
          type: "image",
          image: { $regex: "^https://" },
        },
      },
      { $sample: { size: 18 } },
      { $project: { _id: 1, title: 1, image: 1 } },
    ]);

    if (sampledImages.length < 6) {
      throw new Error("Not enough image discoveries in database to seed 6 stories.");
    }

    const pickImg = (i) => sampledImages[i % sampledImages.length];

    const sixStories = [
      // ── STORY 4: Meera Krishnan (Typography & Vernacular Signage) ─────────
      {
        title:
          '<p><em style="font-family: Hatton;">Meera Krishnan</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on vernacular street lettering, bilingual type systems, and print ephemera</p>',
        slug: "meera-krishnan-on-vernacular-street-lettering-and-bilingual-type",
        subtitle:
          "Documenting hand-painted cinema marquees and shopfront letterforms across Chennai and Bangalore to craft contemporary multi-script display typefaces.",
        readTime: "7 min read",
        categories: [getCatId("Typography"), getCatId("Graphic Design")],
        tags: ["typography", "lettering", "print", "archive", "graphic design"],
        status: "published",
        isFeatured: false,
        publishedAt: new Date("2026-12-02T11:00:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        credits: [
          {
            name: "Meera Krishnan",
            website: "https://meerakrishnan.design",
            social: "https://instagram.com/meerakrishnan",
          },
        ],
        coverImage: {
          mediaType: "image",
          sourceType: "discover",
          discover: pickImg(0)._id,
          url: pickImg(0).image,
          alt: "Vernacular Typography Archive",
          caption: "Archival lettering study from Meera Krishnan's studio.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: '<p><span style="font-size: 21px;">Across South Indian urban corridors, hand-painted signage has long served as an unofficial gallery of typographic experimentation. Type designer Meera Krishnan has spent six years cataloging these disappearing letterforms and translating their expressive brushwork into variable multi-script fonts.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 1,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px;"><strong>Preserving Rhythm Across Scripts</strong></span></p><p><span style="font-size: 16px;"><strong>What makes designing harmonious Tamil and Latin companion typefaces fundamentally different from standard Western font development?</strong></span></p><p class="ql-indent-2"><span style="font-size: 16px;">Too often, non-Latin scripts are forced into Latin proportions—flattening their organic loops and counters just to match an x-height. Instead, we start with the calligraphic flow of the regional script first and let its optical weight inform the Latin counterpart.</span></p><p class="ql-indent-2"><span style="font-size: 16px;">When both scripts share a genuine structural temperament rather than mechanical mimicry, bilingual editorial layouts suddenly read with effortless authority.</span></p>',
            },
          },
          {
            layoutType: "left-right",
            order: 2,
            content: { type: "text", text: "" },
            leftContent: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: pickImg(1)._id,
                url: pickImg(1).image,
                caption: "Specimen study I — high-contrast optical curves.",
                alt: "Specimen study I",
              },
            },
            rightContent: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: pickImg(2)._id,
                url: pickImg(2).image,
                caption: "Specimen study II — modular grid exploration.",
                alt: "Specimen study II",
              },
            },
          },
          {
            layoutType: "center",
            order: 3,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px; font-family: Hatton;">"Every hand-painted signboard carries the tempo of the painter\'s wrist—digitizing it means honoring that human pulse, not erasing it."</span></p>',
            },
          },
        ],
      },

      // ── STORY 5: Atelier Vayu (Spatial Design & Architecture) ─────────────
      {
        title:
          '<p><em style="font-family: Hatton;">Atelier Vayu</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on raw lime plaster, monsoon light, and quiet architectural spaces</p>',
        slug: "atelier-vayu-on-raw-lime-plaster-and-quiet-architecture",
        subtitle:
          "How an independent architectural practice in Ahmedabad and Goa is rethinking contemporary hospitality and residential sanctuaries through passive cooling and local masonry.",
        readTime: "6 min read",
        categories: [getCatId("Spatial Design"), getCatId("Culture")],
        tags: ["architecture", "spatial design", "interiors", "craft", "minimalism"],
        status: "published",
        isFeatured: false,
        publishedAt: new Date("2026-12-01T14:00:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        credits: [
          {
            name: "Atelier Vayu",
            website: "https://ateliervayu.in",
            social: "https://instagram.com/ateliervayu",
          },
        ],
        coverImage: {
          mediaType: "image",
          sourceType: "discover",
          discover: pickImg(3)._id,
          url: pickImg(3).image,
          alt: "Atelier Vayu Architectural Study",
          caption: "Material light study from Atelier Vayu.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: '<p><span style="font-size: 21px;">Working with laterite stone, hand-troweled lime plaster, and reclaimed Burma teak, Atelier Vayu builds spaces designed to age gracefully through tropical heat and heavy coastal monsoons.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 1,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px;"><strong>Designing With Shadow Instead of Artificial Light</strong></span></p><p><span style="font-size: 16px;">Rather than sealing buildings behind glass curtain walls and heavy air-conditioning, the studio choreographs deep verandas, perforated brick screens, and central courtyards that let wind and filtered daylight transform the interior hour by hour.</span></p><p class="ql-indent-2"><span style="font-size: 16px;">When a wall is finished with natural lime rather than synthetic paint, it absorbs glare and softens sound. You feel the room cool down the moment you step across the threshold.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 2,
            content: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: pickImg(4)._id,
                url: pickImg(4).image,
                caption: "Tactile surface detail and spatial geometry.",
                alt: "Spatial geometry",
              },
            },
          },
          {
            layoutType: "center",
            order: 3,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px; font-family: Hatton;">"Good architecture doesn\'t fight its climate—it listens to the wind, welcomes the rain, and lets materials gather patina over decades."</span></p>',
            },
          },
        ],
      },

      // ── STORY 6: Zoya Merchant (Editorial Photography & Visual Culture) ───
      {
        title:
          '<p><em style="font-family: Hatton;">Zoya Merchant</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on medium-format portraiture and documenting diaspora subcultures</p>',
        slug: "zoya-merchant-on-medium-format-portraiture-and-diaspora-culture",
        subtitle:
          "Between London, Lahore, and New York, photographer Zoya Merchant captures intimate medium-format portraits that challenge monolithic narratives of South Asian identity.",
        readTime: "8 min read",
        categories: [getCatId("Editorial"), getCatId("Culture")],
        tags: ["photography", "editorial", "portraiture", "culture", "fashion"],
        status: "published",
        isFeatured: false,
        publishedAt: new Date("2026-11-30T16:30:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        credits: [
          {
            name: "Zoya Merchant",
            website: "https://zoyamerchant.com",
            social: "https://instagram.com/zoyamerchant",
          },
        ],
        coverImage: {
          mediaType: "image",
          sourceType: "discover",
          discover: pickImg(5)._id,
          url: pickImg(5).image,
          alt: "Zoya Merchant Editorial Portrait",
          caption: "Medium-format portrait study by Zoya Merchant.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: '<p><span style="font-size: 21px;">Shooting primarily on 120mm film, Zoya Merchant slows the portrait session down to twelve deliberate exposures per roll. Her photographs—spanning underground club nights, family living rooms, and independent fashion editorials—radiate warmth and unhurried presence.</span></p>',
            },
          },
          {
            layoutType: "left-right",
            order: 1,
            content: { type: "text", text: "" },
            leftContent: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: pickImg(6)._id,
                url: pickImg(6).image,
                caption: "Editorial series — natural window light.",
                alt: "Editorial portrait I",
              },
            },
            rightContent: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: pickImg(7)._id,
                url: pickImg(7).image,
                caption: "Behind-the-scenes color test.",
                alt: "Editorial portrait II",
              },
            },
          },
          {
            layoutType: "center",
            order: 2,
            content: {
              type: "text",
              text: '<p><span style="font-size: 16px;"><strong>How does shooting on medium-format film change the relationship between you and the person in front of the camera?</strong></span></p><p class="ql-indent-2"><span style="font-size: 16px;">When there is no glowing LCD screen to check after every frame, both photographer and subject stay completely present in the room. You talk more, you wait for the shoulder to drop, and you click the shutter only when the air between you feels honest.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 3,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px; font-family: Hatton;">"A portrait is never taken—it is negotiated quietly in the pause between conversation and silence."</span></p>',
            },
          },
        ],
      },

      // ── STORY 7: Kora Press (Risograph & Independent Publishing) ──────────
      {
        title:
          '<p><em style="font-family: Hatton;">Kora Press</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on soy-ink zines, tactile paper stocks, and independent print collectives</p>',
        slug: "kora-press-on-soy-ink-zines-and-independent-print-collectives",
        subtitle:
          "How a two-person print studio in Kochi is revitalizing small-run artist books, experimental risograph posters, and community print fairs across India.",
        readTime: "5 min read",
        categories: [getCatId("Risograph"), getCatId("Graphic Design")],
        tags: ["risograph", "printmaking", "publishing", "zines", "graphic design"],
        status: "published",
        isFeatured: false,
        publishedAt: new Date("2026-11-29T09:00:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        credits: [
          {
            name: "Kora Press",
            website: "https://korapress.in",
            social: "https://instagram.com/korapress",
          },
        ],
        coverImage: {
          mediaType: "image",
          sourceType: "discover",
          discover: pickImg(8)._id,
          url: pickImg(8).image,
          alt: "Kora Press Risograph Print",
          caption: "Two-color soy ink print edition by Kora Press.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: '<p><span style="font-size: 21px;">Tucked into a sunlit warehouse in Fort Kochi, Kora Press operates three refurbished Risograph duplicators and a vintage hand-fed letterpress. Every month, they invite illustrators, poets, and graphic designers to collaborate on 200-copy editions that celebrate tactile imperfection.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 1,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px;"><strong>Why Physical Objects Still Anchor Creative Communities</strong></span></p><p><span style="font-size: 16px;">An algorithm can surface an artwork for two seconds and bury it forever. A saddle-stitched zine sits on a coffee table, gets lent to a friend, and carries ink smudges from the afternoon it was printed.</span></p><p class="ql-indent-2"><span style="font-size: 16px;">Our workshops bring together students, veteran printers, and self-taught illustrators around the same press table. Learning how fluorescent pink overprints onto federal blue sparks ideas you simply cannot discover inside an RGB color picker.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 2,
            content: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: pickImg(9)._id,
                url: pickImg(9).image,
                caption: "Limited edition print proofs and paper swatch archive.",
                alt: "Print proofs",
              },
            },
          },
        ],
      },

      // ── STORY 8: Studio Monolith (Branding & Packaging Systems) ───────────
      {
        title:
          '<p><em style="font-family: Hatton;">Studio Monolith</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on sculptural packaging, botanical pigments, and tactile brand worlds</p>',
        slug: "studio-monolith-on-sculptural-packaging-and-botanical-pigments",
        subtitle:
          "Replacing synthetic gloss with raw terracotta, blind debossing, and natural indigo dyes for a new wave of South Asian beauty and wellness houses.",
        readTime: "6 min read",
        categories: [getCatId("Branding"), getCatId("Graphic Design")],
        tags: ["branding", "packaging", "craft", "sustainability", "identity"],
        status: "published",
        isFeatured: false,
        publishedAt: new Date("2026-11-28T13:00:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        credits: [
          {
            name: "Studio Monolith",
            website: "https://studiomonolith.co",
            social: "https://instagram.com/studiomonolith",
          },
        ],
        coverImage: {
          mediaType: "image",
          sourceType: "discover",
          discover: pickImg(10)._id,
          url: pickImg(10).image,
          alt: "Studio Monolith Packaging",
          caption: "Sculptural vessel and tactile identity system by Studio Monolith.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: '<p><span style="font-size: 21px;">Luxury packaging across South Asia is undergoing a quiet revolution. Led by multidisciplinary practices like Studio Monolith, brands are trading heavy foil and plastic laminates for unbleached cotton board, molded agricultural pulp, and refillable ceramic vessels.</span></p>',
            },
          },
          {
            layoutType: "left-right",
            order: 1,
            content: { type: "text", text: "" },
            leftContent: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: pickImg(11)._id,
                url: pickImg(11).image,
                caption: "Tactile packaging detail.",
                alt: "Packaging detail I",
              },
            },
            rightContent: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: pickImg(12)._id,
                url: pickImg(12).image,
                caption: "Material palette and pigment study.",
                alt: "Packaging detail II",
              },
            },
          },
          {
            layoutType: "center",
            order: 2,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px; font-family: Hatton;">"When packaging feels honest in your palm, you don\'t throw it away—you keep it on your shelf as an object in its own right."</span></p>',
            },
          },
        ],
      },

      // ── STORY 9: Vikramaditya Sen (Sound Design & Electronic Music) ───────
      {
        title:
          '<p><em style="font-family: Hatton;">Vikramaditya Sen</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on analog modular synthesis, field recordings, and spatial acoustics</p>',
        slug: "vikramaditya-sen-on-modular-synthesis-and-spatial-acoustics",
        subtitle:
          "How composer Vikramaditya Sen weaves Calcutta monsoon field recordings with modular synthesizers to score contemporary museum installations and independent cinema.",
        readTime: "7 min read",
        categories: [getCatId("Sound & Music"), getCatId("Spatial Design")],
        tags: ["sound design", "music", "spatial audio", "installations", "cinema"],
        status: "published",
        isFeatured: false,
        publishedAt: new Date("2026-11-27T18:00:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        credits: [
          {
            name: "Vikramaditya Sen",
            website: "https://vikramadityasen.audio",
            social: "https://instagram.com/vikramadityasen",
          },
        ],
        coverImage: {
          mediaType: "image",
          sourceType: "discover",
          discover: pickImg(13)._id,
          url: pickImg(13).image,
          alt: "Vikramaditya Sen Acoustic Study",
          caption: "Visual score and sonic architecture by Vikramaditya Sen.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: '<p><span style="font-size: 21px;">Armed with contact microphones and a portable tape deck, composer Vikramaditya Sen captures the metallic hum of tram wires, temple bells at dawn, and rain striking corrugated roofs—feeding those organic textures into bespoke analog modular rigs.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 1,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px;"><strong>Composing for Architecture Rather Than Headphones</strong></span></p><p><span style="font-size: 16px;">When scoring a multi-channel gallery installation, the room itself becomes an instrument. High concrete ceilings stretch bass frequencies into physical vibrations, while directional speakers let visitors walk through distinct harmonic layers as they move across the floor.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 2,
            content: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: pickImg(14)._id,
                url: pickImg(14).image,
                caption: "Acoustic space and light installation study.",
                alt: "Acoustic installation",
              },
            },
          },
          {
            layoutType: "center",
            order: 3,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px; font-family: Hatton;">"Silence is never empty—it is the canvas that allows a single resonant note to hold an entire room."</span></p>',
            },
          },
        ],
      },
    ];

    console.log("Upserting 6 additional stories...");
    for (const storyData of sixStories) {
      await Stories.findOneAndUpdate(
        { slug: storyData.slug },
        storyData,
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      console.log(`✓ Saved story: ${storyData.slug}`);
    }

    const total = await Stories.countDocuments();
    console.log(`Total stories now in database: ${total}`);
    process.exit(0);
  } catch (err) {
    console.error("Error seeding 6 more stories:", err);
    process.exit(1);
  }
}

seedSixMoreStories();
