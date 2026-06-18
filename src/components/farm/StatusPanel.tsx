import { useEffect, useState } from "react";
import { Coins, Clock, Users, AlertTriangle } from "lucide-react";
import { FarmPlot, WITHER_URGENT_THRESHOLD } from "@/stores/useFarmStore";
import { getCropById } from "@/data/mockCrops";

interface WitherWarning {
  plotId: number;
  cropName: string;
  cropEmoji: string;
  remainingMs: number;
  isUrgent: boolean;
}

interface StatusPanelProps {
  coins: number;
  streakDays: number;
  parentActions: { time: string; action: string; by: string }[];
  plots: FarmPlot[];
}

function getWitherWarnings(plots: FarmPlot[]): WitherWarning[] {
  const warnings: WitherWarning[] = [];
  const now = Date.now();

  for (const plot of plots) {
    if (plot.stage !== "mature" || !plot.crop) continue;
    const crop = getCropById(plot.crop);
    if (!crop) continue;
    const matureTime = plot.matureAt || plot.plantedAt;
    if (!matureTime) continue;
    const elapsed = now - matureTime;
    const remaining = crop.witherTime - elapsed;
    if (remaining <= 0) continue;

    warnings.push({
      plotId: plot.id,
      cropName: crop.name,
      cropEmoji: crop.emoji,
      remainingMs: remaining,
      isUrgent: remaining < WITHER_URGENT_THRESHOLD,
    });
  }

  return warnings.sort((a, b) => a.remainingMs - b.remainingMs);
}

function formatTime(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min > 0) return `${min}分${sec}秒`;
  return `${sec}秒`;
}

export default function StatusPanel({
  coins,
  streakDays,
  parentActions,
  plots,
}: StatusPanelProps) {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => forceUpdate((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const warnings = getWitherWarnings(plots);

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-2xl shadow-soft p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-wheat-100 rounded-xl">
            <Coins size={24} className="text-wheat-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500">我的金币</p>
            <p className="text-xl font-bold text-wheat-600">{coins}</p>
          </div>
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="bg-red-50 rounded-2xl shadow-soft p-4 border border-red-200">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={18} className="text-red-500" />
            <span className="font-medium text-red-700 text-sm">即将枯萎预警</span>
          </div>
          <div className="space-y-2">
            {warnings.slice(0, 3).map((w) => (
              <div
                key={w.plotId}
                className={`flex items-center justify-between p-2 rounded-xl ${
                  w.isUrgent ? "bg-red-100 animate-pulse" : "bg-white"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{w.cropEmoji}</span>
                  <span className="text-sm text-gray-700">{w.cropName}</span>
                </div>
                <div
                  className={`flex items-center gap-1 text-sm font-medium ${
                    w.isUrgent ? "text-red-600" : "text-orange-600"
                  }`}
                >
                  <Clock size={14} />
                  <span>{formatTime(w.remainingMs)}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-red-500 mt-2">
            ⏰ 不及时收获就会枯萎哦，快去吧！
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-soft p-4">
        <div className="flex items-center gap-2 mb-3">
          <Users size={18} className="text-warm-500" />
          <span className="font-medium text-gray-700 text-sm">爸爸妈妈的动态</span>
        </div>
        <div className="space-y-2">
          {parentActions.slice(0, 3).map((action, index) => (
            <div
              key={index}
              className="flex items-start gap-2 text-sm bg-warm-50 p-2 rounded-xl"
            >
              <span className="text-lg">👨👩</span>
              <div className="flex-1">
                <p className="text-gray-700">
                  {action.by} {action.action}
                </p>
                <p className="text-xs text-gray-400">{action.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-field-50 rounded-2xl p-4 border border-field-200">
        <div className="flex items-start gap-2">
          <span className="text-xl">💡</span>
          <div>
            <p className="text-sm text-field-700 font-medium">小技巧</p>
            <p className="text-xs text-field-600 mt-1">
              作物成熟后要及时收获！不及时收获会枯萎，清理枯萎作物还要花金币哦～
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
