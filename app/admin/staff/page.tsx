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

interface Staff {
  id: string;
  name: string;
  email: string;
  phone: string;
  title: string;
  specialties: string[];
  schedule: any;
  status: "ACTIVE" | "INACTIVE" | "ON_LEAVE";
  created_at: string;
  updated_at: string;
}

export default function AdminStaff() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState({ isOnline: true, source: 'server' });

  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    title: "",
    specialties: [] as string[],
    status: "ACTIVE" as "ACTIVE" | "INACTIVE" | "ON_LEAVE",
    schedule: {
      monday: { isWorking: false, startTime: "09:00", endTime: "17:00" },
      tuesday: { isWorking: false, startTime: "09:00", endTime: "17:00" },
      wednesday: { isWorking: false, startTime: "09:00", endTime: "17:00" },
      thursday: { isWorking: false, startTime: "09:00", endTime: "17:00" },
      friday: { isWorking: false, startTime: "09:00", endTime: "17:00" },
      saturday: { isWorking: false, startTime: "09:00", endTime: "17:00" },
      sunday: { isWorking: false, startTime: "09:00", endTime: "17:00" }
    }
  });

  // Fetch data using hybrid data service (online/offline aware)
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const staffData = await dataService.getAllStaff();
        
        // Transform data to match frontend expectations
        const transformedStaff = staffData.map((member: any) => ({
          id: member.id,
          name: member.name,
          email: member.email,
          phone: member.phone,
          title: member.title,
          specialties: member.specialties || [],
          schedule: member.schedule || {},
          status: member.status,
          created_at: member.created_at,
          updated_at: member.updated_at
        }));
        
        setStaff(transformedStaff);
        
        // Update connection status
        const status = dataService.getConnectionStatus();
        setConnectionStatus(status);
        console.log(`Loaded staff from ${status.source} (${status.isOnline ? 'online' : 'offline'})`);
      } catch (error) {
        console.error("Error fetching staff data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleEdit = (member: Staff) => {
    setEditingStaff(member);
    setFormData({
      name: member.name,
      email: member.email,
      phone: member.phone,
      title: member.title,
      specialties: member.specialties,
      status: member.status,
      schedule: member.schedule
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingStaff(null);
    setFormData({
      name: "",
      email: "",
      phone: "",
      title: "",
      specialties: [],
      status: "ACTIVE",
      schedule: {
        monday: { isWorking: false, startTime: "09:00", endTime: "17:00" },
        tuesday: { isWorking: false, startTime: "09:00", endTime: "17:00" },
        wednesday: { isWorking: false, startTime: "09:00", endTime: "17:00" },
        thursday: { isWorking: false, startTime: "09:00", endTime: "17:00" },
        friday: { isWorking: false, startTime: "09:00", endTime: "17:00" },
        saturday: { isWorking: false, startTime: "09:00", endTime: "17:00" },
        sunday: { isWorking: false, startTime: "09:00", endTime: "17:00" }
      }
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const staffData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        title: formData.title,
        specialties: formData.specialties,
        status: formData.status,
        schedule: formData.schedule
      };

      let result: any = null;

      if (editingStaff) {
        // Update existing staff member - functionality to be implemented
        console.log("Update staff:", staffData);
        alert("Staff update functionality to be implemented");
      } else {
        // Create new staff member using hybrid data service
        result = await dataService.createStaff(staffData);
        if (!result.success) {
          throw new Error(result.error || 'Failed to create staff member');
        }

        // For offline mode, add the new staff member to local state
        if (!dataService.getConnectionStatus().isOnline && result.data) {
          const transformedNewStaff = {
            id: result.data.id,
            name: result.data.name,
            email: result.data.email,
            phone: result.data.phone,
            title: result.data.title,
            specialties: result.data.specialties || [],
            schedule: result.data.schedule || {},
            status: result.data.status,
            created_at: result.data.created_at,
            updated_at: result.data.updated_at
          };
          setStaff(prev => [...prev, transformedNewStaff]);
          console.log('✅ Staff member added to local state (offline mode)');
        } else {
          // Online mode - refresh from server
          const staffData_fresh = await dataService.getAllStaff();
          const transformedStaff = staffData_fresh.map((member: any) => ({
            id: member.id,
            name: member.name,
            email: member.email,
            phone: member.phone,
            title: member.title,
            specialties: member.specialties || [],
            schedule: member.schedule || {},
            status: member.status,
            created_at: member.created_at,
            updated_at: member.updated_at
          }));
          setStaff(transformedStaff);
        }
      }
      
      setShowModal(false);
      setEditingStaff(null);
    } catch (error) {
      console.error('Error saving staff member:', error);
      alert('Error saving staff member. Please try again.');
    }
  };

  const handleDelete = async (member: Staff) => {
    if (confirm("Are you sure you want to delete this staff member?")) {
      try {
        // Delete functionality to be implemented
        console.log("Delete staff:", member.id);
        alert("Staff delete functionality to be implemented");
      } catch (error) {
        console.error('Error deleting staff member:', error);
        alert('Error deleting staff member. Please try again.');
      }
    }
  };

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
              </div>
            </div>
          </div>
        </div>
        <div className="p-6">
          <TableSkeleton rows={5} columns={6} />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <AdminHeader 
        title="Manage Staff" 
        description={
          <div className="flex items-center gap-2">
            <span>Manage your team members, their schedules, and specialties.</span>
            <Badge 
              variant={connectionStatus.isOnline ? "default" : "secondary"}
              className={connectionStatus.isOnline ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}
            >
              {connectionStatus.isOnline ? "🟢 Online" : "🔴 Offline"} - {connectionStatus.source}
            </Badge>
          </div>
        }
        action={{
          label: "Add Staff Member",
          onClick: handleAdd
        }}
      />
      
      <div className="p-6">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specialties</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {staff.map((member) => (
                    <tr key={member.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
                              {member.name.charAt(0).toUpperCase()}
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{member.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{member.email}</div>
                        <div className="text-sm text-gray-500">{member.phone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {member.title}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge 
                          variant={member.status === 'ACTIVE' ? 'default' : 'secondary'}
                          className={
                            member.status === 'ACTIVE' 
                              ? 'bg-green-100 text-green-800'
                              : member.status === 'INACTIVE'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }
                        >
                          {member.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {member.specialties.join(', ') || 'None'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button 
                          onClick={() => handleEdit(member)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(member)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {staff.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500">No staff members found.</p>
                  <Button onClick={handleAdd} className="mt-4">
                    Add First Staff Member
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Basic Modal for Add/Edit - simplified for now */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {editingStaff ? 'Edit Staff Member' : 'Add Staff Member'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="e.g., Massage Therapist, Spa Manager"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  type="button"
                  onClick={() => setShowModal(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingStaff ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}