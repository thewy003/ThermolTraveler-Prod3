export interface DailyForecast {
  date: string;
  max: number;
  min: number;
  code: number;
}

export interface HourlyData {
  time: string;
  temp: number;
}

export interface WeatherData {
  temp: number;
  max: number;
  min: number;
  rain: number;
  rain7Days: number;
  hasRainAnyDay: boolean;
  snow: boolean;
  wind: number;
  condition: string;
  code: number;
  daily: DailyForecast[];
  hourly: HourlyData[];
}

export const fetchWeatherForCities = async (cities: { lat: number; lng: number }[]) => {
  if (cities.length === 0) return [];
  
  // Open-Meteo has a limit on the number of coordinates per request (usually 100)
  const chunkSize = 50; 
  const chunks = [];
  for (let i = 0; i < cities.length; i += chunkSize) {
    chunks.push(cities.slice(i, i + chunkSize));
  }

  const allResults: any[] = [];

  for (const chunk of chunks) {
    const lats = chunk.map(c => c.lat).join(",");
    const lngs = chunk.map(c => c.lng).join(",");
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); 

      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&daily=temperature_2m_max,temperature_2m_min,rain_sum,snowfall_sum,windspeed_10m_max,weathercode&hourly=temperature_2m&timezone=auto`,
        { signal: controller.signal }
      );
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Weather fetch failed: ${response.status} ${errText}`);
      }
      
      const data = await response.json();
      const dataArray = Array.isArray(data) ? data : [data];
      allResults.push(...dataArray);
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.error("Weather fetch timed out for chunk (Exceeded 30s limit)");
      } else {
        console.error("Weather fetch failed for chunk:", error);
      }
      // Fill chunk with error objects
      allResults.push(...chunk.map(() => ({ error: true })));
    }
  }

  return allResults.map((d: any) => {
    // Basic validation of response structure or error flag
    if (!d || d.error || !d.daily) {
      return {
        max: 0,
        min: 0,
        temp: 0,
        rain: 0,
        rain7Days: 0,
        hasRainAnyDay: false,
        snow: false,
        wind: 0,
        condition: "Unavailable",
        code: 0,
        daily: [],
        hourly: []
      };
    }

    const dailyForecasts: DailyForecast[] = d.daily.time.map((time: string, i: number) => ({
      date: time,
      max: d.daily.temperature_2m_max[i],
      min: d.daily.temperature_2m_min[i],
      code: d.daily.weathercode[i]
    }));

    const hourlyData: HourlyData[] = d.hourly?.time ? d.hourly.time.slice(0, 24).map((time: string, i: number) => ({
      time: time,
      temp: d.hourly.temperature_2m[i]
    })) : [];

    const rain7Days = d.daily.rain_sum?.slice(0, 7).reduce((acc: number, val: number) => acc + (val || 0), 0) ?? 0;
    
    // Check if any day has a rainy weather code
    const hasRainyCode = d.daily.weathercode?.slice(0, 7).some((code: number) => 
      (code >= 51 && code <= 67) || // Drizzle and Rain
      (code >= 80 && code <= 82) || // Rain showers
      (code >= 95) // Thunderstorms
    ) ?? false;

    const hasRainAnyDay = rain7Days > 0 || hasRainyCode;

    return {
      max: d.daily.temperature_2m_max?.[0] ?? 0,
      min: d.daily.temperature_2m_min?.[0] ?? 0,
      temp: ((d.daily.temperature_2m_max?.[0] ?? 0) + (d.daily.temperature_2m_min?.[0] ?? 0)) / 2,
      rain: d.daily.rain_sum?.[0] ?? 0,
      rain7Days: rain7Days,
      hasRainAnyDay: hasRainAnyDay,
      snow: (d.daily.snowfall_sum?.[0] ?? 0) > 0,
      wind: d.daily.windspeed_10m_max?.[0] ?? 0,
      code: d.daily.weathercode?.[0] ?? 0,
      condition: (d.daily.rain_sum?.[0] ?? 0) > 1 ? "Rainy" : (d.daily.windspeed_10m_max?.[0] ?? 0) > 20 ? "Windy" : "Clear",
      daily: dailyForecasts,
      hourly: hourlyData
    };
  });
};
