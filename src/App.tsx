import React from "react";
import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import SearchPage from "./pages/SearchPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/search" element={<SearchPage />} />
      
      {/* SEO Alias Routes */}
      <Route path="/last-minute-sun-holidays" element={<SearchPage defaultParams={{ month: 'April', min: 22, max: 35 }} />} />
      <Route path="/perfect-city-break-climates" element={<SearchPage defaultParams={{ month: 'May', min: 20, max: 28 }} />} />
      <Route path="/winter-sun-holiday-destinations" element={<SearchPage defaultParams={{ month: 'December', min: 18, max: 25 }} />} />
      <Route path="/plan-your-perfect-climate" element={<SearchPage defaultParams={{ month: 'July', min: 15, max: 30 }} />} />
    </Routes>
  );
}
