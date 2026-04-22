import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  ResponsiveContainer, 
  Tooltip,
  AreaChart,
  Area
} from "recharts";
import { 
  CloudRain, 
  Wind, 
  Snowflake, 
  Calendar, 
  Navigation, 
  Thermometer, 
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  RefreshCw,
  Grid,
  Map as MapIcon,
  TowerControl,
  Building2,
  Castle,
  Waves,
  Landmark,
  Palmtree,
  Mountain,
  Hotel,
  Sailboat,
  Compass,
  Sun,
  Anchor,
  Cloudy,
  Cloud,
  CloudDrizzle,
  CloudLightning,
  Crown,
  X,
  TrendingUp,
  Flame,
  Umbrella,
  Ship,
  Anchor as AnchorIcon,
  Menu,
  SlidersHorizontal,
  ArrowLeft
} from "lucide-react";
import { LucideIcon } from "lucide-react";
import { CITIES, City, MonthlyClimate } from "@/data/cities";
import { fetchWeatherForCities, WeatherData } from "@/services/weatherService";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { WorldMap } from "@/components/WorldMap";

type Mode = "live" | "planner";
type View = "grid" | "map";

// Icon mapping for city unique landmarks/vibes
const IconMap: Record<string, LucideIcon> = {
  TowerControl: TowerControl,
  Building2: Building2,
  Castle: Castle,
  Waves: Waves,
  Landmark: Landmark,
  Palmtree: Palmtree,
  Mountain: Mountain,
  Hotel: Hotel,
  Sailboat: Sailboat,
  Compass: Compass,
  Sun: Sun,
  Palace: Crown,
  Ship: Anchor,
  Tower: Landmark 
};

const getWeatherIcon = (code: number) => {
  if (code === 0) return Sun;
  if (code >= 1 && code <= 3) return Cloudy;
  if (code === 45 || code === 48) return Cloud;
  if (code >= 51 && code <= 55) return CloudDrizzle;
  if (code >= 61 && code <= 65) return CloudRain;
  if (code >= 71 && code <= 75) return Snowflake;
  if (code >= 80 && code <= 82) return CloudRain;
  if (code >= 95) return CloudLightning;
  return Sun;
};

export default function SearchPage({ defaultParams }: { defaultParams?: { month?: string, min?: number, max?: number } }) {
  const [searchParams] = useSearchParams();
  
  const [mode, setMode] = useState<Mode>("planner");
  const [view, setView] = useState<View>("grid");
  const [tempRange, setTempRange] = useState<[number, number]>([10, 30]);
  const [selectedMonth, setSelectedMonth] = useState<string>("Jan");
  
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const continents = ["Global", "Africa", "Asia", "Europe", "North America", "South America", "Oceania"];

  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [hideRain, setHideRain] = useState(false);
  const [hideWind, setHideWind] = useState(false);
  const [hideSnow, setHideSnow] = useState(false);
  const [beachOnly, setBeachOnly] = useState(false);
  const [cityBreakOnly, setCityBreakOnly] = useState(false);
  const [selectedContinent, setSelectedContinent] = useState("Global");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [loading, setLoading] = useState(false);
  const [liveWeather, setLiveWeather] = useState<Record<string, WeatherData>>({});
  const [selectedCityId, setSelectedCityId] = useState<string | null>(null);

  // Initialize from search params or default params
  useEffect(() => {
    const pMonth = searchParams.get("month") || defaultParams?.month;
    const pMin = searchParams.get("min") || defaultParams?.min;
    const pMax = searchParams.get("max") || defaultParams?.max;
    const pView = searchParams.get("view");
    const pMode = searchParams.get("mode");

    if (pMonth && months.includes(pMonth)) {
      setSelectedMonth(pMonth);
      setMode("planner");
    }
    if (pMin && pMax) {
      setTempRange([Number(pMin), Number(pMax)]);
    }
    if (pView === "map") setView("map");
    if (pMode === "live") setMode("live");
  }, [searchParams, defaultParams]);

  useEffect(() => {
    let active = true;
    if (mode === "live") {
      const loadLiveWeather = async () => {
        setLoading(true);
        try {
          const results = await fetchWeatherForCities(CITIES);
          if (!active) return;
          
          const weatherMap: Record<string, WeatherData> = {};
          CITIES.forEach((city, index) => {
            if (results[index]) {
              weatherMap[city.id] = results[index];
            }
          });
          setLiveWeather(weatherMap);
        } catch (error) {
          if (active) console.error("Failed to fetch live weather", error);
        } finally {
          if (active) setLoading(false);
        }
      };
      loadLiveWeather();
    }
    return () => { active = false; };
  }, [mode]);

  useEffect(() => {
    if (mode === "planner" && startDate) {
      const date = new Date(startDate);
      const monthIndex = date.getMonth();
      setSelectedMonth(months[monthIndex]);
    }
  }, [startDate, mode]);

  const filteredCities = useMemo(() => {
    return CITIES.filter(city => {
      if (selectedContinent !== "Global" && city.continent !== selectedContinent) return false;
      if (beachOnly && !city.hasBeach) return false;
      if (cityBreakOnly && !city.isCityBreak) return false;

      if (mode === "live") {
        const weather = liveWeather[city.id];
        if (!weather || !weather.daily || weather.daily.length === 0) return false;
        const sevenDayData = weather.daily.slice(0, 7);
        const avgMaxTemp = sevenDayData.reduce((acc, day) => acc + day.max, 0) / sevenDayData.length;
        const inRange = avgMaxTemp >= tempRange[0] && avgMaxTemp <= tempRange[1];
        if (!inRange) return false;
        if (hideRain && weather.hasRainAnyDay) return false;
        if (hideWind && weather.wind > 20) return false;
        if (hideSnow && weather.snow) return false;
        return true;
      } else {
        const monthClimate = city.climate.find(c => c.month === selectedMonth);
        if (!monthClimate) return false;
        const inRange = monthClimate.avgTemp >= tempRange[0] && monthClimate.avgTemp <= tempRange[1];
        if (!inRange) return false;
        if (hideRain && monthClimate.avgRain > 40) return false;
        return true;
      }
    });
  }, [CITIES, mode, liveWeather, tempRange, selectedMonth, hideRain, hideWind, hideSnow, beachOnly, cityBreakOnly, selectedContinent]);

  return (
    <div className="min-h-screen bg-editorial-bg text-editorial-ink font-sans selection:bg-black selection:text-white flex flex-col h-screen overflow-hidden">
      {/* Header / Navigation */}
      <header className="flex flex-col md:flex-row md:items-baseline justify-between px-6 md:px-10 py-6 md:py-8 border-b border-black/10 shrink-0 gap-6 md:gap-0">
        <div className="flex flex-col">
          <div className="flex items-center gap-6">
            <Link to="/" className="p-2 hover:bg-black/5 rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5 opacity-40 hover:opacity-100" />
            </Link>
            <div className="flex items-center justify-between flex-1 md:flex-none">
              <h1 className="text-3xl md:text-4xl font-serif italic font-light tracking-tighter">ThermoTraveler.</h1>
              <button 
                onClick={() => setShowMobileFilters(true)}
                className="lg:hidden p-2 bg-black/5 rounded-full hover:bg-black/10 transition-colors"
              >
                <SlidersHorizontal className="w-5 h-5 opacity-60" />
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-1 mt-1 ml-11">
            <span className="text-[9px] uppercase tracking-[0.3em] opacity-40 font-bold">Discovery by Degree</span>
          </div>
        </div>
        
        <div className="flex-1 max-w-2xl px-12 hidden lg:block">
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center gap-2">
              {continents.map(continent => (
                <button
                  key={continent}
                  onClick={() => setSelectedContinent(continent)}
                  className={cn(
                    "text-[9px] uppercase tracking-[0.2em] font-bold py-1 px-3 border-b transition-all duration-300",
                    selectedContinent === continent 
                      ? "border-black text-black" 
                      : "border-transparent text-black/20 hover:text-black/60"
                  )}
                >
                  {continent}
                </button>
              ))}
            </div>
            <p className="text-[9px] italic opacity-30 text-right font-medium tracking-tight">
              Select Global, or a regional location to narrow down your initial search.
            </p>
          </div>
        </div>
        
        <nav className="flex flex-wrap gap-4 md:gap-8 items-center justify-between md:justify-end w-full md:w-auto">
          <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)} className="bg-black/5 p-1 rounded-full flex-1 md:flex-none">
            <TabsList className="bg-transparent border-none p-0 flex h-auto w-full">
              <TabsTrigger 
                value="live" 
                className="flex-1 md:flex-none px-4 md:px-6 py-2 rounded-full data-[state=active]:bg-white data-[state=active]:shadow-sm text-[10px] font-bold tracking-widest uppercase transition-all"
              >
                Live Now
              </TabsTrigger>
              <TabsTrigger 
                value="planner" 
                className="flex-1 md:flex-none px-4 md:px-6 py-2 rounded-full data-[state=active]:bg-white data-[state=active]:shadow-sm text-[10px] font-bold tracking-widest uppercase transition-all"
              >
                Planner
              </TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="h-10 w-[1px] bg-black/10 mx-2 hidden md:block"></div>
          
          <div className="flex bg-black/5 p-1 rounded-full">
            <button 
              onClick={() => setView("grid")}
              className={cn(
                "p-2 rounded-full transition-all",
                view === "grid" ? "bg-white shadow-sm text-black" : "text-black/40 hover:text-black/60"
              )}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setView("map")}
              className={cn(
                "p-2 rounded-full transition-all",
                view === "map" ? "bg-white shadow-sm text-black" : "text-black/40 hover:text-black/60"
              )}
            >
              <MapIcon className="w-4 h-4" />
            </button>
          </div>
        </nav>
      </header>
      
      <main className="flex-1 flex overflow-hidden relative">
        <AnimatePresence>
          {showMobileFilters && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileFilters(false)}
              className="lg:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            />
          )}
        </AnimatePresence>

        <aside className={cn(
          "w-80 border-r border-black/10 p-10 flex flex-col gap-12 overflow-y-auto shrink-0 transition-all duration-500",
          "fixed inset-y-0 left-0 z-50 bg-editorial-bg lg:static lg:block lg:translate-x-0 lg:shadow-none",
          showMobileFilters ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        )}>
          <div className="lg:hidden flex justify-between items-center mb-4">
             <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-40">Filter Console</h3>
             <button onClick={() => setShowMobileFilters(false)}>
               <X className="w-5 h-5 opacity-40 hover:opacity-100 transition-opacity" />
             </button>
          </div>

          <section>
            <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold mb-2 opacity-40 flex items-center gap-2">
              <Filter className="w-3 h-3" />
              Thermal Window
            </h3>
            <p className="text-[9px] italic opacity-30 mb-6 font-medium tracking-tight leading-relaxed">
              Use the filter bar below to select your ideal temperature range
            </p>
            
            <div className="pt-4 pb-2">
              <Slider
                value={tempRange}
                onValueChange={(v) => setTempRange(v as [number, number])}
                min={-10}
                max={50}
                step={1}
                className="py-4"
              />
            </div>

            <div className="flex justify-between mt-6">
              <div className="flex flex-col">
                <span className="text-3xl font-serif italic">{tempRange[0]}°c</span>
                <span className="text-[9px] uppercase tracking-widest opacity-40">{mode === "live" ? "Avg Min" : "Minimum"}</span>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-3xl font-serif italic">{tempRange[1]}°c</span>
                <span className="text-[9px] uppercase tracking-widest opacity-40">{mode === "live" ? "Avg Max" : "Maximum"}</span>
              </div>
            </div>
          </section>

          {mode === "planner" && (
            <motion.section 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="space-y-4">
                <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-40 flex items-center gap-2">
                  <Calendar className="w-3 h-3" />
                  Travel Period
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="text-[8px] uppercase tracking-widest font-bold opacity-30">Start Date</span>
                    <input 
                      type="date" 
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-black/5 border border-black/10 p-3 text-[10px] font-bold uppercase tracking-tight rounded-lg focus:outline-none focus:border-black transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-[8px] uppercase tracking-widest font-bold opacity-30">End Date</span>
                    <input 
                      type="date" 
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full bg-black/5 border border-black/10 p-3 text-[10px] font-bold uppercase tracking-tight rounded-lg focus:outline-none focus:border-black transition-all"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold mb-4 opacity-40">Sync to Month</h3>
                <div className="grid grid-cols-4 gap-x-1 gap-y-2">
                  {months.map(m => (
                    <button
                      key={m}
                      onClick={() => setSelectedMonth(m)}
                      className={cn(
                        "text-[9px] font-bold py-1 border-b transition-all duration-200 uppercase tracking-widest",
                        selectedMonth === m 
                          ? "border-black text-black" 
                          : "border-transparent text-black/20 hover:text-black/40"
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </motion.section>
          )}

          <section className="flex flex-col gap-6">
            <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-40">Exclude Conditions</h3>
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between group">
                <span className={cn("text-xs tracking-wide transition-all leading-tight max-w-[160px]", hideRain ? "italic font-medium" : "opacity-60")}>
                  Rain Forecasted <br/>
                  <span className="text-[9px] opacity-40 font-normal">(perfect for city break planning)</span>
                </span>
                <Switch 
                  checked={hideRain} 
                  onCheckedChange={setHideRain} 
                  className="bg-black/10 data-[state=checked]:bg-black scale-90"
                />
              </div>

              <div className="flex items-center justify-between group">
                <span className={cn("text-xs tracking-wide transition-all", hideWind ? "italic font-medium" : "opacity-60")}>
                  High Winds
                </span>
                <Switch 
                  checked={hideWind} 
                  onCheckedChange={setHideWind} 
                  className="bg-black/10 data-[state=checked]:bg-black scale-90"
                />
              </div>

              <div className="flex items-center justify-between group">
                <span className={cn("text-xs tracking-wide transition-all", hideSnow ? "italic font-medium" : "opacity-60")}>
                  Snowfall
                </span>
                <Switch 
                  checked={hideSnow} 
                  onCheckedChange={setHideSnow} 
                  className="bg-black/10 data-[state=checked]:bg-black scale-90"
                />
              </div>

              <div className="h-[1px] bg-black/5 my-2"></div>

              <div className="flex items-center justify-between group">
                <span className={cn("text-xs tracking-wide transition-all flex items-center gap-2", beachOnly ? "italic font-medium" : "opacity-60")}>
                  Beaches Only
                  <Umbrella className="w-3 h-3" />
                </span>
                <Switch 
                   checked={beachOnly}
                   onCheckedChange={setBeachOnly}
                   className="bg-black/10 data-[state=checked]:bg-black scale-90"
                />
              </div>

              <div className="flex items-center justify-between group">
                <span className={cn("text-xs tracking-wide transition-all flex items-center gap-2", cityBreakOnly ? "italic font-medium" : "opacity-60")}>
                  City Break
                  <Building2 className="w-3 h-3" />
                </span>
                <Switch 
                   checked={cityBreakOnly}
                   onCheckedChange={setCityBreakOnly}
                   className="bg-black/10 data-[state=checked]:bg-black scale-90"
                />
              </div>
            </div>
          </section>

          <section className="mt-auto pt-10 border-t border-black/5 text-[10px] leading-relaxed opacity-40 italic">
            {mode === "live" && (
              <p className="mb-2 text-black font-bold opacity-60">
                * Live mode currently uses a 7-day forecast average.
              </p>
            )}
            <p>
              * Coastal proximity within 20 miles.
            </p>
            <p className="mt-2">
              * Results derived from world geographic climate averages and real-time sensors.
            </p>
          </section>
        </aside>

        <section className="flex-1 overflow-hidden flex flex-col p-6 md:p-10 pb-0">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 md:mb-10 shrink-0 gap-4 sm:gap-0">
            <div>
              <h2 className="text-4xl md:text-6xl font-serif leading-[0.85] tracking-tight">
                {selectedContinent === "Global" ? (view === "map" ? "Geographic" : (mode === "live" ? "Optimal" : selectedMonth)) : selectedContinent} <br/>
                <span className="opacity-20 italic">{view === "map" ? "Distribution" : "Curated Escapes"}</span>
              </h2>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold opacity-40 uppercase tracking-widest">{filteredCities.length} LOCATIONS FOUND</span>
              {loading && (
                <div className="mt-2 text-[10px] font-bold text-black flex items-center justify-end gap-2">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  SYNCING...
                </div>
              )}
            </div>
          </div>

          <ScrollArea className="flex-1 -mx-4 px-4 overflow-x-hidden">
            <AnimatePresence mode="wait">
              {view === "grid" ? (
                <motion.div 
                  key="grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-12 gap-8 pb-10"
                >
                  {filteredCities.map((city, index) => {
                    const data = mode === "live" ? liveWeather[city.id] : null;
                    const climate = mode === "planner" ? city.climate.find(c => c.month === selectedMonth) : null;
                    let displayTemp = 0;
                    if (mode === "live" && data?.daily && data.daily.length > 0) {
                      const sevenDayData = data.daily.slice(0, 7);
                      displayTemp = sevenDayData.reduce((acc, day) => acc + day.max, 0) / sevenDayData.length;
                    } else if (mode === "live") {
                      displayTemp = data?.temp ?? 0;
                    } else {
                      displayTemp = climate?.avgTemp ?? 0;
                    }
                    const temp = displayTemp;
                    const rain = mode === "live" ? data?.rain : climate?.avgRain;
                    const wind = mode === "live" ? data?.wind : null;
                    const isFeatured = index === 0;
                    const CityIcon = IconMap[city.icon] || MapPin;
                    return (
                      <motion.div
                        key={city.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
                        className={cn(
                          isFeatured ? "col-span-12 lg:col-span-8 row-span-2" : "col-span-12 md:col-span-6 lg:col-span-4"
                        )}
                      >
                        <Card 
                          onClick={() => setSelectedCityId(city.id)}
                          className={cn(
                          "bg-white border-black/5 hover:border-black/20 transition-all duration-700 group overflow-hidden h-full flex flex-col rounded-none relative cursor-pointer active:scale-[0.98]",
                          isFeatured ? "p-10" : "p-6"
                        )}>
                          <div className={cn(
                            "absolute top-0 right-0 opacity-[0.03] transition-all duration-700 group-hover:opacity-[0.07]",
                            isFeatured ? "translate-x-1/4 -translate-y-1/4" : "translate-x-1/3 -translate-y-1/3"
                          )}>
                             <CityIcon size={isFeatured ? 400 : 200} strokeWidth={0.5} />
                          </div>
                          <div className="flex justify-between items-start mb-6 relative z-10">
                            <div>
                              <div className="flex items-center gap-3 mb-3">
                                <div className="p-2 border border-black/10 rounded-full group-hover:bg-black group-hover:text-white transition-all duration-500">
                                  <CityIcon className="w-4 h-4" />
                                </div>
                                {isFeatured && <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-orange-700">Recommended</span>}
                                {!isFeatured && city.isCityBreak && <span className="text-[8px] uppercase tracking-widest font-bold opacity-30">City Break</span>}
                              </div>
                              <h4 className={cn("font-serif group-hover:italic transition-all duration-500", isFeatured ? "text-4xl md:text-6xl" : "text-xl md:text-2xl")}>{city.name}</h4>
                              <span className="text-[10px] uppercase tracking-widest opacity-40 block mt-2 font-bold">{city.country}</span>
                            </div>
                            <div className="text-right">
                              <span className={cn("font-serif block leading-none", isFeatured ? "text-6xl md:text-8xl" : "text-3xl md:text-4xl")}>{Math.round(temp ?? 0)}°</span>
                            </div>
                          </div>
                          <p className={cn("opacity-60 font-light leading-relaxed mb-10 relative z-10", isFeatured ? "text-sm max-w-sm" : "text-xs italic line-clamp-2")}>
                            {city.overview}
                          </p>
                          {mode === "planner" && climate && (
                            <div className="flex justify-between items-center bg-black/[0.02] p-4 mb-8 border border-black/5 relative z-10">
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-1.5">
                                  <Thermometer className="w-3 h-3 opacity-30" />
                                  <span className="text-[8px] uppercase font-bold opacity-30">Hi / Lo</span>
                                </div>
                                <span className="text-xs font-serif italic">{climate.highTemp}° / {climate.lowTemp}°</span>
                              </div>
                              <div className="flex flex-col gap-1 px-4 border-x border-black/5">
                                <div className="flex items-center gap-1.5">
                                  <CloudRain className="w-3 h-3 opacity-30" />
                                  <span className="text-[8px] uppercase font-bold opacity-30">Rain</span>
                                </div>
                                <span className="text-xs font-serif italic">{climate.avgRain}mm</span>
                              </div>
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-1.5">
                                  <Sun className="w-3 h-3 opacity-30" />
                                  <span className="text-[8px] uppercase font-bold opacity-30">Sun</span>
                                </div>
                                <span className="text-xs font-serif italic">{climate.sunHours}h / day</span>
                              </div>
                            </div>
                          )}
                          <div className="mt-auto relative z-10">
                            <div className="flex justify-between items-center py-3 border-y border-black/5">
                              <span className="text-[10px] font-bold uppercase tracking-widest">{mode === "live" ? "Live Window" : "Climate Profile"}</span>
                              <div className="flex gap-4">
                                {city.hasBeach && <Badge variant="outline" className="text-[8px] uppercase tracking-tighter border-black/10 rounded-none bg-orange-50/50">Coastal</Badge>}
                                <span className="text-[10px] font-bold opacity-40 uppercase tracking-widest">{rain ?? 0}mm</span>
                              </div>
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })}
                </motion.div>
              ) : (
                <motion.div 
                  key="map"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="w-full h-full min-h-[400px] md:min-h-0 pb-10"
                >
                  <WorldMap 
                    cities={filteredCities} 
                    liveWeather={liveWeather} 
                    mode={mode} 
                    selectedMonth={selectedMonth} 
                    onCityClick={(id) => setSelectedCityId(id)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </ScrollArea>
        </section>
      </main>

      <footer className="h-14 bg-white border-t border-black/10 px-10 flex items-center justify-between shrink-0 z-10">
        <div className="flex items-center gap-6">
          <span className="text-[9px] uppercase tracking-widest opacity-40 font-bold">
            Criteria: {tempRange[0]}°c - {tempRange[1]}°c 
          </span>
        </div>
      </footer>

      <AnimatePresence>
        {selectedCityId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 pointer-events-none overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCityId(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-auto"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-4xl relative overflow-hidden flex flex-col md:flex-row h-full md:h-auto md:max-h-[700px] pointer-events-auto shadow-2xl rounded-sm"
            >
              <button onClick={() => setSelectedCityId(null)} className="absolute top-6 right-6 z-20 p-2 hover:bg-black/5 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
              {(() => {
                const city = CITIES.find(c => c.id === selectedCityId);
                const data = liveWeather[selectedCityId];
                if (!city) return null;
                const climate = city.climate.find(c => c.month === selectedMonth);
                return (
                  <>
                    <div className="w-full md:w-1/3 bg-[#F9F7F2] p-8 flex flex-col overflow-y-auto">
                      <div className="mb-auto">
                        <h2 className="text-4xl font-serif mb-4 leading-tight">{city.name}</h2>
                        <p className="text-[10px] uppercase tracking-widest font-bold opacity-30 mb-8">{city.country}</p>
                        <p className="text-sm font-light leading-relaxed opacity-60 italic whitespace-pre-line">"{city.overview}"</p>
                      </div>
                    </div>
                    <div className="w-full md:w-2/3 p-8 flex flex-col overflow-y-auto">
                        <div className="flex justify-between items-end mb-10">
                          <div>
                            <span className="text-[9px] uppercase tracking-widest font-bold opacity-30 block mb-2">{mode === "live" ? "24h Forecast" : "Monthly climate"}</span>
                            <h3 className="text-2xl font-serif italic leading-none">{mode === "live" ? "Hourly Cycle" : `${selectedMonth} Statistics`}</h3>
                          </div>
                          <div className="text-right">
                             <span className="text-5xl font-serif leading-none block">
                               {mode === "live" ? (data ? Math.round(data.temp) : "-") : (climate?.avgTemp)}°
                             </span>
                             <span className="text-[8px] uppercase tracking-tighter font-bold opacity-30 mt-1 block">{mode === "live" ? "Live Mean" : "Avg Temp"}</span>
                          </div>
                        </div>

                        {mode === "live" ? (
                          <div className="h-[280px] w-full mb-10">
                            {data?.hourly && data.hourly.length > 0 ? (
                              <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data.hourly.map((h, i) => ({
                                  time: new Date(h.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                                  temp: h.temp,
                                  fullTime: i === 0 ? "Now" : `${i}h`
                                }))} margin={{ top: 10, right: 10, left: -30, bottom: 0 }}>
                                  <defs>
                                    <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#000" stopOpacity={0.08}/>
                                      <stop offset="95%" stopColor="#000" stopOpacity={0}/>
                                    </linearGradient>
                                  </defs>
                                  <XAxis 
                                    dataKey="time" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fontSize: 9, opacity: 0.3, fontWeight: 'bold' }} 
                                    interval={3}
                                  />
                                  <YAxis 
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 9, opacity: 0.2 }}
                                    domain={['dataMin - 1', 'dataMax + 1']} 
                                  />
                                  <Tooltip 
                                    cursor={{ stroke: '#000', strokeWidth: 0.5, strokeDasharray: '4 4' }}
                                    content={({ active, payload }) => {
                                      if (active && payload && payload.length) {
                                        return (
                                          <div className="bg-black text-white p-2 text-[10px] rounded-none">
                                            <p className="font-bold underline mb-1">{payload[0].value}°C</p>
                                            <p className="opacity-50 uppercase tracking-tighter">{payload[0].payload.time}</p>
                                          </div>
                                        );
                                      }
                                      return null;
                                    }}
                                  />
                                  <Area 
                                    type="monotone" 
                                    dataKey="temp" 
                                    stroke="#1A1A1A" 
                                    strokeWidth={1.5}
                                    fillOpacity={1} 
                                    fill="url(#tempGradient)" 
                                    animationDuration={1000}
                                  />
                                </AreaChart>
                              </ResponsiveContainer>
                            ) : (
                              <div className="h-full w-full flex items-center justify-center border border-dashed border-black/10 text-[10px] opacity-30 italic uppercase tracking-widest">
                                Loading atmospheric data...
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="mb-10">
                            <div className="h-[280px] w-full mb-8">
                              <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={city.climate} margin={{ top: 10, right: 10, left: -30, bottom: 0 }}>
                                  <defs>
                                    <linearGradient id="yearGradient" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#000" stopOpacity={0.08}/>
                                      <stop offset="95%" stopColor="#000" stopOpacity={0}/>
                                    </linearGradient>
                                  </defs>
                                  <XAxis 
                                    dataKey="month" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={(props) => {
                                      const { x, y, payload } = props;
                                      const isSelected = payload.value === selectedMonth;
                                      return (
                                        <text 
                                          x={x} 
                                          y={y + 12} 
                                          textAnchor="middle" 
                                          style={{ 
                                            fontSize: 9, 
                                            opacity: isSelected ? 1 : 0.2, 
                                            fontWeight: isSelected ? 'bold' : 'normal',
                                            fill: '#000'
                                          }}
                                        >
                                          {payload.value}
                                        </text>
                                      );
                                    }}
                                  />
                                  <YAxis 
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 9, opacity: 0.1 }}
                                  />
                                  <Tooltip 
                                    content={({ active, payload }) => {
                                      if (active && payload && payload.length) {
                                        return (
                                          <div className="bg-black text-white p-3 text-[10px] rounded-none shadow-xl">
                                            <p className="font-bold underline mb-2">{payload[0].payload.month}</p>
                                            <div className="space-y-1 opacity-80">
                                              <p>Avg: {payload[0].payload.avgTemp}°C</p>
                                              <p>Rain: {payload[0].payload.avgRain}mm</p>
                                              <p>Sun: {payload[0].payload.sunHours}h/day</p>
                                            </div>
                                          </div>
                                        );
                                      }
                                      return null;
                                    }}
                                  />
                                  <Area 
                                    type="monotone" 
                                    dataKey="avgTemp" 
                                    stroke="#1A1A1A" 
                                    strokeWidth={2}
                                    fillOpacity={1} 
                                    fill="url(#yearGradient)" 
                                  />
                                </AreaChart>
                              </ResponsiveContainer>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-black/5">
                              <div>
                                <span className="text-[8px] uppercase font-bold opacity-30 block mb-2">High / Low</span>
                                <p className="text-xl font-serif italic">{climate?.highTemp}° / {climate?.lowTemp}°</p>
                              </div>
                              <div>
                                <span className="text-[8px] uppercase font-bold opacity-30 block mb-2">Total Rain</span>
                                <p className="text-xl font-serif italic">{climate?.avgRain}mm</p>
                              </div>
                              <div>
                                <span className="text-[8px] uppercase font-bold opacity-30 block mb-2">Sunlight</span>
                                <p className="text-xl font-serif italic">{climate?.sunHours}h / day</p>
                              </div>
                            </div>
                          </div>
                        )}

                      <div className="mt-auto">
                        <span className="text-[8px] uppercase tracking-widest font-bold opacity-30 block mb-4 underline">
                          {mode === "live" ? "Week Outlook" : "Yearly temperature trend"}
                        </span>
                        
                        {mode === "live" ? (
                          <div className="grid grid-cols-4 gap-3">
                            {data?.daily.slice(0, 4).map((day, i) => {
                               const DayIcon = getWeatherIcon(day.code);
                               return (
                                 <div key={i} className="p-4 border border-black/5 bg-black/[0.01]">
                                   <span className="text-[7px] uppercase font-bold opacity-30 block mb-2">
                                     {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                                   </span>
                                   <DayIcon className="w-4 h-4 mb-3 opacity-60" />
                                   <div className="flex items-baseline gap-1">
                                     <span className="text-lg font-serif italic leading-none">{Math.round(day.max)}°</span>
                                     <span className="text-[8px] opacity-20 font-bold">{Math.round(day.min)}°</span>
                                   </div>
                                 </div>
                               );
                            })}
                          </div>
                        ) : (
                          <div className="flex gap-1 h-12 items-end">
                            {city.climate.map((mon, i) => {
                              const isSelected = mon.month === selectedMonth;
                              // Normalize height relative to a max of say 35 degrees
                              const height = Math.max(10, (mon.avgTemp / 40) * 100);
                              return (
                                <div 
                                  key={i} 
                                  className="flex-1 transition-all duration-500"
                                  style={{ 
                                    height: `${height}%`, 
                                    backgroundColor: isSelected ? '#1A1A1A' : 'rgba(0,0,0,0.05)' 
                                  }}
                                  title={`${mon.month}: ${mon.avgTemp}°`}
                                />
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
