import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  editAdminProfile,
  changeAdminPassword,
} from "../redux/slices/adminSlice";

import {
  UserRound,
  Mail,
  ShieldCheck,
  Pencil,
  X,
  Save,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

import toast from "react-hot-toast";

function AdminProfile() {
  const dispatch = useDispatch();

  const { admin, updating, changingPassword } = useSelector(
    (state) => state.admin,
  );

  const [isEditing, setIsEditing] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (admin) {
      setName(admin.name || "");
      setEmail(admin.email || "");
    }
  }, [admin]);

  if (!admin) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-gray-400">
        Admin details not found.
      </div>
    );
  }

  async function handleSave(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      await dispatch(
        editAdminProfile({
          id: admin.id,
          name,
          email,
        }),
      ).unwrap();

      toast.success("Profile updated successfully");
      setIsEditing(false);
      clearPasswordFields();
    } catch (error) {
      toast.error(error || "Failed to update profile");
    }
  }

  function clearPasswordFields() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
  }

  function handleCancel() {
    setName(admin.name || "");
    setEmail(admin.email || "");
    clearPasswordFields();
    setIsEditing(false);
  }

  async function handlePasswordChange(e) {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill all password fields");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (currentPassword === newPassword) {
      toast.error("New password must be different");
      return;
    }

    try {
      await dispatch(
        changeAdminPassword({
          id: admin.id,
          currentPassword,
          newPassword,
        }),
      ).unwrap();

      toast.success("Password changed successfully");
      clearPasswordFields();
    } catch (error) {
      toast.error(error || "Failed to change password");
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Admin Profile</h1>
        <p className="mt-2 text-sm text-gray-400">
          Manage your administrator account details.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
        {/* Profile Header */}
        <div className="flex flex-col items-center gap-4 border-b border-white/10 p-8">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-violet-600/20 text-violet-300">
            <UserRound size={44} />
          </div>

          <div className="text-center">
            <h2 className="text-xl font-bold text-white">
              {admin.name || "Admin"}
            </h2>
            <p className="mt-1 text-sm text-violet-300">Administrator</p>
          </div>
        </div>

        <div className="space-y-6 p-6">
          {/* Profile Details */}
          {isEditing ? (
            <>
              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-violet-500"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-400">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-white outline-none focus:border-violet-500"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={updating}
                  className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 font-medium text-white hover:bg-violet-700 disabled:opacity-50"
                >
                  <Save size={18} />
                  {updating ? "Saving..." : "Save Changes"}
                </button>
              </form>

              {/* Change Password - Inside Edit Profile */}
              <div className="border-t border-white/10 pt-6">
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-lg bg-violet-600/20 p-3 text-violet-300">
                    <Lock size={20} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-white">
                      Password & Security
                    </h3>
                    <p className="text-sm text-gray-400">
                      Keep your account secure.
                    </p>
                  </div>
                </div>

                <form onSubmit={handlePasswordChange} className="space-y-5">
                  {/* Current Password */}
                  <div>
                    <label className="mb-2 block text-sm text-gray-400">
                      Current Password
                    </label>

                    <div className="relative">
                      <input
                        type={showCurrent ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 pr-12 text-white outline-none focus:border-violet-500"
                        placeholder="Enter current password"
                        required
                      />

                      <button
                        type="button"
                        onClick={() => setShowCurrent(!showCurrent)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                        aria-label="Toggle current password visibility"
                      >
                        {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div>
                    <label className="mb-2 block text-sm text-gray-400">
                      New Password
                    </label>

                    <div className="relative">
                      <input
                        type={showNew ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 pr-12 text-white outline-none focus:border-violet-500"
                        placeholder="Enter new password"
                        minLength={6}
                        required
                      />

                      <button
                        type="button"
                        onClick={() => setShowNew(!showNew)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                        aria-label="Toggle new password visibility"
                      >
                        {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="mb-2 block text-sm text-gray-400">
                      Confirm New Password
                    </label>

                    <div className="relative">
                      <input
                        type={showConfirm ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 pr-12 text-white outline-none focus:border-violet-500"
                        placeholder="Confirm new password"
                        minLength={6}
                        required
                      />

                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                        aria-label="Toggle confirm password visibility"
                      >
                        {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 font-medium text-white hover:bg-violet-700 disabled:opacity-50"
                  >
                    <Save size={18} />
                    {changingPassword ? "Updating..." : "Update Password"}
                  </button>
                </form>
              </div>

              {/* Cancel Editing */}
              <div className="flex flex-wrap gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={updating || changingPassword}
                  className="flex items-center gap-2 rounded-lg border border-white/10 px-5 py-3 text-gray-300 hover:bg-white/10"
                >
                  <X size={18} />
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-violet-600/20 p-3 text-violet-300">
                  <UserRound size={20} />
                </div>

                <div>
                  <p className="text-sm text-gray-400">Full Name</p>
                  <p className="font-medium text-white">
                    {admin.name || "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-violet-600/20 p-3 text-violet-300">
                  <Mail size={20} />
                </div>

                <div>
                  <p className="text-sm text-gray-400">Email Address</p>
                  <p className="font-medium text-white">
                    {admin.email || "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-violet-600/20 p-3 text-violet-300">
                  <ShieldCheck size={20} />
                </div>

                <div>
                  <p className="text-sm text-gray-400">Account Role</p>
                  <p className="font-medium text-white">Administrator</p>
                </div>
              </div>

              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 font-medium text-white hover:bg-violet-700"
              >
                <Pencil size={18} />
                Edit Profile
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminProfile;
