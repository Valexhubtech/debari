"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";

const services = [
  { id: 1, name: "Swedish Massage", category: "Massage", price: "$120", duration: "60 min" },
  { id: 2, name: "Deep Tissue Massage", category: "Massage", price: "$140", duration: "60 min" },
  { id: 3, name: "Hot Stone Massage", category: "Massage", price: "$160", duration: "75 min" },
  { id: 4, name: "Couples Massage", category: "Massage", price: "$280", duration: "60 min" },
  { id: 5, name: "European Facial", category: "Skincare", price: "$95", duration: "60 min" },
  { id: 6, name: "Anti-Aging Facial", category: "Skincare", price: "$125", duration: "75 min" },
  { id: 7, name: "Hydrating Facial", category: "Skincare", price: "$110", duration: "60 min" },
  { id: 8, name: "Acne Treatment", category: "Skincare", price: "$100", duration: "60 min" },
  { id: 9, name: "Body Wrap", category: "Body Care", price: "$150", duration: "90 min" },
  { id: 10, name: "Salt Scrub", category: "Body Care", price: "$130", duration: "60 min" },
  { id: 11, name: "Aromatherapy", category: "Wellness", price: "$105", duration: "60 min" },
  { id: 12, name: "Reflexology", category: "Wellness", price: "$85", duration: "45 min" },
  { id: 13, name: "Prenatal Massage", category: "Specialty", price: "$135", duration: "60 min" },
  { id: 14, name: "Chair Massage", category: "Specialty", price: "$65", duration: "30 min" },
  { id: 15, name: "Pedicure", category: "Beauty", price: "$55", duration: "45 min" },
  { id: 16, name: "Manicure", category: "Beauty", price: "$45", duration: "30 min" },
  { id: 17, name: "Eyebrow Shaping", category: "Beauty", price: "$35", duration: "20 min" },
  { id: 18, name: "Meditation Session", category: "Wellness", price: "$40", duration: "30 min" },
];

export default function Booking() {
  const searchParams = useSearchParams();
  const [selectedService, setSelectedService] = useState("");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    specialRequests: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const serviceId = searchParams.get("service");
    if (serviceId) {
      setSelectedService(serviceId);
    }
  }, [searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate sending booking request email to admin
    try {
      // TODO: Implement actual email sending to admin
      // For now, just simulate the request being sent
      
      setTimeout(() => {
        setIsSubmitting(false);
        setIsSubmitted(true);
      }, 2000);
    } catch (error) {
      console.error('Error sending booking request:', error);
      setIsSubmitting(false);
    }
  };

  const selectedServiceDetails = services.find(s => s.id.toString() === selectedService);

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 17; hour++) {
      for (let minute of [0, 30]) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(time);
      }
    }
    return slots;
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="text-blue-500 text-6xl mb-4">📧</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Booking Request Sent!</h1>
          <p className="text-gray-600 mb-6">
            Thank you for your interest! We've received your booking request and will contact you within 24 hours to confirm availability and finalize your appointment.
          </p>
          <div className="space-y-3">
            <Link 
              href="/"
              className="block w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Return Home
            </Link>
            <Link 
              href="/services"
              className="block w-full border border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Browse More Services
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <nav className="flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold text-blue-900">Debari Spa</Link>
            <div className="space-x-6">
              <Link href="/" className="text-gray-600 hover:text-blue-600">Home</Link>
              <Link href="/services" className="text-gray-600 hover:text-blue-600">Services</Link>
            </div>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Request Appointment</h1>
            <p className="text-gray-600">Submit your preferred appointment details and we'll contact you to confirm availability</p>
            
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800 text-sm">
                <strong>Note:</strong> This is a booking request. Our team will contact you within 24 hours to confirm availability and schedule your appointment.
              </p>
            </div>
          </div>

          {selectedServiceDetails && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-blue-900">{selectedServiceDetails.name}</h3>
                  <p className="text-blue-700 text-sm">{selectedServiceDetails.category} • {selectedServiceDetails.duration}</p>
                </div>
                <div className="text-blue-900 font-bold">{selectedServiceDetails.price}</div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8">
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Service *</label>
              <select
                name="service"
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select a service</option>
                {services.map(service => (
                  <option key={service.id} value={service.id}>
                    {service.name} - {service.price} ({service.duration})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Date *</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Time *</label>
                <select
                  name="time"
                  value={formData.time}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a time</option>
                  {generateTimeSlots().map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Special Requests</label>
              <textarea
                name="specialRequests"
                value={formData.specialRequests}
                onChange={handleInputChange}
                rows={4}
                placeholder="Any special requests, allergies, or preferences..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Sending Request...
                </div>
              ) : (
                "Request Appointment"
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}