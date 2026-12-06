import api from "./api";

export const fetchWishlistByUser = async (userId) => {
  const response = await api.get("/wishlists", {
    params: { userId },
  });

  return response.data;
};


export const createWishlist = async (userId) => {
  const response = await api.post("/wishlists", {
    userId,
    items: [],
  });

  return response.data;
};


export const getOrCreateWishlist = async (userId) => {
  const wishlists = await fetchWishlistByUser(userId);

  if (wishlists.length > 0) {
    return wishlists[0];
  }

  return await createWishlist(userId);
};


export const saveWishlistItems = async (wishlistId, items) => {
  const response = await api.patch(`/wishlists/${wishlistId}`, {
    items,
  });

  return response.data;
};
