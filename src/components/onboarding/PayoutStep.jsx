import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, CreditCard } from "lucide-react";

export default function PayoutStep({ data, onChange, errors }) {
  return (
    <div className="space-y-5">
      <div>
        <Label htmlFor="account_holder" className="flex items-center gap-2 mb-2">
          <Building2 className="w-4 h-4" />
          Account Holder Name *
        </Label>
        <Input
          id="account_holder"
          value={data.account_holder_name || ""}
          onChange={(e) => onChange("account_holder_name", e.target.value)}
          placeholder="John Doe"
          className={errors.account_holder_name ? "border-red-500" : ""}
        />
        {errors.account_holder_name && <p className="text-sm text-red-500 mt-1">{errors.account_holder_name}</p>}
      </div>

      <div>
        <Label htmlFor="bank_name" className="mb-2 block">Bank Name *</Label>
        <Input
          id="bank_name"
          value={data.bank_name || ""}
          onChange={(e) => onChange("bank_name", e.target.value)}
          placeholder="Chase Bank"
          className={errors.bank_name ? "border-red-500" : ""}
        />
        {errors.bank_name && <p className="text-sm text-red-500 mt-1">{errors.bank_name}</p>}
      </div>

      <div>
        <Label htmlFor="account_type" className="flex items-center gap-2 mb-2">
          <CreditCard className="w-4 h-4" />
          Account Type *
        </Label>
        <Select
          value={data.account_type}
          onValueChange={(value) => onChange("account_type", value)}
        >
          <SelectTrigger className={errors.account_type ? "border-red-500" : ""}>
            <SelectValue placeholder="Select account type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="checking">Checking</SelectItem>
            <SelectItem value="savings">Savings</SelectItem>
          </SelectContent>
        </Select>
        {errors.account_type && <p className="text-sm text-red-500 mt-1">{errors.account_type}</p>}
      </div>

      <div>
        <Label htmlFor="routing" className="mb-2 block">Routing Number *</Label>
        <Input
          id="routing"
          value={data.routing_number || ""}
          onChange={(e) => onChange("routing_number", e.target.value.replace(/\D/g, "").slice(0, 9))}
          placeholder="123456789"
          maxLength={9}
          className={errors.routing_number ? "border-red-500" : ""}
        />
        {errors.routing_number && <p className="text-sm text-red-500 mt-1">{errors.routing_number}</p>}
        <p className="text-xs text-gray-500 mt-1">9-digit routing number</p>
      </div>

      <div>
        <Label htmlFor="account" className="mb-2 block">Account Number *</Label>
        <Input
          id="account"
          type="password"
          value={data.account_number || ""}
          onChange={(e) => onChange("account_number", e.target.value)}
          placeholder="••••••••••"
          className={errors.account_number ? "border-red-500" : ""}
        />
        {errors.account_number && <p className="text-sm text-red-500 mt-1">{errors.account_number}</p>}
      </div>

      <div>
        <Label htmlFor="confirm_account" className="mb-2 block">Confirm Account Number *</Label>
        <Input
          id="confirm_account"
          value={data.confirm_account_number || ""}
          onChange={(e) => onChange("confirm_account_number", e.target.value)}
          placeholder="Re-enter account number"
          className={errors.confirm_account_number ? "border-red-500" : ""}
        />
        {errors.confirm_account_number && <p className="text-sm text-red-500 mt-1">{errors.confirm_account_number}</p>}
      </div>

      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
        <p className="text-sm text-green-900">
          <strong>🔒 Secure:</strong> Your banking information is encrypted and will only be used for payouts.
        </p>
      </div>
    </div>
  );
}