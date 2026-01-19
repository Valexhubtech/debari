"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminHeader } from "@/components/admin/admin-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TableSkeleton } from "@/components/skeletons/table-skeleton";
import { dataService } from "@/lib/data-service";

interface Appointment {
  id: string;
  booking_number: string;
  client_id: string;
  staff_id: string;
  service_id: string;
  appointment_date: string;
  end_date_time?: string;
  status: "PENDING" | "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  payment_status: "UNPAID" | "PAID" | "PARTIAL" | "REFUNDED";
  payment_amount?: number;
  client_notes?: string;
  staff_notes?: string;
  treatment_notes?: string;
  room?: string;
  created_at: string;
  updated_at: string;
  // Related data
  client?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  staff?: {
    id: string;
    name: string;
    title: string;
  };
  service?: {
    id: string;
    name: string;
    price: number;
    duration: number;
  };
}

export default function AdminBookings() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState({ isOnline: true, source: 'server' });

  const [showModal, setShowModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [filter, setFilter] = useState<'all' | 'today' | 'pending' | 'confirmed'>('all');
  
  // Add booking form states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [clients, setClients] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    clientId: '',
    staffId: '',
    serviceId: '',
    appointmentDate: '',
    appointmentTime: '',
    clientNotes: '',
    room: ''
  });

  // Fetch data using hybrid data service (online/offline aware)
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch appointments, clients, staff, and services in parallel
        const [appointmentsData, clientsData, staffData, servicesData] = await Promise.all([
          dataService.getAllAppointments(),
          dataService.getAllClients(),
          dataService.getAllStaff(),
          dataService.getAllServices()
        ]);
        
        // Transform appointments data to match frontend expectations
        const transformedAppointments = appointmentsData.map((appointment: any) => ({
          id: appointment.id,
          booking_number: appointment.booking_number,
          client_id: appointment.client_id,
          staff_id: appointment.staff_id,
          service_id: appointment.service_id,
          appointment_date: appointment.appointment_date,
          end_date_time: appointment.end_date_time,
          status: appointment.status,
          payment_status: appointment.payment_status,
          payment_amount: appointment.payment_amount,
          client_notes: appointment.client_notes,
          staff_notes: appointment.staff_notes,
          treatment_notes: appointment.treatment_notes,
          room: appointment.room,
          created_at: appointment.created_at,
          updated_at: appointment.updated_at,
          client: appointment.client,
          staff: appointment.staff,
          service: appointment.service
        }));
        
        setAppointments(transformedAppointments);
        setClients(clientsData);
        setStaff(staffData);
        setServices(servicesData);
        
        // Debug logging
        console.log('📊 Booking page data loaded:');
        console.log('Clients:', clientsData.length, clientsData);
        console.log('Staff:', staffData.length, staffData);
        console.log('Services:', servicesData.length, servicesData);
        
        // Update connection status
        const status = dataService.getConnectionStatus();
        setConnectionStatus(status);
        console.log(`Loaded appointments from ${status.source} (${status.isOnline ? 'online' : 'offline'})`);
      } catch (error) {
        console.error("Error fetching appointments data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleView = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setShowModal(true);
  };

  const handleCreateBooking = () => {
    setFormData({
      clientId: '',
      staffId: '',
      serviceId: '',
      appointmentDate: '',
      appointmentTime: '',
      clientNotes: '',
      room: ''
    });
    setShowCreateModal(true);
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Combine date and time
      const appointmentDateTime = new Date(`${formData.appointmentDate}T${formData.appointmentTime}`);
      
      const bookingData = {
        clientId: formData.clientId,
        staffId: formData.staffId,
        serviceId: formData.serviceId,
        appointmentDate: appointmentDateTime.toISOString(),
        clientNotes: formData.clientNotes,
        room: formData.room
      };

      const result = await dataService.createAppointment(bookingData);
      if (!result.success) {
        throw new Error(result.error || 'Failed to create booking');
      }

      // Refresh appointments data
      const appointmentsData = await dataService.getAllAppointments();
      const transformedAppointments = appointmentsData.map((appointment: any) => ({
        id: appointment.id,
        booking_number: appointment.booking_number,
        client_id: appointment.client_id,
        staff_id: appointment.staff_id,
        service_id: appointment.service_id,
        appointment_date: appointment.appointment_date,
        end_date_time: appointment.end_date_time,
        status: appointment.status,
        payment_status: appointment.payment_status,
        payment_amount: appointment.payment_amount,
        client_notes: appointment.client_notes,
        staff_notes: appointment.staff_notes,
        treatment_notes: appointment.treatment_notes,
        room: appointment.room,
        created_at: appointment.created_at,
        updated_at: appointment.updated_at,
        client: appointment.client,
        staff: appointment.staff,
        service: appointment.service
      }));
      setAppointments(transformedAppointments);
      
      setShowCreateModal(false);
      console.log('✅ Booking created successfully');
    } catch (error) {
      console.error('Error creating booking:', error);
      alert('Error creating booking. Please try again.');
    }
  };

  const handleStatusUpdate = async (appointmentId: string, newStatus: Appointment['status']) => {
    try {
      // Status update functionality to be implemented
      console.log("Update appointment status:", appointmentId, newStatus);
      alert("Appointment status update functionality to be implemented");
      
      // For now, just update local state
      setAppointments(prev => 
        prev.map(apt => 
          apt.id === appointmentId 
            ? { ...apt, status: newStatus }
            : apt
        )
      );
    } catch (error) {
      console.error('Error updating appointment status:', error);
      alert('Error updating appointment status. Please try again.');
    }
  };

  const getStatusColor = (status: Appointment['status']) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
      case 'IN_PROGRESS': return 'bg-purple-100 text-purple-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: Appointment['payment_status']) => {
    switch (status) {
      case 'PAID': return 'bg-green-100 text-green-800';
      case 'PARTIAL': return 'bg-yellow-100 text-yellow-800';
      case 'UNPAID': return 'bg-red-100 text-red-800';
      case 'REFUNDED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredAppointments = appointments.filter(appointment => {
    switch (filter) {
      case 'today': {
        const today = new Date().toISOString().split('T')[0];
        return appointment.appointment_date.startsWith(today);
      }
      case 'pending':
        return appointment.status === 'PENDING';
      case 'confirmed':
        return appointment.status === 'CONFIRMED';
      default:
        return true;
    }
  });

  if (loading) {
    return (
      <AdminLayout>
        <div className="bg-white border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <Skeleton className="h-8 w-48 mb-2" />
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-64" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex space-x-2">
                  {[1,2,3,4].map(i => (
                    <Skeleton key={i} className="h-8 w-16" />
                  ))}
                </div>
                <Skeleton className="h-10 w-28" />
              </div>
            </div>
          </div>
        </div>
        <div className="p-6">
          <TableSkeleton rows={10} columns={8} />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <AdminHeader 
        title="Manage Bookings" 
        description={
          <div className="flex items-center gap-2">
            <span>View and manage client appointments and bookings.</span>
            <Badge 
              variant={connectionStatus.isOnline ? "default" : "secondary"}
              className={connectionStatus.isOnline ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}
            >
              {connectionStatus.isOnline ? "🟢 Online" : "🔴 Offline"} - {connectionStatus.source}
            </Badge>
          </div>
        }
        action={{
          label: "New Booking",
          onClick: handleCreateBooking
        }}
      >
        <div className="flex space-x-2">
          {['all', 'today', 'pending', 'confirmed'].map((filterOption) => (
            <Button
              key={filterOption}
              variant={filter === filterOption ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(filterOption as typeof filter)}
            >
              {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
            </Button>
          ))}
        </div>
      </AdminHeader>
      
      <div className="p-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking #</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Staff</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredAppointments.map((appointment) => (
                    <tr key={appointment.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{appointment.booking_number}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {appointment.client ? `${appointment.client.firstName} ${appointment.client.lastName}` : 'Unknown Client'}
                        </div>
                        <div className="text-sm text-gray-500">{appointment.client?.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{appointment.service?.name || 'Unknown Service'}</div>
                        <div className="text-sm text-gray-500">{appointment.service?.duration || 0} mins</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{appointment.staff?.name || 'Unknown Staff'}</div>
                        <div className="text-sm text-gray-500">{appointment.staff?.title}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {new Date(appointment.appointment_date).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(appointment.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge className={getStatusColor(appointment.status)}>
                          {appointment.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge className={getPaymentStatusColor(appointment.payment_status)}>
                          {appointment.payment_status}
                        </Badge>
                        {appointment.payment_amount && (
                          <div className="text-sm text-gray-500 mt-1">
                            ${appointment.payment_amount}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button 
                          onClick={() => handleView(appointment)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          View
                        </button>
                        {appointment.status === 'PENDING' && (
                          <button 
                            onClick={() => handleStatusUpdate(appointment.id, 'CONFIRMED')}
                            className="text-green-600 hover:text-green-900"
                          >
                            Confirm
                          </button>
                        )}
                        {appointment.status === 'CONFIRMED' && (
                          <button 
                            onClick={() => handleStatusUpdate(appointment.id, 'IN_PROGRESS')}
                            className="text-purple-600 hover:text-purple-900"
                          >
                            Start
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredAppointments.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500">No appointments found for the selected filter.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Appointment Details Modal */}
      {showModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold">Appointment Details</h2>
              <button 
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-gray-700">Booking Number</h3>
                  <p className="text-gray-900">{selectedAppointment.booking_number}</p>
                </div>
                <div>
                  <h3 className="font-medium text-gray-700">Status</h3>
                  <Badge className={getStatusColor(selectedAppointment.status)}>
                    {selectedAppointment.status}
                  </Badge>
                </div>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-700">Client</h3>
                <p className="text-gray-900">
                  {selectedAppointment.client ? 
                    `${selectedAppointment.client.firstName} ${selectedAppointment.client.lastName}` : 
                    'Unknown Client'
                  }
                </p>
                <p className="text-gray-600">{selectedAppointment.client?.email}</p>
                <p className="text-gray-600">{selectedAppointment.client?.phone}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-gray-700">Service</h3>
                  <p className="text-gray-900">{selectedAppointment.service?.name || 'Unknown Service'}</p>
                  <p className="text-gray-600">{selectedAppointment.service?.duration || 0} minutes</p>
                </div>
                <div>
                  <h3 className="font-medium text-gray-700">Staff</h3>
                  <p className="text-gray-900">{selectedAppointment.staff?.name || 'Unknown Staff'}</p>
                  <p className="text-gray-600">{selectedAppointment.staff?.title}</p>
                </div>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-700">Date & Time</h3>
                <p className="text-gray-900">
                  {new Date(selectedAppointment.appointment_date).toLocaleString()}
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-gray-700">Payment Status</h3>
                  <Badge className={getPaymentStatusColor(selectedAppointment.payment_status)}>
                    {selectedAppointment.payment_status}
                  </Badge>
                </div>
                <div>
                  <h3 className="font-medium text-gray-700">Amount</h3>
                  <p className="text-gray-900">
                    ${selectedAppointment.payment_amount || 0}
                  </p>
                </div>
              </div>
              
              {selectedAppointment.client_notes && (
                <div>
                  <h3 className="font-medium text-gray-700">Client Notes</h3>
                  <p className="text-gray-900">{selectedAppointment.client_notes}</p>
                </div>
              )}
              
              {selectedAppointment.staff_notes && (
                <div>
                  <h3 className="font-medium text-gray-700">Staff Notes</h3>
                  <p className="text-gray-900">{selectedAppointment.staff_notes}</p>
                </div>
              )}
              
              {selectedAppointment.treatment_notes && (
                <div>
                  <h3 className="font-medium text-gray-700">Treatment Notes</h3>
                  <p className="text-gray-900">{selectedAppointment.treatment_notes}</p>
                </div>
              )}
            </div>
            
            <div className="flex justify-end mt-6">
              <Button onClick={() => setShowModal(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Create Booking Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Create New Booking</h2>
            
            <form onSubmit={handleSubmitBooking} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Client *</label>
                <select
                  value={formData.clientId}
                  onChange={(e) => setFormData({...formData, clientId: e.target.value})}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a client</option>
                  {clients.length === 0 && (
                    <option value="" disabled>No clients available - add clients first</option>
                  )}
                  {clients.map(client => (
                    <option key={client._id || client.id} value={client._id || client.id}>
                      {client.firstName} {client.lastName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Service *</label>
                <select
                  value={formData.serviceId}
                  onChange={(e) => setFormData({...formData, serviceId: e.target.value})}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a service</option>
                  {services.length === 0 && (
                    <option value="" disabled>No services available - add services first</option>
                  )}
                  {services.map(service => (
                    <option key={service.id || service._id} value={service.id || service._id}>
                      {service.name} - {service.duration || 60}min - ${service.price || 0}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Staff *</label>
                <select
                  value={formData.staffId}
                  onChange={(e) => setFormData({...formData, staffId: e.target.value})}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select staff member</option>
                  {staff.length === 0 && (
                    <option value="" disabled>No staff available - add staff first</option>
                  )}
                  {staff.map(member => (
                    <option key={member.id} value={member.id}>
                      {member.name} - {member.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date *</label>
                  <input
                    type="date"
                    value={formData.appointmentDate}
                    onChange={(e) => setFormData({...formData, appointmentDate: e.target.value})}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Time *</label>
                  <input
                    type="time"
                    value={formData.appointmentTime}
                    onChange={(e) => setFormData({...formData, appointmentTime: e.target.value})}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Room</label>
                <select
                  value={formData.room}
                  onChange={(e) => setFormData({...formData, room: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a room</option>
                  <option value="VIP Room">VIP Room</option>
                  <option value="Hot Room">Hot Room</option>
                  <option value="1/2 Room">1/2 Room</option>
                  <option value="2/2 Room">2/2 Room</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Client Notes</label>
                <textarea
                  value={formData.clientNotes}
                  onChange={(e) => setFormData({...formData, clientNotes: e.target.value})}
                  placeholder="Any special requests or notes from the client"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button type="submit">
                  Create Booking
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}