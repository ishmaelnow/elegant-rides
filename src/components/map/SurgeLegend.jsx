import React from "react";
import { motion } from "framer-motion";
import { Zap, TrendingUp, Info } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function SurgeLegend({ currentSurge }) {
  const surgeLevel = 
    currentSurge >= 2.5 ? { color: 'text-red-600', bg: 'bg-red-100', label: 'Very High' } :
    currentSurge >= 1.8 ? { color: 'text-orange-600', bg: 'bg-orange-100', label: 'High' } :
    currentSurge >= 1.3 ? { color: 'text-yellow-600', bg: 'bg-yellow-100', label: 'Moderate' } :
    { color: 'text-green-600', bg: 'bg-green-100', label: 'Normal' };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="absolute top-4 left-4 z-[1000]"
    >
      <Card className="p-3 shadow-lg backdrop-blur-sm bg-white/95">
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-orange-600" />
          <span className="text-xs font-semibold text-gray-700">Surge Pricing</span>
        </div>
        
        {/* Current Surge */}
        <div className={`flex items-center gap-2 mb-3 p-2 rounded-lg ${surgeLevel.bg}`}>
          <TrendingUp className={`w-4 h-4 ${surgeLevel.color}`} />
          <div>
            <p className={`text-lg font-bold ${surgeLevel.color}`}>{currentSurge}x</p>
            <p className="text-xs text-gray-600">{surgeLevel.label}</p>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500/30 border-2 border-green-500" />
            <span className="text-gray-600">1.0-1.2x Normal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500/30 border-2 border-yellow-500" />
            <span className="text-gray-600">1.3-1.7x Moderate</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500/30 border-2 border-orange-500" />
            <span className="text-gray-600">1.8-2.4x High</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/30 border-2 border-red-500" />
            <span className="text-gray-600">2.5x+ Very High</span>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-100 flex items-start gap-2">
          <Info className="w-3 h-3 text-gray-400 mt-0.5 flex-shrink-0" />
          <p className="text-[10px] text-gray-500 leading-tight">
            Areas with higher demand have increased pricing. Wait or move to a different area for lower fares.
          </p>
        </div>
      </Card>
    </motion.div>
  );
}