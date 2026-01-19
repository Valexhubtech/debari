"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminHeader } from "@/components/admin/admin-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { dataService } from "@/lib/data-service";

// GraphQL Queries
const GET_STAFF = gql`
  query GetStaff {
    staff {
      id
      name
      title
      email
      phone
      specialties
      schedule {
        monday { isWorking startTime endTime }
        tuesday { isWorking startTime endTime }
        wednesday { isWorking startTime endTime }
        thursday { isWorking startTime endTime }
        friday { isWorking startTime endTime }
        saturday { isWorking startTime endTime }
        sunday { isWorking startTime endTime }
      }
      status
      createdAt
      updatedAt
    }
  }
`;

const CREATE_STAFF = gql`
  mutation CreateStaff($input: CreateStaffInput!) {
    createStaff(input: $input) {
      id
      name
      title
      email
      phone
      specialties
      status
    }
  }
`;

const UPDATE_STAFF = gql`
  mutation UpdateStaff($id: ID!, $input: UpdateStaffInput!) {
    updateStaff(id: $id, input: $input) {
      id
      name
      title
      email
      phone
      specialties
      status
    }
  }
`;

const DELETE_STAFF = gql`
  mutation DeleteStaff($id: ID!) {
    deleteStaff(id: $id) {
      id
    }
  }
`;

interface Staff {
  id: string;
  name: string;
  email: string;
  phone: string;
  title: string;
  specialties: string[];
  schedule: any;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export default function AdminStaff() {
  // GraphQL hooks
  const { data, loading, error, refetch } = useQuery(GET_STAFF);
  const [createStaff] = useMutation(CREATE_STAFF);
  const [updateStaff] = useMutation(UPDATE_STAFF);
  const [deleteStaff] = useMutation(DELETE_STAFF);

  // Get staff from GraphQL data
  const staff = data?.staff || [];

  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    title: "",
    specialties: "",
    status: "active" as "active" | "inactive",
  });

  const handleEdit = (member: Staff) => {
    setEditingStaff(member);
    setFormData({
      name: member.name,
      email: member.email,
      phone: member.phone,
      title: member.title,
      specialties: member.specialties.join(", "),
      status: member.status,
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
      specialties: "",
      status: "active",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const input = {
        name: formData.name,
        title: formData.title,
        email: formData.email,
        phone: formData.phone,
        specialties: formData.specialties.split(",").map(s => s.trim()),
        status: formData.status.toUpperCase(),
      };

      if (editingStaff) {
        await updateStaff({
          variables: {
            id: editingStaff.id,
            input
          }
        });
      } else {
        await createStaff({
          variables: { input }
        });
      }
      
      refetch(); // Refresh the data
      setShowModal(false);
      setEditingStaff(null);
    } catch (error) {
      console.error('Error saving staff member:', error);
      alert('Error saving staff member. Check console for details.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this staff member?")) {
      try {
        await deleteStaff({
          variables: { id }
        });
        refetch(); // Refresh the data
      } catch (error) {
        console.error('Error deleting staff member:', error);
        alert('Error deleting staff member. Check console for details.');
      }
    }
  };

  const handleStatusToggle = async (member: Staff) => {
    try {
      await updateStaff({
        variables: {
          id: member.id,
          input: {
            name: member.name,
            title: member.title,
            email: member.email,
            phone: member.phone,
            specialties: member.specialties,
            status: member.status === "active" ? "INACTIVE" : "ACTIVE",
          }
        }
      });
      refetch(); // Refresh the data
    } catch (error) {
      console.error('Error updating staff status:', error);
      alert('Error updating staff status. Check console for details.');
    }
  };

  if (loading) return <AdminLayout><div className="p-6">Loading staff...</div></AdminLayout>;
  if (error) return <AdminLayout><div className="p-6">Error loading staff: {error.message}</div></AdminLayout>;

  return (
    <AdminLayout>
      <AdminHeader 
        title={`Manage Staff (${staff.length} total)`}
        description="Manage therapists, staff schedules, specialties, and employment status."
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Staff Member</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specialties</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {staff.map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{member.name}</div>
                        <div className="text-sm text-gray-500">{member.email}</div>
                        <div className="text-sm text-gray-500">{member.phone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{member.title}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {member.specialties.map((specialty, index) => (
                            <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {specialty}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleStatusToggle(member)}
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            member.status === "active" 
                              ? "bg-green-100 text-green-800 hover:bg-green-200" 
                              : "bg-red-100 text-red-800 hover:bg-red-200"
                          }`}
                        >
                          {member.status}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                        <button 
                          onClick={() => handleEdit(member)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(member.id)}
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
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingStaff ? "Edit Staff Member" : "Add New Staff Member"}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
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
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Massage Therapist, Esthetician, etc."
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Specialties *</label>
                  <input
                    type="text"
                    value={formData.specialties}
                    onChange={(e) => setFormData({ ...formData, specialties: e.target.value })}
                    placeholder="Swedish Massage, Deep Tissue, Hot Stone (comma separated)"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-sm text-gray-500 mt-1">Separate multiple specialties with commas</p>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as "active" | "inactive" })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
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
                    {editingStaff ? "Update Staff Member" : "Add Staff Member"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}