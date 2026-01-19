"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminHeader } from "@/components/admin/admin-header";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboard() {
  const [stats] = useState({
    totalBookings: 45,
    todayBookings: 8,
    totalServices: 18,
    totalClients: 156,
    totalStaff: 12,
    revenue: 15420
  });

  const recentBookings = [
    { id: 1, client: "Sarah Johnson", service: "Swedish Massage", date: "2024-01-15", time: "10:00", status: "confirmed" },
    { id: 2, client: "Mike Chen", service: "Deep Tissue Massage", date: "2024-01-15", time: "11:30", status: "pending" },
    { id: 3, client: "Emma Williams", service: "European Facial", date: "2024-01-15", time: "14:00", status: "confirmed" },
    { id: 4, client: "David Brown", service: "Hot Stone Massage", date: "2024-01-16", time: "09:00", status: "confirmed" },
  ];

  return (
    <AdminLayout>
      <AdminHeader 
        title="Dashboard" 
        description="Welcome back! Here's what's happening at your spa today." 
      />
      
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-sm">📅</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Today's Bookings</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.todayBookings}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-sm">📋</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Bookings</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.totalBookings}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-sm">👥</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Clients</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.totalClients}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                    <span className="text-white text-sm">💰</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Monthly Revenue</dt>
                    <dd className="text-lg font-medium text-gray-900">${stats.revenue.toLocaleString()}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-4">
                <Link 
                  href="/admin/services"
                  className="bg-blue-50 border border-blue-200 rounded-lg p-4 hover:bg-blue-100 transition-colors"
                >
                  <div className="text-center">
                    <div className="text-2xl mb-2">⚙️</div>
                    <div className="text-sm font-medium text-blue-900">Manage Services</div>
                  </div>
                </Link>
                <Link 
                  href="/admin/booking"
                  className="bg-green-50 border border-green-200 rounded-lg p-4 hover:bg-green-100 transition-colors"
                >
                  <div className="text-center">
                    <div className="text-2xl mb-2">📅</div>
                    <div className="text-sm font-medium text-green-900">New Booking</div>
                    <div className="text-xs text-green-700 mt-1">Offline-capable</div>
                  </div>
                </Link>
                <Link 
                  href="/admin/staff"
                  className="bg-purple-50 border border-purple-200 rounded-lg p-4 hover:bg-purple-100 transition-colors"
                >
                  <div className="text-center">
                    <div className="text-2xl mb-2">👨‍💼</div>
                    <div className="text-sm font-medium text-purple-900">Manage Staff</div>
                  </div>
                </Link>
                <Link 
                  href="/admin/clients"
                  className="bg-orange-50 border border-orange-200 rounded-lg p-4 hover:bg-orange-100 transition-colors"
                >
                  <div className="text-center">
                    <div className="text-2xl mb-2">👥</div>
                    <div className="text-sm font-medium text-orange-900">Manage Clients</div>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Recent Bookings</h3>
              <div className="flow-root">
                <ul className="-my-5 divide-y divide-gray-200">
                  {recentBookings.map((booking) => (
                    <li key={booking.id} className="py-4">
                      <div className="flex items-center space-x-4">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {booking.client}
                          </p>
                          <p className="text-sm text-gray-500">
                            {booking.service} • {booking.date} at {booking.time}
                          </p>
                        </div>
                        <div className="inline-flex items-center">
                          <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                            {booking.status}
                          </Badge>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6">
                <Link 
                  href="/admin/bookings"
                  className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  View all bookings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}