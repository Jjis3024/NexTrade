import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  AtSign,
  Mail,
  Phone,
  Lock,
  RefreshCw,
} from "lucide-react";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.full_name ||
      !formData.username ||
      !formData.email ||
      !formData.phone ||
      !formData.password ||
      !formData.confirm_password
    ) {
      alert("Please fill all fields.");
      return;
    }

    if (formData.password.length < 8) {
      alert("Password must be at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirm_password) {
      alert("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        full_name: formData.full_name,
        username: formData.username,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });

      alert(response.data.message);

      navigate("/login");
    } catch (error: any) {
      alert(
        error.response?.data?.detail ||
          "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">

      {/* LEFT PANEL */}
      <div className="hidden lg:flex bg-gradient-to-br from-[#050B18] via-blue-950 to-indigo-900 text-white items-center justify-center p-16 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-[-10%] left-[-10%] w-[450px] h-[450px] bg-blue-600/20 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[450px] h-[450px] bg-indigo-600/20 rounded-full blur-[100px]" />

        <div className="max-w-md relative z-10">
          <Link to="/" className="flex items-center gap-3 mb-10 group">
            <RefreshCw size={36} className="text-blue-400 group-hover:rotate-180 transition-transform duration-500" />
            <h1 className="text-3xl font-extrabold tracking-tight">
              Nex<span className="text-blue-400">Trade</span>
            </h1>
          </Link>

          <h2 className="text-4xl font-extrabold leading-tight mb-6 tracking-tight">
            Trade Smarter. <br />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">
              Connect Locally.
            </span>
          </h2>

          <p className="text-slate-300 text-base mb-10 leading-relaxed">
            Join the trusted marketplace where people exchange items directly without spending money.
          </p>

          <div className="space-y-4 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-xs">✓</div>
              <span>100% Free Peer-to-Peer Barter</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xs">✓</div>
              <span>Safe local trade verification</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold text-xs">✓</div>
              <span>Cash top-ups supported when item values differ</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}

      <div className="bg-gray-100 flex items-center justify-center p-8">

        <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-lg">

          <h2 className="text-3xl font-bold text-gray-900">
            Create Account
          </h2>

          <p className="text-gray-500 mt-2 mb-8">
            Create your NexTrade account and start trading today.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Full Name */}

            <div className="relative">
              <User className="absolute left-4 top-3.5 text-gray-400" />
              <input
                type="text"
                name="full_name"
                placeholder="Full Name"
                value={formData.full_name}
                onChange={handleChange}
                className="w-full border rounded-xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Username */}

            <div className="relative">
              <AtSign className="absolute left-4 top-3.5 text-gray-400" />
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
                className="w-full border rounded-xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Email */}

            <div className="relative">
              <Mail className="absolute left-4 top-3.5 text-gray-400" />
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                className="w-full border rounded-xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Phone */}

            <div className="relative">
              <Phone className="absolute left-4 top-3.5 text-gray-400" />
              <input
                type="text"
                name="phone"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                className="w-full border rounded-xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Password */}

            <div className="relative">
              <Lock className="absolute left-4 top-3.5 text-gray-400" />
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                className="w-full border rounded-xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Confirm Password */}

            <div className="relative">
              <Lock className="absolute left-4 top-3.5 text-gray-400" />
              <input
                type="password"
                name="confirm_password"
                placeholder="Confirm Password"
                value={formData.confirm_password}
                onChange={handleChange}
                className="w-full border rounded-xl py-3 pl-12 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Terms */}

            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" required />
              I agree to the Terms & Conditions
            </label>

            {/* Button */}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl py-3 font-semibold transition"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          <p className="text-center mt-8 text-gray-600">
            Already have an account?

            <Link
              to="/login"
              className="ml-2 text-blue-600 font-semibold hover:underline"
            >
              Log in
            </Link>
          </p>

        </div>

      </div>

    </div>
  );
}

export default Register;