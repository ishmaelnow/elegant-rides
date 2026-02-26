import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Car } from "lucide-react";

const vehicleTypes = [
  { id: "economy", name: "Economy", desc: "Standard sedans" },
  { id: "comfort", name: "Comfort", desc: "Extra legroom & newer vehicles" },
  { id: "premium", name: "Premium", desc: "Luxury sedans" },
  { id: "xl", name: "XL", desc: "SUVs & minivans for groups" },
];

export default function VehicleDetailsStep({ data, onChange, errors }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="make" className="mb-2 block">Make *</Label>
          <Input
            id="make"
            value={data.vehicle_make || ""}
            onChange={(e) => onChange("vehicle_make", e.target.value)}
            placeholder="Toyota"
            className={errors.vehicle_make ? "border-red-500" : ""}
          />
          {errors.vehicle_make && <p className="text-sm text-red-500 mt-1">{errors.vehicle_make}</p>}
        </div>

        <div>
          <Label htmlFor="model" className="mb-2 block">Model *</Label>
          <Input
            id="model"
            value={data.vehicle_model || ""}
            onChange={(e) => onChange("vehicle_model", e.target.value)}
            placeholder="Camry"
            className={errors.vehicle_model ? "border-red-500" : ""}
          />
          {errors.vehicle_model && <p className="text-sm text-red-500 mt-1">{errors.vehicle_model}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="year" className="mb-2 block">Year *</Label>
          <Input
            id="year"
            type="number"
            value={data.vehicle_year || ""}
            onChange={(e) => onChange("vehicle_year", parseInt(e.target.value))}
            placeholder="2020"
            min="2010"
            max={new Date().getFullYear() + 1}
            className={errors.vehicle_year ? "border-red-500" : ""}
          />
          {errors.vehicle_year && <p className="text-sm text-red-500 mt-1">{errors.vehicle_year}</p>}
        </div>

        <div>
          <Label htmlFor="color" className="mb-2 block">Color *</Label>
          <Input
            id="color"
            value={data.vehicle_color || ""}
            onChange={(e) => onChange("vehicle_color", e.target.value)}
            placeholder="Silver"
            className={errors.vehicle_color ? "border-red-500" : ""}
          />
          {errors.vehicle_color && <p className="text-sm text-red-500 mt-1">{errors.vehicle_color}</p>}
        </div>
      </div>

      <div>
        <Label htmlFor="plate" className="mb-2 block">License Plate *</Label>
        <Input
          id="plate"
          value={data.license_plate || ""}
          onChange={(e) => onChange("license_plate", e.target.value.toUpperCase())}
          placeholder="ABC-1234"
          className={errors.license_plate ? "border-red-500" : ""}
        />
        {errors.license_plate && <p className="text-sm text-red-500 mt-1">{errors.license_plate}</p>}
      </div>

      <div>
        <Label htmlFor="type" className="flex items-center gap-2 mb-2">
          <Car className="w-4 h-4" />
          Vehicle Type *
        </Label>
        <Select
          value={data.vehicle_type}
          onValueChange={(value) => onChange("vehicle_type", value)}
        >
          <SelectTrigger className={errors.vehicle_type ? "border-red-500" : ""}>
            <SelectValue placeholder="Select vehicle type" />
          </SelectTrigger>
          <SelectContent>
            {vehicleTypes.map((type) => (
              <SelectItem key={type.id} value={type.id}>
                <div>
                  <p className="font-medium">{type.name}</p>
                  <p className="text-xs text-gray-500">{type.desc}</p>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.vehicle_type && <p className="text-sm text-red-500 mt-1">{errors.vehicle_type}</p>}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
        <p className="text-sm text-blue-900">
          <strong>Note:</strong> Vehicles must be 2010 or newer and pass a safety inspection to qualify.
        </p>
      </div>
    </div>
  );
}