import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  calculateCancellationFee,
  getDriverCancellationReasons,
  driverPenaltyApplies,
} from "../utils/cancellationCalculator";

export default function DriverCancellationModal({ ride, onCancel, onClose, isProcessing }) {
  const [reason, setReason] = useState("");
  const reasons = getDriverCancellationReasons();
  const basePenalty = calculateCancellationFee(ride, "driver");
  const penaltyApplies = reason ? driverPenaltyApplies(reason) : true;
  const finalPenalty = penaltyApplies ? basePenalty : 0;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="bg-white rounded-t-3xl md:rounded-3xl w-full max-w-md p-6"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900">Cancel Ride?</h3>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          <div className="mb-6">
            <div className="mb-4">
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                Cancellation Reason
              </Label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent>
                  {reasons.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {reason && (
              <>
                {finalPenalty > 0 ? (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-red-900 mb-1">
                          Penalty: ${finalPenalty.toFixed(2)}
                        </p>
                        <p className="text-xs text-red-700">
                          This amount will be deducted from your earnings. Only cancel if absolutely necessary.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
                    <p className="text-sm text-green-800">
                      No penalty will be applied for this cancellation reason.
                    </p>
                  </div>
                )}
              </>
            )}

            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Ride Details</h4>
              <div className="space-y-2 text-sm">
                <p className="font-medium text-gray-900">Rider: {ride.rider_name}</p>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                  <p className="text-gray-700">{ride.pickup_address}</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
                  <p className="text-gray-700">{ride.destination_address}</p>
                </div>
                <p className="text-xs text-gray-500 pt-2 border-t border-gray-200">
                  Estimated Earnings: ${ride.estimated_fare?.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 h-12 rounded-xl"
              onClick={onClose}
              disabled={isProcessing}
            >
              Keep Ride
            </Button>
            <Button
              variant="destructive"
              className="flex-1 h-12 rounded-xl bg-red-600 hover:bg-red-700"
              onClick={() => onCancel(reason, finalPenalty)}
              disabled={isProcessing || !reason}
            >
              {isProcessing ? "Cancelling..." : "Cancel Ride"}
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}