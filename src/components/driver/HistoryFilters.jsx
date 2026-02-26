import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";

export default function HistoryFilters({ filters, onFilterChange }) {
  const [dateRange, setDateRange] = useState({ from: filters.dateFrom, to: filters.dateTo });

  const handleDateSelect = (range) => {
    setDateRange(range);
    onFilterChange({ ...filters, dateFrom: range?.from, dateTo: range?.to });
  };

  const clearDateFilter = () => {
    setDateRange({ from: null, to: null });
    onFilterChange({ ...filters, dateFrom: null, dateTo: null });
  };

  return (
    <div className="flex flex-wrap gap-3 mb-6">
      {/* Status Filter */}
      <Select
        value={filters.status}
        onValueChange={(value) => onFilterChange({ ...filters, status: value })}
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="All Rides" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Rides</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="cancelled">Cancelled</SelectItem>
        </SelectContent>
      </Select>

      {/* Date Range Filter */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="justify-start text-left font-normal">
            <CalendarIcon className="mr-2 h-4 w-4" />
            {dateRange?.from ? (
              dateRange.to ? (
                <>
                  {format(dateRange.from, "MMM dd")} - {format(dateRange.to, "MMM dd")}
                </>
              ) : (
                format(dateRange.from, "MMM dd, yyyy")
              )
            ) : (
              <span>Pick a date range</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            selected={dateRange}
            onSelect={handleDateSelect}
            numberOfMonths={2}
            initialFocus
          />
          {(dateRange?.from || dateRange?.to) && (
            <div className="p-3 border-t">
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={clearDateFilter}
              >
                <X className="w-4 h-4 mr-2" />
                Clear dates
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>

      {/* Sort By */}
      <Select
        value={filters.sortBy}
        onValueChange={(value) => onFilterChange({ ...filters, sortBy: value })}
      >
        <SelectTrigger className="w-44">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="-created_date">Newest First</SelectItem>
          <SelectItem value="created_date">Oldest First</SelectItem>
          <SelectItem value="-final_fare">Highest Fare</SelectItem>
          <SelectItem value="final_fare">Lowest Fare</SelectItem>
          <SelectItem value="-distance_km">Longest Distance</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}