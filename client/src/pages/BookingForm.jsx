import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";

export default function BookingForm() {
  const [form, setForm] = useState({
    meal_type: "Breakfast",
    booking_date: "",
    persons: "",
    instructions: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (!form.meal_type) errs.meal_type = "Select a meal type";
    if (!form.booking_date) errs.booking_date = "Select a date";
    if (!form.persons || parseInt(form.persons) < 1) errs.persons = "At least 1 person required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await api.post("/bookings", form);
      toast.success("Booking created successfully!");
      navigate("/my-bookings");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create booking");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "bg-white/5 border border-white/10 p-3 rounded-lg w-full text-white placeholder-gray-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none";

  return (
    <div className="min-h-screen bg-[#0f0f13] pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-8 animate-fade-in-up">
          <span className="inline-block bg-green-500/10 text-green-400 px-4 py-1.5 rounded-full text-sm font-medium border border-green-500/20 mb-3">
            Book Your Meal
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-white">
            Reserve Your{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-emerald-400">
              Meal Now
            </span>
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="glass rounded-3xl p-8 space-y-6 animate-fade-in-up">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="text-gray-300 text-sm font-medium block mb-2">Meal Type</label>
              <div className="flex gap-3">
                {["Breakfast", "Lunch", "Dinner"].map((meal) => (
                  <label key={meal}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl cursor-pointer border transition-all ${
                      form.meal_type === meal
                        ? "border-green-500 bg-green-500/10 text-green-400"
                        : "border-white/10 bg-white/5 text-gray-300 hover:border-white/20"
                    } ${errors.meal_type ? "border-red-500" : ""}`}
                  >
                    <input type="radio" name="meal_type" value={meal}
                      checked={form.meal_type === meal} onChange={handleChange}
                      className="appearance-none w-4 h-4 border-2 rounded-full
                        checked:border-green-500 checked:bg-green-500
                        border-white/20 bg-transparent cursor-pointer
                        transition-all shrink-0"
                    />
                    <span className="text-sm font-medium">{meal}</span>
                  </label>
                ))}
              </div>
              {errors.meal_type && <p className="text-red-400 text-sm mt-1">{errors.meal_type}</p>}
            </div>

            <div>
              <label className="text-gray-300 text-sm font-medium block mb-2">Booking Date</label>
              <input type="date" name="booking_date" value={form.booking_date} onChange={handleChange}
                className={`${inputClass} ${errors.booking_date ? "border-red-500" : ""}`}
                style={{ colorScheme: "dark" }}
              />
              {errors.booking_date && <p className="text-red-400 text-sm mt-1">{errors.booking_date}</p>}
            </div>

            <div>
              <label className="text-gray-300 text-sm font-medium block mb-2">Number of Persons</label>
              <input type="number" name="persons" value={form.persons} onChange={handleChange}
                placeholder="1" min="1"
                className={`${inputClass} ${errors.persons ? "border-red-500" : ""}`}
              />
              {errors.persons && <p className="text-red-400 text-sm mt-1">{errors.persons}</p>}
            </div>

            <div>
              <label className="text-gray-300 text-sm font-medium block mb-2">Special Instructions</label>
              <textarea name="instructions" value={form.instructions} onChange={handleChange}
                rows="1" placeholder="Any dietary preferences..."
                className={inputClass}
              />
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-10 py-3.5 rounded-xl font-semibold shadow-lg shadow-green-500/20 hover:shadow-green-500/40 hover:scale-[1.02] transition-all disabled:opacity-50"
          >
            {loading ? "Creating Booking..." : "Confirm Booking"}
          </button>
        </form>
      </div>
    </div>
  );
}
