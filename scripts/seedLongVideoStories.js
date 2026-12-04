import mongoose from "mongoose";
import dotenv from "dotenv";
import { Stories } from "../model/story.js";
import { StoriesCategory } from "../model/storiesCategory.js";
import { User } from "../model/user.js";

dotenv.config();

async function seedLongVideoStories() {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected successfully.");

    const categories = await StoriesCategory.find({}).lean();
    const catMap = {};
    categories.forEach((c) => {
      catMap[c.name.toLowerCase().trim()] = c._id;
    });

    const getCatId = (name, fallback = "featured") =>
      catMap[name.toLowerCase().trim()] || catMap[fallback] || categories[0]?._id;

    const authorUser =
      (await User.findOne({ username: "nitinbudhiraja" }).lean()) ||
      (await User.findOne({}).lean());
    const authorId = authorUser?._id || null;

    const longStories = [
      // ── LONG STORY 1: Loudmouth Film (Vimeo Hero + Embedded Vimeo + Multi-section Q&A) ──
      {
        title:
          '<p><em style="font-family: Hatton;">Loudmouth Film</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on kinetic storytelling, commercial cinema, and visual rhythm across Mumbai</p>',
        slug: "loudmouth-film-on-kinetic-storytelling-and-commercial-cinema",
        subtitle:
          "Inside the Mumbai production house crafting high-energy narrative films, rhythmic soundscapes, and culturally resonant visual campaigns that bridge independent cinema with global brand storytelling.",
        readTime: "9 min read",
        categories: [
          getCatId("Editorial"),
          getCatId("Sound & Music"),
          getCatId("Featured"),
        ],
        tags: ["film", "direction", "cinematography", "motion", "storytelling"],
        status: "published",
        isFeatured: true,
        publishedAt: new Date("2026-12-03T10:00:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        credits: [
          {
            name: "Loudmouth Film",
            website: "https://loudmouthfilm.com",
            social: "https://instagram.com/loudmouthfilm",
          },
        ],
        coverImage: {
          mediaType: "video",
          sourceType: "discover",
          discover: new mongoose.Types.ObjectId("69b1d9de903e20ad323a21d8"),
          url: "https://player.vimeo.com/video/1161354701?badge=0&autopause=0&player_id=0&app_id=58479",
          thumbnail:
            "https://i.vimeocdn.com/video/2120856652-33af5b1a8c34ab8e7612588665400a9b24a73b1673c59a9c0d72486acd68a183-d_1280?region=us",
          alt: "Loudmouth Film Campaign Reel",
          caption: "Directed by Aakash Bhatia & team at Loudmouth Film.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: '<p><span style="font-size: 21px;">Founded in Mumbai, Loudmouth Film has carved out a distinctive voice in contemporary South Asian filmmaking. Moving fluidly between music-driven commercial spots, experimental short films, and stylized visual essays, the collective approaches every frame with tactile camera movement and unapologetic cultural specificity.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 1,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px;"><strong>Finding Tempo Before the First Frame</strong></span></p><p><span style="font-size: 16px;">Every project at Loudmouth begins not with a rigid storyboard, but with a sonic moodboard. Before lenses are selected or lighting plots are drawn, the directors build an acoustic blueprint—percussive street recordings, polyrhythmic cuts, and vocal cadences that dictate how the camera will breathe on set.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 2,
            content: {
              type: "text",
              text: '<p><span style="font-size: 16px;"><strong>How do you balance the high-speed constraints of commercial production with the visual experimentation usually reserved for independent cinema?</strong></span></p><p class="ql-indent-2"><span style="font-size: 16px;">Commercial work often gets treated as a purely functional exercise—deliver the product shot, hit the tagline, move on. We push back against that instinct from the very first treatment call. Even inside a forty-five second spot, there is room for visual surprise, unexpected framing, and genuine human humor.</span></p><p class="ql-indent-2"><span style="font-size: 16px;">When clients see that bold pacing and authentic casting actually make an audience stop scrolling and replay a film twice, the conversation shifts from playing it safe to taking calculated creative leaps together.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 3,
            content: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: new mongoose.Types.ObjectId("69b1dc01903e20ad323a2210"),
                url: "https://player.vimeo.com/video/1133387627?badge=0&autopause=0&player_id=0&app_id=58479",
                caption:
                  "Rhythmic visual campaign directed by Aakash Bhatia with music collaboration.",
                alt: "Loudmouth Film Music Campaign",
              },
            },
          },
          {
            layoutType: "center",
            order: 4,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px; font-family: Hatton;">"A film doesn\'t start working when the edit locks—it starts working the moment the rhythm feels inevitable, like you couldn\'t cut a single frame earlier or later."</span></p>',
            },
          },
          {
            layoutType: "left-right",
            order: 5,
            content: { type: "text", text: "" },
            leftContent: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: new mongoose.Types.ObjectId("6b11ea72b907d7beb531b384"),
                url: "https://subsetdevv1.s3.us-east-1.amazonaws.com/1796316952930-_828507462_18199056877381507_8782277013060060653_n(1).jpg",
                caption: "Visual texture and lighting study.",
                alt: "Lighting study frame",
              },
            },
            rightContent: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: new mongoose.Types.ObjectId("6b11ea72b907d7beb531b383"),
                url: "https://subsetdevv1.s3.us-east-1.amazonaws.com/1796316952865-_722859079_18187282534381507_6223538576372465795_n.jpg",
                caption: "Color grading and composition frame.",
                alt: "Color composition frame",
              },
            },
          },
          {
            layoutType: "center",
            order: 6,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px;"><strong>Casting Real Texture Over Polished Archetypes</strong></span></p><p><span style="font-size: 16px;"><strong>What role does street casting and local collaboration play in giving your films their unmistakable energy?</strong></span></p><p class="ql-indent-2"><span style="font-size: 16px;">You can spend half a budget on anamorphic glass and cranes, yet if the faces in front of the lens feel rehearsed or generic, the frame goes flat immediately. We spend weeks scouting non-actors, dancers, shopkeepers, and musicians whose physical posture carries a lived history.</span></p><p class="ql-indent-2"><span style="font-size: 16px;">Our crew operates the same way—cinematographers, production designers, and sound mixers are invited into the script stage early so every department owns the visual thesis rather than merely executing a checklist.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 7,
            content: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: new mongoose.Types.ObjectId("69bae61b903e20ad323ad742"),
                url: "https://player.vimeo.com/video/1031970418?badge=0&autopause=0&player_id=0&app_id=58479",
                caption:
                  "Selected film archive exploring movement, texture, and kinetic framing.",
                alt: "Loudmouth Film Archive",
              },
            },
          },
          {
            layoutType: "center",
            order: 8,
            content: {
              type: "text",
              text: '<p><span style="font-size: 16px;">Looking ahead, the collective is expanding into long-form documentary portraits and episodic visual essays—carrying the punchy economy of short-form cinema into slower, more contemplative spaces where South Asian stories can unfold without rush.</span></p>',
            },
          },
        ],
      },

      // ── LONG STORY 2: Early Man Film (Vimeo Hero + Embedded Vimeo + Deep Craft Essay) ──
      {
        title:
          '<p><em style="font-family: Hatton;">Early Man Film</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on deadpan humor, visual restraint, and the art of modern Indian storytelling</p>',
        slug: "early-man-film-on-deadpan-humor-and-visual-restraint",
        subtitle:
          "How director Ayappa KM and producer Anand Menon built a production house celebrated for razor-sharp timing, understated comedy, and meticulously designed visual worlds.",
        readTime: "8 min read",
        categories: [
          getCatId("Culture"),
          getCatId("Editorial"),
          getCatId("Featured"),
        ],
        tags: ["cinema", "advertising", "culture", "art direction", "film"],
        status: "published",
        isFeatured: true,
        publishedAt: new Date("2026-12-04T06:00:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        credits: [
          {
            name: "Early Man Film",
            website: "https://earlymanfilm.com",
            social: "https://instagram.com/earlymanfilm",
          },
        ],
        coverImage: {
          mediaType: "video",
          sourceType: "discover",
          discover: new mongoose.Types.ObjectId("69b5ccee903e20ad323a5b73"),
          url: "https://player.vimeo.com/video/697325680?badge=0&autopause=0&player_id=0&app_id=58479",
          thumbnail:
            "https://i.vimeocdn.com/video/2057682536-659d61c90f6d72c52f6716534214aa3eb86b4becb05285a58d3b1b7bc85466f4-d_1280?region=us",
          alt: "Early Man Film Showcase",
          caption: "Selected directorial work by Early Man Film.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: '<p><span style="font-size: 21px;">Over the past decade, Early Man Film has quietly rewritten the grammar of Indian commercial cinema. Rejecting melodrama and over-explained punchlines, their films lean into deadpan stillness, hyper-detailed production design, and an affectionate eye for the absurdities of everyday life.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 1,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px;"><strong>The Discipline of Holding a Static Frame</strong></span></p><p><span style="font-size: 16px;">In a visual ecosystem engineered to hijack attention every two seconds, holding a locked-off wide shot feels almost radical. When the camera refuses to cut away, the viewer\'s eye begins to wander into the background—noticing a crooked calendar, a flickering tube light, or the micro-expression of an extra sitting quietly at the edge of the room.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 2,
            content: {
              type: "text",
              text: '<p><span style="font-size: 16px;"><strong>Comedy is notoriously fragile—one wrong beat in the edit or an overly eager performance can collapse the entire joke. How do you protect subtlety on a busy set?</strong></span></p><p class="ql-indent-2"><span style="font-size: 16px;">The secret is treating comedy with the exact same gravity as a serious drama. The moment an actor knows they are supposed to be funny, the spell breaks. We tell performers to play the situation with complete sincerity—as if the most ridiculous premise in the script is an ordinary Tuesday afternoon.</span></p><p class="ql-indent-2"><span style="font-size: 16px;">Production design carries half the comedic weight too. A meticulously aged wallpaper, the exact shade of institutional mint paint, or a vintage steel tiffin box sets up the world before a single line of dialogue is spoken.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 3,
            content: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: new mongoose.Types.ObjectId("69b5cf0e903e20ad323a5bbb"),
                url: "https://player.vimeo.com/video/235522789?badge=0&autopause=0&player_id=0&app_id=58479",
                caption:
                  "Anand Menon & Subodh Gupta — sculptural cinema and spatial narrative.",
                alt: "Early Man Film Art Collaboration",
              },
            },
          },
          {
            layoutType: "center",
            order: 4,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px; font-family: Hatton;">"Restraint is the hardest tool in filmmaking. Knowing what to leave out of the frame is what gives the remaining details their gravity."</span></p>',
            },
          },
          {
            layoutType: "left-right",
            order: 5,
            content: { type: "text", text: "" },
            leftContent: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: new mongoose.Types.ObjectId("6b11ea72b907d7beb531b385"),
                url: "https://subsetdevv1.s3.us-east-1.amazonaws.com/1796316952945-_828507462_18199056877381507_8782277013060060653_n.jpg",
                caption: "Atmospheric frame study.",
                alt: "Atmospheric visual",
              },
            },
            rightContent: {
              type: "text",
              text: '<p><span style="font-size: 21px;"><strong>Designing Worlds That Feel Lived-In</strong></span></p><p><span style="font-size: 16px;">Every prop on an Early Man set is sourced with archival obsession. Instead of pristine studio builds, the art department hunts through regional flea markets, local hardware stores, and family attics to assemble environments that feel unmistakably real.</span></p><p><span style="font-size: 16px;">That commitment to texture allows their stories to travel effortlessly across geographies: the more hyper-local the detail, the more universally human it resonates.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 6,
            content: {
              type: "text",
              text: '<p><span style="font-size: 16px;">Whether collaborating with contemporary sculptors, independent musicians, or iconic national brands, Early Man Film continues to prove that intelligence, patience, and dry wit never go out of style.</span></p>',
            },
          },
        ],
      },

      // ── LONG STORY 3: Design Brew & Manav Dhiman (Motion Design + 3D Vimeo Showcase) ──
      {
        title:
          '<p><em style="font-family: Hatton;">Design Brew</em><span style="font-family: &quot;SF Pro Display&quot;;"> </span>on kinetic brand worlds, tactile 3D motion, and designing for fluid screens</p>',
        slug: "design-brew-on-kinetic-brand-worlds-and-tactile-3d-motion",
        subtitle:
          "Exploring how motion design has evolved from an end-of-pipeline flourish into the primary architectural layer of modern brand identities and interactive digital products.",
        readTime: "7 min read",
        categories: [
          getCatId("Branding"),
          getCatId("Graphic Design"),
          getCatId("Featured"),
        ],
        tags: ["motion design", "3d", "branding", "typography", "digital craft"],
        status: "published",
        isFeatured: true,
        publishedAt: new Date("2026-12-04T09:00:00.000Z"),
        author: authorId,
        guestAuthor: {
          name: "Nitin Budhiraja",
          bio: "Founder & Creative Director at SUB•SET.",
        },
        credits: [
          {
            name: "Design Brew",
            website: "https://designbrew.co",
            social: "https://instagram.com/designbrew",
          },
        ],
        coverImage: {
          mediaType: "video",
          sourceType: "discover",
          discover: new mongoose.Types.ObjectId("69bf16c6903e20ad323b1bf3"),
          url: "https://player.vimeo.com/video/661566500?badge=0&autopause=0&player_id=0&app_id=58479",
          thumbnail:
            "https://i.vimeocdn.com/video/1337929471-2e051c044dd0ad7928a1db57b20e8d0c039ad77da2ae6569f2e2d84a02241a25-d_1280?region=us",
          alt: "Design Brew Motion Reel",
          caption: "Kinetic motion identity and 3D explorations by Design Brew.",
        },
        sections: [
          {
            layoutType: "center",
            order: 0,
            content: {
              type: "text",
              text: '<p><span style="font-size: 21px;">Static brand guidelines used to define a company for a decade. Today, a brand lives primarily in motion—inside loading states, spatial transitions, social loops, and tactile 3D product reveals. Design Brew sits at the forefront of this shift, treating choreography and physics as core identity pillars.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 1,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px;"><strong>Choreographing Physics Into Brand Behavior</strong></span></p><p><span style="font-size: 16px;"><strong>When you start a motion identity project, how do you translate an abstract brand attribute—like warmth or precision—into easing curves and material shaders?</strong></span></p><p class="ql-indent-2"><span style="font-size: 16px;">We build a physics vocabulary before touching a single logo animation. Does this brand move like heavy brushed aluminum sliding on tracks, or like linen catching a coastal breeze? Once you define mass, friction, and elasticity, every subsequent animation—from a micro-interaction to a thirty-second launch film—naturally speaks the same dialect.</span></p><p class="ql-indent-2"><span style="font-size: 16px;">Materiality matters just as much. Adding subtle surface grain, chromatic imperfection, and physically accurate light bounce keeps 3D motion feeling tactile rather than sterile.</span></p>',
            },
          },
          {
            layoutType: "center",
            order: 2,
            content: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: new mongoose.Types.ObjectId("69c17865903e20ad323b3b96"),
                url: "https://player.vimeo.com/video/850081699?badge=0&autopause=0&player_id=0&app_id=58479",
                caption:
                  "Motion & 3D directional study featuring Manav Dhiman.",
                alt: "3D Motion Direction Study",
              },
            },
          },
          {
            layoutType: "center",
            order: 3,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px; font-family: Hatton;">"Motion is no longer decoration layered onto finished graphics—it is the architecture that determines how an identity feels in your hands."</span></p>',
            },
          },
          {
            layoutType: "left-right",
            order: 4,
            content: { type: "text", text: "" },
            leftContent: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: new mongoose.Types.ObjectId("6b11ea72b907d7beb531b388"),
                url: "https://subsetdevv1.s3.us-east-1.amazonaws.com/1796316952951-_920476960_18204665578381507_4384904462630625231_n.jpg",
                caption: "Form and surface rendering study.",
                alt: "Form study",
              },
            },
            rightContent: {
              type: "image",
              image: {
                sourceType: "discover",
                discover: new mongoose.Types.ObjectId("6b11ea72b907d7beb531b381"),
                url: "https://subsetdevv1.s3.us-east-1.amazonaws.com/1796316952935-_818743100_18198221797381507_2672261069775652252_n.jpg",
                caption: "Typographic rhythm in motion.",
                alt: "Typographic study",
              },
            },
          },
          {
            layoutType: "center",
            order: 5,
            content: {
              type: "text",
              text: '<p><span style="font-size: 32px;"><strong>Building Modular Systems for Real-Time Teams</strong></span></p><p><span style="font-size: 16px;">Instead of handing over static PDF brand books that gather dust, Design Brew delivers live motion toolkits—parameterized templates, variable type rigs, and shader libraries—so internal design teams can ship coherent, expressive work at speed without losing craft.</span></p>',
            },
          },
        ],
      },
    ];

    console.log("Upserting 3 long-form video stories...");
    for (const storyData of longStories) {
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
    console.error("Error seeding long video stories:", err);
    process.exit(1);
  }
}

seedLongVideoStories();
