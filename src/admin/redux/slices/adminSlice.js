import {
  loginAdmin,
  updateAdminProfile,
  updateAdminPassword,
} from "../../services/adminService";

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const loadAdmin = () => {
  try {
    return JSON.parse(localStorage.getItem("adminUser")) || null;
  } catch {
    return null;
  }
};

export const adminLogin = createAsyncThunk(
  "admin/login",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      return await loginAdmin(email, password);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const editAdminProfile = createAsyncThunk(
  "admin/editAdminProfile",
  async (profileData, { rejectWithValue }) => {
    try {
      return await updateAdminProfile(profileData);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  },
);

export const changeAdminPassword = createAsyncThunk(
  "admin/changeAdminPassword",
  async (passwordData, { rejectWithValue }) => {
    try {
      return await updateAdminPassword(passwordData);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const adminSlice = createSlice({
  name: "admin",

  initialState: {
    admin: loadAdmin(),
    loading: false,
    error: null,
    updating: false,
    changingPassword: false,
  },

  reducers: {
    adminLogout: (state) => {
      state.admin = null;
      state.error = null;
      localStorage.removeItem("adminUser");
    },

    clearAdminError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      .addCase(adminLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(adminLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.admin = action.payload;

        localStorage.setItem("adminUser", JSON.stringify(action.payload));
      })
      .addCase(adminLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(editAdminProfile.pending, (state) => {
        state.updating = true;
        state.error = null;
      })
      .addCase(editAdminProfile.fulfilled, (state, action) => {
        state.updating = false;
        state.admin = action.payload;

        localStorage.setItem("adminUser", JSON.stringify(action.payload));
      })
      .addCase(editAdminProfile.rejected, (state, action) => {
        state.updating = false;
        state.error = action.payload;
      })

      .addCase(changeAdminPassword.pending, (state) => {
        state.changingPassword = true;
        state.error = null;
      })
      .addCase(changeAdminPassword.fulfilled, (state) => {
        state.changingPassword = false;
      })
      .addCase(changeAdminPassword.rejected, (state, action) => {
        state.changingPassword = false;
        state.error = action.payload;
      });
  },
});

export const { adminLogout, clearAdminError } = adminSlice.actions;

export default adminSlice.reducer;
