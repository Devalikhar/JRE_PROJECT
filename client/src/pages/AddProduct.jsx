import { useState } from "react";
import {
  PackagePlus,
  Star,
  CheckCircle,
  AlertCircle,
  UploadCloud,
  X,
} from "lucide-react";

import "./AddProduct.css";
import { uploadToCloudinary } from "../utils/uploadToCloudinary";

export default function AddProduct() {
  const initialFormData = {
    name: "",
    category: "",
    price: "",
    stock: "",
    image: [],
    description: "",
    specifications: "",
    featured: false,
  };

  const [formData, setFormData] = useState(initialFormData);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  // Handle normal form inputs
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Upload selected image to Cloudinary
const handleImageUpload = async (fileList) => {
  const files = Array.from(fileList);

  if (!files.length || imageUploading) return;

  if (formData.image.length + files.length > 5) {
    setMessage("You can upload maximum 5 images.");
    setMessageType("error");
    return;
  }

  for (const file of files) {
    if (!file.type.startsWith("image/")) {
      setMessage("Please select valid image files.");
      setMessageType("error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Each image must be less than 5 MB.");
      setMessageType("error");
      return;
    }
  }

  try {
    setImageUploading(true);
    setMessage("");

    const uploadedUrls = await Promise.all(
      files.map((file) => uploadToCloudinary(file))
    );

        console.log("Cloudinary URLs:", uploadedUrls);

    setFormData((prev) => ({
      ...prev,
      image: [...prev.image, ...uploadedUrls],
    }));

    setMessage("Images uploaded successfully!");
    setMessageType("success");

  } catch (error) {
    setMessage(error.message);
    setMessageType("error");

  } finally {
    setImageUploading(false);
  }
  
}



  // Remove uploaded image
  const removeImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      image: prev.image.filter((_, i) => i !== index),
    }));

    setMessage("Image removed.");
    setMessageType("success");
  };

  // Submit product to backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");

    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please login as admin first.");
      setMessageType("error");
      return;
    }

    if (imageUploading) {
      setMessage("Please wait until image upload finishes.");
      setMessageType("error");
      return;
    }

 
    if (!formData.image.length) {
  setMessage("Please upload a product image first.");
  setMessageType("error");
  return;
}
    try {
      setLoading(true);

      const response = await fetch(
        "https://jre-project.onrender.com/api/products",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            ...formData,
            image: formData.image,
            price: Number(formData.price),
            stock: Number(formData.stock),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add product");
      }

      setMessage("Product added successfully!");
      setMessageType("success");

      setFormData(initialFormData);

    } catch (error) {
      console.error("Product creation error:", error);

      setMessage(error.message);
      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-page">

      <form className="add-product-form" onSubmit={handleSubmit}>

        <div className="add-product-header">
          <div className="add-product-header-icon">
            <PackagePlus size={22} />
          </div>
          <div>
            <h1>Add New Product</h1>
            <p>Add a new product to your JRE store catalogue.</p>
          </div>
        </div>

        <div className="add-product-body">

        <div className="add-product-grid">

          {/* Product Name */}
          <div className="add-product-field">
            <label>Product Name <span>*</span></label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />
          </div>

          {/* Category */}
          <div className="add-product-field">
            <label>Category <span>*</span></label>

            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              placeholder="e.g. Office Equipment"
              required
            />
          </div>

          {/* Price */}
          <div className="add-product-field">
            <label>Price (₹) <span>*</span></label>

            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="Enter product price"
              min="0"
              required
            />
          </div>

          {/* Stock */}
          <div className="add-product-field">
            <label>Stock Quantity <span>*</span></label>

            <input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              placeholder="Enter stock quantity"
              min="0"
              required
            />
          </div>

          {/* Cloudinary Image Upload */}
          <div className="add-product-field full-width">
            <label htmlFor="product-images">Product Images (Maximum 5) <span>*</span></label>
            <small>Select up to 5 product images. Each image maximum 5 MB.</small>

            <label
              className="image-dropzone"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleImageUpload(e.dataTransfer.files);
              }}
            >
              <UploadCloud size={30} />
              <strong>
                {imageUploading ? "Uploading images..." : "Drag and drop images here"}
              </strong>
              <b>Choose Files</b>
              <input
                id="product-images"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  handleImageUpload(e.target.files);
                  e.target.value = "";
                }}
                disabled={imageUploading || formData.image.length >= 5}
              />
            </label>

            {formData.image.length > 0 && (
              <div className="product-images-preview">
                {formData.image.map((url, index) => (
                  <div key={url} className="product-image-item">
                    <img src={url} alt={`Product ${index + 1}`} />
                    <button
                      type="button"
                      aria-label={`Remove image ${index + 1}`}
                      onClick={() => removeImage(index)}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="add-product-field full-width">
            <label>Product Description <span>*</span></label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Write a detailed product description..."
              rows="4"
              required
            />
          </div>

          {/* Specifications */}
          <div className="add-product-field full-width">
            <label>Product Specifications</label>

            <textarea
              name="specifications"
              value={formData.specifications}
              onChange={handleChange}
              placeholder="Enter product specifications..."
              rows="3"
            />
          </div>

        </div>

        {/* Featured Product */}
        <div className="featured-product-option">

          <label className="featured-checkbox">

            <input
              type="checkbox"
              name="featured"
              checked={formData.featured}
              onChange={handleChange}
            />

            <span className="custom-checkbox"></span>

            <span className="featured-text">
              <strong>Mark as Featured Product</strong>

              <small>
                Display this product in the featured section.
              </small>
            </span>

          </label>

          <Star size={23} className="featured-star" />

        </div>

        {message && (
          <div className={`product-message ${messageType}`} role="status">
            {messageType === "success" ? (
              <CheckCircle size={19} />
            ) : (
              <AlertCircle size={19} />
            )}
            <span>{message}</span>
          </div>
        )}

        {/* Submit Button */}
        <div className="add-product-actions">

          <button
            type="submit"
            className="add-product-submit"
            disabled={loading || imageUploading}
          >
            <PackagePlus size={19} />

            {imageUploading
              ? "Uploading Image..."
              : loading
              ? "Adding Product..."
              : "Add Product"}

          </button>

        </div>

        </div>
      </form>
    </div>
  );
}