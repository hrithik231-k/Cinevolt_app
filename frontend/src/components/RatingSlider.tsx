"use client"; // This line is required for interactive elements!

import { useState } from "react";

export default function RatingSlider() {
  const [score, setScore] = useState(5);

  return (
    <div className="flex flex-col items-center mt-4">
      <label className="text-white mb-2">Your Rating: {score}</label>
      <input 
        type="range" 
        min="1" 
        max="10" 
        value={score} 
        onChange={(e) => setScore(Number(e.target.value))}
        className="w-full cursor-pointer accent-blue-500"
      />
    </div>
  );
}