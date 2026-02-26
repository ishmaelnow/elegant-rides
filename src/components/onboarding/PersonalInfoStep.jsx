import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Mail, Phone, MapPin } from "lucide-react";

export default function PersonalInfoStep({ data, onChange, errors }) {
  return (
    <div className="space-y-5">
      <div>
        <Label htmlFor="name" className="flex items-center gap-2 mb-2">
          <User className="w-4 h-4" />
          Full Name *
        </Label>
        <Input
          id="name"
          value={data.name || ""}
          onChange={(e) => onChange("name", e.target.value)}
          placeholder="John Doe"
          className={errors.name ? "border-red-500" : ""}
        />
        {errors.name && <p className="text-sm text-red-500 mt-1">{errors.name}</p>}
      </div>

      <div>
        <Label htmlFor="email" className="flex items-center gap-2 mb-2">
          <Mail className="w-4 h-4" />
          Email Address *
        </Label>
        <Input
          id="email"
          type="email"
          value={data.email || ""}
          onChange={(e) => onChange("email", e.target.value)}
          placeholder="john@example.com"
          className={errors.email ? "border-red-500" : ""}
        />
        {errors.email && <p className="text-sm text-red-500 mt-1">{errors.email}</p>}
      </div>

      <div>
        <Label htmlFor="phone" className="flex items-center gap-2 mb-2">
          <Phone className="w-4 h-4" />
          Phone Number *
        </Label>
        <Input
          id="phone"
          type="tel"
          value={data.phone || ""}
          onChange={(e) => onChange("phone", e.target.value)}
          placeholder="+1 (555) 123-4567"
          className={errors.phone ? "border-red-500" : ""}
        />
        {errors.phone && <p className="text-sm text-red-500 mt-1">{errors.phone}</p>}
      </div>

      <div>
        <Label htmlFor="address" className="flex items-center gap-2 mb-2">
          <MapPin className="w-4 h-4" />
          Home Address *
        </Label>
        <Input
          id="address"
          value={data.address || ""}
          onChange={(e) => onChange("address", e.target.value)}
          placeholder="123 Main St, City, State 12345"
          className={errors.address ? "border-red-500" : ""}
        />
        {errors.address && <p className="text-sm text-red-500 mt-1">{errors.address}</p>}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
        <p className="text-sm text-blue-900">
          <strong>Why we need this:</strong> This information is required for background checks and account verification.
        </p>
      </div>
    </div>
  );
}