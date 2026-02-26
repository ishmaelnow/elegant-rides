import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, X, Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const tipOptions = [0, 2, 5, 10];

const ratingLabels = {
  1: "Poor",
  2: "Below average",
  3: "Average",
  4: "Good",
  5: "Excellent!",
};

export default function RatingModal({ ride, driver, onSubmit, onClose }) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [tip, setTip] = useState(0);
  const [feedback, setFeedback] = useState("");

  // Resolve driver name from prop or ride fields
  const driverName = driver?.name || ride?.driver_name || ride?.driverName || "Your Driver";
  const vehicleInfo = driver
    ? `${driver.vehicle_color || ""} ${driver.vehicle_make || ""} ${driver.vehicle_model || ""}`.trim()
    : ride?.vehicleInfo || null;

  const activeRating = hoveredRating || rating;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 25 }}
          className="bg-white w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl p-6 sm:m-4"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Drag handle */}
          <div className="flex justify-center mb-4 sm:hidden">
            <div className="w-10 h-1 rounded-full bg-gray-200" />
          </div>

          <div className="flex justify-between items-center mb-5">
            <h3 className="text-xl font-bold text-gray-900">Rate your ride</h3>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Driver */}
          <div className="flex flex-col items-center mb-5">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg mb-2">
              {driverName.charAt(0).toUpperCase()}
            </div>
            <p className="font-semibold text-gray-800">{driverName}</p>
            {vehicleInfo && (
              <p className="text-sm text-gray-400 mt-0.5">{vehicleInfo}</p>
            )}
          </div>

          {/* Stars */}
          <div className="flex justify-center gap-1.5 mb-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                onMouseEnter={() => setHoveredRating(s)}
                onMouseLeave={() => setHoveredRating(0)}
                onClick={() => setRating(s)}
                className="transition-transform hover:scale-110 active:scale-95"
              >
                <Star
                  className={`w-11 h-11 transition-colors ${
                    s <= activeRating
                      ? "text-amber-400 fill-amber-400"
                      : "text-gray-200"
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Rating label */}
          <div className="text-center mb-5 h-5">
            {activeRating > 0 && (
              <motion.p
                key={activeRating}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm font-semibold text-amber-600"
              >
                {ratingLabels[activeRating]}
              </motion.p>
            )}
          </div>

          {/* Tip */}
          <div className="mb-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Add a tip</p>
            <div className="flex gap-2">
              {tipOptions.map((t) => (
                <button
                  key={t}
                  onClick={() => setTip(t)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all border-2 ${
                    tip === t
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-gray-100 text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  {t === 0 ? "None" : `$${t}`}
                </button>
              ))}
            </div>
          </div>

          {/* Feedback */}
          <Textarea
            placeholder="Any comments? (optional)"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="mb-4 rounded-xl resize-none"
            rows={2}
          />

          <Button
            className="w-full h-13 rounded-2xl bg-gray-900 hover:bg-gray-800 text-white text-base font-semibold"
            disabled={!rating}
            onClick={() => onSubmit({ rating, tip, feedback })}
          >
            {tip > 0 ? `Submit Rating · +$${tip} tip` : "Submit Rating"}
          </Button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
