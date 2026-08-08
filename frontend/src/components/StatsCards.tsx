import {
  Package,
  Clock3,
  Repeat,
  Star,
} from "lucide-react";


interface StatsCardsProps {
  activeListings: number;
  pendingRequests?: number;
  itemsTraded?: number;
  reputationRating?: string | number;
}

function StatsCards({
  activeListings,
  pendingRequests = 0,
  itemsTraded = 0,
  reputationRating = "New",
}: StatsCardsProps) {
  const stats = [
    {
      title: "Active Listings",
      value: activeListings,
      icon: Package,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending Requests",
      value: pendingRequests,
      icon: Clock3,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Items Traded",
      value: itemsTraded,
      icon: Repeat,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Reputation",
      value: reputationRating,
      icon: Star,
      color: "bg-yellow-100 text-yellow-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">
                  {item.title}
                </p>

                <h2 className="text-3xl font-bold mt-3">
                  {item.value}
                </h2>
              </div>

              <div
                className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}
              >
                <Icon size={28} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default StatsCards;