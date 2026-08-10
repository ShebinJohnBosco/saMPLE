import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import toast from "react-hot-toast";

const STATUS_BADGE = {
  confirmed: "bg-green-500/10 text-green-400",
  completed: "bg-blue-500/10 text-blue-400",
  cancelled: "bg-red-500/10 text-red-400",
};

const TIME_SLOTS = ["12:00 PM", "1:00 PM", "2:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"];

const MEAL_ICON = { Breakfast: "🌅", Lunch: "☀️", Dinner: "🌙" };

const formatAmount = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [mealFilter, setMealFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const searchTimer = useRef(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (mealFilter !== "all") params.meal_type = mealFilter;
      if (statusFilter !== "all") params.status = statusFilter;
      if (typeFilter !== "all") params.booking_type = typeFilter;
      if (dateFilter) params.booking_date = dateFilter;
      if (search.trim()) params.search = search.trim();
      const res = await api.get("/bookings", { params });
      setBookings(res.data.bookings || []);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [mealFilter, statusFilter, typeFilter, dateFilter, search]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const onSearchChange = (value) => {
    setSearch(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchBookings(), 400);
  };

  const startEdit = (b) => {
    setEditingId(b.id);
    setEditForm({
      booking_type: b.booking_type || "mess",
      hotel_name: b.hotel_name || "",
      meal_time: b.meal_time || TIME_SLOTS[0],
      meal_type: b.meal_type,
      booking_date: b.booking_date,
      persons: b.persons,
      instructions: b.instructions || "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async (id) => {
    if (editForm.booking_type === "restaurant" && !editForm.hotel_name.trim()) {
      toast.error("Hotel name is required for restaurant bookings");
      return;
    }
    try {
      const payload = { ...editForm };
      if (payload.booking_type !== "restaurant") {
        delete payload.hotel_name;
        delete payload.meal_time;
      }
      await api.put(`/bookings/${id}`, payload);
      toast.success("Booking updated!");
      setEditingId(null);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update");
    }
  };

  const confirmDelete = async (id) => {
    try {
      await api.delete(`/bookings/${id}`);
      toast.success("Booking cancelled");
      setDeleteConfirm(null);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to delete");
    }
  };

  const hasFilters =
    search.trim() || mealFilter !== "all" || statusFilter !== "all" || typeFilter !== "all" || dateFilter;

  const selectClass =
    "bg-white/5 border border-white/10 p-3 rounded-lg text-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none appearance-none cursor-pointer";

  const inputClass =
    "bg-white/5 border border-white/10 p-2 rounded-lg text-white text-sm placeholder-gray-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none w-full";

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
          <h2 className="text-3xl md:text-4xl font-bold text-white">My Bookings</h2>
          <p className="text-gray-400 mt-1">Manage your meal reservations</p>
        </div>

        <div className="glass rounded-2xl p-4 mb-8 animate-fade-in-up">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by hotel, meal, date, ID, or customer..."
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-white/5 border border-white/10 p-3 rounded-lg text-white placeholder-gray-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
              />
            </div>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className={selectClass}>
              <option value="all" className="bg-gray-900">All Types</option>
              <option value="mess" className="bg-gray-900">🍲 Mess</option>
              <option value="restaurant" className="bg-gray-900">🏨 Restaurant</option>
            </select>
            <select value={mealFilter} onChange={(e) => setMealFilter(e.target.value)} className={selectClass}>
              <option value="all" className="bg-gray-900">All Meals</option>
              <option value="Breakfast" className="bg-gray-900">🌅 Breakfast</option>
              <option value="Lunch" className="bg-gray-900">☀️ Lunch</option>
              <option value="Dinner" className="bg-gray-900">🌙 Dinner</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass}>
              <option value="all" className="bg-gray-900">All Statuses</option>
              <option value="confirmed" className="bg-gray-900">Confirmed</option>
              <option value="completed" className="bg-gray-900">Completed</option>
              <option value="cancelled" className="bg-gray-900">Cancelled</option>
            </select>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className={`bg-white/5 border border-white/10 p-3 rounded-lg text-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none ${dateFilter ? "text-white" : "text-gray-500"}`}
              style={{ colorScheme: "dark" }}
              title="Filter by booking date"
            />
            {hasFilters && (
              <button
                onClick={() => {
                  setSearch("");
                  setMealFilter("all");
                  setStatusFilter("all");
                  setTypeFilter("all");
                  setDateFilter("");
                }}
                className="bg-white/10 hover:bg-white/20 text-white px-4 py-3 rounded-lg text-sm font-medium border border-white/20 transition-all shrink-0"
              >
                ✕ Clear
              </button>
            )}
          </div>
          <p className="text-[11px] text-gray-500 mt-2">
            Filters are applied on the server via query parameters (meal_type, booking_date, status, booking_type, search).
          </p>
        </div>

        {bookings.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center animate-fade-in-up">
            <span className="text-6xl block mb-4">📭</span>
            <h3 className="text-xl font-bold text-white mb-2">
              {hasFilters ? "No matching bookings" : "No bookings yet"}
            </h3>
            <p className="text-gray-400 mb-6">
              {hasFilters
                ? "Try a different search or filter"
                : "Book your first meal to get started"}
            </p>
            {!hasFilters && (
              <Link to="/booking" className="btn-primary inline-block">
                Book a Meal
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-6">
            {bookings.map((b) => {
              const isRestaurant = (b.booking_type || "mess") === "restaurant";
              return (
                <div key={b.id} className="glass rounded-2xl p-6 animate-fade-in-up">
                  {editingId === b.id ? (
                    <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-gray-400 text-xs block mb-1">Booking Type</label>
                          <select value={editForm.booking_type} onChange={(e) => setEditForm((p) => ({ ...p, booking_type: e.target.value }))}
                            className={inputClass}
                          >
                            <option value="mess" className="bg-gray-900">🍲 Mess</option>
                            <option value="restaurant" className="bg-gray-900">🏨 Restaurant</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-gray-400 text-xs block mb-1">Meal Type</label>
                          <select value={editForm.meal_type} onChange={(e) => setEditForm((p) => ({ ...p, meal_type: e.target.value }))}
                            className={inputClass}
                          >
                            <option value="Breakfast" className="bg-gray-900">Breakfast</option>
                            <option value="Lunch" className="bg-gray-900">Lunch</option>
                            <option value="Dinner" className="bg-gray-900">Dinner</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-gray-400 text-xs block mb-1">Date</label>
                          <input type="date" value={editForm.booking_date} onChange={(e) => setEditForm((p) => ({ ...p, booking_date: e.target.value }))}
                            className={inputClass} style={{ colorScheme: "dark" }}
                          />
                        </div>
                        <div>
                          <label className="text-gray-400 text-xs block mb-1">Persons</label>
                          <input type="number" value={editForm.persons} onChange={(e) => setEditForm((p) => ({ ...p, persons: e.target.value }))}
                            min="1" className={inputClass}
                          />
                        </div>
                        {editForm.booking_type === "restaurant" && (
                          <div>
                            <label className="text-gray-400 text-xs block mb-1">Hotel Name</label>
                            <input type="text" value={editForm.hotel_name} onChange={(e) => setEditForm((p) => ({ ...p, hotel_name: e.target.value }))}
                              placeholder="Hotel name" className={inputClass}
                            />
                          </div>
                        )}
                        {editForm.booking_type === "restaurant" && (
                          <div>
                            <label className="text-gray-400 text-xs block mb-1">Meal Time</label>
                            <select value={editForm.meal_time} onChange={(e) => setEditForm((p) => ({ ...p, meal_time: e.target.value }))}
                              className={inputClass}
                            >
                              {TIME_SLOTS.map((slot) => (
                                <option key={slot} value={slot} className="bg-gray-900">{slot}</option>
                              ))}
                            </select>
                          </div>
                        )}
                        <div>
                          <label className="text-gray-400 text-xs block mb-1">Instructions</label>
                          <input type="text" value={editForm.instructions} onChange={(e) => setEditForm((p) => ({ ...p, instructions: e.target.value }))}
                            className={inputClass}
                          />
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button onClick={() => saveEdit(b.id)}
                          className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-5 py-2 rounded-lg font-medium text-sm hover:scale-105 transition-all"
                        >
                          Save
                        </button>
                        <button onClick={cancelEdit}
                          className="bg-white/10 text-white px-5 py-2 rounded-lg font-medium text-sm border border-white/20 hover:bg-white/20 transition-all"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-4">
                          <span className="text-3xl">
                            {isRestaurant ? "🏨" : MEAL_ICON[b.meal_type]}
                          </span>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-lg font-bold text-white">
                                {isRestaurant ? b.hotel_name : `${b.meal_type} (Mess)`}
                              </h3>
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide ${
                                isRestaurant ? "bg-amber-500/10 text-amber-400" : "bg-green-500/10 text-green-400"
                              }`}>
                                {isRestaurant ? "Restaurant" : "Mess"}
                              </span>
                            </div>
                            <p className="text-gray-500 text-sm">
                              #{b.id} · {b.meal_type} · {b.booking_date}
                              {b.meal_time ? ` · ${b.meal_time}` : ""} · {b.persons} person(s)
                            </p>
                            <p className="text-gray-600 text-xs mt-0.5">
                              👤 {b.customer_name || user?.name} · ₹{b.price}/person
                            </p>
                            {b.instructions && (
                              <p className="text-gray-400 text-xs mt-1">{b.instructions}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
                          <span className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-emerald-400">
                            {formatAmount(b.total_amount)}
                          </span>
                          <span className={`text-xs font-medium px-3 py-1 rounded-full ${STATUS_BADGE[b.status]}`}>
                            {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                          </span>
                          {b.status === "confirmed" && (
                            <>
                              <button onClick={() => startEdit(b)}
                                className="text-blue-400 hover:text-blue-300 text-sm font-medium"
                              >
                                Edit
                              </button>
                              <button onClick={() => setDeleteConfirm(b.id)}
                                className="text-red-400 hover:text-red-300 text-sm font-medium"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {deleteConfirm === b.id && (
                        <div className="mt-4 pt-4 border-t border-white/10">
                          <p className="text-gray-300 text-sm mb-3">
                            Are you sure you want to cancel this booking?
                          </p>
                          <div className="flex gap-3">
                            <button onClick={() => confirmDelete(b.id)}
                              className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-all"
                            >
                              Yes, Cancel Booking
                            </button>
                            <button onClick={() => setDeleteConfirm(null)}
                              className="bg-white/10 text-white px-4 py-2 rounded-lg text-sm font-medium border border-white/20 hover:bg-white/20 transition-all"
                            >
                              Keep Booking
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
