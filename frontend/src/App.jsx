import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { ArrowUpRight, Compass, PlaneTakeoff, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const wrapperRef = useRef(null);
  const heroPinRef = useRef(null);
  const jetRef = useRef(null);
  const skyGlowRef = useRef(null);
  const titleRef = useRef(null);
  const telemetryRef = useRef(null);
  const resultsRef = useRef(null);

  const [origin, setOrigin] = useState("BBI");
  const [destination, setDestination] = useState("DEL");
  const [date, setDate] = useState("2026-12-15");
  const [passengers, setPassengers] = useState(2);
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasImage, setHasImage] = useState(true);

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
    });

    let rafId;
    function raf(time) {
      lenis.raf(time);
      ScrollTrigger.update();
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroPinRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.1,
        },
      });

      // Stage 1 (0% -> 45% scroll): Plane banks and accelerates forward-left
      tl.fromTo(
          jetRef.current,
          { x: "12vw", y: 30, scale: 1.08, rotate: -2, opacity: 1 },
          { x: "-14vw", y: -35, scale: 0.85, rotate: 4, ease: "power1.inOut" },
          0
      )
          // Stage 2 (45% -> 100% scroll): Climbs steeply away into the distance and fades out
          .to(
              jetRef.current,
              {
                x: "-68vw",
                y: "-32vh",
                scale: 0.22,
                rotate: 9,
                opacity: 0,
                ease: "power2.in",
              },
              0.45
          )
          .fromTo(
              skyGlowRef.current,
              { opacity: 0.95, scale: 1 },
              { opacity: 0.25, scale: 1.3, ease: "none" },
              0
          )
          .to(
              titleRef.current,
              { y: -80, opacity: 0.15, scale: 0.94, ease: "none" },
              0
          )
          .fromTo(
              telemetryRef.current,
              { opacity: 0.45, y: 20 },
              { opacity: 1, y: -16, ease: "none" },
              0.15
          );
    }, wrapperRef);

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
      lenis.destroy();
    };
  }, []);

  async function handleSearch(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const params = new URLSearchParams({
        from: origin,
        to: destination,
        date,
        passengers: String(passengers),
      });
      const res = await fetch(`http://localhost:8080/api/flights?${params}`);
      if (res.ok) {
        const data = await res.json();
        setFlights(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoading(false);
      resultsRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
      <div
          ref={wrapperRef}
          className="min-h-screen bg-[#07080B] text-zinc-100 selection:bg-amber-400/30 selection:text-amber-200"
      >
        {/* Top Floating Nav */}
        <header className="fixed top-0 right-0 left-0 z-40 border-b border-white/10 bg-[#07080B]/70 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-2.5 text-xs tracking-[0.22em] text-zinc-200 uppercase">
              <Compass className="h-4 w-4 text-amber-300" />
              <span>AEROBOOK // STRATOS</span>
            </div>
            <nav className="hidden items-center gap-8 text-xs tracking-widest text-zinc-400 uppercase md:flex">
              <a href="#fleet" className="transition hover:text-white">Fleet</a>
              <a href="#telemetry" className="transition hover:text-white">Performance</a>
              <a href="#search-dock" className="transition hover:text-white">Charter</a>
            </nav>
            <a
                href="#search-dock"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-300/10 px-4 py-1.5 text-xs tracking-wider text-amber-200 uppercase transition hover:bg-amber-300/20"
            >
              <span>Book Flight</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </header>

        {/* Scroll-Pinned Hero */}
        <section ref={heroPinRef} id="fleet" className="relative h-[240vh]">
          <div className="sticky top-0 flex h-screen flex-col justify-between overflow-hidden px-6 pt-24 pb-8">
            {/* Twilight + Golden Horizon Atmospheric Glow */}
            <div
                ref={skyGlowRef}
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_62%,rgba(234,179,8,0.18),rgba(29,78,216,0.14)_42%,transparent_72%)]"
            />

            {/* Editorial Headline */}
            <div ref={titleRef} className="relative z-10 mx-auto max-w-5xl text-center">
              <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="mb-3 inline-flex items-center gap-2 text-[11px] tracking-[0.3em] text-amber-300/90 uppercase"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Long-Haul Widebody & Direct Seat Booking</span>
              </motion.p>
              <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.08 }}
                  className="text-4xl font-light tracking-tight sm:text-6xl md:text-7xl"
              >
                Above Every Horizon
              </motion.h1>
            </div>

            {/* Scroll-Scrubbed Widebody Centerpiece */}
            <div className="relative z-10 mx-auto my-auto flex w-full max-w-5xl flex-col items-center justify-center">
              <div ref={jetRef} className="w-full max-w-3xl will-change-transform">
                {hasImage ? (
                    <img
                        src="/jet.jpg"
                        alt="Widebody aircraft climbing through twilight clouds"
                        onError={() => setHasImage(false)}
                        className="mx-auto max-h-[42vh] w-auto rounded-2xl object-contain shadow-[0_35px_100px_rgba(0,0,0,0.9)]"
                    />
                ) : (
                    <div className="mx-auto flex h-56 w-full max-w-xl flex-col items-center justify-center rounded-2xl border border-dashed border-amber-300/35 bg-white/[0.03] px-6 text-center backdrop-blur-md">
                      <PlaneTakeoff className="mb-3 h-8 w-8 text-amber-300" />
                      <p className="text-sm font-medium text-zinc-200">
                        Save the twilight jet image to <code className="text-amber-300">frontend/public/jet.jpg</code>
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
                        Scroll now to preview the GSAP climb timeline
                      </p>
                    </div>
                )}
              </div>

              {/* Flight Telemetry Strip */}
              <div
                  ref={telemetryRef}
                  id="telemetry"
                  className="mt-6 grid w-full max-w-2xl grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center backdrop-blur-md"
              >
                <div>
                  <div className="text-[10px] tracking-[0.25em] text-zinc-400 uppercase">Cruise Alt</div>
                  <div className="mt-1 text-lg font-medium text-amber-200">43,100 FT</div>
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.25em] text-zinc-400 uppercase">Intercontinental Range</div>
                  <div className="mt-1 text-lg font-medium text-zinc-100">8,000 NM</div>
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.25em] text-zinc-400 uppercase">Cruise Speed</div>
                  <div className="mt-1 text-lg font-medium text-zinc-100">Mach 0.85</div>
                </div>
              </div>
            </div>

            {/* Floating Glass Search Bar */}
            <form
                id="search-dock"
                onSubmit={handleSearch}
                className="relative z-20 mx-auto grid w-full max-w-4xl grid-cols-1 gap-3 rounded-2xl border border-white/15 bg-zinc-900/80 p-3 shadow-2xl backdrop-blur-xl sm:grid-cols-5"
            >
              <label className="flex flex-col rounded-xl bg-black/40 px-3.5 py-2">
                <span className="text-[10px] tracking-widest text-zinc-400 uppercase">Origin</span>
                <input
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value.toUpperCase())}
                    maxLength={4}
                    className="bg-transparent text-sm font-medium text-white outline-none"
                />
              </label>

              <label className="flex flex-col rounded-xl bg-black/40 px-3.5 py-2">
                <span className="text-[10px] tracking-widest text-zinc-400 uppercase">Destination</span>
                <input
                    value={destination}
                    onChange={(e) => setDestination(e.target.value.toUpperCase())}
                    maxLength={4}
                    className="bg-transparent text-sm font-medium text-white outline-none"
                />
              </label>

              <label className="flex flex-col rounded-xl bg-black/40 px-3.5 py-2">
                <span className="text-[10px] tracking-widest text-zinc-400 uppercase">Date</span>
                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="bg-transparent text-sm font-medium text-white outline-none"
                />
              </label>

              <label className="flex flex-col rounded-xl bg-black/40 px-3.5 py-2">
                <span className="text-[10px] tracking-widest text-zinc-400 uppercase">Passengers</span>
                <input
                    type="number"
                    min={1}
                    max={18}
                    value={passengers}
                    onChange={(e) => setPassengers(Number(e.target.value) || 1)}
                    className="bg-transparent text-sm font-medium text-white outline-none"
                />
              </label>

              <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center rounded-xl bg-amber-300 px-4 py-3 text-xs font-semibold tracking-wider text-zinc-950 uppercase transition hover:bg-amber-200 disabled:opacity-60"
              >
                {loading ? "Searching..." : "Search Flights"}
              </button>
            </form>
          </div>
        </section>

        {/* Backend Search Results */}
        <section ref={resultsRef} className="mx-auto max-w-5xl px-6 py-20">
          <div className="mb-6 flex items-baseline justify-between border-b border-white/10 pb-4">
            <h2 className="text-2xl font-light tracking-tight">
              {origin} → {destination} Flights
            </h2>
            <span className="text-xs tracking-widest text-zinc-400 uppercase">
            {flights.length} matches
          </span>
          </div>

          {flights.length === 0 ? (
              <p className="text-sm text-zinc-400">
                Submit the search bar above to query <code className="text-zinc-200">http://localhost:8080/api/flights</code>.
              </p>
          ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {flights.map((flight, idx) => (
                    <div
                        key={flight.id ?? idx}
                        className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                    >
                      <div className="text-base font-medium text-white">
                        {flight.code ?? flight.flightNumber ?? "Flight"}
                      </div>
                      <div className="mt-1 text-sm text-amber-200">
                        ₹{flight.price ?? flight.fare ?? "N/A"}
                      </div>
                    </div>
                ))}
              </div>
          )}
        </section>
      </div>
  );
}