import mongoose from "mongoose";
import PageView from "../models/pageViewsModel.js";
import Blog from "../models/BlogModels.js";

const recordPageView = async (req, res) => {
  try {
    const { postId, visitorId } = req.body;

    if (!postId || !visitorId) {
      return res.status(400).json({ message: "postId and visitorId are required" });
    }

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid postId" });
    }

    const blogExists = await Blog.exists({ _id: postId });
    if (!blogExists) {
      return res.status(404).json({ message: "Blog not found" });
    }

    await PageView.updateOne(
      { postId, visitorId },
      { $setOnInsert: { postId, visitorId } },
      { upsert: true }
    );

    res.status(201).json({ message: "Page view recorded successfully" });
  } catch (error) {
    console.error("Record page view error:", error);
    res.status(500).json({ message: "Failed to record page view" });
  }
};

const getMonthlyReaders = async (req, res) => {
  try {
    const { postId } = req.query;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const baseFilter = {};
    if (postId) {
      if (!mongoose.Types.ObjectId.isValid(postId)) {
        return res.status(400).json({ message: "Invalid postId" });
      }
      baseFilter.postId = postId;
    }

    const currentMonthFilter = {
      ...baseFilter,
      createdAt: { $gte: startOfMonth, $lt: startOfNextMonth },
    };
    const lastMonthFilter = {
      ...baseFilter,
      createdAt: { $gte: startOfLastMonth, $lt: startOfMonth },
    };

    const [
      totalViews,
      viewsThisMonth,
      viewsLastMonth,
      currentMonthReaders,
      lastMonthReaders,
    ] = await Promise.all([
      PageView.countDocuments(baseFilter),
      PageView.countDocuments(currentMonthFilter),
      PageView.countDocuments(lastMonthFilter),
      PageView.distinct("visitorId", currentMonthFilter),
      PageView.distinct("visitorId", lastMonthFilter),
    ]);

    const getPercentageChange = (current, previous) => {
      if (previous === 0) {
        return current === 0 ? 0 : 100;
      }

      return Math.round(((current - previous) / previous) * 100);
    };

    res.status(200).json({
      totalViews,
      viewsThisMonth,
      viewsLastMonth,
      monthlyReaders: currentMonthReaders.length,
      lastMonthReaders: lastMonthReaders.length,
      viewsPercentageChange: getPercentageChange(viewsThisMonth, viewsLastMonth),
      readersPercentageChange: getPercentageChange(
        currentMonthReaders.length,
        lastMonthReaders.length
      ),
    });
  } catch (error) {
    console.error("Get monthly readers error:", error);
    res.status(500).json({ message: "Failed to get monthly readers" });
  }
};

export { recordPageView, getMonthlyReaders };