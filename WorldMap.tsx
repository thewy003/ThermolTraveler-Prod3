import React from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup
} from "react-simple-maps";
import { City } from "@/data/cities";
import { WeatherData } from "@/services/weatherService";
import { motion, AnimatePresence } from "motion/react";
import { Thermometer, CloudRain, Sun as SunIcon } from "lucide-react";
import { useState } from "react";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface WorldMapProps {
  cities: City[];
  liveWeather: Record<string, WeatherData>;
  mode: "live" | "planner";
  selectedMonth: string;
  onCityClick: (id: string) => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({ cities, liveWeather, mode, selectedMonth, onCityClick }) => {
  const [hoveredCityId, setHoveredCityId] = useState<string | null>(null);

  return (
    <div className="w-full h-full bg-editorial-bg flex items-center justify-center p-0 md:p-8 relative">
      <ComposableMap
        projectionConfig={{
          scale: 400, // Increased scale for "zoomed in much more"
          rotate: [-15, 0, 0]
        }}
        className="w-full h-full"
      >
        <ZoomableGroup center={[20, 20]} zoom={1.5}>
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill="#F0EDE4"
                  stroke="#1A1A1A"
                  strokeWidth={0.1}
                  style={{
                    default: { outline: "none" },
                    hover: { fill: "#E8E4DB", outline: "none" },
                    pressed: { outline: "none" }
                  }}
                />
              ))
            }
          </Geographies>
          {cities.map((city) => {
            const data = mode === "live" ? liveWeather[city.id] : null;
            const climate = mode === "planner" ? city.climate.find(c => c.month === selectedMonth) : null;
            
            // Calculate 7-day average for live mode markers
            let displayTemp = 0;
            if (mode === "live" && data?.daily && data.daily.length > 0) {
              const sevenDayData = data.daily.slice(0, 7);
              displayTemp = sevenDayData.reduce((acc, day) => acc + day.max, 0) / sevenDayData.length;
            } else if (mode === "live") {
              displayTemp = data?.temp ?? 0;
            } else {
              displayTemp = climate?.avgTemp ?? 0;
            }

            const isHovered = hoveredCityId === city.id;

            return (
              <Marker 
                key={city.id} 
                coordinates={[city.lng, city.lat]}
                onMouseEnter={() => setHoveredCityId(city.id)}
                onMouseLeave={() => setHoveredCityId(null)}
                onClick={() => onCityClick(city.id)}
              >
                <g className="cursor-pointer">
                  <circle 
                    r={isHovered ? 4 : 2.5} 
                    fill={isHovered ? "#EA580C" : "#1A1A1A"} 
                    className="transition-all duration-300"
                  />
                  
                  {isHovered && (
                    <foreignObject x={8} y={-45} width="160" height="100" className="pointer-events-none">
                      <motion.div 
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white border border-black/10 p-3 shadow-xl flex flex-col gap-2 rounded-sm"
                      >
                        <div className="border-b border-black/5 pb-1 flex justify-between items-center">
                          <span className="text-[10px] font-serif italic font-bold">{city.name}</span>
                          <span className="text-[10px] font-serif font-bold">{Math.round(displayTemp)}°</span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1 opacity-30">
                              <Thermometer size={8} />
                              <span className="text-[7px] uppercase font-bold tracking-tighter">Hi/Lo</span>
                            </div>
                            <span className="text-[9px] font-medium">
                              {mode === "planner" ? `${climate?.highTemp}°/${climate?.lowTemp}°` : "Live Tracking"}
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1 opacity-30">
                              <CloudRain size={8} />
                              <span className="text-[7px] uppercase font-bold tracking-tighter">Rain</span>
                            </div>
                            <span className="text-[9px] font-medium">
                              {mode === "live" ? `${Math.round(data?.rain ?? 0)}mm` : `${climate?.avgRain}mm`}
                            </span>
                          </div>
                          {mode === "planner" && (
                            <div className="flex flex-col col-span-2">
                              <div className="flex items-center gap-1 opacity-30">
                                <SunIcon size={8} />
                                <span className="text-[7px] uppercase font-bold tracking-tighter">Daylight</span>
                              </div>
                              <span className="text-[9px] font-medium">{climate?.sunHours}h avg/day</span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    </foreignObject>
                  )}
                  
                  {!isHovered && (
                    <text
                      textAnchor="middle"
                      y={-6}
                      style={{
                        fontFamily: "var(--font-serif)",
                        fontSize: "5px",
                        fill: "#1A1A1A",
                        fontWeight: 700,
                        pointerEvents: "none",
                        opacity: 0.4
                      }}
                      className="italic"
                    >
                      {city.name}
                    </text>
                  )}
                </g>
              </Marker>
            );
          })}
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
};
