"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminHeader } from "@/components/admin/admin-header";
import { BookingForm } from '@/components/booking/booking-form';
import Link from "next/link";

export default function AdminBookingPage() {
  return (
    <AdminLayout>
      <AdminHeader 
        title="New Booking" 
        description="Create appointments for clients using the offline-capable booking system"
      >
        <div className="flex space-x-3">
          <Link
            href="/admin/bookings"
            className="bg-white text-gray-700 px-4 py-2 rounded-lg border hover:bg-gray-50 transition-colors"
          >
            View Appointments
          </Link>
          <Link
            href="/admin/clients"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Manage Clients
          </Link>
        </div>
      </AdminHeader>

      <div className="space-y-6">
        <BookingForm />
      </div>
    </AdminLayout>
  );
}