import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getCurrentUser } from "../services/auth";

function Welcome() {
  const [user, setUser] = useState({
    username: "Loading...",
  });

  useEffect(() => {
    async function loadUser() {
      try {
        const data = await getCurrentUser();
        setUser(data);
      } catch (error) {
        console.error("Failed to load user:", error);
      }
    }

    loadUser();
  }, []);

  const today = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <section className="flex items-start justify-between mb-8">

      {/* Left */}
      <div>

        <h1 className="text-5xl font-bold text-gray-900">
          Welcome back,{" "}
          <span className="text-blue-600">
            {user.username}!
          </span>
        </h1>

        <p className="mt-3 text-gray-500 text-lg">
          {today}
        </p>

        <p className="mt-6 text-gray-700 text-xl max-w-2xl leading-relaxed">
          Create new trades, exchange products with nearby users,
          and grow your NexTrade community.
        </p>

      </div>

      {/* Right */}
      <Link
        to="/add-item"
        className="
          flex
          items-center
          gap-3
          px-8
          py-4
          rounded-xl
          bg-blue-600
          text-white
          font-semibold
          shadow-lg
          hover:bg-blue-700
          transition
        "
      >
        <Plus size={22} />
        Add New Item
      </Link>

    </section>
  );
}

export default Welcome;