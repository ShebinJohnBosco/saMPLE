import { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";
import QuantityStepper from "../components/QuantityStepper";
import { RESTAURANTS, MESS_PRICES, MESS_INFO } from "../data/restaurants";

const TIME_SLOTS = ["12:00 PM", "1:00 PM", "2:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"];

const MEALS = [
  { name: "Breakfast", icon: "🌅", hint: "7:00 – 10:00 AM" },
  { name: "Lunch", icon: "☀️", hint: "12:00 – 3:00 PM" },
  { name: "Dinner", icon: "🌙", hint: "7:00 – 10:00 PM" },
];

const TYPE_CARDS = [
  { value: "mess", icon: "🍲", title: "Mess Meal", desc: "Fresh home-style meals at the campus mess", accent: "from-green-500 to-emerald-600" },
  { value: "restaurant", icon: "🏨", title: "Restaurant", desc: "Dine from your favorite hotels nearby", accent: "from-amber-500 to-orange-500" },
];

const STEPS = [
  { n: 1, label: "Choose", icon: "🍽️" },
  { n: 2, label: "Details", icon: "📝" },
  { n: 3, label: "Confirm", icon: "✅" },
];

const todayStr = new Date().toISOString().split("T")[0];

function HotelImage({ src, alt }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative w-full h-32 overflow-hidden bg-white/5">
      <div className={`absolute inset-0 shimmer transition-opacity duration-500 ${loaded ? "opacity-0" : "opacity-100"}`} />
      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center text-5xl">🍽️</div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
            loaded ? "opacity-100 scale-100" : "opacity-0 scale-110"
          }`}
        />
      )}
    </div>
  );
}

function FieldError({ show, children }) {
  return (
    <p
      className={`text-red-400 text-xs mt-1.5 flex items-center gap-1 transition-all duration-300 ${
        show ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1 h-0"
      }`}
    >
      <span>⚠</span> {children}
    </p>
  );
}

function SuccessOverlay({ hotel, meal, persons, date, time }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center px-6 animate-fade-in-up">
      <div className="glass rounded-3xl p-10 text-center max-w-sm w-full animate-pop-in">
        <svg viewBox="0 0 52 52" className="w-24 h-24 mx-auto mb-4">
          <circle cx="26" cy="26" r="24" fill="none" stroke="#22c55e" strokeWidth="3" className="check-circle" />
          <path
            fill="none" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
            d="M14 27l8 8 16-16" className="check-mark"
          />
        </svg>
        <h3 className="text-2xl font-extrabold text-white mb-1">Booking Confirmed!</h3>
        <p className="text-gray-400 text-sm">
          {hotel ? `${hotel} · ` : "Mess Meal · "}
          {meal} · {date}
          {time ? ` · ${time}` : ""} · {persons} {persons === 1 ? "person" : "persons"}
        </p>
        <div className="mt-5 w-8 h-8 border-2 border-green-500/30 border-t-green-500 rounded-full animate-spin mx-auto" />
        <p className="text-xs text-gray-500 mt-2">Taking you to your bookings...</p>
      </div>
    </div>
  );
}

export default function BookingForm() {
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [type, setType] = useState(searchParams.get("type") === "restaurant" ? "restaurant" : "mess");
  const [hotel, setHotel] = useState(null);
  const [search, setSearch] = useState("");
  const [meal, setMeal] = useState("Breakfast");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("7:00 PM");
  const [persons, setPersons] = useState(1);
  const [instructions, setInstructions] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const isRestaurant = type === "restaurant";

  const filteredHotels = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return RESTAURANTS;
    return RESTAURANTS.filter(
      (h) => h.name.toLowerCase().includes(q) || h.cuisine.toLowerCase().includes(q)
    );
  }, [search]);

  const pricePerPerson = isRestaurant
    ? hotel?.prices?.[meal] || 0
    : MESS_PRICES[meal];
  const subtotal = persons * pricePerPerson;
  const gst = Math.round(subtotal * 0.05);
  const total = subtotal + gst;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const validateStep = () => {
    const errs = {};
    if (step === 1 && isRestaurant && !hotel) {
      errs.hotel = "Please select a restaurant to continue";
    }
    if (step === 2) {
      if (!meal) errs.meal = "Choose a meal";
      if (!date) errs.date = "Choose a booking date";
      else if (date < todayStr) errs.date = "Date can't be in the past";
      if (persons < 1) errs.persons = "At least 1 person is required";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const next = () => {
    if (!validateStep()) {
      setAttempted(true);
      return;
    }
    setAttempted(false);
    setErrors({});
    setStep((s) => Math.min(3, s + 1));
  };

  const back = () => {
    setAttempted(false);
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
  };

  const selectType = (t) => {
    setType(t);
    setHotel(null);
    setErrors({});
  };

  const addRipple = (e) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const span = document.createElement("span");
    const size = Math.max(rect.width, rect.height);
    span.className = "ripple";
    span.style.width = span.style.height = `${size}px`;
    span.style.left = `${e.clientX - rect.left - size / 2}px`;
    span.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(span);
    setTimeout(() => span.remove(), 650);
  };

  const handleSubmit = async () => {
    if (!validateStep()) {
      setAttempted(true);
      return;
    }
    setLoading(true);
    try {
      await api.post("/bookings", {
        booking_type: type,
        ...(isRestaurant ? { hotel_name: hotel?.name, meal_time: time } : {}),
        meal_type: meal,
        booking_date: date,
        persons,
        instructions,
      });
      setSuccess(true);
      toast.success("Booking confirmed!");
      setTimeout(() => navigate("/my-bookings"), 1600);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create booking");
      setLoading(false);
    }
  };

  const selectionChips = [
    { icon: isRestaurant ? "🏨" : "🍲", label: isRestaurant ? (hotel?.name || "Restaurant") : "Mess" },
    { icon: MEALS.find((m) => m.name === meal)?.icon || "🍽️", label: meal },
    { icon: "📅", label: date || "Pick a date" },
    { icon: "👥", label: `${persons} ${persons === 1 ? "person" : "people"}` },
  ];

  const inputBase =
    "w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-4 py-3.5 text-white placeholder-gray-500 outline-none transition-all duration-300 focus:border-green-500 focus:bg-green-500/[0.06] focus:shadow-lg focus:shadow-green-500/10";

  const showErr = (field) => attempted && errors[field];

  return (
    <div className="min-h-screen bg-[#0f0f13] pt-24 pb-32 lg:pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <header className="text-center mb-8 animate-fade-in-up">
          <span className="inline-flex items-center gap-2 bg-green-500/10 text-green-400 px-5 py-2 rounded-full text-sm font-semibold border border-green-500/20 mb-4">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </span>
            Book in under a minute
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
            What's your{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-300 via-emerald-300 to-amber-300">
              craving
            </span>{" "}
            today?
          </h2>
          <p className="text-gray-400 mt-3 max-w-xl mx-auto">
            Reserve your spot at the campus mess or order ahead from nearby restaurants.
          </p>
        </header>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-8 animate-fade-in-up">
          {selectionChips.map((c, i) => (
            <span
              key={i}
              className={`stagger-enter inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full border transition-colors ${
                c.label === "Pick a date"
                  ? "border-dashed border-white/20 text-gray-500"
                  : "border-green-500/20 bg-green-500/10 text-green-300"
              }`}
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <span>{c.icon}</span> {c.label}
            </span>
          ))}
        </div>

        <div className="max-w-2xl mx-auto mb-10 animate-fade-in-up">
          <div className="flex items-center justify-between mb-3">
            {STEPS.map((s) => (
              <div key={s.n} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => s.n < step && setStep(s.n)}
                  className={`flex items-center gap-2 transition-all ${
                    s.n < step ? "cursor-pointer opacity-80 hover:opacity-100" : "cursor-default"
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                      step > s.n
                        ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                        : step === s.n
                        ? "bg-white/10 border-2 border-green-500 text-green-400 shadow-lg shadow-green-500/20"
                        : "bg-white/5 border border-white/10 text-gray-500"
                    }`}
                  >
                    {step > s.n ? "✓" : s.n}
                  </span>
                  <span className={`hidden sm:block text-sm font-medium ${step >= s.n ? "text-white" : "text-gray-500"}`}>
                    {s.label}
                  </span>
                </button>
                {s.n < 3 && <div className="w-10 sm:w-16 h-0.5 bg-white/10 rounded" />}
              </div>
            ))}
          </div>
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${((step - 1) / 2) * 100}%` }}
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
          <div key={step} className="space-y-6 animate-fade-in-up">
            {step === 1 && (
              <div className="glass rounded-3xl p-6 sm:p-8">
                <h3 className="text-xl font-bold text-white mb-1">How would you like to dine?</h3>
                <p className="text-gray-500 text-sm mb-6">Choose a booking category</p>

                <div className="grid sm:grid-cols-2 gap-4">
                  {TYPE_CARDS.map((t, i) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => selectType(t.value)}
                      className={`field-enter group relative text-left p-5 rounded-2xl border-2 transition-all duration-300 overflow-hidden ${
                        type === t.value
                          ? "border-green-500 bg-green-500/[0.08] shadow-xl shadow-green-500/10 scale-[1.02]"
                          : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/[0.08] hover:-translate-y-1"
                      }`}
                      style={{ animationDelay: `${i * 90}ms` }}
                    >
                      <div
                        className={`absolute -top-10 -right-10 w-32 h-32 rounded-full bg-gradient-to-br ${t.accent} opacity-10 blur-2xl transition-opacity duration-500 ${
                          type === t.value ? "opacity-30" : "group-hover:opacity-20"
                        }`}
                      />
                      <div className="flex items-start justify-between mb-4">
                        <span className="text-4xl">{t.icon}</span>
                        <span
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] transition-all duration-300 ${
                            type === t.value
                              ? "border-green-500 bg-green-500 text-white scale-100"
                              : "border-white/20 scale-75"
                          }`}
                        >
                          ✓
                        </span>
                      </div>
                      <p className={`font-bold text-lg transition-colors ${type === t.value ? "text-green-400" : "text-white"}`}>
                        {t.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{t.desc}</p>
                    </button>
                  ))}
                </div>

                <div key={type} className="mt-6 animate-fade-in-up">
                  {!isRestaurant ? (
                    <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                      <HotelImage src={MESS_INFO.image} alt={MESS_INFO.name} />
                      <div className="flex-1 flex flex-col justify-center min-w-0">
                        <p className="font-bold text-white">{MESS_INFO.name}</p>
                        <p className="text-xs text-gray-500 mb-3">{MESS_INFO.tagline}</p>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(MESS_PRICES).map(([m, p]) => (
                            <span key={m} className="text-[11px] font-semibold px-3 py-1 rounded-full bg-white/10 text-gray-300 border border-white/10">
                              {m} · ₹{p}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="relative mb-4">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                        <input
                          type="text"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Search restaurants or cuisines..."
                          className={`${inputBase} rounded-2xl`}
                        />
                        {search && (
                          <button
                            type="button"
                            onClick={() => setSearch("")}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        {filteredHotels.map((h, i) => (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => {
                              setHotel(h);
                              setAttempted(false);
                            }}
                            className={`field-enter group text-left rounded-2xl overflow-hidden border-2 transition-all duration-300 hover:-translate-y-1 ${
                              hotel?.id === h.id
                                ? "border-green-500 shadow-xl shadow-green-500/10"
                                : "border-white/10 hover:border-white/25"
                            }`}
                            style={{ animationDelay: `${i * 60}ms` }}
                          >
                            <div className="relative">
                              <HotelImage src={h.image} alt={h.name} />
                              <span className="absolute top-2 right-2 inline-flex items-center gap-1 text-[11px] font-bold text-white bg-black/60 backdrop-blur px-2 py-1 rounded-full">
                                ⭐ {h.rating}
                              </span>
                              {hotel?.id === h.id && (
                                <span className="absolute top-2 left-2 w-6 h-6 rounded-full bg-green-500 text-white text-xs flex items-center justify-center animate-pop-in shadow-lg shadow-green-500/40">
                                  ✓
                                </span>
                              )}
                            </div>
                            <div className="p-4 bg-white/[0.04]">
                              <div className="flex items-center justify-between gap-2">
                                <p className="font-bold text-white truncate">{h.name}</p>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/10 text-gray-400 shrink-0">
                                  {h.eta}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500 mt-0.5">{h.cuisine}</p>
                              <p className="text-xs font-semibold text-green-400 mt-2">
                                ₹{h.prices[meal]} <span className="text-gray-500 font-normal">/ person</span>
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>

                      {filteredHotels.length === 0 && (
                        <div className="text-center py-10 text-gray-500 text-sm">
                          <span className="text-4xl block mb-2">🍽️</span>
                          No restaurants match "{search}"
                        </div>
                      )}

                      <FieldError show={showErr("hotel")}>{errors.hotel}</FieldError>
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="glass rounded-3xl p-6 sm:p-8 space-y-8">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">Select meal</h3>
                    <span className="text-xs text-gray-500">prices per person</span>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {MEALS.map((m, i) => {
                      const p = isRestaurant ? hotel?.prices?.[m.name] : MESS_PRICES[m.name];
                      return (
                        <button
                          key={m.name}
                          type="button"
                          onClick={() => setMeal(m.name)}
                          className={`field-enter relative text-left p-4 rounded-2xl border-2 transition-all duration-300 ${
                            meal === m.name
                              ? "border-green-500 bg-green-500/[0.08] shadow-lg shadow-green-500/10 scale-[1.03]"
                              : "border-white/10 bg-white/5 hover:border-white/25 hover:-translate-y-0.5"
                          }`}
                          style={{ animationDelay: `${i * 70}ms` }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-3xl">{m.icon}</span>
                            {meal === m.name && (
                              <span className="w-5 h-5 rounded-full bg-green-500 text-white text-[9px] flex items-center justify-center animate-pop-in">
                                ✓
                              </span>
                            )}
                          </div>
                          <p className="font-bold text-white text-sm">{m.name}</p>
                          <p className="text-[11px] text-gray-500">{m.hint}</p>
                          <p className="text-sm font-bold text-green-400 mt-2">₹{p}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="field-enter">
                    <label className="text-sm font-medium text-gray-300 block mb-2">Booking date</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">📅</span>
                      <input
                        type="date"
                        value={date}
                        min={todayStr}
                        onChange={(e) => setDate(e.target.value)}
                        className={`${inputBase} ${showErr("date") ? "border-red-500 shake" : ""}`}
                        style={{ colorScheme: "dark" }}
                      />
                    </div>
                    <FieldError show={showErr("date")}>{errors.date}</FieldError>
                  </div>

                  {isRestaurant ? (
                    <div className="field-enter">
                      <label className="text-sm font-medium text-gray-300 block mb-2">Time slot</label>
                      <div className="flex flex-wrap gap-2">
                        {TIME_SLOTS.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setTime(slot)}
                            className={`px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all duration-200 active:scale-95 ${
                              time === slot
                                ? "border-green-500 bg-green-500/15 text-green-300 shadow-lg shadow-green-500/10"
                                : "border-white/10 bg-white/5 text-gray-400 hover:border-white/25 hover:text-white"
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="field-enter">
                      <label className="text-sm font-medium text-gray-300 block mb-2">Number of people</label>
                      <QuantityStepper value={persons} onChange={setPersons} />
                      <FieldError show={showErr("persons")}>{errors.persons}</FieldError>
                    </div>
                  )}
                </div>

                {isRestaurant ? (
                  <div className="field-enter flex items-center justify-between flex-wrap gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div>
                      <p className="text-xs text-gray-500">Dining at</p>
                      <p className="font-bold text-white flex items-center gap-2">
                        🏨 {hotel?.name || "—"}
                      </p>
                    </div>
                    <QuantityStepper value={persons} onChange={setPersons} />
                  </div>
                ) : null}

                <div className="field-enter">
                  <label className="text-sm font-medium text-gray-300 block mb-2">
                    Special instructions{" "}
                    <span className="text-gray-600 font-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-4 text-gray-400 pointer-events-none">📝</span>
                    <textarea
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      maxLength={200}
                      rows="3"
                      placeholder="e.g. less spicy, vegetarian only, no onions..."
                      className={`${inputBase} pl-11 resize-none`}
                    />
                    <span className="absolute right-3 bottom-2 text-[10px] text-gray-600">
                      {instructions.length}/200
                    </span>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="glass rounded-3xl p-6 sm:p-8">
                <h3 className="text-xl font-bold text-white mb-1">Review your booking</h3>
                <p className="text-gray-500 text-sm mb-6">Make sure everything looks right</p>

                <div className="space-y-3">
                  {[
                    { label: "Dining option", value: isRestaurant ? `🏨 ${hotel?.name}` : "🍲 College Mess", step: 1 },
                    { label: "Meal", value: `${MEALS.find((m) => m.name === meal)?.icon} ${meal}`, step: 2 },
                    { label: "Date", value: `📅 ${date}`, step: 2 },
                    ...(isRestaurant ? [{ label: "Time", value: `🕐 ${time}`, step: 2 }] : []),
                    { label: "People", value: `👥 ${persons} ${persons === 1 ? "person" : "persons"}`, step: 2 },
                  ].map((row, i) => (
                    <div
                      key={row.label}
                      className="field-enter flex items-center justify-between gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-colors group"
                      style={{ animationDelay: `${i * 60}ms` }}
                    >
                      <span className="text-sm text-gray-400">{row.label}</span>
                      <span className="flex items-center gap-3">
                        <span className="font-semibold text-white text-sm">{row.value}</span>
                        <button
                          type="button"
                          onClick={() => setStep(row.step)}
                          className="text-[11px] text-green-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-green-300"
                        >
                          edit
                        </button>
                      </span>
                    </div>
                  ))}
                  {instructions && (
                    <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20">
                      <p className="text-xs text-amber-400 font-semibold mb-1">📝 Instructions</p>
                      <p className="text-sm text-gray-300">{instructions}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              {step > 1 && (
                <button
                  type="button"
                  onClick={back}
                  className="btn-ripple px-6 py-3.5 rounded-2xl font-semibold bg-white/5 border border-white/15 text-white hover:bg-white/10 active:scale-95 transition-all"
                >
                  ← Back
                </button>
              )}
              {step < 3 ? (
                <button
                  type="button"
                  onClick={next}
                  className="btn-ripple flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3.5 rounded-2xl font-semibold shadow-lg shadow-green-500/25 hover:shadow-xl hover:shadow-green-500/40 hover:scale-[1.01] active:scale-[0.99] transition-all"
                >
                  Continue →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn-ripple flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3.5 rounded-2xl font-semibold shadow-lg shadow-green-500/25 hover:shadow-xl hover:shadow-green-500/40 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-60"
                >
                  {loading ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Confirming...
                    </span>
                  ) : (
                    `Confirm Booking · ₹${total}`
                  )}
                </button>
              )}
            </div>
          </div>

          <aside className="hidden lg:block sticky top-24">
            <div className="glass rounded-3xl p-6 animate-fade-in-up overflow-hidden">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-white">Price details</h3>
                <span className="text-xs text-gray-500">₹{pricePerPerson}/person</span>
              </div>

              <div className="relative h-32 rounded-2xl overflow-hidden mb-5">
                <HotelImage src={isRestaurant ? (hotel?.image || RESTAURANTS[0].image) : MESS_INFO.image} alt={isRestaurant ? hotel?.name : "Mess"} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-3 left-4">
                  <p className="font-bold text-white text-sm">
                    {isRestaurant ? hotel?.name || "Select a restaurant" : MESS_INFO.name}
                  </p>
                  <p className="text-[11px] text-gray-300">
                    {isRestaurant
                      ? `${hotel?.cuisine || ""}${hotel?.rating ? ` · ⭐ ${hotel.rating}` : ""}`
                      : MESS_INFO.tagline}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-400">
                  <span>
                    {MEALS.find((m) => m.name === meal)?.icon} {meal} × {persons}
                  </span>
                  <span className="text-white font-medium">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>GST (5%)</span>
                  <span className="text-white font-medium">₹{gst}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Service</span>
                  <span className="text-green-400 font-medium">Free</span>
                </div>
              </div>

              <div className="my-4 border-t border-dashed border-white/15" />

              <div className="flex items-end justify-between">
                <span className="text-sm text-gray-400">To pay</span>
                <p key={total} className="quantity-pop text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-emerald-400">
                  ₹{total}
                </p>
              </div>

              <button
                type="button"
                onClick={() => (step === 3 ? handleSubmit() : next())}
                disabled={loading}
                className="btn-ripple mt-5 w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3.5 rounded-2xl font-semibold shadow-lg shadow-green-500/25 hover:shadow-green-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-60"
              >
                {step === 3 ? (loading ? "Confirming..." : `Confirm · ₹${total}`) : "Continue"}
              </button>
            </div>
          </aside>
        </div>
      </div>

      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 glass border-t border-white/10 bg-[#121218]/90 backdrop-blur-xl px-5 py-3.5">
        <div className="flex items-center justify-between gap-4 max-w-6xl mx-auto">
          <div>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">To pay</p>
            <p key={total} className="quantity-pop text-xl font-extrabold text-green-400">₹{total}</p>
          </div>
          <button
            type="button"
            onClick={() => (step === 3 ? handleSubmit() : next())}
            disabled={loading}
            className="btn-ripple flex-1 max-w-xs bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-2xl font-bold shadow-lg shadow-green-500/30 active:scale-95 transition-all disabled:opacity-60"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Confirming...
              </span>
            ) : step === 3 ? (
              "Confirm Booking"
            ) : (
              "Continue"
            )}
          </button>
        </div>
      </div>

      {success && <SuccessOverlay hotel={hotel?.name} meal={meal} persons={persons} date={date} time={isRestaurant ? time : ""} />}
    </div>
  );
}
