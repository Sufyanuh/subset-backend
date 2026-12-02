import mongoose from "mongoose";
import dotenv from "dotenv";
import { Stories } from "../model/story.js";
import { StoriesCategory } from "../model/storiesCategory.js";
import { User } from "../model/user.js";

dotenv.config();

async function seedOriginalStories() {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected successfully.");

    // Fetch existing categories
    const categories = await StoriesCategory.find({}).lean();
    const catMap = {};
    categories.forEach((c) => {
      catMap[c.name.toLowerCase().trim()] = c._id;
    });

    const getCatId = (name, fallback = "featured") =>
      catMap[name.toLowerCase().trim()] || catMap[fallback] || categories[0]?._id;

    // Fetch Nitin Budhiraja or first user for author
    const authorUser =
      (await User.findOne({ username: "nitinbudhiraja" }).lean()) ||
      (await User.findOne({}).lean());
    const authorId = authorUser?._id || null;

    const originalStories = [
      // ── STORY 1: Aarav Mehta ──────────────────────────────────────────────
      {
        title: '<p><em style="font-family: Hatton;">Aarav Mehta</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on kinetic typography, architectural lettering, and sensory brand systems</p>',
        slug: "aarav-mehta-on-kinetic-typography-and-sensory-brand-systems",
        subtitle:
          "How physical spaces, vernacular urban signage, and generative code converge to build expressive, human-centered brand identities across Mumbai, London, and Tokyo.",
        readTime: "6 min read",
        categories: [getCatId("Typography"), getCatId("Branding"), getCatId("Featured")],
        tags: ["typography", "branding", "spatial design", "creative direction", "editorial"],
        status: "published",
        isFeatured: true,
        publishedAt: new Date("2026-11-20T10:00:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        coverImage: {
          url: "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1600&q=80",
          alt: "Kinetic typography and graphic compositions",
          caption: "Typographic letterform studies exploring kinetic weight and spatial balance.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: "<p><span style=\"font-family: &quot;SF Pro Display&quot;;\">Aarav Mehta is an interdisciplinary creative director and typographer leading Studio Prana across Mumbai and London. Over the last decade, his studio has pioneered brand systems that reject sterile minimalism in favor of expressive, multi-layered visual languages deeply rooted in South Asian cultural heritage and contemporary technology.</span></p>",
            },
          },
          {
            layoutType: "left-right",
            order: 1,
            content: { type: "text", text: "" },
            leftContent: {
              type: "image",
              image: {
                sourceType: "upload",
                url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
                caption: "Generative grid experiments combining Devnagari and Latin glyphs.",
                alt: "Grid studies",
              },
            },
            rightContent: {
              type: "image",
              image: {
                sourceType: "upload",
                url: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80",
                caption: "Chromolithographic color overlays and screen print trials.",
                alt: "Color overlays",
              },
            },
          },
          {
            layoutType: "center",
            order: 2,
            content: {
              type: "text",
              text: "<p><strong>Your visual systems consistently bridge handcrafted letterforms with generative digital software. How do you maintain an authentic tactile soul when designing for high-density digital environments?</strong></p>",
            },
          },
          {
            layoutType: "center",
            order: 3,
            content: {
              type: "text",
              text: "<p>We always begin away from the screen. Every typeface or identity program at our studio originates as physical ink sketches, woodblock impressions, or photopolymer test proofs.</p><p class=\"ql-indent-1\"><br></p><p class=\"ql-indent-2\">When you digitize too early in the creative cycle, vector anchor points instinctively snap to mathematical grids, stripping away the micro-imperfections that give letterforms warmth and emotion. By preserving spontaneous brush drag and ink bleeds into our digital bezier curves, the resulting typography feels alive and grounded.</p><p class=\"ql-indent-2\"><br></p><p class=\"ql-indent-2\">Design should evoke touch, even through a pane of glass. When an audience encounters a brand identity that honors cultural lineage while fearlessly pushing technological boundaries, they feel that sincerity immediately.</p>",
            },
          },
          {
            layoutType: "center",
            order: 4,
            content: {
              type: "text",
              text: '<p><span style="font-size: 38px; font-family: Hatton;">"Typography is not merely a vehicle for legibility; it is an architectural gesture that commands emotion before a single sentence is consciously read."</span></p>',
            },
          },
        ],
      },

      // ── STORY 2: Tara Sengupta ───────────────────────────────────────────
      {
        title: '<p><em style="font-family: Hatton;">Tara Sengupta</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on tactile risograph printmaking and archival graphic arts</p>',
        slug: "tara-sengupta-on-tactile-risograph-and-archival-graphics",
        subtitle:
          "Navigating the deliberate friction between digital vector precision and analog printmaking accidents inside a sunlit print studio in Berlin.",
        readTime: "5 min read",
        categories: [getCatId("Risograph"), getCatId("Graphic Design"), getCatId("Featured")],
        tags: ["risograph", "printmaking", "editorial", "graphic design", "craft"],
        status: "published",
        isFeatured: true,
        publishedAt: new Date("2026-11-22T14:30:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        coverImage: {
          url: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1600&q=80",
          alt: "Tactile risograph print proofs",
          caption: "Hand-separated risograph layer tests printed on 240gsm unbleached Swedish cotton paper.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: "<p><span style=\"font-family: &quot;SF Pro Display&quot;;\">Tara Sengupta is a Calcutta-born illustrator, printmaker, and art director based in Berlin. Her practice centers on analog duplicator processes, limited-run artist monographs, and botanical archives that re-examine the forgotten industrial techniques of the mid-twentieth century.</span></p>",
            },
          },
          {
            layoutType: "center",
            order: 1,
            content: {
              type: "image",
              image: {
                sourceType: "upload",
                url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1600&q=80",
                caption: "Pressroom workspace at Atelier Sengupta, Kreuzberg.",
                alt: "Studio workspace",
              },
            },
          },
          {
            layoutType: "center",
            order: 2,
            content: {
              type: "text",
              text: "<p><strong>In an era dominated by hyper-speed digital rendering and instant generative graphics, what keeps you tethered to the physical Risograph drum?</strong></p>",
            },
          },
          {
            layoutType: "center",
            order: 3,
            content: {
              type: "text",
              text: "<p>With digital tools, every pixel is infinitely undoable. You can calibrate lighting, contrast, and alignment down to mathematical perfection. But perfection in design is often synonymous with emotional sterility.</p><p class=\"ql-indent-1\"><br></p><p class=\"ql-indent-2\">The Risograph duplicator is inherently rebellious. It misregisters colors by half a millimeter; the rice-bran oil ink sits on cotton fibers with uneven saturation; paper dust creates micro-textures that you could never anticipate. Those happy accidents are where the work discovers its soul.</p><p class=\"ql-indent-2\"><br></p><p class=\"ql-indent-2\">When someone holds a hand-pulled print or a limited-edition publication in their hands, they immediately perceive the weight, the smell of soy ink, and the human time invested into that object.</p>",
            },
          },
          {
            layoutType: "center",
            order: 4,
            content: {
              type: "text",
              text: '<p><span style="font-size: 38px; font-family: Hatton;">"Printmaking teaches you patience in a culture obsessed with immediacy. It forces you to embrace the accident as intentional craft."</span></p>',
            },
          },
        ],
      },

      // ── STORY 3: Kabir Varma ─────────────────────────────────────────────
      {
        title: '<p><em style="font-family: Hatton;">Kabir Varma</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on acoustic identities and spatial audio in digital interfaces</p>',
        slug: "kabir-varma-on-acoustic-identities-and-spatial-audio",
        subtitle:
          "How ambient sound design, frequency textures, and responsive micro-haptics shape user perception in next-generation spatial computing and brand worlds.",
        readTime: "7 min read",
        categories: [getCatId("Sound & Music"), getCatId("Spatial Design"), getCatId("Featured")],
        tags: ["sound design", "interaction", "spatial audio", "experience design"],
        status: "published",
        isFeatured: true,
        publishedAt: new Date("2026-11-25T11:00:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        coverImage: {
          url: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80",
          alt: "Harmonic frequencies and ambient spatial waveforms",
          caption: "Acoustic modeling studies examining resonance curves in spatial environments.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: "<p><span style=\"font-family: &quot;SF Pro Display&quot;;\">Kabir Varma is an acoustic architect and sound designer splitting his time between Tokyo and Bangalore. His studio crafts bespoke sonic brand languages, spatial interface feedback, and auditory architectures for interactive installations and forward-thinking digital products.</span></p>",
            },
          },
          {
            layoutType: "left-right",
            order: 1,
            content: { type: "text", text: "" },
            leftContent: {
              type: "image",
              image: {
                sourceType: "upload",
                url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
                caption: "Physical sound chamber testing reverberation across brutalist concrete forms.",
                alt: "Concrete acoustic space",
              },
            },
            rightContent: {
              type: "image",
              image: {
                sourceType: "upload",
                url: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80",
                caption: "Modular synthesizer patch design and analog filtering racks.",
                alt: "Synthesizer racks",
              },
            },
          },
          {
            layoutType: "center",
            order: 2,
            content: {
              type: "text",
              text: "<p><strong>Sound is often treated as an afterthought in digital product design—a generic chime or click added in the final sprint. Why is acoustic architecture foundational to brand identity?</strong></p>",
            },
          },
          {
            layoutType: "center",
            order: 3,
            content: {
              type: "text",
              text: "<p>Hearing is our fastest sensory receptor; humans process auditory triggers almost twice as fast as visual cues. Long before your eyes register a UI transition or a logo animation, your auditory cortex has already formed an emotional impression.</p><p class=\"ql-indent-1\"><br></p><p class=\"ql-indent-2\">When we compose an acoustic brand signature, we draw heavily on classical modal intervals and organic percussive resonance—ceramic taps, stretched goat-skin khol drums, resonant bell brass—and synthesize them into concise spatial micro-tones.</p><p class=\"ql-indent-2\"><br></p><p class=\"ql-indent-2\">The goal is never to be loud or invasive. Great sonic architecture feels like ambient oxygen: subtle, orienting, and reassuringly present.</p>",
            },
          },
        ],
      },

      // ── STORY 4: Studio Forma ────────────────────────────────────────────
      {
        title: '<p><em style="font-family: Hatton;">Studio Forma</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on tactile packaging, indigenous fibers, and minimalist luxury</p>',
        slug: "studio-forma-on-tactile-packaging-and-indigenous-fibers",
        subtitle:
          "Re-engineering modern packaging through indigenous banana fibers, unbleached cotton pulp, and sculptural vessel silhouettes between Colombo and New York.",
        readTime: "4 min read",
        categories: [getCatId("Branding"), getCatId("Graphic Design"), getCatId("Editorial")],
        tags: ["packaging", "sustainability", "branding", "art direction", "craft"],
        status: "published",
        isFeatured: false,
        publishedAt: new Date("2026-11-27T09:00:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        coverImage: {
          url: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1600&q=80",
          alt: "Sculptural vessel and tactile packaging study",
          caption: "Minimalist ceramic packaging and embossed fibrous paper boxes for Studio Forma.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: "<p><span style=\"font-family: &quot;SF Pro Display&quot;;\">Founded by Maya Roy and Dev Patel, Studio Forma operates out of Colombo and New York. The multidisciplinary studio reimagines packaging design by replacing non-biodegradable plastics with regional agrarian byproducts and sculpted architectural silhouettes.</span></p>",
            },
          },
          {
            layoutType: "center",
            order: 1,
            content: {
              type: "text",
              text: "<p><strong>How do you redefine luxury in packaging when moving away from glossy foil stampings and plastic lamination?</strong></p>",
            },
          },
          {
            layoutType: "center",
            order: 2,
            content: {
              type: "text",
              text: "<p>The historical definition of luxury relied on synthetic gloss, heavy weights, and artificial perfection. Today, true sophistication lies in restraint, provenance, and tactile honesty.</p><p class=\"ql-indent-1\"><br></p><p class=\"ql-indent-2\">When a consumer touches a vessel cast from raw terracotta or opens a box pressed from agricultural banana bark fibers, they feel an authenticity that no petroleum laminate can ever emulate. Sustainability doesn't require visual sacrifice; it creates a richer, more poetic sensory dialogue.</p>",
            },
          },
        ],
      },

      // ── STORY 5: Rohan Das ───────────────────────────────────────────────
      {
        title: '<p><em style="font-family: Hatton;">Rohan Das</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on the balance between minimalism and South Asian craft traditions</p>',
        slug: "rohan-das-on-minimalism-and-south-asian-craft-traditions",
        subtitle:
          "Exploring intentional spatial restraint, unvarnished natural timber, and hand-loomed textiles inside contemporary lifestyle sanctuaries across Kyoto and Delhi.",
        readTime: "5 min read",
        categories: [getCatId("Spatial Design"), getCatId("Culture"), getCatId("Editorial")],
        tags: ["interiors", "craft", "architecture", "minimalism", "culture"],
        status: "published",
        isFeatured: false,
        publishedAt: new Date("2026-11-28T16:00:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        coverImage: {
          url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
          alt: "Minimalist interior with natural light and handcrafted wood",
          caption: "Light studies and hand-loomed textile panels inside the Kyoto pavilion project.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: "<p><span style=\"font-family: &quot;SF Pro Display&quot;;\">Rohan Das is an interior architect and spatial director leading Atelier Vayu. His work synthesizes the contemplative silence of Japanese architecture with the rich, textured warmth of South Asian vernacular craftsmanship.</span></p>",
            },
          },
          {
            layoutType: "center",
            order: 1,
            content: {
              type: "text",
              text: "<p><strong>What is the core philosophy guiding Atelier Vayu when designing spaces that cultivate stillness?</strong></p>",
            },
          },
          {
            layoutType: "center",
            order: 2,
            content: {
              type: "text",
              text: "<p>We view space as an instrument of psychological de-acceleration. Our everyday lives are oversaturated with visual noise, notifications, and velocity.</p><p class=\"ql-indent-1\"><br></p><p class=\"ql-indent-2\">When you enter a room composed of hand-plastered lime walls, natural unlacquered cedar, and sunlight filtered through raw linen, your nervous system immediately downshifts. True luxury in our contemporary world is quietness.</p>",
            },
          },
        ],
      },
    ];

    // Remove any incomplete old stories and insert fresh verified ones
    console.log("Upserting original stories...");
    for (const storyData of originalStories) {
      await Stories.findOneAndUpdate(
        { slug: storyData.slug },
        storyData,
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      console.log(`✓ Saved story: ${storyData.slug}`);
    }

    const count = await Stories.countDocuments();
    console.log(`Total stories in database: ${count}`);
    process.exit(0);
  } catch (error) {
    console.error("Error seeding original stories:", error);
    process.exit(1);
  }
}

seedOriginalStories();
