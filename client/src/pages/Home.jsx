import { Link } from "react-router-dom";

const features = [
  {
    icon: "📅",
    title: "Advance Booking",
    desc: "Reserve meals before arrival and avoid queues. Plan your dining experience with just a few clicks.",
  },
  {
    icon: "📊",
    title: "Smart Analytics",
    desc: "Track reservations and optimize food preparation. Data-driven insights to reduce waste.",
  },
  {
    icon: "💳",
    title: "Online Payments",
    desc: "Secure digital payments with instant confirmation. Fast, safe, and hassle-free transactions.",
  },
];

export default function Home() {
  return (
    <>
      <section id="home" className="relative min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center bg-fixed animate-[slowZoom_20s_ease_infinite]" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/70 to-black/50" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block bg-black/30 text-white px-5 py-2 rounded-full text-sm font-medium border border-white/20">
              Smart Mess Booking System
            </span>
            <h2 className="text-5xl md:text-7xl font-extrabold mt-6 leading-tight text-white">
              Delicious Meals,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-emerald-400">
                Hassle-Free Booking
              </span>
            </h2>
            <p className="mt-6 text-lg text-gray-300 leading-relaxed">
              Meal Mate helps restaurants, cafeterias, and mess facilities manage
              reservations efficiently, reduce food waste, and improve customer satisfaction.
            </p>
            <div className="mt-10 flex gap-4 flex-wrap">
              <Link
                to="/booking"
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-10 py-4 rounded-xl font-semibold shadow-lg shadow-green-500/30 hover:shadow-green-500/50 hover:scale-105 transition-all"
              >
                Book a Meal
              </Link>
              <a
                href="#about"
                className="border-2 border-white/30 text-white px-10 py-4 rounded-xl font-semibold hover:bg-white/10 hover:scale-105 transition-all"
              >
                Learn More
              </a>
            </div>
          </div>

          <div className="relative grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <img
                src="https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=600&q=80"
                className="rounded-2xl shadow-2xl h-72 w-full object-cover border-2 border-white/10 hover:scale-105 hover:rotate-1 transition-all duration-500"
              />
              <img
                src="https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=600&q=80"
                className="rounded-2xl shadow-2xl h-48 w-full object-cover border-2 border-white/10 hover:scale-105 hover:-rotate-1 transition-all duration-500"
              />
            </div>
            <div className="space-y-4 mt-8">
              <img
                src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"
                className="rounded-2xl shadow-2xl h-48 w-full object-cover border-2 border-white/10 hover:scale-105 hover:rotate-1 transition-all duration-500"
              />
              <img
                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80"
                className="rounded-2xl shadow-2xl h-72 w-full object-cover border-2 border-white/10 hover:scale-105 hover:-rotate-1 transition-all duration-500"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-24 bg-[#0f0f13]">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-4 text-white">Key Features</h2>
          <p className="text-gray-400 text-center mb-16 max-w-xl mx-auto">
            Everything you need to manage your dining experience seamlessly
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <div
                key={i}
                className="group glass p-8 rounded-2xl glass-hover transition-all duration-500"
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-green-400/20 to-emerald-600/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-500">
                  {f.icon}
                </div>
                <h3 className="text-2xl font-bold my-4 text-white group-hover:text-green-400 transition-colors">
                  {f.title}
                </h3>
                <p className="text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="py-24 bg-[#0a0a0e]">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="inline-block bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-12 md:p-16">
            <h2 className="text-4xl font-bold mb-6 text-white">
              About{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-emerald-400">
                Meal Mate
              </span>
            </h2>
            <p className="text-lg text-gray-400 leading-relaxed max-w-2xl mx-auto">
              Meal Mate is a web-based application that streamlines meal
              reservations and dining management for restaurants, cafeterias, and
              mess facilities. We make dining effortless — from booking to payment.
            </p>
            <div className="mt-8 flex justify-center gap-8 flex-wrap">
              {[
                { stat: "10K+", label: "Meals Booked" },
                { stat: "500+", label: "Happy Clients" },
                { stat: "98%", label: "Satisfaction" },
              ].map((s, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl font-bold text-white">{s.stat}</div>
                  <div className="text-sm text-gray-500 mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
