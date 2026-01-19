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
import { Client } from "@/lib/types";

export default function AdminClients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    address: {
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: ""
    },
    emergencyContact: {
      name: "",
      relationship: "",
      phone: ""
    },
    medicalRecords: {
      allergies: [] as string[],
      medicalNotes: ""
    },
    preferences: {
      pressurePreference: "medium" as "light" | "medium" | "firm" | "deep",
      temperaturePreference: "normal" as "cool" | "normal" | "warm",
      musicPreference: "",
      scentPreference: ""
    },
    membershipStatus: "regular" as "regular" | "vip" | "premium" | "inactive",
    notes: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [connectionStatus, setConnectionStatus] = useState({ isOnline: true, source: 'server' });

  // Fetch data using hybrid data service (online/offline aware)
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const clientsData = await dataService.getAllClients();
        setClients(clientsData);
        
        // Update connection status
        const status = dataService.getConnectionStatus();
        setConnectionStatus(status);
        console.log(`Loaded clients from ${status.source} (${status.isOnline ? 'online' : 'offline'})`);
      } catch (error) {
        console.error('Error fetching clients data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleView = (client: Client) => {
    setSelectedClient(client);
    setEditingClient(null);
    setShowModal(true);
  };

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setSelectedClient(null);
    setFormData({
      firstName: client.firstName,
      lastName: client.lastName,
      email: client.email,
      phone: client.phone,
      dateOfBirth: client.dateOfBirth || "",
      address: {
        street: client.address?.street || "",
        city: client.address?.city || "",
        state: client.address?.state || "",
        zipCode: client.address?.zipCode || "",
        country: client.address?.country || ""
      },
      emergencyContact: {
        name: client.emergencyContact?.name || "",
        relationship: client.emergencyContact?.relationship || "",
        phone: client.emergencyContact?.phone || ""
      },
      medicalRecords: {
        allergies: client.medicalRecords?.allergies || [],
        medicalNotes: client.medicalRecords?.medicalNotes || ""
      },
      preferences: {
        pressurePreference: client.preferences?.pressurePreference || "medium",
        temperaturePreference: client.preferences?.temperaturePreference || "normal",
        musicPreference: client.preferences?.musicPreference || "",
        scentPreference: client.preferences?.scentPreference || ""
      },
      membershipStatus: client.membershipStatus,
      notes: client.notes || "",
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingClient(null);
    setSelectedClient(null);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      dateOfBirth: "",
      address: {
        street: "",
        city: "",
        state: "",
        zipCode: "",
        country: ""
      },
      emergencyContact: {
        name: "",
        relationship: "",
        phone: ""
      },
      medicalRecords: {
        allergies: [],
        medicalNotes: ""
      },
      preferences: {
        pressurePreference: "medium" as "light" | "medium" | "firm" | "deep",
        temperaturePreference: "normal" as "cool" | "normal" | "warm",
        musicPreference: "",
        scentPreference: ""
      },
      membershipStatus: "regular" as "regular" | "vip" | "premium" | "inactive",
      notes: "",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const clientData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        dateOfBirth: formData.dateOfBirth || undefined,
        address: formData.address.street ? {
          street: formData.address.street || undefined,
          city: formData.address.city || undefined,
          state: formData.address.state || undefined,
          zipCode: formData.address.zipCode || undefined,
          country: formData.address.country || undefined,
        } : undefined,
        emergencyContact: formData.emergencyContact.name ? {
          name: formData.emergencyContact.name || undefined,
          relationship: formData.emergencyContact.relationship || undefined,
          phone: formData.emergencyContact.phone || undefined,
        } : undefined,
        medicalRecords: {
          allergies: formData.medicalRecords.allergies.length > 0 ? formData.medicalRecords.allergies : undefined,
          medicalNotes: formData.medicalRecords.medicalNotes || undefined,
        },
        preferences: {
          pressurePreference: formData.preferences.pressurePreference,
          temperaturePreference: formData.preferences.temperaturePreference,
          musicPreference: formData.preferences.musicPreference || undefined,
          scentPreference: formData.preferences.scentPreference || undefined,
        },
        membershipStatus: formData.membershipStatus.toUpperCase(),
        notes: formData.notes || undefined,
      };

      if (editingClient) {
        // Update existing client using hybrid data service
        const result = await dataService.updateClient(editingClient._id, clientData);
        if (!result.success) {
          throw new Error(result.error || 'Failed to update client');
        }
      } else {
        // Create new client using hybrid data service
        const result = await dataService.createClient(clientData);
        if (!result.success) {
          throw new Error(result.error || 'Failed to create client');
        }
      }

      // Refresh data using hybrid data service
      const clientsData = await dataService.getAllClients();
      setClients(clientsData);
      
      setShowModal(false);
      setEditingClient(null);
    } catch (error) {
      console.error('Error saving client:', error);
      alert('Error saving client. Please try again.');
    }
  };

  const handleDelete = async (client: Client) => {
    if (confirm("Are you sure you want to delete this client?")) {
      try {
        // Delete client using hybrid data service
        const result = await dataService.deleteClient(client._id);
        if (!result.success) {
          throw new Error(result.error || 'Failed to delete client');
        }
        
        // Refresh data using hybrid data service
        const clientsData = await dataService.getAllClients();
        setClients(clientsData);
      } catch (error) {
        console.error('Error deleting client:', error);
        alert('Error deleting client. Please try again.');
      }
    }
  };

  const filteredClients = clients.filter(client => {
    const fullName = `${client.firstName} ${client.lastName}`.toLowerCase();
    const searchLower = searchTerm.toLowerCase();
    return fullName.includes(searchLower) ||
           client.email.toLowerCase().includes(searchLower) ||
           client.phone.includes(searchTerm);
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
                <Skeleton className="h-10 w-32" />
                <Skeleton className="h-10 w-24" />
              </div>
            </div>
          </div>
        </div>
        <div className="p-6">
          <TableSkeleton rows={8} columns={6} />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <AdminHeader 
        title="Manage Clients" 
        description={
          <div className="flex items-center gap-2">
            <span>View client information, preferences, booking history, and manage client profiles.</span>
            <Badge 
              variant={connectionStatus.isOnline ? "default" : "secondary"}
              className={connectionStatus.isOnline ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}
            >
              {connectionStatus.isOnline ? "🟢 Online" : "🔴 Offline"} - {connectionStatus.source}
            </Badge>
          </div>
        }
        action={{
          label: "Add Client",
          onClick: handleAdd
        }}
      >
        <input
          type="text"
          placeholder="Search clients..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </AdminHeader>
      
      <div className="p-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bookings</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Visit</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Preferences</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredClients.map((client) => (
                    <tr key={client._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{client.firstName} {client.lastName}</div>
                        <div className="text-sm text-gray-500">Joined: {client.clientSince ? new Date(client.clientSince).toLocaleDateString() : 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{client.email}</div>
                        <div className="text-sm text-gray-500">{client.phone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {client.totalBookings} bookings
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{client.lastVisit ? new Date(client.lastVisit).toLocaleDateString() : 'Never'}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {client.preferences?.pressurePreference && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              {client.preferences.pressurePreference} pressure
                            </span>
                          )}
                          {client.preferences?.temperaturePreference && client.preferences.temperaturePreference !== 'normal' && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {client.preferences.temperaturePreference} temp
                            </span>
                          )}
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            {client.membershipStatus}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                        <button 
                          onClick={() => handleView(client)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          View
                        </button>
                        <button 
                          onClick={() => handleEdit(client)}
                          className="text-green-600 hover:text-green-900"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(client)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {selectedClient && "Client Information"}
                  {editingClient && "Edit Client"}
                  {!selectedClient && !editingClient && "Add New Client"}
                </h3>
                <button 
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              {selectedClient && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Name</label>
                      <p className="text-sm text-gray-900">{selectedClient.firstName} {selectedClient.lastName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Total Bookings</label>
                      <p className="text-sm text-gray-900">{selectedClient.totalBookings}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Email</label>
                      <p className="text-sm text-gray-900">{selectedClient.email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Phone</label>
                      <p className="text-sm text-gray-900">{selectedClient.phone}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Date Joined</label>
                      <p className="text-sm text-gray-900">{selectedClient.clientSince ? new Date(selectedClient.clientSince).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Last Visit</label>
                      <p className="text-sm text-gray-900">{selectedClient.lastVisit ? new Date(selectedClient.lastVisit).toLocaleDateString() : 'Never'}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Preferences</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {selectedClient.preferences?.pressurePreference && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {selectedClient.preferences.pressurePreference} pressure
                        </span>
                      )}
                      {selectedClient.preferences?.temperaturePreference && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {selectedClient.preferences.temperaturePreference} temp
                        </span>
                      )}
                      {selectedClient.preferences?.musicPreference && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          {selectedClient.preferences.musicPreference}
                        </span>
                      )}
                    </div>
                  </div>

                  {selectedClient.medicalRecords?.allergies && selectedClient.medicalRecords.allergies.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Allergies</label>
                      <p className="text-sm text-gray-900">{selectedClient.medicalRecords.allergies.join(', ')}</p>
                    </div>
                  )}

                  {selectedClient.notes && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Notes</label>
                      <p className="text-sm text-gray-900">{selectedClient.notes}</p>
                    </div>
                  )}

                  <div className="flex justify-end space-x-3 mt-6">
                    <button
                      onClick={() => handleEdit(selectedClient)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Edit Client
                    </button>
                    <button
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              {(editingClient || (!selectedClient && !editingClient)) && (
                <form onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">First Name *</label>
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Last Name *</label>
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone *</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                      <input
                        type="date"
                        value={formData.dateOfBirth}
                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Membership Status</label>
                      <select
                        value={formData.membershipStatus}
                        onChange={(e) => setFormData({ ...formData, membershipStatus: e.target.value as any })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="regular">Regular</option>
                        <option value="vip">VIP</option>
                        <option value="premium">Premium</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Pressure Preference</label>
                      <select
                        value={formData.preferences.pressurePreference}
                        onChange={(e) => setFormData({ ...formData, preferences: { ...formData.preferences, pressurePreference: e.target.value as any } })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="light">Light</option>
                        <option value="medium">Medium</option>
                        <option value="firm">Firm</option>
                        <option value="deep">Deep</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Temperature Preference</label>
                      <select
                        value={formData.preferences.temperaturePreference}
                        onChange={(e) => setFormData({ ...formData, preferences: { ...formData.preferences, temperaturePreference: e.target.value as any } })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="cool">Cool</option>
                        <option value="normal">Normal</option>
                        <option value="warm">Warm</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Allergies</label>
                    <input
                      type="text"
                      value={formData.medicalRecords.allergies.join(', ')}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        medicalRecords: { 
                          ...formData.medicalRecords, 
                          allergies: e.target.value.split(',').map(a => a.trim()).filter(a => a) 
                        } 
                      })}
                      placeholder="Any known allergies (comma separated)"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={3}
                      placeholder="Any additional notes about the client"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      {editingClient ? "Update Client" : "Add Client"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}