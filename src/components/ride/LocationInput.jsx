import React, { useState, useRef, useEffect } from "react";
import { MapPin, Navigation, X, Loader2, Star, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LocationInput({
  label,
  placeholder,
  value,
  onChange,
  icon = "pickup",
  savedPlaces = [],
}) {
  const [focused, setFocused] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [inputValue, setInputValue] = useState(value || "");
  const [isLoading, setIsLoading] = useState(false);
  const [noResults, setNoResults] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const inputRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    setInputValue(value || "");
  }, [value]);

  const searchLocation = async (query) => {
    if (!query || query.length < 3) {
      setSuggestions([]);
      setNoResults(false);
      return;
    }
    setIsLoading(true);
    setNoResults(false);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&addressdetails=1`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      const results = data.map((item) => ({
        address: item.display_name,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
      }));
      setSuggestions(results);
      setNoResults(results.length === 0);
    } catch {
      setSuggestions([]);
      setNoResults(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    // Clear selection if user is editing again
    if (val !== value) onChange(null);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => searchLocation(val), 400);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && suggestions.length > 0) {
      selectSuggestion(suggestions[0]);
    }
  };

  const selectSuggestion = async (suggestion) => {
    setInputValue(suggestion.address);
    setSuggestions([]);
    setNoResults(false);
    setFocused(false);

    // If coordinates are already precise (not placeholder), use directly
    if (suggestion.lat && suggestion.lng && !suggestion._needsGeocode) {
      onChange(suggestion);
      return;
    }

    // Geocode the address to get real coordinates
    setIsLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(suggestion.address)}&format=json&limit=1`,
        { headers: { "Accept-Language": "en" } }
      );
      const data = await res.json();
      if (data.length > 0) {
        onChange({
          address: suggestion.address,
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
        });
      } else {
        // Fallback: use provided coords even if imprecise
        onChange(suggestion);
      }
    } catch {
      onChange(suggestion);
    } finally {
      setIsLoading(false);
    }
  };

  const clear = () => {
    setInputValue("");
    setSuggestions([]);
    setNoResults(false);
    onChange(null);
    inputRef.current?.focus();
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
            { headers: { "Accept-Language": "en" } }
          );
          const data = await res.json();
          const address = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
          setInputValue(address);
          setSuggestions([]);
          onChange({ address, lat, lng });
        } catch {
          // Fallback: use raw coords
          const address = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
          setInputValue(address);
          onChange({ address, lat, lng });
        } finally {
          setGeoLoading(false);
        }
      },
      () => {
        setGeoLoading(false);
      },
      { timeout: 8000 }
    );
  };

  const dotColor = icon === "pickup" ? "bg-blue-500" : "bg-green-500";
  const ringColor = icon === "pickup" ? "ring-blue-100" : "ring-green-100";
  const isSelected = !!value && inputValue === value;

  return (
    <div className="relative">
      <div
        className={cn(
          "flex items-center gap-3 px-4 py-3 rounded-2xl border-2 transition-all duration-200 bg-white",
          focused
            ? "border-blue-500 shadow-sm"
            : isSelected
            ? "border-green-400 bg-green-50/30"
            : "border-gray-100"
        )}
      >
        {/* Dot indicator */}
        <div className="flex-shrink-0">
          {isSelected ? (
            <div className={cn("w-3 h-3 rounded-full ring-[3px]", dotColor, ringColor)} />
          ) : (
            <div className={cn("w-3 h-3 rounded-full border-2", dotColor.replace("bg-", "border-"), "opacity-40")} />
          )}
        </div>

        {/* Input area */}
        <div className="flex-1 min-w-0">
          {label && (
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
              {label}
            </label>
          )}
          <input
            ref={inputRef}
            type="text"
            className="w-full text-sm font-medium text-gray-800 placeholder-gray-400 outline-none bg-transparent"
            placeholder={placeholder}
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 200)}
          />
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {isLoading && (
            <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
          )}
          {inputValue && !isLoading && (
            <button
              onClick={clear}
              className="text-gray-300 hover:text-gray-500 transition-colors p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {/* Use my location button */}
          <button
            onClick={useCurrentLocation}
            disabled={geoLoading}
            title="Use my current location"
            className="p-1 rounded-lg text-blue-500 hover:bg-blue-50 transition-colors disabled:opacity-50"
          >
            {geoLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Navigation className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Dropdown */}
      {focused && (suggestions.length > 0 || noResults || (savedPlaces.length > 0 && !inputValue)) && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 max-h-72 overflow-y-auto">
          {/* Saved places (when input is empty) */}
          {savedPlaces.length > 0 && !inputValue && (
            <div className="p-2">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-3 py-1.5">
                Saved Places
              </p>
              {savedPlaces.map((place, i) => (
                <button
                  key={i}
                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 rounded-xl transition-colors text-left"
                  onMouseDown={() => selectSuggestion(place)}
                >
                  <Star className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800">{place.name}</p>
                    <p className="text-xs text-gray-400 truncate">{place.address}</p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Search results */}
          {suggestions.map((s, i) => (
            <button
              key={i}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-50 last:border-0"
              onMouseDown={() => selectSuggestion(s)}
            >
              <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-gray-700 line-clamp-2">{s.address}</span>
            </button>
          ))}

          {/* No results */}
          {noResults && (
            <div className="flex items-center gap-3 px-4 py-4 text-sm text-gray-500">
              <AlertCircle className="w-4 h-4 text-gray-400 flex-shrink-0" />
              No locations found. Try a different search term.
            </div>
          )}

          {/* Hint */}
          {suggestions.length > 0 && (
            <div className="px-4 py-2 border-t border-gray-50 bg-gray-50/50">
              <p className="text-[11px] text-gray-400">Tap a result or press Enter to select the first one</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
