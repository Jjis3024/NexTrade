import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { UserCircle2, RefreshCw, LogOut, Moon, Sun } from "lucide-react";
import { getCurrentUser } from "../services/auth";
import NotificationDropdown from "./NotificationDropdown";

function DashboardNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState({
    username: "Loading...",
    email: "",
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  useEffect(() => {
    async function loadUser() {
      if (!localStorage.getItem("token")) return;
      try {
        const data = await getCurrentUser();
        setUser(data);
      } catch (error) {
        console.error("Failed to load user:", error);
      }
    }

    loadUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm transition-colors duration-300">
      <div className="max-w-[1650px] mx-auto h-20 px-6 md:px-12 flex items-center justify-between">

        {/* Logo */}
        <Link
          to="/dashboard"
          className="flex items-center gap-2 text-2xl font-bold shrink-0"
        >
          <RefreshCw
            className="w-7 h-7 text-blue-600"
            strokeWidth={2.5}
          />
          <span className="text-gray-900 dark:text-white">Nex</span>
          <span className="text-blue-600">Trade</span>
        </Link>

        {/* Navigation */}
        <nav className="hidden lg:flex items-center gap-8 text-gray-700 dark:text-gray-300 font-semibold text-sm">
          <Link
            to="/dashboard"
            className={`transition ${isActive("/dashboard") ? "text-blue-600 border-b-2 border-blue-600 pb-1" : "hover:text-blue-600 dark:hover:text-blue-400"}`}
          >
            Dashboard
          </Link>

          <Link
            to="/marketplace"
            className={`transition ${isActive("/marketplace") ? "text-blue-600 border-b-2 border-blue-600 pb-1" : "hover:text-blue-600 dark:hover:text-blue-400"}`}
          >
            Marketplace
          </Link>

          <Link
            to="/trade-offers"
            className={`transition ${isActive("/trade-offers") ? "text-blue-600 border-b-2 border-blue-600 pb-1" : "hover:text-blue-600 dark:hover:text-blue-400"}`}
          >
            Trade Offers
          </Link>

          <Link
            to="/profile"
            className={`transition ${isActive("/profile") ? "text-blue-600 border-b-2 border-blue-600 pb-1" : "hover:text-blue-600 dark:hover:text-blue-400"}`}
          >
            Profile
          </Link>
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          {/* Notifications Dropdown */}
          <NotificationDropdown />

          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode((prev) => !prev)}
            className="p-2.5 rounded-full border border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            id="dark-mode-toggle"
          >
            {darkMode ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Profile link */}
          <Link
            to="/profile"
            className="flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-gray-700 px-3 py-1.5 rounded-full transition border border-gray-100 dark:border-gray-600"
          >
            <UserCircle2 className="w-8 h-8 text-blue-600" />
            <div className="hidden md:block text-left">
              <p className="text-sm font-semibold text-gray-800 dark:text-white leading-tight">
                {user.username}
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">View Profile</p>
            </div>
          </Link>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="p-2.5 text-gray-500 dark:text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition"
            title="Log Out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>

      </div>
    </header>
  );
}


export default DashboardNavbar;