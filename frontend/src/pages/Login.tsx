import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, RefreshCw, Loader2, ArrowRight } from "lucide-react";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter both email/username and password.");
      return;
    }

    try {
      setLoading(true);
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const response = await api.post("/auth/login", formData, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      // Save JWT token
      localStorage.setItem("token", response.data.access_token);

      // Redirect to Dashboard
      navigate("/dashboard");
    } catch (error: any) {
      alert(error.response?.data?.detail || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#f8fafc]">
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
            Welcome Back to <br />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">
              Barter Trading.
            </span>
          </h2>

          <p className="text-slate-300 text-base mb-10 leading-relaxed">
            Sign in to check your active trade offers, respond to proposals, and browse thousands of local items available for swap.
          </p>

          <div className="space-y-4 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-xs">01</div>
              <span>Real-time trade proposals & updates</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xs">02</div>
              <span>In-app messenger with trade partners</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold text-xs">03</div>
              <span>Reputation & user rating system</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex items-center justify-center p-8">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sm:p-10 w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Sign In</h2>
            <p className="text-gray-500 text-sm mt-1">Enter your details to access your account</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email / Username */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Email or Username
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-12 pr-4 text-sm outline-none focus:bg-white focus:border-blue-500 transition"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 text-gray-400" size={18} />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-12 pr-4 text-sm outline-none focus:bg-white focus:border-blue-500 transition"
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl py-3.5 font-bold text-sm transition flex items-center justify-center gap-2 shadow-md shadow-blue-500/20"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  Sign In to Account
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="text-center mt-8 text-sm text-gray-600">
            Don't have an account yet?{" "}
            <Link to="/register" className="text-blue-600 font-bold hover:underline">
              Create Free Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;