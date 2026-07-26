export default function About() {
  return (
    <div className="min-h-screen bg-[#0f0f13] pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-12 animate-fade-in-up">
          <span className="inline-block bg-green-500/10 text-green-400 px-4 py-1.5 rounded-full text-sm font-medium border border-green-500/20 mb-3">
            About Us
          </span>
          <h2 className="text-4xl font-bold text-white">
            About{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-emerald-400">
              Meal Mate
            </span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center mb-16 animate-fade-in-up">
          <div>
            <img
              src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80"
              alt="Restaurant"
              className="rounded-2xl shadow-2xl border border-white/10"
            />
          </div>
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white">
              Smart Mess Booking & Restaurant Management
            </h3>
            <p className="text-gray-400 leading-relaxed">
              Meal Mate is a comprehensive web-based application designed to
              streamline meal reservations and dining management for restaurants,
              cafeterias, hostels, and mess facilities. Our platform makes dining
              effortless — from booking to payment.
            </p>
            <p className="text-gray-400 leading-relaxed">
              With Meal Mate, you can reserve meals in advance, choose from a
              variety of meal options, manage your bookings, and make secure
              payments — all from one intuitive interface.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16 animate-fade-in-up">
          {[
            { title: "Our Mission", desc: "To revolutionize the way people book and manage their meals by providing a seamless, efficient, and user-friendly platform." },
            { title: "Our Vision", desc: "To become the leading meal management solution for institutions and restaurants worldwide, reducing food waste and improving satisfaction." },
            { title: "Our Values", desc: "Customer satisfaction, innovation, sustainability, and transparency in everything we do." },
          ].map((item, i) => (
            <div key={i} className="glass p-8 rounded-2xl glass-hover">
              <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
              <p className="text-gray-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="glass rounded-2xl p-10 text-center animate-fade-in-up">
          <h3 className="text-2xl font-bold text-white mb-4">Our Story</h3>
          <p className="text-gray-400 leading-relaxed max-w-3xl mx-auto">
            Founded in 2026, Meal Mate started with a simple idea: make meal
            booking as easy as ordering a cab. What began as a college project
            has grown into a full-featured platform serving thousands of users.
            Our team is passionate about using technology to solve real-world
            problems in the food service industry.
          </p>
        </div>
      </div>
    </div>
  );
}
