import { useEffect, useState } from "react";
import { FarmPlot as FarmPlotType, WITHER_URGENT_THRESHOLD } from "@/stores/useFarmStore";
import { getCropById } from "@/data/mockCrops";

interface FarmPlotProps {
  plot: FarmPlotType;
  onClick: () => void;
  isSelected?: boolean;
}

function getRemainingWitherTime(plot: FarmPlotType): number | null {
  if (plot.stage !== "mature" || !plot.crop) return null;
  const crop = getCropById(plot.crop);
  if (!crop) return null;
  const matureTime = plot.matureAt || plot.plantedAt;
  if (!matureTime) return null;
  const elapsed = Date.now() - matureTime;
  const remaining = crop.witherTime - elapsed;
  return Math.max(0, remaining);
}

function formatTime(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min > 0) return `${min}分${sec}秒`;
  return `${sec}秒`;
}

export default function FarmPlot({ plot, onClick, isSelected }: FarmPlotProps) {
  const crop = plot.crop ? getCropById(plot.crop) : null;
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    if (plot.stage !== "mature") return;
    const timer = setInterval(() => forceUpdate((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, [plot.stage]);

  const stageEmoji = (() => {
    if (plot.stage === "withered") return "🥀";
    if (!crop || !plot.crop) return null;
    const stageIndex =
      plot.stage === "seed"
        ? 0
        : plot.stage === "sprout"
        ? 1
        : plot.stage === "growing"
        ? 2
        : 3;
    return crop.stages[stageIndex] || crop.emoji;
  })();

  const remaining = getRemainingWitherTime(plot);
  const isUrgent = remaining !== null && remaining < WITHER_URGENT_THRESHOLD;

  const bgColor =
    plot.stage === "empty"
      ? "bg-earth-400"
      : plot.stage === "withered"
      ? "bg-gray-400"
      : plot.stage === "mature"
      ? "bg-field-400"
      : "bg-earth-500";

  return (
    <button
      onClick={onClick}
      className={`relative aspect-square rounded-2xl ${bgColor} border-4 border-earth-600/30 
        transition-all btn-bounce overflow-hidden
        ${isSelected ? "ring-4 ring-warm-400 ring-offset-2 scale-105" : ""}
        ${plot.stage === "mature" ? "animate-pulse" : ""}
        ${plot.stage === "withered" ? "grayscale opacity-80" : ""}
      `}
    >
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-2 left-2 w-2 h-1 bg-earth-700 rounded-full"></div>
        <div className="absolute top-4 right-3 w-3 h-1 bg-earth-700 rounded-full"></div>
        <div className="absolute bottom-3 left-4 w-2 h-1 bg-earth-700 rounded-full"></div>
        <div className="absolute bottom-5 right-2 w-1.5 h-1 bg-earth-700 rounded-full"></div>
      </div>

      <div className="absolute inset-0 flex items-center justify-center">
        {stageEmoji ? (
          <span
            className={`text-3xl sm:text-4xl ${
              plot.stage === "mature" ? "animate-bounce-gentle" : ""
            } ${plot.stage === "withered" ? "filter grayscale" : ""}`}
          >
            {stageEmoji}
          </span>
        ) : (
          <span className="text-earth-600/50 text-xs">空地</span>
        )}
      </div>

      {plot.watered && plot.stage !== "empty" && plot.stage !== "mature" && plot.stage !== "withered" && (
        <div className="absolute top-1 right-1 text-sm">💧</div>
      )}

      {plot.fertilized && plot.stage !== "empty" && plot.stage !== "mature" && plot.stage !== "withered" && (
        <div className="absolute top-1 left-1 text-sm">✨</div>
      )}

      {plot.stage === "mature" && remaining !== null && (
        <div
          className={`absolute -top-1 -right-1 text-white text-xs px-1.5 py-0.5 rounded-full font-bold ${
            isUrgent ? "bg-red-500 animate-pulse" : "bg-wheat-400"
          }`}
        >
          {isUrgent ? `⚠️ ${formatTime(remaining)}` : formatTime(remaining)}
        </div>
      )}

      {plot.stage === "withered" && (
        <div className="absolute -top-1 -right-1 bg-gray-600 text-white text-xs px-1.5 py-0.5 rounded-full font-bold">
          已枯萎
        </div>
      )}
    </button>
  );
}
