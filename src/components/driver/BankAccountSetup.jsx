import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, CreditCard, Save } from "lucide-react";

export default function BankAccountSetup({ isOpen, onClose, currentAccount, onSave, isSaving }) {
  const [formData, setFormData] = useState({
    account_holder: currentAccount?.account_holder || "",
    bank_name: currentAccount?.bank_name || "",
    account_number_last_four: currentAccount?.account_number_last_four || "",
    routing_number: currentAccount?.routing_number || "",
    account_type: currentAccount?.account_type || "checking"
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            Bank Account Setup
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <Label htmlFor="account_holder">Account Holder Name</Label>
            <Input
              id="account_holder"
              value={formData.account_holder}
              onChange={(e) => setFormData({ ...formData, account_holder: e.target.value })}
              placeholder="Full name on account"
              required
            />
          </div>

          <div>
            <Label htmlFor="bank_name">Bank Name</Label>
            <Input
              id="bank_name"
              value={formData.bank_name}
              onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
              placeholder="e.g., Chase, Bank of America"
              required
            />
          </div>

          <div>
            <Label htmlFor="routing_number">Routing Number</Label>
            <Input
              id="routing_number"
              value={formData.routing_number}
              onChange={(e) => setFormData({ ...formData, routing_number: e.target.value })}
              placeholder="9-digit routing number"
              maxLength={9}
              required
            />
          </div>

          <div>
            <Label htmlFor="account_last_four">Account Number (Last 4 Digits)</Label>
            <Input
              id="account_last_four"
              value={formData.account_number_last_four}
              onChange={(e) => setFormData({ ...formData, account_number_last_four: e.target.value })}
              placeholder="Last 4 digits"
              maxLength={4}
              required
            />
            <p className="text-xs text-gray-500 mt-1">For security, we only store the last 4 digits</p>
          </div>

          <div>
            <Label htmlFor="account_type">Account Type</Label>
            <Select 
              value={formData.account_type} 
              onValueChange={(value) => setFormData({ ...formData, account_type: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="checking">Checking</SelectItem>
                <SelectItem value="savings">Savings</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving} className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? "Saving..." : "Save Account"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}