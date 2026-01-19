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
import { Service, ServiceCategory } from "@/lib/types";

export default function AdminServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState({ isOnline: true, source: 'server' });

  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    shortDescription: "",
    categoryId: "",
    pricing: [{ duration: 60, price: 0, label: "" }],
    status: "active" as "active" | "inactive" | "seasonal" | "coming_soon",
    displayOrder: 0,
    benefits: [] as string[],
    contraindications: [] as string[],
    aftercareInstructions: "",
  });
  const [generatingDescription, setGeneratingDescription] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryFormData, setCategoryFormData] = useState({
    name: "",
    description: "",
    icon: "",
    color: "#3b82f6",
    displayOrder: 0,
  });

  // Fetch data using hybrid data service (online/offline aware)
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const servicesData = await dataService.getAllServices();
        
        // Transform data to match existing Service type
        const transformedServices = servicesData.map((service: any) => ({
          _id: service.id,
          name: service.name,
          description: service.description,
          shortDescription: service.short_description,
          pricing: service.price ? [{ duration: service.duration, price: service.price }] : [],
          category: { name: service.category, _id: service.category },
          status: service.status?.toLowerCase() || 'active',
          displayOrder: 0,
          benefits: [],
          contraindications: [],
          aftercareInstructions: ""
        }));
        
        setServices(transformedServices);
        
        // Define default categories with icons and colors
        const defaultCategories = [
          { _id: "Massage", name: "Massage", description: "Relaxing and therapeutic massage treatments", icon: "💆", color: "#10b981", displayOrder: 0 },
          { _id: "Facial", name: "Facial", description: "Rejuvenating facial and skincare treatments", icon: "✨", color: "#f59e0b", displayOrder: 1 },
          { _id: "Body Care", name: "Body Care", description: "Full body treatments and wraps", icon: "🛁", color: "#8b5cf6", displayOrder: 2 },
          { _id: "Beauty", name: "Beauty", description: "Beauty and cosmetic services", icon: "💄", color: "#ec4899", displayOrder: 3 },
          { _id: "Wellness", name: "Wellness", description: "Holistic wellness and therapy", icon: "🧘", color: "#06b6d4", displayOrder: 4 },
          { _id: "Specialty", name: "Specialty", description: "Specialized treatments", icon: "⭐", color: "#ef4444", displayOrder: 5 },
          { _id: "General", name: "General", description: "General spa services", icon: "🌸", color: "#6b7280", displayOrder: 6 }
        ];

        // Extract categories from services and merge with defaults
        const serviceCategories = Array.from(new Set(
          transformedServices.map(service => service.category?.name).filter(Boolean)
        ));
        
        const allCategories = defaultCategories.map(defaultCat => {
          if (serviceCategories.includes(defaultCat.name)) {
            return {
              ...defaultCat,
              services: transformedServices.filter(service => service.category?.name === defaultCat.name)
            };
          }
          return defaultCat;
        });
        
        // Add any new categories from services that aren't in defaults
        serviceCategories.forEach(categoryName => {
          if (!defaultCategories.find(cat => cat.name === categoryName)) {
            allCategories.push({
              _id: categoryName,
              name: categoryName,
              description: `${categoryName} treatments and services`,
              icon: "🌿",
              color: "#3b82f6",
              displayOrder: allCategories.length,
              services: transformedServices.filter(service => service.category?.name === categoryName)
            });
          }
        });
        
        setCategories(allCategories);
        
        // Update connection status
        const status = dataService.getConnectionStatus();
        setConnectionStatus(status);
        console.log(`Loaded services from ${status.source} (${status.isOnline ? 'online' : 'offline'})`);
      } catch (error) {
        console.error("Error fetching services data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleEdit = (service: Service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      description: service.description || "",
      shortDescription: service.shortDescription || "",
      categoryId: service.category?._id || "",
      pricing: service.pricing || [{ duration: 60, price: 0, label: "" }],
      status: service.status,
      displayOrder: service.displayOrder,
      benefits: service.benefits || [],
      contraindications: service.contraindications || [],
      aftercareInstructions: service.aftercareInstructions || "",
    });
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingService(null);
    setFormData({
      name: "",
      description: "",
      shortDescription: "",
      categoryId: "",
      pricing: [{ duration: 60, price: 0, label: "" }],
      status: "active",
      displayOrder: 0,
      benefits: [],
      contraindications: [],
      aftercareInstructions: "",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const serviceData = {
        name: formData.name,
        description: formData.description,
        shortDescription: formData.shortDescription,
        category: formData.categoryId || 'General',
        price: formData.pricing[0]?.price || 0,
        duration: formData.pricing[0]?.duration || 60,
        status: formData.status.toUpperCase()
      };

      let result: any = null;

      if (editingService) {
        // Update existing service using hybrid data service
        result = await dataService.updateService(editingService._id, serviceData);
        if (!result.success) {
          throw new Error(result.error || 'Failed to update service');
        }
        
        // Refresh data after successful update
        const servicesData = await dataService.getAllServices();
        const transformedServices = servicesData.map((service: any) => ({
          _id: service.id,
          name: service.name,
          description: service.description,
          shortDescription: service.short_description,
          pricing: service.price ? [{ duration: service.duration, price: service.price }] : [],
          category: { name: service.category, _id: service.category },
          status: service.status?.toLowerCase() || 'active',
          displayOrder: 0,
          benefits: [],
          contraindications: [],
          aftercareInstructions: ""
        }));
        setServices(transformedServices);
      } else {
        // Create new service using hybrid data service
        result = await dataService.createService(serviceData);
        if (!result.success) {
          throw new Error(result.error || 'Failed to create service');
        }

        // For offline mode, add the new service to local state
        if (!dataService.getConnectionStatus().isOnline && result.data) {
          const transformedNewService = {
            _id: result.data.id || `temp-${Date.now()}`,
            name: result.data.name,
            description: result.data.description,
            shortDescription: result.data.short_description,
            pricing: [{ duration: result.data.duration, price: result.data.price }],
            category: { name: result.data.category, _id: result.data.category },
            status: result.data.status?.toLowerCase() || 'active',
            displayOrder: 0,
            benefits: [],
            contraindications: [],
            aftercareInstructions: ""
          };
          setServices(prev => [...prev, transformedNewService]);
          console.log('✅ Service added to local state (offline mode)');
        } else {
          // Online mode - refresh from server
          const servicesData = await dataService.getAllServices();
          const transformedServices = servicesData.map((service: any) => ({
            _id: service.id,
            name: service.name,
            description: service.description,
            shortDescription: service.short_description,
            pricing: service.price ? [{ duration: service.duration, price: service.price }] : [],
            category: { name: service.category, _id: service.category },
            status: service.status?.toLowerCase() || 'active',
            displayOrder: 0,
            benefits: [],
            contraindications: [],
            aftercareInstructions: ""
          }));
          setServices(transformedServices);
        }
      }
      
      setShowModal(false);
      setEditingService(null);
    } catch (error) {
      console.error('Error saving service:', error);
      alert('Error saving service. Please try again.');
    }
  };

  const handleDelete = async (service: Service) => {
    if (confirm("Are you sure you want to delete this service?")) {
      try {
        const result = await dataService.deleteService(service._id);
        if (!result.success) {
          throw new Error(result.error || 'Failed to delete service');
        }
        
        // Remove from local state
        setServices(prev => prev.filter(s => s._id !== service._id));
        console.log('✅ Service deleted successfully');
      } catch (error) {
        console.error('Error deleting service:', error);
        alert('Error deleting service. Please try again.');
      }
    }
  };

  const generateAIDescription = () => {
    setGeneratingDescription(true);
    
    setTimeout(() => {
      const descriptions: { [key: string]: string } = {
        "Swedish Massage": "A classic therapeutic massage technique using long, flowing strokes to promote relaxation and improve circulation. This gentle yet effective treatment helps reduce muscle tension and stress while promoting overall well-being.",
        "Deep Tissue Massage": "An intensive therapeutic massage targeting deep layers of muscle and connective tissue. Perfect for chronic tension, sports injuries, and muscle knots, this treatment provides lasting relief and improved mobility.",
        "European Facial": "A comprehensive skincare treatment featuring deep cleansing, exfoliation, extraction, and hydration. Customized to your skin type for optimal results and a radiant complexion.",
        "Body Wrap": "A detoxifying treatment that wraps your body in nourishing ingredients to hydrate, firm, and rejuvenate your skin while promoting relaxation and well-being.",
      };

      const description = descriptions[formData.name] || 
        `Experience the rejuvenating benefits of ${formData.name}. This premium spa treatment is designed to relax your mind, body, and spirit while providing therapeutic benefits tailored to your wellness needs.`;
      
      setFormData({ ...formData, description });
      setGeneratingDescription(false);
    }, 2000);
  };

  const handleCreateCategory = () => {
    setCategoryFormData({
      name: "",
      description: "",
      icon: "",
      color: "#3b82f6",
      displayOrder: categories.length,
    });
    setShowCategoryModal(true);
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const newCategory = {
        _id: categoryFormData.name,
        name: categoryFormData.name,
        description: categoryFormData.description || `${categoryFormData.name} treatments and services`,
        icon: categoryFormData.icon || "🌿",
        color: categoryFormData.color,
        displayOrder: categoryFormData.displayOrder,
        services: []
      };

      // Add to local categories state
      setCategories(prev => [...prev, newCategory]);
      
      setShowCategoryModal(false);
      console.log('✅ Category created locally:', newCategory.name);
    } catch (error) {
      console.error('Error creating category:', error);
      alert('Error creating category. Please try again.');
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
                <Skeleton className="h-10 w-28" />
              </div>
            </div>
          </div>
        </div>
        <div className="p-6">
          <TableSkeleton rows={6} columns={5} />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <AdminHeader 
        title="Manage Services" 
        description="Create, edit, and manage your spa services with AI-generated descriptions."
        action={{
          label: "Add Service",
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {services.map((service) => (
                    <tr key={service._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{service.name}</div>
                        <div className="text-sm text-gray-500">{service.shortDescription}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant="secondary" style={{
                          backgroundColor: service.category?.color ? `${service.category.color}20` : undefined,
                          color: service.category?.color || undefined
                        }}>
                          {service.category?.name || 'Uncategorized'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {service.pricing && service.pricing.length > 0 && (
                          <div className="text-sm text-gray-900">
                            ${service.pricing[0].price}
                            {service.pricing.length > 1 && <span className="text-gray-500"> +</span>}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {service.pricing && service.pricing.length > 0 && (
                          <div className="text-sm text-gray-500">
                            {service.pricing[0].duration} min
                            {service.pricing.length > 1 && <span> +</span>}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleEdit(service)}
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDelete(service)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          Delete
                        </Button>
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
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingService ? "Edit Service" : "Add New Service"}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Service Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-sm font-medium text-gray-700">Category *</label>
                      <button
                        type="button"
                        onClick={handleCreateCategory}
                        className="text-sm text-blue-600 hover:text-blue-700"
                      >
                        + Create Category
                      </button>
                    </div>
                    <select
                      value={formData.categoryId}
                      onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select Category</option>
                      {categories.map(category => (
                        <option key={category._id} value={category._id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Short Description</label>
                  <input
                    type="text"
                    value={formData.shortDescription}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    placeholder="Brief description for listings"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pricing Options</label>
                  {formData.pricing.map((price, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-2">
                      <input
                        type="number"
                        placeholder="Duration (min)"
                        value={price.duration}
                        onChange={(e) => {
                          const newPricing = [...formData.pricing];
                          newPricing[index] = { ...price, duration: parseInt(e.target.value) || 0 };
                          setFormData({ ...formData, pricing: newPricing });
                        }}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <input
                        type="number"
                        placeholder="Price"
                        value={price.price}
                        onChange={(e) => {
                          const newPricing = [...formData.pricing];
                          newPricing[index] = { ...price, price: parseFloat(e.target.value) || 0 };
                          setFormData({ ...formData, pricing: newPricing });
                        }}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <input
                        type="text"
                        placeholder="Label (optional)"
                        value={price.label || ''}
                        onChange={(e) => {
                          const newPricing = [...formData.pricing];
                          newPricing[index] = { ...price, label: e.target.value };
                          setFormData({ ...formData, pricing: newPricing });
                        }}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const newPricing = formData.pricing.filter((_, i) => i !== index);
                          setFormData({ ...formData, pricing: newPricing.length > 0 ? newPricing : [{ duration: 60, price: 0, label: "" }] });
                        }}
                        className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, pricing: [...formData.pricing, { duration: 60, price: 0, label: "" }] })}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    + Add Pricing Option
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="seasonal">Seasonal</option>
                      <option value="coming_soon">Coming Soon</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Display Order</label>
                    <input
                      type="number"
                      value={formData.displayOrder}
                      onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <button
                      type="button"
                      onClick={generateAIDescription}
                      disabled={generatingDescription || !formData.name}
                      className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {generatingDescription ? "Generating..." : "Generate with AI"}
                    </button>
                  </div>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    placeholder="Detailed service description..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  {generatingDescription && (
                    <p className="text-sm text-gray-500 mt-1">AI is generating a description based on the service name...</p>
                  )}
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Benefits</label>
                  <input
                    type="text"
                    value={formData.benefits.join(', ')}
                    onChange={(e) => setFormData({ ...formData, benefits: e.target.value.split(',').map(b => b.trim()).filter(b => b) })}
                    placeholder="Relaxation, stress relief, improved circulation (comma separated)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Contraindications</label>
                  <input
                    type="text"
                    value={formData.contraindications.join(', ')}
                    onChange={(e) => setFormData({ ...formData, contraindications: e.target.value.split(',').map(c => c.trim()).filter(c => c) })}
                    placeholder="Pregnancy, recent surgery, skin conditions (comma separated)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Aftercare Instructions</label>
                  <textarea
                    value={formData.aftercareInstructions}
                    onChange={(e) => setFormData({ ...formData, aftercareInstructions: e.target.value })}
                    rows={3}
                    placeholder="Instructions for client care after the service..."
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
                    {editingService ? "Update Service" : "Add Service"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Category Creation Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Create New Service Category
              </h3>
              <form onSubmit={handleCategorySubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category Name *</label>
                    <input
                      type="text"
                      value={categoryFormData.name}
                      onChange={(e) => setCategoryFormData({ ...categoryFormData, name: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Icon</label>
                    <input
                      type="text"
                      value={categoryFormData.icon}
                      onChange={(e) => setCategoryFormData({ ...categoryFormData, icon: e.target.value })}
                      placeholder="Icon name (e.g., massage, facial)"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={categoryFormData.description}
                    onChange={(e) => setCategoryFormData({ ...categoryFormData, description: e.target.value })}
                    rows={3}
                    placeholder="Category description..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={categoryFormData.color}
                        onChange={(e) => setCategoryFormData({ ...categoryFormData, color: e.target.value })}
                        className="w-16 h-10 border border-gray-300 rounded cursor-pointer"
                      />
                      <input
                        type="text"
                        value={categoryFormData.color}
                        onChange={(e) => setCategoryFormData({ ...categoryFormData, color: e.target.value })}
                        placeholder="#3b82f6"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Display Order</label>
                    <input
                      type="number"
                      value={categoryFormData.displayOrder}
                      onChange={(e) => setCategoryFormData({ ...categoryFormData, displayOrder: parseInt(e.target.value) || 0 })}
                      placeholder="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowCategoryModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Create Category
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