import { Stories } from "../../model/story.js";
import { Job } from "../../model/job.js";
import { Discover } from "../../model/discover.js";

/**
 * Lightweight endpoint for Next.js sitemap.xml generation.
 * Returns only minimal fields (slug/_id + timestamps) using lean queries.
 */
export const getSitemapData = async (req, res) => {
  try {
    const [stories, jobs, discoveries] = await Promise.all([
      Stories.find({ status: "published" })
        .select("slug updatedAt publishedAt createdAt")
        .sort({ publishedAt: -1 })
        .lean(),
      Job.find({ status: "active" })
        .select("_id updatedAt createdAt")
        .sort({ createdAt: -1 })
        .lean(),
      Discover.find({})
        .select("_id updatedAt uploadAt createdAt")
        .sort({ createdAt: -1 })
        .limit(10000)
        .lean(),
    ]);

    return res.status(200).json({
      stories,
      jobs,
      discoveries,
    });
  } catch (error) {
    console.error("Error generating sitemap data:", error);
    return res.status(500).json({ message: "Failed to fetch sitemap data" });
  }
};
