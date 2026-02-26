import React from "react";
import { Card } from "@/components/ui/card";
import { ToggleLeft, Navigation, MessageSquare, DollarSign, Star, Zap } from "lucide-react";

const features = [
  {
    icon: ToggleLeft,
    title: "Go Online/Offline",
    desc: "Toggle your availability to start receiving ride requests",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: Navigation,
    title: "Accept Rides",
    desc: "View ride details and accept requests that match your preferences",
    color: "bg-green-100 text-green-600",
  },
  {
    icon: Navigation,
    title: "Navigate",
    desc: "Use integrated navigation to pickup and dropoff locations",
    color: "bg-purple-100 text-purple-600",
  },
  {
    icon: MessageSquare,
    title: "Chat with Riders",
    desc: "Communicate with riders about pickup details or special requests",
    color: "bg-orange-100 text-orange-600",
  },
  {
    icon: DollarSign,
    title: "Track Earnings",
    desc: "View detailed earnings breakdown including tips and surge bonuses",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    icon: Star,
    title: "Build Your Rating",
    desc: "Provide excellent service to maintain high ratings and get more rides",
    color: "bg-yellow-100 text-yellow-600",
  },
];

export default function TutorialStep() {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center">
          <Zap className="w-8 h-8 text-white" />
        </div>
        <p className="text-gray-600">
          Here's what you need to know to start earning with RideFlow
        </p>
      </div>

      <div className="grid gap-4">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <Card key={index} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.desc}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-5 mt-6">
        <h4 className="font-semibold text-gray-900 mb-2">💡 Pro Tips</h4>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-blue-600 font-bold">•</span>
            <span>Drive during peak hours (7-9am, 5-7pm) for surge pricing bonuses</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 font-bold">•</span>
            <span>Keep your vehicle clean and offer amenities like phone chargers</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 font-bold">•</span>
            <span>Communicate clearly and arrive on time to maintain high ratings</span>
          </li>
        </ul>
      </div>
    </div>
  );
}