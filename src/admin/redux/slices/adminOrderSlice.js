import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchAllOrders,
  updateOrderStatus,
} from "../../services/adminOrderService";

export const getAllOrders = createAsyncThunk(
  "adminOrders/getAllOrders",
  async () => {
    return await fetchAllOrders();
  },
);

export const changeOrderStatus = createAsyncThunk(
  "adminOrders/changeOrderStatus",
  async ({ id, status }) => {
    return await updateOrderStatus(id, status);
  },
);

const adminOrderSlice = createSlice({
  name: "adminOrders",
  initialState: {
    orders: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAllOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(getAllOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to load Orders";
      })
      .addCase(changeOrderStatus.pending, (state) => {
        state.loading = true;
      })
      .addCase(changeOrderStatus.fulfilled, (state, action) => {
        state.loading = false;

        const index = state.orders.findIndex(
          (order) => order.id === action.payload.id,
        );

        if (index !== -1) {
          state.orders[index] = action.payload;
        }
      })
      .addCase(changeOrderStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to update orders";
      });
  },
});
export default adminOrderSlice.reducer;
