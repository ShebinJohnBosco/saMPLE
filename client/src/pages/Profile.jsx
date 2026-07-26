import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/profile")
      .then((res) => setProfile(res.data.user))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f13] pt-24 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-green-500/30 border-t-green-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f13] pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-8 animate-fade-in-up">
          <span className="inline-block bg-green-500/10 text-green-400 px-4 py-1.5 rounded-full text-sm font-medium border border-green-500/20 mb-3">
            My Profile
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white">Account Information</h2>
        </div>

        <div className="glass rounded-3xl p-8 animate-fade-in-up">
          <div className="flex items-center gap-4 pb-6 mb-6 border-b border-white/10">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-green-500/30">
              {profile?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{profile?.name}</h3>
              <p className="text-gray-400 text-sm">Member since {profile?.created_at ? new Date(profile.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" }) : "N/A"}</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="text-gray-500 text-sm font-medium block mb-1">Full Name</label>
              <p className="text-white text-lg">{profile?.name}</p>
            </div>
            <div>
              <label className="text-gray-500 text-sm font-medium block mb-1">Email Address</label>
              <p className="text-white text-lg">{profile?.email}</p>
            </div>
            <div>
              <label className="text-gray-500 text-sm font-medium block mb-1">Phone Number</label>
              <p className="text-white text-lg">{profile?.phone || "Not provided"}</p>
            </div>
            <div>
              <label className="text-gray-500 text-sm font-medium block mb-1">Account ID</label>
              <p className="text-white text-lg">#{profile?.id}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
