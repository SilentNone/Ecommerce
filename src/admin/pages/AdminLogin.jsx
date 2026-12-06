import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { useSelector, useDispatch } from "react-redux";
import { isValidEmail } from "../../utils/validators";
import { adminLogin, clearAdminError } from "../redux/slices/adminSlice";

function AdminLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { admin, loading, error } = useSelector((state) => state.admin);

  const [adminemail, setAdminemail] = useState("");
  const [adminpass, setAdminpass] = useState("");
  const [formerror, setFormerror] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (admin) {
      navigate("/admin", { replace: true });
    }
  }, [admin, navigate]);

  useEffect(() => {
    return () => {
      dispatch(clearAdminError());
    };
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormerror("");

    if (!isValidEmail(adminemail)) {
      setFormerror("Enter a valid email, like example@gmail.com");
      return;
    }

    try {
      await dispatch(
        adminLogin({ email: adminemail, password: adminpass }),
      ).unwrap();

      toast.success("Welcome Back,admin");
    } catch {}
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8">
      <h1 className="mb-6 text-2xl font-bold text-white">Admin Login</h1>

      {(formerror || error) && (
        <p className="mb-4 text-sm text-red-400">{formerror || error}</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          value={adminemail}
          onChange={(e) => setAdminemail(e.target.value)}
          placeholder="Enter a valid Email"
          required
          className="w-full rounded-lg bg-white/10 px-4 py-3 text-white outline-none"
        />

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={adminpass}
            onChange={(e) => setAdminpass(e.target.value)}
            placeholder="Enter the valid password"
            required
            className="w-full rounded-lg bg-white/10 px-4 py-3 pr-12 text-white outline-none"
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-gradient-to-r from-violet-500 to-fuchsia-500 py-3 font-semibold text-white disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}

export default AdminLogin;
