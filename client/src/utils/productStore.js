
// import defaultProducts from "../data/products";
import { products as defaultProducts } from "../data/products";

const STORAGE_KEY = "jre-products";

export const getAllProducts = () => {
  const savedProducts = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
  );

  return [...defaultProducts, ...savedProducts];
};

export const addProduct = (product) => {
  const savedProducts = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "[]"
  );

  const newProduct = {
    ...product,
    id: Date.now()
  };

  savedProducts.push(newProduct);

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(savedProducts)
  );

  return newProduct;
};
