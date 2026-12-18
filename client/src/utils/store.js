const getUserId = () => {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  return user?._id || user?.id || null;
};

const getStorageKey = (key) => {
  const userId = getUserId();
  return userId ? `${key}_${userId}` : `${key}_guest`;
};

export const getItems = (key) => {
  try {
    return JSON.parse(localStorage.getItem(getStorageKey(key))) || [];
  } catch {
    return [];
  }
};

// Save items for the currently logged-in user
export const setItems = (key, items) => {
  localStorage.setItem(
    getStorageKey(key),
    JSON.stringify(items)
  );

  window.dispatchEvent(new Event("jre-store-update"));
};

export const addItem = (key, product) => {
  const items = getItems(key);

  const productId = String(product._id || product.id);

  const existing = items.find(
    (item) => String(item._id || item.id) === productId
  );

  if (existing) {
    if (key === "cart") {
      existing.quantity = (existing.quantity || 1) + 1;
    }
  } else {
    items.push({
      ...product,
      quantity: 1,
    });
  }

  setItems(key, items);
};

export const removeItem = (key, id) => {
  const items = getItems(key).filter(
    (item) => String(item._id || item.id) !== String(id)
  );

  setItems(key, items);
};
