const Product = require("../../models/Product");

const getFilteredProducts = async (req, res) => {
  try {
    const {
      category = "",
      brand = "",
      sortBy = "price-lowtohigh",
      search = "",
    } = req.query;

    // -----------------------------
    // Build filters
    // -----------------------------
    const filters = {};

    // Category filter
    if (category) {
      const categories = category
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      if (categories.length > 0) {
        filters.category = {
          $in: categories,
        };
      }
    }

    // Brand filter
    if (brand) {
      const brands = brand
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      if (brands.length > 0) {
        filters.brand = {
          $in: brands,
        };
      }
    }

    // -----------------------------
    // Search
    // -----------------------------
    if (search && search.trim()) {
      const keyword = search.trim();

      // Escape special regex characters
      const escapedKeyword = keyword.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const searchRegex = new RegExp(
        escapedKeyword,
        "i"
      );

      filters.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
        { brand: searchRegex },
      ];
    }

    // -----------------------------
    // Sorting
    // -----------------------------
    let sort = {};

    switch (sortBy) {
      case "price-lowtohigh":
        sort.price = 1;
        break;

      case "price-hightolow":
        sort.price = -1;
        break;

      case "title-atoz":
        sort.title = 1;
        break;

      case "title-ztoa":
        sort.title = -1;
        break;

      default:
        sort.price = 1;
        break;
    }

    // -----------------------------
    // Get products
    // -----------------------------
    const products = await Product.find(filters).sort(sort);

    // -----------------------------
    // Response
    // -----------------------------
    res.status(200).json({
      success: true,
      data: products,
      count: products.length,
    });
  } catch (error) {
    console.error(
      "Error fetching filtered products:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching products",
    });
  }
};

// ----------------------------------
// Get single product details
// ----------------------------------
const getProductDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found!",
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error(
      "Error fetching product details:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching product",
    });
  }
};

module.exports = {
  getFilteredProducts,
  getProductDetails,
};