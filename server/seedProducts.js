const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/Product");
const products = require("./data/products.json");

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected to MongoDB");

    const operations = [];
    const skippedProducts = [];

    for (const product of products) {
      // Skip products with missing required information
      if (!product.name?.trim() || !product.category || !product.description) {
        skippedProducts.push(product.id);
        continue;
      }

      // Normalize category names
      let category = product.category.trim();

      if (category === "Electornics") {
        category = "Electronics";
      }

      if (category === "LED Lights and Electrical Products") {
        category = "Lighting";
      }

      // Normalize image into an array
      const images = Array.isArray(product.image)
        ? product.image
        : product.image
          ? [product.image]
          : product.imageUrl
            ? [product.imageUrl]
            : [];

      // Normalize specifications into a string
      const specifications = Array.isArray(product.specifications)
        ? product.specifications.join(", ")
        : product.specifications || "";

      const productData = {
        legacyId: product.id,
        name: product.name.trim(),
        category,
        subcategory: product.subcategory || "",
        price: Number(product.price),
        stock: 0,
        image: images,
        description: product.description,
        specifications,
        featured: Boolean(product.featured),
        bestSeller: Boolean(product.bestSeller)
      };

      operations.push({
        updateOne: {
          filter: { legacyId: product.id },
          update: { $set: productData },
          upsert: true
        }
      });
    }

    if (operations.length > 0) {
      const result = await Product.bulkWrite(operations, {
        ordered: false
      });

      console.log("Migration completed!");
      console.log("Inserted:", result.upsertedCount);
      console.log("Updated:", result.modifiedCount);
      console.log("Matched:", result.matchedCount);
    }

    console.log("Skipped product IDs:", skippedProducts);

  } catch (error) {
    console.error("Migration error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
};

seedProducts();
