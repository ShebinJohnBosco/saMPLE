import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, upcoming: 0, completed: 0, cancelled: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/bookings/dashboard"),
      api.get("/bookings?limit=5"),
    ])
      .then(([statsRes, bookingsRes]) => {
        setStats(statsRes.data.stats);
        setRecent(bookingsRes.data.bookings.slice(0, 5));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: "Total Bookings", value: stats.total, color: "from-blue-500 to-blue-600", icon: "📋" },
    { label: "Upcoming Meals", value: stats.upcoming, color: "from-green-500 to-emerald-600", icon: "📅" },
    { label: "Completed", value: stats.completed, color: "from-purple-500 to-purple-600", icon: "✅" },
    { label: "Cancelled", value: stats.cancelled, color: "from-red-500 to-red-600", icon: "❌" },
  ];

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
            <div key={i} className="glass rounded-2xl p-6 animate-fade-in-up">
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

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="glass rounded-2xl p-6 animate-fade-in-up">
            <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4">
              <Link to="/booking"
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-5 rounded-xl font-semibold text-center hover:scale-105 transition-all"
              >
                <span className="text-2xl block mb-1">🍽️</span>
                Book a Meal
              </Link>
              <Link to="/my-bookings"
                className="bg-white/10 hover:bg-white/20 text-white p-5 rounded-xl font-semibold text-center border border-white/10 hover:scale-105 transition-all"
              >
                <span className="text-2xl block mb-1">📋</span>
                My Bookings
              </Link>
            </div>
          </div>

          <div className="glass rounded-2xl p-6 animate-fade-in-up">
            <h3 className="text-xl font-bold text-white mb-4">Recent Bookings</h3>
            {recent.length === 0 ? (
              <div className="text-center py-8">
                <span className="text-4xl block mb-3">📭</span>
                <p className="text-gray-500">No bookings yet</p>
                <Link to="/booking" className="text-green-400 hover:text-green-300 text-sm mt-2 inline-block">
                  Book your first meal
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recent.map((b) => (
                  <div key={b.id} className="flex items-center justify-between bg-white/5 rounded-xl p-3">
                    <div>
                      <p className="text-white font-medium text-sm">{b.meal_type}</p>
                      <p className="text-gray-500 text-xs">{b.booking_date} · {b.persons} person(s)</p>
                    </div>
                    <span className={`text-xs font-medium px-3 py-1 rounded-full ${
                      b.status === "confirmed" ? "bg-green-500/10 text-green-400" :
                      b.status === "completed" ? "bg-blue-500/10 text-blue-400" :
                      "bg-red-500/10 text-red-400"
                    }`}>
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
