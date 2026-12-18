import {
  getAdminProfile,
  loginAdmin,
  updateAdminProfile,
} from "../controller/admin/auth.js";
import { GetCategories } from "../controller/admin/categories.js";
import {
  GetDiscover,
  GetDiscoverById,
  GetDiscoverToLogin,
  GetDiscoverToScreenSaver,
} from "../controller/admin/discover.js";
import { GetSpotlights } from "../controller/admin/spotlight.js";
import { extractData } from "../controller/admin/extractData.js";
import {
  forgotPassword,
  getUser,
  loginUser,
  loginWithGoogle,
  registerUser,
  resetPassword,
  verifyEmail,
} from "../controller/user/auth.js";
import {
  CreateBoard,
  getUsersBoardsByusername,
} from "../controller/user/boards.js";
import { filterDiscoveries } from "../controller/user/discover.js";
import { SlackAuthURL } from "../controller/user/slack.js";
import {
  deleteUser,
  editProfile,
  getUserByUserName,
  RemoveDiscoverFromUser,
  SaveDiscoverToUser,
  toggleEmailNotifications,
} from "../controller/user/user.js";
import { checkAuthToken } from "../middleware/checkToken.js";
import { User } from "../model/user.js";
import { categoriesRouter } from "./admin/categories.js";
import { channelRouter } from "./admin/channels.js";
import { discoverRouter } from "./admin/discover.js";
import adminMentorRoutes from "./admin/mentor.js";
import { subChannelRoutes } from "./admin/subChannels.js";
import { userRouter } from "./admin/user.js";
import { spotlightRouter } from "./admin/spotlight.js";
import { jobCategoryRouter } from "./admin/jobCategory.js";
import { jobRouter } from "./admin/job.js";
import { studioRouter } from "./admin/studioRoutes.js";
import { adminStoriesRouter } from "./admin/stories.js";
import { storiesCategoryRouter } from "./admin/storiesCategory.js";
import { storiesTypeRouter } from "./admin/storiesType.js";
import { promotionalRouter } from "./admin/promotional.js";
import { aiRouter } from "./admin/aiRoutes.js";
import { dashboardRouter } from "./admin/dashboardRoutes.js";
import { GetJobCategories } from "../controller/admin/jobCategory.js";
import { GetStoryCategories } from "../controller/admin/storiesCategories.js";
import { GetStoryTypes } from "../controller/admin/storiesTypes.js";
import { GetPublicPromotionals } from "../controller/admin/promotional.js";
import { getSitemapData } from "../controller/user/sitemap.js";
import {
  GetJobs,
  GetJobById,
  getSpotlightJobs,
} from "../controller/admin/job.js";
import { submitJobPost, UpdateUserJob } from "../controller/user/jobs.js";
import { userBoardsRouter } from "./user/boards.js";
import booknowRoutes from "./user/booknow.js";
import { channelRoutes } from "./user/channel.js";
import chatRoutes from "./user/chat.js";
import { commentRoutes } from "./user/comment.js";
import mentorRoutes from "./user/mentor.js";
import notificationRoutes from "./user/notification.js";
import { paymentRoutes } from "./user/payment.js";
import { postRoutes } from "./user/post.js";
import { userStoriesRouter } from "./user/stories.js";

export function registerRoutes(app) {
  // Public endpoints

  app.get("/api/discover", GetDiscover);
  app.get("/api/checkUsersSubscription/:userId", checkUsersSubscription);
  app.get("/api/link-preview", getLinkPreview);
  app.use("/api/upload", S3routes);
  app.use("/api/subscribe", subscribeRoute);
  app.post("/api/contact-us", ContactUs);
  app.get("/api/discover", GetDiscover);
  app.get("/api/discoverLogin", GetDiscoverToLogin);
  app.get("/api/discoverScreenSaver", GetDiscoverToScreenSaver);
  app.get("/api/discover/:id", GetDiscoverById);
  app.get("/api/searchDiscover", filterDiscoveries);
  app.get("/api/categories", GetCategories);
  app.get("/api/spotlight", GetSpotlights);
  app.get("/api/job-categories", GetJobCategories);
  app.get("/api/stories-categories", GetStoryCategories);
  app.get("/api/stories-types", GetStoryTypes);
  app.get("/api/promotional", GetPublicPromotionals);
  app.get("/api/sitemap-data", getSitemapData);
  app.get("/api/jobs/spotlight", getSpotlightJobs);
  app.get("/api/jobs", GetJobs);
  app.use("/api/stories", userStoriesRouter);
  app.post("/api/jobs/submit", checkAuthToken, submitJobPost);
  app.put("/api/jobs/:id", checkAuthToken, UpdateUserJob);
  app.get("/api/jobs/:id", GetJobById);
  app.post("/api/user/google-login", loginWithGoogle);
  app.post("/api/user/login", loginUser);
  app.post("/api/user/signup", registerUser);
  app.post("/api/user/verifyEmail", verifyEmail);
  app.post("/api/user/forgot-password", forgotPassword);
  app.post("/api/user/reset-password", resetPassword);
  app.post("/api/user/edit-profile", checkAuthToken, editProfile);
  app.post(
    "/api/user/subscription-details",
    checkAuthToken,
    getSubscriptionDetails,
  );
  app.post(
    "/api/user/create-checkout-session",
    checkAuthToken,
    createCheckoutSession,
  );
  app.get("/api/user/verify-checkout", verifyCheckoutSession);
  app.post("/api/admin/login", loginAdmin);
  app.get("/api/getAllusers", async (req, res) => {
    const { search } = req.query;

    try {
      const query = search
        ? {
            $or: [
              { username: { $regex: search, $options: "i" } },
              { fullName: { $regex: search, $options: "i" } },
            ],
          }
        : {};

      const users = await User.find(query).select(
        "fullName username avatar title bio isActive createdAt",
      );
      res
        .status(200)
        .json({ message: "Users fetched successfully", data: users });
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users." });
    }
  });

  // Admin routes (disable 304 caching so admin always gets real-time data)
  app.use("/api/admin", (req, res, next) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    next();
  });

  app.get("/api/admin/profile", checkAuthToken, getAdminProfile);
  app.put("/api/admin/profile", checkAuthToken, updateAdminProfile);
  app.use("/api/admin/dashboard", dashboardRouter);
  app.use("/api/admin/user", checkAuthToken, userRouter);
  app.use("/api/admin/discover", checkAuthToken, discoverRouter);
  app.use("/api/admin/category", checkAuthToken, categoriesRouter);
  app.use("/api/admin/spotlight", checkAuthToken, spotlightRouter);
  app.use("/api/admin/job-category", checkAuthToken, jobCategoryRouter);
  app.use("/api/admin/job", checkAuthToken, jobRouter);
  app.use("/api/admin/studios", checkAuthToken, studioRouter);
  app.use("/api/admin/stories", checkAuthToken, adminStoriesRouter);
  app.use("/api/admin/stories-category", checkAuthToken, storiesCategoryRouter);
  app.use("/api/admin/stories-type", checkAuthToken, storiesTypeRouter);
  app.use("/api/admin/promotional", checkAuthToken, promotionalRouter);
  app.use("/api/admin/ai", checkAuthToken, aiRouter);
  app.use("/api/admin/channel", checkAuthToken, channelRouter);
  app.use("/api/admin/subchannel", checkAuthToken, subChannelRoutes);
  app.use("/api/admin/mentors", adminMentorRoutes);
  app.post("/api/admin/rekognition", analyzeS3Images);
  // User routes
  app.use("/api/user/board", userBoardsRouter);
  app.use("/api/user/savedBoards", checkAuthToken, savedBoardsRoutes);
  app.use("/api/user/jobs", userJobsRouter);

  app.delete("/api/user/delete", checkAuthToken, deleteUser);
  app.post("/api/submit", sumbitworkMail);
  app.post("/api/request-credits", requestCreditsMail);
  app.post("/api/user/savediscover", checkAuthToken, SaveDiscoverToUser);
  app.delete(
    "/api/user/removediscover/:discoverId",
    checkAuthToken,
    RemoveDiscoverFromUser,
  );
  app.get("/api/user/getboards/:username", getUsersBoardsByusername);
  app.post("/api/user/detail", getUser);
  app.get("/api/user/detail/:username", getUserByUserName);

  app.get("/api/auth/slack", SlackAuthURL);
  app.use("/api/user/channels", channelRoutes);
  app.post("/api/user/createboard", checkAuthToken, CreateBoard);
  app.post("/api/admin/extractData", extractData);

  app.get("/api/user/post/postById/:postId", getPostById);
  app.use("/api/user/post", checkAuthToken, postRoutes);

  app.use("/api/post/comment", checkAuthToken, commentRoutes);
  app.get(
    "/api/user/toggleEmailNotifications",
    checkAuthToken,
    toggleEmailNotifications,
  );

  app.use("/api/mentors", mentorRoutes);
  app.use("/api/user/booknow", booknowRoutes);
  app.use("/api/user/chat", chatRoutes);
  app.use("/api/user/notifications", notificationRoutes);

  // upload Routes
  app.use("/api", FileUploadroutes);

  app.use("/api/user/payment", paymentRoutes);
}

// These imports need to be after function due to circular usage in some setups
import { analyzeS3Images } from "../controller/admin/rekognitionController.js";
import { checkUsersSubscription } from "../controller/admin/user.js";
import { ContactUs } from "../controller/user/contact.js";
import { getLinkPreview } from "../controller/user/linkPreview.js";
import {
  createCheckoutSession,
  verifyCheckoutSession,
} from "../controller/user/payment.js";
import { getPostById } from "../controller/user/post.js";
import { requestCreditsMail } from "../controller/user/requestCredits.js";
import { sumbitworkMail } from "../controller/user/submitform.js";
import { getSubscriptionDetails } from "../services/getUserSubscription.js";
import S3routes from "./s3Routes.js";
import FileUploadroutes from "./uploadRoutes.js";
import { savedBoardsRoutes } from "./user/savedboards.js";
import { subscribeRoute } from "./user/subscribe.js";
import { userJobsRouter } from "./user/jobs.js";
