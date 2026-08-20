const Product = require("../../models/Product");

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const searchProducts = async (req, res) => {
  try {
    const { keyword } = req.params;

    // Validate keyword
    if (
      !keyword ||
      typeof keyword !== "string" ||
      !keyword.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Search keyword is required",
      });
    }

    const cleanKeyword = keyword.trim();

    // Prevent unsafe regex characters
    const safeKeyword = escapeRegex(cleanKeyword);

    const regEx = new RegExp(safeKeyword, "i");

    const searchQuery = {
      $or: [
        { title: regEx },
        { description: regEx },
        { category: regEx },
        { brand: regEx },
      ],
    };

    const searchResults = await Product.find(searchQuery)
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: searchResults.length,
      data: searchResults,
    });
  } catch (error) {
    console.error("Search error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to search products",
    });
  }
};

module.exports = {
  searchProducts,
};