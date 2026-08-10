import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const TYPE_FILTERS = [
  { value: "all", label: "All" },
  { value: "mess", label: "🍲 Mess" },
  { value: "restaurant", label: "🏨 Restaurant" },
];

const STATUS_BADGE = {
  confirmed: "bg-green-500/10 text-green-400",
  completed: "bg-blue-500/10 text-blue-400",
  cancelled: "bg-red-500/10 text-red-400",
};

const MEAL_ICON = { Breakfast: "🌅", Lunch: "☀️", Dinner: "🌙" };

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total: 0, upcoming: 0, completed: 0, cancelled: 0, mess: 0, restaurant: 0,
  });
  const [weekly, setWeekly] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("all");

  useEffect(() => {
    Promise.all([
      api.get("/bookings/dashboard"),
      api.get("/bookings?limit=10"),
    ])
      .then(([statsRes, bookingsRes]) => {
        setStats(statsRes.data.stats);
        setWeekly(statsRes.data.weekly || []);
        setRecent(bookingsRes.data.bookings.slice(0, 8));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredRecent = useCallback(() => {
    if (typeFilter === "all") return recent;
    return recent.filter((b) => b.booking_type === typeFilter);
  }, [recent, typeFilter]);

  const statCards = [
    { label: "Total Bookings", value: stats.total, color: "from-blue-500 to-blue-600", icon: "📋" },
    { label: "Upcoming Meals", value: stats.upcoming, color: "from-green-500 to-emerald-600", icon: "📅" },
    { label: "Completed", value: stats.completed, color: "from-purple-500 to-purple-600", icon: "✅" },
    { label: "Cancelled", value: stats.cancelled, color: "from-red-500 to-red-600", icon: "❌" },
  ];

  const maxWeekCount = Math.max(1, ...weekly.map((d) => d.count));
  const splitTotal = Math.max(1, stats.mess + stats.restaurant);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f13] pt-24 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-500/30 border-t-green-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f13] pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-8 animate-fade-in-up">
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            Welcome back,{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-emerald-400">
              {user?.name}
            </span>
          </h2>
          <p className="text-gray-400 mt-1">Here's your meal booking overview</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {statCards.map((card, i) => (
            <div key={i} className="glass rounded-2xl p-6 animate-fade-in-up hover:-translate-y-1 transition-transform">
              <div className="flex items-center justify-between mb-4">
                <span className="text-3xl">{card.icon}</span>
                <div className={`bg-gradient-to-r ${card.color} text-white text-xs font-bold px-3 py-1 rounded-full`}>
                  {card.label.split(" ")[0]}
                </div>
              </div>
              <p className="text-3xl font-bold text-white">{card.value}</p>
              <p className="text-gray-500 text-sm mt-1">{card.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-10">
          <div className="glass rounded-2xl p-6 animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Weekly Activity</h3>
              <span className="text-xs text-gray-500">last 7 days</span>
            </div>
            <div className="flex items-end justify-between gap-2 h-44">
              {weekly.map((day, i) => (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="relative w-full flex items-end justify-center flex-1">
                    <div
                      className="w-full max-w-[40px] rounded-t-lg bg-gradient-to-t from-green-600 to-emerald-400 group-hover:from-green-500 group-hover:to-green-300 transition-all duration-500 cursor-pointer"
                      style={{ height: `${Math.max((day.count / maxWeekCount) * 100, day.count ? 12 : 4)}%` }}
                    />
                    <span className="absolute -top-7 opacity-0 group-hover:opacity-100 bg-white/10 backdrop-blur text-white text-xs px-2 py-0.5 rounded-full transition-opacity border border-white/10">
                      {day.count} booking{day.count === 1 ? "" : "s"}
                    </span>
                  </div>
                  <span className={`text-xs ${day.count > 0 ? "text-green-400 font-semibold" : "text-gray-600"}`}>
                    {day.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-6 animate-fade-in-up">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Booking Split</h3>
              <span className="text-xs text-gray-500">mess vs restaurant</span>
            </div>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-300">🍲 Mess</span>
                  <span className="text-sm font-bold text-white">{stats.mess}</span>
                </div>
                <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all duration-700"
                    style={{ width: `${(stats.mess / splitTotal) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-gray-300">🏨 Restaurant</span>
                  <span className="text-sm font-bold text-white">{stats.restaurant}</span>
                </div>
                <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-400 rounded-full transition-all duration-700"
                    style={{ width: `${(stats.restaurant / splitTotal) * 100}%` }}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <p className="text-xs text-gray-500 mb-1">Your upcoming meals</p>
                <p className="text-2xl font-bold text-white">
                  {stats.upcoming} <span className="text-sm text-gray-500 font-normal">booked</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="glass rounded-2xl p-6 animate-fade-in-up">
            <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4">
              <Link to="/booking?type=mess"
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-5 rounded-xl font-semibold text-center hover:scale-105 transition-all"
              >
                <span className="text-2xl block mb-1">🍲</span>
                Book Mess Meal
              </Link>
              <Link to="/booking?type=restaurant"
                className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-5 rounded-xl font-semibold text-center hover:scale-105 transition-all"
              >
                <span className="text-2xl block mb-1">🏨</span>
                Book Restaurant
              </Link>
              <Link to="/my-bookings"
                className="bg-white/10 hover:bg-white/20 text-white p-5 rounded-xl font-semibold text-center border border-white/10 hover:scale-105 transition-all"
              >
                <span className="text-2xl block mb-1">📋</span>
                My Bookings
              </Link>
              <Link to="/profile"
                className="bg-white/10 hover:bg-white/20 text-white p-5 rounded-xl font-semibold text-center border border-white/10 hover:scale-105 transition-all"
              >
                <span className="text-2xl block mb-1">👤</span>
                My Profile
              </Link>
            </div>
          </div>

          <div className="glass rounded-2xl p-6 animate-fade-in-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white">Recent Bookings</h3>
              <div className="flex gap-1 bg-white/5 rounded-lg p-1">
                {TYPE_FILTERS.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setTypeFilter(f.value)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                      typeFilter === f.value
                        ? "bg-green-500/20 text-green-400"
                        : "text-gray-500 hover:text-white"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredRecent().length === 0 ? (
              <div className="text-center py-8">
                <span className="text-4xl block mb-3">📭</span>
                <p className="text-gray-500">
                  {typeFilter === "all" ? "No bookings yet" : "No bookings in this category"}
                </p>
                <Link to={`/booking${typeFilter === "restaurant" ? "?type=restaurant" : ""}`}
                  className="text-green-400 hover:text-green-300 text-sm mt-2 inline-block"
                >
                  Book your first meal
                </Link>
              </div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {filteredRecent().map((b) => (
                  <Link
                    key={b.id}
                    to="/my-bookings"
                    className="flex items-center justify-between bg-white/5 rounded-xl p-3 hover:bg-white/10 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xl shrink-0">{b.booking_type === "restaurant" ? "🏨" : MEAL_ICON[b.meal_type] || "🍽️"}</span>
                      <div className="min-w-0">
                        <p className="text-white font-medium text-sm truncate">
                          {b.booking_type === "restaurant" ? b.hotel_name : `${b.meal_type} (Mess)`}
                        </p>
                        <p className="text-gray-500 text-xs truncate">
                          {b.booking_date}
                          {b.meal_time ? ` · ${b.meal_time}` : ""}
                          {` · ${b.persons} person(s)`}
                        </p>
                      </div>
                    </div>
                    <span className={`text-xs font-medium px-3 py-1 rounded-full shrink-0 ${STATUS_BADGE[b.status]}`}>
                      {b.status}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
