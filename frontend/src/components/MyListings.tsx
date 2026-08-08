import { useState, useEffect } from "react";
import { Edit, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export interface Item {
  id: string;
  title: string;
  category: string;
  description?: string;
  condition?: string;
  location?: string;
  status: string;
  images?: string[];
  owner_id?: string;
  desired_exchange?: string;
}

interface MyListingsProps {
  listings?: Item[];
  onDelete?: (id: string) => void;
}

function MyListings({
  listings: propListings,
  onDelete: propOnDelete,
}: MyListingsProps) {
  const navigate = useNavigate();
  const [internalListings, setInternalListings] = useState<Item[]>([]);

  useEffect(() => {
    if (!propListings) {
      const fetchListings = async () => {
        try {
          const res = await api.get<Item[]>("/items/my");
          setInternalListings(res.data);
        } catch (err) {
          console.error("Failed to fetch my listings:", err);
        }
      };
      fetchListings();
    }
  }, [propListings]);

  const listings = propListings || internalListings;

  const handleDelete = async (itemId: string) => {
    if (propOnDelete) {
      propOnDelete(itemId);
      return;
    }

    if (!window.confirm("Are you sure you want to delete this listing?")) return;

    try {
      await api.delete(`/items/${itemId}`);
      setInternalListings((prev) => prev.filter((item) => item.id !== itemId));
      alert("Item deleted successfully!");
    } catch (err) {
      alert("Failed to delete item.");
    }
  };

  return (
    <section className="mt-12">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900">
          My Listings
        </h2>
      </div>

      {listings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
          <h3 className="text-2xl font-semibold text-gray-700">
            No Listings Yet
          </h3>

          <p className="text-gray-500 mt-3">
            Start by adding your first item.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {listings.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-lg transition"
            >
              <img
                src={
                  item.images &&
                  Array.isArray(item.images) &&
                  item.images.length > 0
                    ? item.images[0].startsWith("/") ? `http://127.0.0.1:8000${item.images[0]}` : item.images[0]
                    : "https://picsum.photos/400/250"
                }
                alt={item.title}
                className="w-full h-52 object-cover"
              />

              <div className="p-5">
                <h3 className="text-xl font-semibold text-gray-900">
                  {item.title}
                </h3>

                <p className="text-gray-500 mt-1">
                  {item.category}
                </p>

                <span
                  className={`inline-block mt-4 px-3 py-1 rounded-full text-xs font-semibold uppercase ${
                    item.status === "available"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {item.status}
                </span>

                <div className="flex justify-between mt-6 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => navigate(`/edit-item/${item.id}`)}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    <Edit size={16} />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(item.id)}
                    className="flex items-center gap-2 text-red-600 hover:text-red-700 font-medium text-sm"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default MyListings;