import mongoose from "mongoose";
import dotenv from "dotenv";
import { StoriesCategory } from "../model/storiesCategory.js";
import { Categories } from "../model/categories.js";
import { Stories } from "../model/story.js";

dotenv.config();

async function seedStoriesCategories() {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected successfully.");

    const defaultNames = [
      "Graphic Design",
      "Branding",
      "Editorial",
      "Spatial Design",
      "Risograph",
      "Typography",
      "Sound & Music",
      "Culture",
      "Featured",
    ];

    let position = 0;
    const catMap = {};

    for (const name of defaultNames) {
      let cat = await StoriesCategory.findOne({ name });
      if (!cat) {
        cat = await StoriesCategory.create({ name, position });
        console.log(`Created story category: ${name}`);
      } else {
        console.log(`Existing story category: ${name}`);
      }
      catMap[name.toLowerCase()] = cat._id;
      position++;
    }

    // Now check all stories and ensure their categories point to valid StoriesCategory IDs
    const stories = await Stories.find({});
    console.log(`Checking ${stories.length} stories for category consistency...`);

    for (const story of stories) {
      if (!story.categories || story.categories.length === 0) {
        story.categories = [catMap["featured"] || catMap["graphic design"]];
        await story.save();
        console.log(`Updated story '${story.slug}' with default category.`);
      } else {
        // Verify if IDs exist in storiesCategories
        const validIds = [];
        for (const catId of story.categories) {
          const exists = await StoriesCategory.findById(catId);
          if (exists) {
            validIds.push(exists._id);
          } else {
            // Check if it exists in discover categories and find or map by name
            const discCat = await Categories.findById(catId);
            if (discCat) {
              const matchingStoryCat = await StoriesCategory.findOne({
                name: { $regex: new RegExp(`^${discCat.name}$`, "i") },
              });
              if (matchingStoryCat) {
                validIds.push(matchingStoryCat._id);
              } else {
                const newCat = await StoriesCategory.create({
                  name: discCat.name,
                  position: position++,
                });
                validIds.push(newCat._id);
              }
            }
          }
        }
        if (validIds.length > 0) {
          story.categories = validIds;
          await story.save();
        }
      }
    }

    console.log("Stories categories seeding completed successfully.");
    process.exit(0);
  } catch (err) {
    console.error("Error seeding stories categories:", err);
    process.exit(1);
  }
}

seedStoriesCategories();
