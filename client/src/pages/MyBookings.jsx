import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";

const STATUS_BADGE = {
  confirmed: "bg-green-500/10 text-green-400",
  completed: "bg-blue-500/10 text-blue-400",
  cancelled: "bg-red-500/10 text-red-400",
};

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchBookings = useCallback(async () => {
    try {
      const res = await api.get("/bookings");
      setBookings(res.data.bookings);
    } catch {
      toast.error("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const startEdit = (b) => {
    setEditingId(b.id);
    setEditForm({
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
    try {
      await api.put(`/bookings/${id}`, editForm);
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

  const filtered = bookings.filter((b) => {
    if (filter !== "all" && b.status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        b.meal_type.toLowerCase().includes(q) ||
        b.booking_date.includes(q) ||
        b.id.toString().includes(q)
      );
    }
    return true;
  });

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

        <div className="flex flex-col sm:flex-row gap-4 mb-8 animate-fade-in-up">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by meal, date, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 p-3 rounded-lg text-white placeholder-gray-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-white/5 border border-white/10 p-3 rounded-lg text-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none appearance-none"
          >
            <option value="all" className="bg-gray-900">All</option>
            <option value="confirmed" className="bg-gray-900">Confirmed</option>
            <option value="completed" className="bg-gray-900">Completed</option>
            <option value="cancelled" className="bg-gray-900">Cancelled</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center animate-fade-in-up">
            <span className="text-6xl block mb-4">📭</span>
            <h3 className="text-xl font-bold text-white mb-2">
              {search || filter !== "all" ? "No matching bookings" : "No bookings yet"}
            </h3>
            <p className="text-gray-400 mb-6">
              {search || filter !== "all"
                ? "Try a different search or filter"
                : "Book your first meal to get started"}
            </p>
            {!search && filter === "all" && (
              <Link to="/booking" className="btn-primary inline-block">
                Book a Meal
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-6">
            {filtered.map((b) => (
              <div key={b.id} className="glass rounded-2xl p-6 animate-fade-in-up">
                {editingId === b.id ? (
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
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
                          {b.meal_type === "Breakfast" ? "🌅" : b.meal_type === "Lunch" ? "☀️" : "🌙"}
                        </span>
                        <div>
                          <h3 className="text-lg font-bold text-white">{b.meal_type}</h3>
                          <p className="text-gray-500 text-sm">
                            #{b.id} · {b.booking_date} · {b.persons} person(s)
                          </p>
                          {b.instructions && (
                            <p className="text-gray-400 text-xs mt-1">{b.instructions}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
