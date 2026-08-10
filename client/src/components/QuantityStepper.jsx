export default function QuantityStepper({ value, onChange, min = 1, max = 20 }) {
  const set = (v) => onChange(Math.min(max, Math.max(min, v)));

  const btnClass =
    "w-9 h-9 rounded-xl flex items-center justify-center text-lg font-bold transition-all active:scale-90 disabled:opacity-30 disabled:cursor-not-allowed shrink-0";

  return (
    <div className="inline-flex items-center gap-1 p-1 bg-white/5 border border-white/10 rounded-2xl">
      <button
        type="button"
        onClick={() => set(value - 1)}
        disabled={value <= min}
        className={`${btnClass} bg-white/10 hover:bg-red-500/20 text-red-400 hover:text-red-300`}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span
        key={value}
        className="quantity-pop w-10 text-center text-lg font-bold text-white"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => set(value + 1)}
        disabled={value >= max}
        className={`${btnClass} bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/20 hover:shadow-green-500/40`}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
