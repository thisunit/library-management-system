"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Heart,
  Building,
  MapPin,
  Calendar,
  Clock,
} from "lucide-react";

export default function BidWaveDashboard() {
  // Mock Data
  const auctions = [
    {
      id: 1,
      item: "Excavator Model X",
      location: "Colombo",
      startDate: "2025-09-25",
      endDate: "2025-09-30",
      currentBid: "LKR 2,500,000",
      status: "active",
    },
    {
      id: 2,
      item: "Tractor Model Y",
      location: "Kandy",
      startDate: "2025-09-26",
      endDate: "2025-10-01",
      currentBid: "LKR 1,200,000",
      status: "active",
    },
    {
      id: 3,
      item: "Irrigation Pump Set",
      location: "Galle",
      startDate: "2025-09-27",
      endDate: "2025-10-02",
      currentBid: "LKR 450,000",
      status: "closed",
    },
  ];

  const services = [
    {
      name: "Construction Equipment",
      count: 5,
      description: "Bid on heavy machinery",
      icon: Building,
    },
    {
      name: "Agriculture Tools",
      count: 3,
      description: "Farm tools auctions",
      icon: BookOpen,
    },
    {
      name: "Vehicles",
      count: 4,
      description: "Tractors, trucks, and more",
      icon: Heart,
    },
  ];

  const statusColors: Record<string, string> = {
    active: "bg-green-100 text-green-800",
    closed: "bg-red-100 text-red-800",
  };

  return (
    <div className="space-y-6 p-6">
      {/* Quick Stats */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Card className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-2">Active Auctions</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {auctions.filter((a) => a.status === "active").length} ongoing
              auctions
            </p>
          </CardContent>
        </Card>

        <Card className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-2">Total Bids Placed</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              17 bids placed by you
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Available Services */}
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-xl font-semibold">Available Categories</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <Card
                key={service.name}
                className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer"
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="p-2 bg-gray-100/70 dark:bg-gray-800/30 rounded-lg">
                      <Icon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    </div>
                    <div>
                      <h3 className="font-medium text-sm">{service.name}</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {service.count} auctions
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {service.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </motion.div>

      {/* Auctions List */}
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="text-xl font-semibold">My Auctions</h2>
        <div className="space-y-4">
          {auctions.map((auction, index) => (
            <Card
              key={auction.id}
              className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border-0 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-lg mb-1">
                      {auction.item}
                    </h3>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
                      <MapPin className="h-4 w-4 mr-1" /> {auction.location}
                    </div>
                    <div className="flex items-center space-x-4 text-sm">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1 text-gray-400" />{" "}
                        {auction.startDate} - {auction.endDate}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1 text-gray-400" /> Current
                        Bid: {auction.currentBid}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <Badge className={statusColors[auction.status]}>
                      {auction.status.charAt(0).toUpperCase() +
                        auction.status.slice(1)}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
