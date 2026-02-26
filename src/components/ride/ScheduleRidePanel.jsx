import React, { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, Clock } from "lucide-react";
import { format, addDays, setHours, setMinutes } from "date-fns";

export default function ScheduleRidePanel({ onSchedule, onCancel }) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState("09:00");

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let min of [0, 15, 30, 45]) {
        const h = hour.toString().padStart(2, "0");
        const m = min.toString().padStart(2, "0");
        slots.push(`${h}:${m}`);
      }
    }
    return slots;
  };

  const handleSchedule = () => {
    const [hours, minutes] = selectedTime.split(":").map(Number);
    const scheduledDateTime = setMinutes(setHours(selectedDate, hours), minutes);
    onSchedule(scheduledDateTime);
  };

  return (
    <div className="space-y-4">
      <div>
        <Label className="flex items-center gap-2 mb-2">
          <CalendarIcon className="w-4 h-4" />
          Select Date
        </Label>
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={setSelectedDate}
          disabled={(date) => date < new Date() || date > addDays(new Date(), 30)}
          className="rounded-xl border"
        />
      </div>

      <div>
        <Label className="flex items-center gap-2 mb-2">
          <Clock className="w-4 h-4" />
          Select Time
        </Label>
        <Select value={selectedTime} onValueChange={setSelectedTime}>
          <SelectTrigger className="h-12">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-60">
            {generateTimeSlots().map((time) => (
              <SelectItem key={time} value={time}>
                {time}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-sm text-blue-900">
          <strong>Scheduled for:</strong> {format(selectedDate, "MMM dd, yyyy")} at {selectedTime}
        </p>
      </div>

      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={onCancel}>
          Cancel
        </Button>
        <Button className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={handleSchedule}>
          Confirm Schedule
        </Button>
      </div>
    </div>
  );
}