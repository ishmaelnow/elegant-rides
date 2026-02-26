import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Thermometer, Music, MessageCircle } from "lucide-react";

export default function RidePreferencesPanel({ defaultPreferences, onSave, onCancel }) {
  const [preferences, setPreferences] = useState(defaultPreferences || {
    temperature: "moderate",
    music: true,
    conversation: "no_preference"
  });

  return (
    <div className="space-y-5">
      <div>
        <Label className="flex items-center gap-2 mb-2">
          <Thermometer className="w-4 h-4" />
          Cabin Temperature
        </Label>
        <Select
          value={preferences.temperature}
          onValueChange={(value) => setPreferences({ ...preferences, temperature: value })}
        >
          <SelectTrigger className="h-12">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="cool">❄️ Cool</SelectItem>
            <SelectItem value="moderate">🌤️ Moderate</SelectItem>
            <SelectItem value="warm">☀️ Warm</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2">
          <Music className="w-4 h-4" />
          Background Music
        </Label>
        <Switch
          checked={preferences.music}
          onCheckedChange={(checked) => setPreferences({ ...preferences, music: checked })}
        />
      </div>

      <div>
        <Label className="flex items-center gap-2 mb-2">
          <MessageCircle className="w-4 h-4" />
          Conversation Preference
        </Label>
        <Select
          value={preferences.conversation}
          onValueChange={(value) => setPreferences({ ...preferences, conversation: value })}
        >
          <SelectTrigger className="h-12">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="quiet">🤫 Quiet ride please</SelectItem>
            <SelectItem value="friendly">💬 Happy to chat</SelectItem>
            <SelectItem value="no_preference">😊 No preference</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
        <p className="text-xs text-gray-600">
          These preferences will be shared with your driver to ensure a comfortable ride.
        </p>
      </div>

      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={onCancel}>
          Cancel
        </Button>
        <Button className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={() => onSave(preferences)}>
          Save Preferences
        </Button>
      </div>
    </div>
  );
}