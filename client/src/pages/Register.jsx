import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "phone") {
      setForm((prev) => ({ ...prev, phone: value.replace(/\D/g, "").slice(0, 10) }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Full name is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Enter a valid email";
    if (form.phone.length !== 10) errs.phone = "Phone must be 10 digits";
    if (form.password.length < 8) errs.password = "Password must be at least 8 characters";
    if (form.password !== form.confirm) errs.confirm = "Passwords do not match";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await register(form.name, form.email, form.phone, form.password);
      toast.success("Account created successfully!");
      navigate("/dashboard");
    } catch (err) {
      const msg = err.response?.data?.error || "Registration failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full bg-white/5 border border-white/10 p-3.5 rounded-lg text-white placeholder-gray-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none";

  return (
    <div className="min-h-screen bg-[#0f0f13] flex items-center justify-center px-6 pt-20">
      <div className="w-full max-w-md animate-fade-in-up">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-white">Create Account</h2>
          <p className="text-gray-400 mt-2">Join Meal Mate today</p>
        </div>

        <form onSubmit={handleSubmit} className="glass p-8 rounded-3xl space-y-5">
          <div>
            <label className="text-gray-300 text-sm font-medium block mb-2">Full Name</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="John Doe"
              className={`${inputClass} ${errors.name ? "border-red-500" : ""}`} />
            {errors.name && <p className="text-red-400 text-sm mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="text-gray-300 text-sm font-medium block mb-2">Email Address</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="john@example.com"
              className={`${inputClass} ${errors.email ? "border-red-500" : ""}`} />
            {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="text-gray-300 text-sm font-medium block mb-2">Phone Number</label>
            <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210"
              className={`${inputClass} ${errors.phone ? "border-red-500" : ""}`} />
            {errors.phone && <p className="text-red-400 text-sm mt-1">{errors.phone}</p>}
          </div>

          <div>
            <label className="text-gray-300 text-sm font-medium block mb-2">Password</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min 8 characters"
              className={`${inputClass} ${errors.password ? "border-red-500" : ""}`} />
            {errors.password && <p className="text-red-400 text-sm mt-1">{errors.password}</p>}
          </div>

          <div>
            <label className="text-gray-300 text-sm font-medium block mb-2">Confirm Password</label>
            <input type="password" name="confirm" value={form.confirm} onChange={handleChange} placeholder="Confirm your password"
              className={`${inputClass} ${errors.confirm ? "border-red-500" : ""}`} />
            {errors.confirm && <p className="text-red-400 text-sm mt-1">{errors.confirm}</p>}
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white px-10 py-3.5 rounded-xl font-semibold shadow-lg shadow-green-500/20 hover:shadow-green-500/40 hover:scale-[1.02] transition-all disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

          <p className="text-center text-sm text-gray-400">
            Already have an account?{" "}
            <Link to="/login" className="text-green-400 hover:text-green-300 font-medium">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
