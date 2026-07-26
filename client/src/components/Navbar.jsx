import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (path) =>
    location.pathname === path
      ? "text-green-400"
      : "text-white/80 hover:text-white";

  return (
    <header>
      <nav
        className={`fixed top-0 left-0 w-full z-50 border-b border-white/10 transition-all duration-300 ${
          scrolled ? "bg-black/85 backdrop-blur-md shadow-lg" : "bg-black/60"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-lg shadow-lg shadow-green-500/30">
              M
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Meal<span className="text-green-400">Mate</span>
            </h1>
          </Link>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-3xl text-white transition-transform hover:rotate-90"
          >
            ☰
          </button>

          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className={`transition-all ${isActive("/")}`}>Home</Link>
            <Link to="/about" className={`transition-all ${isActive("/about")}`}>About</Link>

            {user ? (
              <>
                <Link to="/dashboard" className={`transition-all ${isActive("/dashboard")}`}>Dashboard</Link>
                <Link to="/booking" className={`transition-all ${isActive("/booking")}`}>Book a Meal</Link>
                <Link to="/my-bookings" className={`transition-all ${isActive("/my-bookings")}`}>My Bookings</Link>
                <div className="flex items-center gap-4">
                  <Link to="/profile" className="text-gray-300 text-sm hover:text-green-400 transition-colors">
                    Hi, {user.name}
                  </Link>
                  <button
                    onClick={logout}
                    className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium border border-white/20 transition-all"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <Link to="/login">
                <button className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-5 py-2 rounded-lg font-semibold shadow-lg shadow-green-500/20 hover:shadow-green-500/40 hover:scale-105 transition-all">
                  Login
                </button>
              </Link>
            )}
          </div>
        </div>

        <div
          className={`md:hidden bg-black/80 backdrop-blur-md px-6 overflow-hidden transition-all duration-400 ${
            mobileOpen ? "max-h-96 py-4" : "max-h-0 py-0"
          }`}
        >
          <Link to="/" onClick={() => setMobileOpen(false)} className={`block py-2 ${isActive("/")}`}>Home</Link>
          <Link to="/about" onClick={() => setMobileOpen(false)} className={`block py-2 ${isActive("/about")}`}>About</Link>
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className={`block py-2 ${isActive("/dashboard")}`}>Dashboard</Link>
              <Link to="/booking" onClick={() => setMobileOpen(false)} className={`block py-2 ${isActive("/booking")}`}>Book a Meal</Link>
              <Link to="/my-bookings" onClick={() => setMobileOpen(false)} className={`block py-2 ${isActive("/my-bookings")}`}>My Bookings</Link>
              <div className="pt-2 border-t border-white/10 space-y-2">
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="block text-gray-300 text-sm py-1">
                  Hi, {user.name}
                </Link>
                <button onClick={logout} className="block text-red-400 hover:text-red-300 py-2 text-sm">
                  Logout
                </button>
              </div>
            </>
          ) : (
            <Link to="/login" onClick={() => setMobileOpen(false)} className="block text-white/80 hover:text-white py-2">
              Login
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
