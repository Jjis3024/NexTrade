import { Link } from "react-router-dom";
import { RefreshCw } from "lucide-react";

function Navbar() {
  return (
    <nav className="w-full bg-white px-6 md:px-12 py-4 flex items-center justify-between border-b border-gray-100 sticky top-0 z-40 shadow-xs">
      {/* Logo */}
      <Link
        to="/"
        className="flex items-center gap-2 text-2xl font-extrabold tracking-tight shrink-0"
      >
        <RefreshCw className="w-7 h-7 text-blue-600" strokeWidth={2.5} />
        <span className="text-gray-900">Nex</span>
        <span className="text-blue-600">Trade</span>
      </Link>

      {/* Action Buttons - Only Log in & Register */}
      <div className="flex items-center gap-4">
        <Link
          to="/login"
          className="text-gray-700 font-semibold text-sm hover:text-blue-600 transition px-3 py-2"
        >
          Log in
        </Link>

        <Link
          to="/register"
          className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm transition hover:scale-105"
        >
          Register
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;