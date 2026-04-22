import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { 
  Sun, 
  MapPin, 
  ArrowRight, 
  Thermometer, 
  Clock, 
  Palmtree, 
  Navigation,
  Sparkles,
  Search
} from "lucide-react";
import { cn } from "@/lib/utils";

const FeaturedDestinations = [
  {
    title: "Last minute sun holidays",
    slug: "last-minute-sun-holidays",
    description: "Experience the pre-summer warmth of the Mediterranean and the peaks of the Sahara.",
    destinations: ["Marrakesh (24°C)", "Dubai (33°C)", "Seville (23°C)"],
    query: { month: "April", minTemp: 22, maxTemp: 35 },
    image: "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Perfect city break climates",
    slug: "perfect-city-break-climates",
    description: "Perfect 'shoulder season' climates before the peak summer heat waves.",
    destinations: ["Rome (22°C)", "Athens (25°C)", "Lisbon (22°C)"],
    query: { month: "May", minTemp: 20, maxTemp: 28 },
    image: "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Winter sun holiday destinations",
    slug: "winter-sun-holiday-destinations",
    description: "Escape the frost. Find European islands and desert escapes with T-shirt weather in December.",
    destinations: ["Tenerife (21°C)", "Lanzarote (21°C)", "Cairo (20°C)"],
    query: { month: "December", minTemp: 18, maxTemp: 25 },
    image: "https://images.unsplash.com/photo-1505881502353-a1986add3762?auto=format&fit=crop&q=80&w=800"
  },
  {
    title: "Plan for your perfect temperature",
    slug: "plan-your-perfect-climate",
    description: "Whether you need a crisp 15°C for hiking or a balmy 28°C for lounging, find the month and place that fits you.",
    destinations: ["Reykjavik (14°C)", "Nice (25°C)", "Cape Town (26°C)"],
    query: { month: "July", minTemp: 15, maxTemp: 30 },
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=800"
  }
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-editorial-bg text-editorial-ink font-sans selection:bg-black selection:text-white">
      {/* Hero Section */}
      <header className="relative h-[90vh] flex flex-col justify-center px-10 border-b border-black/10 overflow-hidden">
        <div className="absolute top-10 left-10 z-10">
          <h1 className="text-2xl font-serif italic font-light tracking-tighter">ThermoTraveler.</h1>
        </div>

        <div className="max-w-5xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-7xl md:text-9xl font-serif italic font-light leading-[0.9] tracking-tighter mb-8 transition-all">
              Discovery <br/> 
              <span className="ml-12 md:ml-32">By Degree.</span>
            </h2>
            
            <p className="text-xl md:text-2xl font-serif italic text-black/60 max-w-2xl mb-12 leading-relaxed">
              Find your perfect holiday destination by temperature. Not too hot, not too cold—simply your ideal comfort zone. 
            </p>

            <div className="flex flex-col sm:flex-row gap-6">
              <Link 
                to="/search"
                className="group flex items-center justify-between bg-black text-white px-8 py-5 rounded-none text-sm uppercase tracking-[0.3em] font-bold hover:bg-black/90 transition-all w-fit"
              >
                Start Your Search
                <ArrowRight className="ml-4 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <div className="flex items-center gap-4 text-[10px] uppercase font-bold tracking-[0.2em] opacity-40">
                <Navigation className="w-3 h-3" />
                <span>Global Climate Index v2.1</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Abstract Background Elements */}
        <div className="absolute right-[-10%] top-[40%] w-[60%] h-[60%] border border-black/5 rounded-full pointer-events-none" />
        <div className="absolute right-[-5%] top-[50%] w-[50%] h-[50%] border border-black/5 rounded-full pointer-events-none" />
        
        <div className="absolute bottom-10 right-10 flex gap-12 text-[10px] uppercase tracking-widest font-bold opacity-30">
          <div className="flex flex-col gap-1">
            <span>Precision Sensors</span>
            <span className="font-light">Real-time sync</span>
          </div>
          <div className="flex flex-col gap-1">
            <span>Editorial Selection</span>
            <span className="font-light">94 Cities Indexed</span>
          </div>
        </div>
      </header>

      {/* SEO Content Sections */}
      <main className="px-10 py-24 md:py-40">
        <div className="max-w-7xl mx-auto">
          <div className="mb-24">
            <span className="text-[10px] uppercase tracking-[0.4em] font-bold opacity-40 block mb-6">Curated Intelligence</span>
            <h3 className="text-4xl md:text-6xl font-serif italic leading-tight tracking-tight max-w-4xl">
              Thermal planning for the discerning traveler who values weather above all else.
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 md:gap-16">
            {FeaturedDestinations.map((feat, i) => (
              <motion.div 
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group cursor-pointer"
              >
                <div className="aspect-[4/5] overflow-hidden mb-8 border border-black/5 grayscale hover:grayscale-0 transition-all duration-700">
                  <img 
                    src={feat.image} 
                    alt={feat.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h4 className="text-2xl font-serif italic mb-4 group-hover:translate-x-2 transition-transform duration-500">
                  {feat.title}
                </h4>
                <p className="text-sm font-light text-black/50 mb-6 leading-relaxed">
                  {feat.description}
                </p>
                <ul className="space-y-2 mb-8">
                  {feat.destinations.map(d => (
                    <li key={d} className="text-[10px] uppercase tracking-widest font-bold flex items-center gap-2">
                       <div className="w-1.5 h-1.5 bg-black opacity-20" />
                       {d}
                    </li>
                  ))}
                </ul>
                <Link 
                  to={`/${feat.slug}`}
                  className="text-[9px] uppercase tracking-[0.3em] font-bold border-b border-black/40 pb-1 hover:border-black transition-colors"
                >
                  View Destinations
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </main>

      {/* Trust / Stats Block */}
      <section className="bg-black text-white px-10 py-32 flex flex-col items-center text-center">
        <Sparkles className="w-8 h-8 mb-12 opacity-40" />
        <h3 className="text-4xl md:text-5xl font-serif italic leading-tight mb-12 max-w-3xl">
          "Climate is what we expect, weather is what we get."
        </h3>
        <p className="text-[10px] uppercase tracking-[0.4em] font-bold opacity-40 mb-24">Mark Twain</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-32 w-full max-w-7xl">
          <div className="flex flex-col gap-2">
            <span className="text-4xl font-serif italic">100%</span>
            <span className="text-[9px] uppercase tracking-widest opacity-40">Verified Data</span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-4xl font-serif italic">24/7</span>
            <span className="text-[9px] uppercase tracking-widest opacity-40">Live Syncing</span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-4xl font-serif italic">94</span>
            <span className="text-[9px] uppercase tracking-widest opacity-40">Curated Cities</span>
          </div>
        </div>
      </section>

      {/* Deep Footer Context */}
      <footer className="px-10 py-24 grid grid-cols-1 md:grid-cols-4 gap-12 border-t border-black/10">
        <div className="col-span-1 md:col-span-2">
          <h2 className="text-3xl font-serif italic mb-6">ThermoTraveler</h2>
          <p className="text-sm font-light text-black/50 max-w-md leading-relaxed">
            We believe the perfect holiday starts with the perfect climate. Whether you need the dry heat of Cairo or the crisp air of Reykjavik, we find it for you.
          </p>
        </div>
        <div>
          <h5 className="text-[10px] uppercase font-bold tracking-widest opacity-30 mb-6">Explore</h5>
          <ul className="space-y-3 text-[10px] uppercase font-bold tracking-widest">
            <li><Link to="/search" className="hover:opacity-50 transition-opacity">Global Grid</Link></li>
            <li><Link to="/search?view=map" className="hover:opacity-50 transition-opacity">Climate Map</Link></li>
            <li><Link to="/search?mode=live" className="hover:opacity-50 transition-opacity">Live Now</Link></li>
            <li><Link to="/" className="hover:opacity-50 transition-opacity">Planner Home</Link></li>
          </ul>
        </div>
        <div>
          <h5 className="text-[10px] uppercase font-bold tracking-widest opacity-30 mb-6">Connect</h5>
          <ul className="space-y-3 text-[10px] uppercase font-bold tracking-widest">
            <li><a href="#" className="hover:opacity-50 transition-opacity">Data Sources</a></li>
            <li><a href="#" className="hover:opacity-50 transition-opacity">API Reference</a></li>
            <li><a href="#" className="hover:opacity-50 transition-opacity">Editorial Team</a></li>
            <li><a href="#" className="hover:opacity-50 transition-opacity">Support</a></li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
