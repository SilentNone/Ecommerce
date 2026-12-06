import api from "../../services/api";


export const loginAdmin = async (email, password) => {
  const response = await api.get("/users", {
    params: {
      email: email.trim().toLowerCase(),
    },
  });

  const admin = response.data[0];

  if (!admin || admin.role !== "admin") {
    throw new Error("Invalid email");
  }

  if (admin.password !== password) {
    throw new Error("Invalid password");
  }

  const { password: adminPassword, ...safeAdmin } = admin;
  return safeAdmin;
};


export const updateAdminProfile = async ({ id, name, email }) => {
  const response = await api.patch(`/users/${id}`, {
    name: name.trim(),
    email: email.trim().toLowerCase(),
  });

  const { password, ...safeAdmin } = response.data;
  return safeAdmin;
};

export const updateAdminPassword = async ({
  id,
  currentPassword,
  newPassword,
}) => {
  const response = await api.get(`/users/${id}`);

  if (
    !response.data ||
    response.data.role !== "admin" ||
    response.data.password !== currentPassword
  ) {
    throw new Error("Current password is incorrect");
  }

  await api.patch(`/users/${id}`, {
    password: newPassword,
  });

  return { success: true };
};
