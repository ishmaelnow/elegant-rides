import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Calendar, TrendingUp, TrendingDown, Zap, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { format } from "date-fns";

export default function PayoutHistoryCard({ payout }) {
  const statusConfig = {
    pending: { icon: Clock, color: "bg-yellow-100 text-yellow-700", label: "Pending" },
    processing: { icon: Clock, color: "bg-blue-100 text-blue-700", label: "Processing" },
    completed: { icon: CheckCircle2, color: "bg-green-100 text-green-700", label: "Completed" },
    failed: { icon: AlertCircle, color: "bg-red-100 text-red-700", label: "Failed" }
  };

  const status = statusConfig[payout.status] || statusConfig.pending;
  const StatusIcon = status.icon;

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <p className="text-sm text-gray-600">
              {format(new Date(payout.period_start), 'MMM d')} - {format(new Date(payout.period_end), 'MMM d, yyyy')}
            </p>
          </div>
          <p className="text-3xl font-bold text-gray-900">${payout.net_payout.toFixed(2)}</p>
          <p className="text-xs text-gray-500 mt-1">{payout.rides_count} rides completed</p>
        </div>
        <Badge className={status.color}>
          <StatusIcon className="w-3 h-3 mr-1" />
          {status.label}
        </Badge>
      </div>

      <div className="space-y-2 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <TrendingUp className="w-4 h-4 text-green-600" />
            Gross Earnings
          </div>
          <span className="font-semibold text-gray-900">${payout.total_earnings.toFixed(2)}</span>
        </div>

        {payout.total_tips > 0 && (
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <DollarSign className="w-4 h-4 text-purple-600" />
              Tips
            </div>
            <span className="font-semibold text-green-600">+${payout.total_tips.toFixed(2)}</span>
          </div>
        )}

        {payout.bonus_earnings > 0 && (
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <Zap className="w-4 h-4 text-orange-600" />
              Bonuses
            </div>
            <span className="font-semibold text-green-600">+${payout.bonus_earnings.toFixed(2)}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <TrendingDown className="w-4 h-4 text-gray-400" />
            Platform Fee (20%)
          </div>
          <span className="font-semibold text-red-600">-${payout.platform_fee.toFixed(2)}</span>
        </div>

        {payout.total_deductions > 0 && (
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <AlertCircle className="w-4 h-4 text-red-600" />
              Deductions
            </div>
            <span className="font-semibold text-red-600">-${payout.total_deductions.toFixed(2)}</span>
          </div>
        )}
      </div>

      {payout.processed_date && (
        <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500">
          Processed on {format(new Date(payout.processed_date), 'MMM d, yyyy h:mm a')}
          {payout.bank_account_last_four && ` • Account ****${payout.bank_account_last_four}`}
        </div>
      )}
    </Card>
  );
}