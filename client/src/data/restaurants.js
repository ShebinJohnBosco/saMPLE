export const MESS_PRICES = { Breakfast: 50, Lunch: 100, Dinner: 80 };

export const MESS_INFO = {
  name: "College Mess",
  tagline: "Fresh home-style meals, everyday",
  image:
    "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=640&q=60",
};

const img = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=60`;

export const RESTAURANTS = [
  {
    id: 1,
    name: "Spice Garden",
    cuisine: "North Indian",
    rating: 4.5,
    eta: "30 min",
    image: img("photo-1567188040759-fb8a883dc6d9"),
    prices: { Breakfast: 150, Lunch: 240, Dinner: 290 },
  },
  {
    id: 2,
    name: "Royal Biryani House",
    cuisine: "Hyderabadi",
    rating: 4.7,
    eta: "35 min",
    image: img("photo-1585937421612-70a008356fbe"),
    prices: { Breakfast: 160, Lunch: 280, Dinner: 310 },
  },
  {
    id: 3,
    name: "Taj Mahal Dine",
    cuisine: "Mughlai",
    rating: 4.6,
    eta: "40 min",
    image: img("photo-1601050690597-df0568f70950"),
    prices: { Breakfast: 180, Lunch: 260, Dinner: 340 },
  },
  {
    id: 4,
    name: "Green Bowl Cafe",
    cuisine: "Continental · Salads",
    rating: 4.3,
    eta: "25 min",
    image: img("photo-1512621776951-a57141f2eefd"),
    prices: { Breakfast: 140, Lunch: 220, Dinner: 250 },
  },
  {
    id: 5,
    name: "Pizza Junction",
    cuisine: "Italian",
    rating: 4.4,
    eta: "30 min",
    image: img("photo-1565299624946-b28f40a0ae38"),
    prices: { Breakfast: 190, Lunch: 250, Dinner: 300 },
  },
  {
    id: 6,
    name: "South Sagar",
    cuisine: "South Indian",
    rating: 4.5,
    eta: "30 min",
    image: img("photo-1547592180-85f173990554"),
    prices: { Breakfast: 120, Lunch: 200, Dinner: 230 },
  },
  {
    id: 7,
    name: "Golden Dragon",
    cuisine: "Chinese",
    rating: 4.2,
    eta: "35 min",
    image: img("photo-1563245372-f21724e3856d"),
    prices: { Breakfast: 170, Lunch: 260, Dinner: 290 },
  },
  {
    id: 8,
    name: "Fresh Kitchen",
    cuisine: "Multi-cuisine",
    rating: 4.1,
    eta: "20 min",
    image: img("photo-1504674900247-0877df9cc836"),
    prices: { Breakfast: 130, Lunch: 210, Dinner: 240 },
  },
];
