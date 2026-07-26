import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0f0f13] flex items-center justify-center px-6 pt-20">
      <div className="text-center animate-fade-in-up">
        <div className="text-8xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-emerald-400 mb-4">
          404
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Page Not Found</h2>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg shadow-green-500/20 hover:shadow-green-500/40 hover:scale-105 transition-all inline-block"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
