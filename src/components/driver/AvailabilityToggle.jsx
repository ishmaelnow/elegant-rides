import React from "react";
import { motion } from "framer-motion";
import { Power } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AvailabilityToggle({ isAvailable, onToggle, isUpdating }) {
  return (
    <button
      onClick={onToggle}
      disabled={isUpdating}
      className={cn(
        "w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all duration-300",
        isAvailable
          ? "bg-green-50 border-green-500"
          : "bg-gray-50 border-gray-200"
      )}
    >
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ scale: isAvailable ? [1, 1.1, 1] : 1 }}
          transition={{ repeat: isAvailable ? Infinity : 0, duration: 2 }}
          className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center",
            isAvailable
              ? "bg-green-500 text-white"
              : "bg-gray-200 text-gray-500"
          )}
        >
          <Power className="w-5 h-5" />
        </motion.div>
        <div className="text-left">
          <p className="font-semibold text-gray-900">
            {isAvailable ? "You're Online" : "You're Offline"}
          </p>
          <p className="text-xs text-gray-500">
            {isAvailable ? "Accepting ride requests" : "Not accepting rides"}
          </p>
        </div>
      </div>
      <motion.div
        animate={{ x: isAvailable ? 0 : -4 }}
        className={cn(
          "w-16 h-8 rounded-full relative transition-colors",
          isAvailable ? "bg-green-500" : "bg-gray-300"
        )}
      >
        <motion.div
          animate={{ x: isAvailable ? 32 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md"
        />
      </motion.div>
    </button>
  );
}