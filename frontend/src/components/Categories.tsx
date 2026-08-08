import { Link } from "react-router-dom";

const categories = [
  { name: "Electronics", icon: "💻", color: "bg-blue-100 text-blue-600" },
  { name: "Furniture", icon: "🪑", color: "bg-amber-100 text-amber-600" },
  { name: "Clothing", icon: "👕", color: "bg-pink-100 text-pink-600" },
  { name: "Books", icon: "📚", color: "bg-green-100 text-green-600" },
  { name: "Sports", icon: "⚽", color: "bg-orange-100 text-orange-600" },
  { name: "Vehicles", icon: "🚗", color: "bg-red-100 text-red-600" },
  { name: "Collectibles", icon: "🎨", color: "bg-purple-100 text-purple-600" },
  { name: "Home & Garden", icon: "🏡", color: "bg-teal-100 text-teal-600" },
];

function Categories() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-center text-gray-900 mb-10">
        Browse Categories
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
        {categories.map((category) => (
          <Link
            key={category.name}
            to={`/marketplace?category=${encodeURIComponent(category.name)}`}
            className="flex flex-col items-center gap-3 p-6 rounded-2xl border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 bg-white"
          >
            <span
              className={`text-4xl w-16 h-16 flex items-center justify-center rounded-xl ${category.color}`}
            >
              {category.icon}
            </span>
            <span className="font-semibold text-gray-700">{category.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Categories;
