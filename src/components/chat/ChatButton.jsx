import React from "react";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Chat messaging is a Phase 4 feature. Button is functional but panel will show "coming soon".
export default function ChatButton({ rideId, onClick, className }) {
  return (
    <Button onClick={onClick} variant="outline" className={cn("relative", className)}>
      <MessageSquare className="w-4 h-4 mr-2" />
      Chat
    </Button>
  );
}
