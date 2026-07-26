import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-[#08080b] text-gray-400 py-16 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-10 text-left">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-sm font-bold shadow-lg shadow-green-500/30">
                M
              </div>
              <h3 className="text-xl font-bold text-white">MealMate</h3>
            </div>
            <p className="text-sm leading-relaxed">
              Smart Mess Booking & Restaurant Management System
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <div className="space-y-2 text-sm">
              <Link to="/" className="block hover:text-green-400">Home</Link>
              <Link to="/about" className="block hover:text-green-400">About</Link>
              <Link to="/booking" className="block hover:text-green-400">Booking</Link>
              <Link to="/my-bookings" className="block hover:text-green-400">My Bookings</Link>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <div className="space-y-2 text-sm">
              <a href="#" className="block hover:text-green-400">FAQ</a>
              <a href="#" className="block hover:text-green-400">Privacy Policy</a>
              <a href="#" className="block hover:text-green-400">Terms of Service</a>
              <a href="#" className="block hover:text-green-400">Contact Us</a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <div className="space-y-2 text-sm">
              <p>mealmate@gmail.com</p>
              <p>+91 9810284921</p>
              <p>Bangalore, Karnataka</p>
            </div>
          </div>
        </div>

        <hr className="my-10 border-white/5" />
        <p className="text-center text-sm">
          &copy; 2026 Meal Mate. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
