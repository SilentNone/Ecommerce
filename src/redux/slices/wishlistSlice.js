import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getOrCreateWishlist,
  saveWishlistItems,
} from "../../services/wishlistService";
import { login, register, logout } from "./authSlice";

// Fetch the logged-in user's wishlist
export const getWishlist = createAsyncThunk(
  "wishlist/getWishlist",
  async (userId, { rejectWithValue }) => {
    try {
      return await getOrCreateWishlist(userId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

// Save wishlist items to JSON Server
export const saveWishlist = createAsyncThunk(
  "wishlist/saveWishlist",
  async ({ wishlistId, items }, { rejectWithValue }) => {
    try {
      return await saveWishlistItems(wishlistId, items);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const initialState = {
  items: [],
  wishlistId: null,
  loaded: false,
  loading: false,
};

const sameId = (a, b) => String(a) === String(b);

const wishlistSlice = createSlice({
  name: "wishlist",

  initialState,

  reducers: {
    addtoWishlist: (state, action) => {
      const product = action.payload;

      if (!product || product.id == null) return;

      const exists = state.items.some((item) => sameId(item.id, product.id));

      if (!exists) {
        state.items.push(product);
      }
    },

    removefromWishlist: (state, action) => {
      state.items = state.items.filter(
        (item) => !sameId(item.id, action.payload),
      );
    },

    clearWishlist: (state) => {
      state.items = [];
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(getWishlist.pending, (state) => {
        state.loading = true;
      })

      .addCase(getWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.wishlistId = action.payload.id;
        state.items = action.payload.items || [];
      })

      .addCase(getWishlist.rejected, (state) => {
        state.loading = false;
      })

      .addCase(saveWishlist.fulfilled, (state, action) => {
        state.items = action.payload.items || [];
      })

      .addCase(login.fulfilled, () => initialState)

      .addCase(register.fulfilled, () => initialState)

      .addCase(logout, () => initialState);
  },
});

export const { addtoWishlist, removefromWishlist, clearWishlist } =
  wishlistSlice.actions;

export default wishlistSlice.reducer;
