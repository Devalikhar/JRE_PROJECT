import { useState } from "react";
import { addProduct } from "../utils/productStore";

function Admin() {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    originalPrice: "",
    image: "",
    bestSeller: false
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    addProduct({
      ...formData,
      price: Number(formData.price),
      originalPrice: Number(formData.originalPrice)
    });

    alert("Product added successfully!");

    setFormData({
      name: "",
      category: "",
      description: "",
      price: "",
      originalPrice: "",
      image: "",
      bestSeller: false
    });
  };

  return (
    <div className="admin-container">
      <h2>Add New Product</h2>

      <form onSubmit={handleSubmit} className="admin-form">

        <label>Product Name</label>
        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter product name"
          required
        />

        <label>Category</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
        >
          <option value="">Select Category</option>
          <option value="Electronics">Electronics</option>
          <option value="Home Appliances">Home Appliances</option>
          <option value="Lighting">Lighting</option>
          <option value="Solar Products">Solar Products</option>
          <option value="Furniture">Furniture</option>
        </select>

        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Enter product description"
          required
        />

        <label>Selling Price</label>
        <input
          type="number"
          name="price"
          value={formData.price}
          onChange={handleChange}
          placeholder="Enter selling price"
          min="0"
          required
        />

        <label>Original Price</label>
        <input
          type="number"
          name="originalPrice"
          value={formData.originalPrice}
          onChange={handleChange}
          placeholder="Enter original price"
          min="0"
        />

        <label>Product Image URL</label>
        <input
          name="image"
          value={formData.image}
          onChange={handleChange}
          placeholder="Enter image URL"
          type="url"
          required
        />

        <label className="admin-checkbox">
          <input
            type="checkbox"
            name="bestSeller"
            checked={formData.bestSeller}
            onChange={handleChange}
          />
          Mark as Best Seller
        </label>

        <button type="submit">Add Product</button>

      </form>
    </div>
  );
}

export default Admin;
