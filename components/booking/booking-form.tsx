"use client";

import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { gql } from '@apollo/client';
// Removed seeding functionality - data now comes directly from Sanity and IndexedDB

// GraphQL Queries and Mutations
const GET_SERVICES = gql`
  query GetServices {
    services {
      id
      name
      description
      price
      duration
    }
  }
`;

const GET_STAFF = gql`
  query GetStaff {
    staff {
      id
      name
      title
    }
  }
`;

const GET_CLIENTS = gql`
  query GetClients {
    clients {
      id
      firstName
      lastName
    }
  }
`;

const CREATE_APPOINTMENT = gql`
  mutation CreateAppointment($input: CreateAppointmentInput!) {
    createAppointment(input: $input) {
      id
      bookingNumber
      appointmentDate
      status
      client {
        firstName
        lastName
      }
      staff {
        name
      }
      service {
        name
        price
      }
    }
  }
`;

const CREATE_CLIENT = gql`
  mutation CreateClient($input: CreateClientInput!) {
    createClient(input: $input) {
      id
      firstName
      lastName
      email
      phone
    }
  }
`;

export function BookingForm() {
  const [selectedService, setSelectedService] = useState('');
  const [selectedStaff, setSelectedStaff] = useState('');
  const [selectedClient, setSelectedClient] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [showNewClientForm, setShowNewClientForm] = useState(false);

  // New client form state
  const [newClient, setNewClient] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
  });

  // GraphQL queries
  const { data: servicesData, loading: servicesLoading } = useQuery(GET_SERVICES);
  const { data: staffData, loading: staffLoading } = useQuery(GET_STAFF);
  const { data: clientsData, loading: clientsLoading, refetch: refetchClients } = useQuery(GET_CLIENTS);

  // GraphQL mutations
  const [createAppointment, { loading: creatingAppointment }] = useMutation(CREATE_APPOINTMENT);
  const [createClient, { loading: creatingClient }] = useMutation(CREATE_CLIENT);

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const result = await createClient({
        variables: {
          input: newClient
        }
      });

      if (result.data?.createClient) {
        setSelectedClient(result.data.createClient.id);
        setNewClient({ firstName: '', lastName: '', email: '', phone: '' });
        setShowNewClientForm(false);
        refetchClients(); // Refresh clients list
      }
    } catch (error) {
      console.error('Error creating client:', error);
      alert('Error creating client. Check console for details.');
    }
  };

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedService || !selectedStaff || !selectedClient || !appointmentDate || !appointmentTime) {
      alert('Please fill in all required fields');
      return;
    }

    const appointmentDateTime = `${appointmentDate}T${appointmentTime}:00.000Z`;

    try {
      const result = await createAppointment({
        variables: {
          input: {
            clientId: selectedClient,
            staffId: selectedStaff,
            serviceId: selectedService,
            appointmentDate: appointmentDateTime,
            status: 'PENDING',
            paymentStatus: 'UNPAID'
          }
        }
      });

      if (result.data?.createAppointment) {
        alert(`Appointment created successfully! Booking Number: ${result.data.createAppointment.bookingNumber}`);
        
        // Reset form
        setSelectedService('');
        setSelectedStaff('');
        setSelectedClient('');
        setAppointmentDate('');
        setAppointmentTime('');
      }
    } catch (error) {
      console.error('Error creating appointment:', error);
      alert('Error creating appointment. Check console for details.');
    }
  };

  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  // Removed seeding functionality - data now comes from Sanity and IndexedDB

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 p-4 rounded-lg bg-white border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-sm text-gray-600">
              {isOnline ? 'Online - changes will sync' : 'Offline - changes saved locally'}
            </span>
          </div>
          <div className="text-xs text-gray-500">
            Data synced from Sanity CMS
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Client Selection */}
        <div className="bg-white p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">1. Select Client</h3>
        
        {clientsLoading ? (
          <p>Loading clients...</p>
        ) : (
          <div className="space-y-3">
            <select
              value={selectedClient}
              onChange={(e) => setSelectedClient(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="">Select a client...</option>
              {clientsData?.clients?.map((client: any) => (
                <option key={client.id} value={client.id}>
                  {client.firstName} {client.lastName}
                </option>
              ))}
            </select>

            <button
              onClick={() => setShowNewClientForm(!showNewClientForm)}
              className="text-blue-600 hover:text-blue-800"
            >
              {showNewClientForm ? 'Cancel' : '+ Add New Client'}
            </button>

            {showNewClientForm && (
              <form onSubmit={handleCreateClient} className="mt-4 p-4 bg-gray-50 rounded">
                <h4 className="font-medium mb-3">New Client Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="First Name*"
                    value={newClient.firstName}
                    onChange={(e) => setNewClient({ ...newClient, firstName: e.target.value })}
                    className="p-2 border rounded"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Last Name*"
                    value={newClient.lastName}
                    onChange={(e) => setNewClient({ ...newClient, lastName: e.target.value })}
                    className="p-2 border rounded"
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={newClient.email}
                    onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                    className="p-2 border rounded"
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={newClient.phone}
                    onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                    className="p-2 border rounded"
                  />
                </div>
                <button
                  type="submit"
                  disabled={creatingClient}
                  className="mt-3 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {creatingClient ? 'Creating...' : 'Create Client'}
                </button>
              </form>
            )}
          </div>
        )}
        </div>

        {/* Service Selection */}
        <div className="bg-white p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">2. Select Service</h3>
        {servicesLoading ? (
          <p>Loading services...</p>
        ) : (
          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className="w-full p-2 border rounded"
          >
            <option value="">Select a service...</option>
            {servicesData?.services?.map((service: any) => (
              <option key={service.id} value={service.id}>
                {service.name} - ${service.price} ({service.duration} min)
              </option>
            ))}
          </select>
        )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Staff Selection */}
        <div className="bg-white p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">3. Select Staff Member</h3>
        {staffLoading ? (
          <p>Loading staff...</p>
        ) : (
          <select
            value={selectedStaff}
            onChange={(e) => setSelectedStaff(e.target.value)}
            className="w-full p-2 border rounded"
          >
            <option value="">Select staff member...</option>
            {staffData?.staff?.map((staff: any) => (
              <option key={staff.id} value={staff.id}>
                {staff.name} - {staff.title}
              </option>
            ))}
          </select>
        )}
        </div>

        {/* Date and Time */}
        <div className="bg-white p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">4. Select Date & Time</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input
              type="date"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              className="w-full p-2 border rounded"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Time</label>
            <input
              type="time"
              value={appointmentTime}
              onChange={(e) => setAppointmentTime(e.target.value)}
              className="w-full p-2 border rounded"
            />
          </div>
        </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="bg-white p-6 border rounded-lg">
        <button
        onClick={handleBookAppointment}
        disabled={creatingAppointment || !selectedService || !selectedStaff || !selectedClient || !appointmentDate || !appointmentTime}
        className="w-full py-3 bg-green-600 text-white text-lg font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {creatingAppointment ? 'Creating Appointment...' : 'Book Appointment'}
        </button>

        {!isOnline && (
          <div className="mt-4 p-4 bg-yellow-100 border border-yellow-400 rounded-lg">
            <p className="text-yellow-800 text-sm">
              ⚠️ You're currently offline. This appointment will be saved locally and synced when you're back online.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}