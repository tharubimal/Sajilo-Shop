const { imageUploadUtil } = require("../../helpers/cloudinary");
const Product = require("../../models/Product");

const normalizeOptions = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const normalizeStockOptions = (value) => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value;
  }

  return String(value || "")
    .split(",")
    .reduce((stock, item) => {
      const [option, amount] = item.split(":");
      if (option?.trim() && amount !== undefined) {
        stock[option.trim()] = Math.max(0, Number(amount) || 0);
      }
      return stock;
    }, {});
};

const normalizeVariants = (value) => {
  if (Array.isArray(value)) return value;

  return String(value || "")
    .split(",")
    .map((item) => {
      const [combination, amount] = item.split(":");
      const [size, color] = String(combination || "").split("|");

      if (!size?.trim() || !color?.trim() || amount === undefined) {
        return null;
      }

      return {
        size: size.trim(),
        color: color.trim(),
        stock: Math.max(0, Number(amount) || 0),
      };
    })
    .filter(Boolean);
};

const handleImageUpload = async (req, res) => {
  try {
    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const url = "data:" + req.file.mimetype + ";base64," + b64;
    const result = await imageUploadUtil(url);

    res.json({
      success: true,
      result,
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Error occured",
    });
  }
};

//add a new product
const addProduct = async (req, res) => {
  try {
    const {
      image,
      title,
      description,
      category,
      brand,
      price,
      salePrice,
      totalStock,
      size,
      color,
      sizes,
      colors,
      sizeStock,
      colorStock,
      variants,
      averageReview,
    } = req.body;

    console.log(averageReview, "averageReview");

    const newlyCreatedProduct = new Product({
      image,
      title,
      description,
      category,
      brand,
      price,
      salePrice,
      totalStock,
      size,
      color,
      sizes: normalizeOptions(sizes ?? size),
      colors: normalizeOptions(colors ?? color),
      sizeStock: normalizeStockOptions(sizeStock),
      colorStock: normalizeStockOptions(colorStock),
      variants: normalizeVariants(variants),
      averageReview,
    });

    await newlyCreatedProduct.save();
    res.status(201).json({
      success: true,
      data: newlyCreatedProduct,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Error occured",
    });
  }
};

//fetch all products

const fetchAllProducts = async (req, res) => {
  try {
    const listOfProducts = await Product.find({});
    res.status(200).json({
      success: true,
      data: listOfProducts,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Error occured",
    });
  }
};

//edit a product
const editProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      image,
      title,
      description,
      category,
      brand,
      price,
      salePrice,
      totalStock,
      size,
      color,
      sizes,
      colors,
      sizeStock,
      colorStock,
      variants,
      averageReview,
    } = req.body;

    let findProduct = await Product.findById(id);
    if (!findProduct)
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });

    findProduct.title = title || findProduct.title;
    findProduct.description = description || findProduct.description;
    findProduct.category = category || findProduct.category;
    findProduct.brand = brand || findProduct.brand;
    findProduct.price = price === "" ? 0 : price || findProduct.price;
    findProduct.salePrice =
      salePrice === "" ? 0 : salePrice || findProduct.salePrice;
    findProduct.totalStock =
      totalStock === "" || totalStock === undefined
        ? findProduct.totalStock
        : totalStock;
    findProduct.size = size === undefined ? findProduct.size : size;
    findProduct.color = color === undefined ? findProduct.color : color;
    if (sizes !== undefined || size !== undefined) {
      findProduct.sizes = normalizeOptions(sizes ?? size);
    }
    if (colors !== undefined || color !== undefined) {
      findProduct.colors = normalizeOptions(colors ?? color);
    }
    if (sizeStock !== undefined) {
      findProduct.sizeStock = normalizeStockOptions(sizeStock);
    }
    if (colorStock !== undefined) {
      findProduct.colorStock = normalizeStockOptions(colorStock);
    }
    if (variants !== undefined) {
      findProduct.variants = normalizeVariants(variants);
    }
    findProduct.image = image || findProduct.image;
    findProduct.averageReview = averageReview || findProduct.averageReview;

    await findProduct.save();
    res.status(200).json({
      success: true,
      data: findProduct,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Error occured",
    });
  }
};

//delete a product
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);

    if (!product)
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });

    res.status(200).json({
      success: true,
      message: "Product delete successfully",
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "Error occured",
    });
  }
};

module.exports = {
  handleImageUpload,
  addProduct,
  fetchAllProducts,
  editProduct,
  deleteProduct,
};
