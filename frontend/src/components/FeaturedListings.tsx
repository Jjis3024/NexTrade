function FeaturedListings() {
  const listings = [
    {
      title: "Gaming Laptop",
      price: "₹45,000",
      category: "Electronics",
    },
    {
      title: "Engineering Books",
      price: "₹800",
      category: "Books",
    },
    {
      title: "Office Chair",
      price: "₹3,500",
      category: "Furniture",
    },
    {
      title: "Mountain Bike",
      price: "₹12,000",
      category: "Sports",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl mx-auto">
      {listings.map((item) => (
        <div
          key={item.title}
          className="
            bg-white
            border
            rounded-xl
            overflow-hidden
            hover:shadow-lg
            transition
          "
        >
          {/* Image Placeholder */}

          <div
            className="
            h-40
            bg-gray-200
            flex
            items-center
            justify-center
          "
          >
            <span className="text-gray-500">Product Image</span>
          </div>

          <div className="p-5">
            <h3 className="text-lg font-semibold">{item.title}</h3>

            <p className="text-gray-500 mt-1">{item.category}</p>

            <p className="font-bold text-xl mt-3">{item.price}</p>

            <button
              className="
                mt-4
                w-full
                bg-black
                text-white
                py-2
                rounded-lg
              "
            >
              View Details
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default FeaturedListings;
