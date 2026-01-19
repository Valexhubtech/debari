"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { gql } from "@apollo/client";
import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminHeader } from "@/components/admin/admin-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// GraphQL Queries
const GET_APPOINTMENTS = gql`
  query GetAppointments {
    appointments {
      id
      bookingNumber
      appointmentDate
      status
      paymentStatus
      paymentAmount
      clientNotes
      staffNotes
      client {
        id
        firstName
        lastName
        email
        phone
      }
      staff {
        id
        name
        title
      }
      service {
        id
        name
        price
        duration
      }
      createdAt
      updatedAt
    }
  }
`;

const UPDATE_APPOINTMENT = gql`
  mutation UpdateAppointment($id: ID!, $input: UpdateAppointmentInput!) {
    updateAppointment(id: $id, input: $input) {
      id
      status
      paymentStatus
      staffNotes
      updatedAt
    }
  }
`;

const CANCEL_APPOINTMENT = gql`
  mutation CancelAppointment($id: ID!, $reason: String) {
    cancelAppointment(id: $id, reason: $reason) {
      id
      status
      staffNotes
      updatedAt
    }
  }
`;

export default function AdminBookings() {
  // GraphQL hooks
  const { data, loading, error, refetch } = useQuery(GET_APPOINTMENTS);
  const [updateAppointment] = useMutation(UPDATE_APPOINTMENT);
  const [cancelAppointment] = useMutation(CANCEL_APPOINTMENT);

  const [showModal, setShowModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Get appointments from GraphQL data
  const appointments = data?.appointments || [];
  
  // Debug: log the data we're getting
  console.log('GraphQL data:', data);
  console.log('Appointments:', appointments);
  console.log('Filter status:', filterStatus);

  const handleView = (appointment: any) => {
    setSelectedAppointment(appointment);
    setShowModal(true);
  };

  const handleStatusChange = async (appointmentId: string, newStatus: string) => {
    try {
      await updateAppointment({
        variables: {
          id: appointmentId,
          input: { status: newStatus }
        }
      });
      refetch(); // Refresh the data
    } catch (error) {
      console.error('Error updating appointment status:', error);
      alert('Error updating appointment status');
    }
  };

  const handleCancel = async (appointmentId: string) => {
    const reason = prompt("Please enter a cancellation reason (optional):");
    if (reason !== null) { // User didn't cancel the prompt
      try {
        await cancelAppointment({
          variables: {
            id: appointmentId,
            reason: reason || 'Cancelled by admin'
          }
        });
        refetch(); // Refresh the data
      } catch (error) {
        console.error('Error cancelling appointment:', error);
        alert('Error cancelling appointment');
      }
    }
  };

  const filteredAppointments = filterStatus === "all" 
    ? appointments 
    : appointments.filter((appointment: any) => appointment.status.toLowerCase() === filterStatus.toLowerCase());

  if (loading) return <AdminLayout><div className="p-6">Loading appointments...</div></AdminLayout>;
  if (error) return <AdminLayout><div className="p-6">Error loading appointments: {error.message}</div></AdminLayout>;

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "confirmed": return "bg-green-100 text-green-800";
      case "completed": return "bg-blue-100 text-blue-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <AdminLayout>
      <AdminHeader 
        title={`Manage Bookings (${appointments.length} total)`}
        description="View, filter, and manage all spa bookings and appointments."
      >
        <div className="flex space-x-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button
            onClick={() => refetch()}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors flex items-center"
          >
            🔄 Refresh
          </button>
          <Link
            href="/admin/booking"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
          >
            + New Booking
          </Link>
        </div>
      </AdminHeader>
      
      <div className="p-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredAppointments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                        No appointments found. <Link href="/admin/booking" className="text-blue-600 hover:text-blue-800">Create your first booking</Link>
                      </td>
                    </tr>
                  ) : (
                    filteredAppointments.map((appointment: any) => (
                      <tr key={appointment.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {appointment.client?.firstName} {appointment.client?.lastName}
                          </div>
                          <div className="text-sm text-gray-500">{appointment.client?.email}</div>
                          <div className="text-xs text-gray-400">#{appointment.bookingNumber}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{appointment.service?.name}</div>
                          <div className="text-sm text-gray-500">${appointment.service?.price} • {appointment.service?.duration}min</div>
                          <div className="text-xs text-gray-400">with {appointment.staff?.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {new Date(appointment.appointmentDate).toLocaleDateString()}
                          </div>
                          <div className="text-sm text-gray-500">
                            {new Date(appointment.appointmentDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <select
                            value={appointment.status}
                            onChange={(e) => handleStatusChange(appointment.id, e.target.value)}
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border-none ${getStatusColor(appointment.status)}`}
                          >
                            <option value="PENDING">Pending</option>
                            <option value="CONFIRMED">Confirmed</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="CANCELLED">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                          <button 
                            onClick={() => handleView(appointment)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            View
                          </button>
                          <button 
                            onClick={() => handleCancel(appointment.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Cancel
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && selectedAppointment && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Appointment Details</h3>
                <button 
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Booking Number</label>
                    <p className="text-sm text-gray-900">#{selectedAppointment.bookingNumber}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedAppointment.status)}`}>
                      {selectedAppointment.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Client Name</label>
                    <p className="text-sm text-gray-900">
                      {selectedAppointment.client?.firstName} {selectedAppointment.client?.lastName}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <p className="text-sm text-gray-900">{selectedAppointment.client?.email}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                    <p className="text-sm text-gray-900">{selectedAppointment.client?.phone}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Staff Member</label>
                    <p className="text-sm text-gray-900">{selectedAppointment.staff?.name}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Service</label>
                    <p className="text-sm text-gray-900">{selectedAppointment.service?.name}</p>
                    <p className="text-xs text-gray-500">${selectedAppointment.service?.price} • {selectedAppointment.service?.duration} min</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Date</label>
                    <p className="text-sm text-gray-900">
                      {new Date(selectedAppointment.appointmentDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Time</label>
                    <p className="text-sm text-gray-900">
                      {new Date(selectedAppointment.appointmentDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </p>
                  </div>
                </div>
                
                {selectedAppointment.clientNotes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Client Notes</label>
                    <p className="text-sm text-gray-900">{selectedAppointment.clientNotes}</p>
                  </div>
                )}
                
                {selectedAppointment.staffNotes && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Staff Notes</label>
                    <p className="text-sm text-gray-900">{selectedAppointment.staffNotes}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Payment Status</label>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      selectedAppointment.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {selectedAppointment.paymentStatus}
                    </span>
                  </div>
                  {selectedAppointment.paymentAmount && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Payment Amount</label>
                      <p className="text-sm text-gray-900">${selectedAppointment.paymentAmount}</p>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex justify-end mt-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}