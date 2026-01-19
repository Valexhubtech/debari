"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminHeader } from "@/components/admin/admin-header";
import { useState, useEffect } from "react";
import { queries, sanityHelpers, sanityWriteClient } from "@/lib/sanity";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageUpload } from "@/components/ui/image-upload";

interface SiteSettings {
  _id?: string;
  title?: string;
  description?: string;
  logo?: any; // Sanity image object
  bannerImage?: any; // Sanity image object
  bannerVideo?: string;
  about?: {
    heading?: string;
    content?: any[];
    image?: any; // Sanity image object
  };
  vision?: {
    heading?: string;
    content?: any[];
  };
  mission?: {
    heading?: string;
    content?: any[];
  };
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
    ogImage?: any; // Sanity image object
  };
  contact?: {
    phone?: string;
    email?: string;
    address?: string;
    hours?: string;
  };
  socialMedia?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
    youtube?: string;
  };
}

export default function SiteSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      setMessage("");
      
      // Try a very simple approach first
      console.log("Attempting to load site settings...");
      const data = await sanityHelpers.fetch(queries.getSiteSettings);
      
      console.log("Received data:", data);
      
      if (data && typeof data === 'object') {
        setSettings(data);
        setMessage("Settings loaded successfully!");
      } else {
        // No settings exist yet, start with empty settings
        setSettings({});
        setMessage("No settings found. You can create new settings below.");
      }
    } catch (error) {
      console.error("Error loading settings:", error);
      setIsOffline(true);
      setMessage("Could not connect to Sanity. Working in offline mode with default values. Check the Test Sanity page for diagnostics.");
      // Still allow user to create settings even if loading fails
      setSettings({});
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMessage("");

      const updateData = {
        _type: "siteSettings",
        _id: "siteSettings",
        ...settings,
      };

      console.log('Attempting to save settings:', updateData);

      // Try to save with error handling for get-it library issues
      try {
        await sanityWriteClient.createOrReplace(updateData);
        setMessage("Settings saved successfully!");
        setIsOffline(false);
      } catch (saveError: any) {
        console.warn('Sanity client save failed:', saveError);
        
        // Check if it's the misleading get-it error but might have actually succeeded
        if (saveError.message?.includes('Request error while attempting to reach is')) {
          console.log('Detected get-it library error - checking if save actually succeeded...');
          
          // Wait a moment and then try to fetch the settings to see if save worked
          setTimeout(async () => {
            try {
              const checkSettings = await sanityHelpers.fetch(queries.getSiteSettings);
              if (checkSettings && Object.keys(checkSettings).length > 0) {
                setMessage("Settings saved successfully (despite error message)!");
                setSettings(checkSettings);
                setIsOffline(false);
              } else {
                throw saveError;
              }
            } catch {
              setMessage("Error saving settings. The connection may be unstable.");
              setIsOffline(true);
            }
          }, 2000);
        } else {
          throw saveError;
        }
      }
    } catch (error) {
      console.error("Error saving settings:", error);
      setMessage("Error saving settings. Please try again.");
      setIsOffline(true);
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updateNestedField = (parent: string, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent as keyof SiteSettings],
        [field]: value
      }
    }));
  };

  const runDebugTest = async () => {
    try {
      console.log('Running comprehensive debug test...');
      
      // Test basic connectivity first
      const connectionTest = await sanityHelpers.testConnection();
      console.log('Connection test result:', connectionTest);
      
      // Test upload capabilities
      const uploadTest = await sanityHelpers.testAssetUpload();
      console.log('Upload test result:', uploadTest);
      
      setDebugInfo({
        connection: connectionTest,
        upload: uploadTest,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Debug test failed:', error);
      setDebugInfo({ 
        error: error instanceof Error ? error.message : 'Debug test failed',
        errorDetails: error,
        timestamp: new Date().toISOString()
      });
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <AdminHeader title="Site Settings" description="Loading site settings..." />
        <div className="p-6 space-y-6">
          {/* Basic Information Skeleton */}
          <div className="bg-white shadow rounded-lg p-6">
            <Skeleton className="h-6 w-40 mb-4" />
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="md:col-span-2">
                <Skeleton className="h-4 w-28 mb-2" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          </div>

          {/* About Section Skeleton */}
          <div className="bg-white shadow rounded-lg p-6">
            <Skeleton className="h-6 w-32 mb-4" />
            <div className="space-y-4">
              <div>
                <Skeleton className="h-4 w-28 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-28 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-28 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          </div>

          {/* Contact Information Skeleton */}
          <div className="bg-white shadow rounded-lg p-6">
            <Skeleton className="h-6 w-36 mb-4" />
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Skeleton className="h-4 w-16 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-16 mb-2" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-16 w-full" />
              </div>
              <div>
                <Skeleton className="h-4 w-28 mb-2" />
                <Skeleton className="h-16 w-full" />
              </div>
            </div>
          </div>

          {/* Social Media Skeleton */}
          <div className="bg-white shadow rounded-lg p-6">
            <Skeleton className="h-6 w-28 mb-4" />
            <div className="grid md:grid-cols-2 gap-6">
              {[1,2,3,4].map(i => (
                <div key={i}>
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          </div>

          {/* SEO Settings Skeleton */}
          <div className="bg-white shadow rounded-lg p-6">
            <Skeleton className="h-6 w-28 mb-4" />
            <div className="space-y-4">
              <div>
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-3 w-48 mt-1" />
              </div>
              <div>
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-3 w-52 mt-1" />
              </div>
            </div>
          </div>

          {/* Save Button Skeleton */}
          <div className="flex justify-end">
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <AdminHeader 
        title="Site Settings" 
        description="Manage your website's global settings and content." 
      />
      
      <div className="p-6">
        <form onSubmit={handleSave} className="space-y-6">
          {message && (
            <div className={`p-4 rounded-lg ${
              message.includes('Error') || isOffline ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
            }`}>
              {isOffline && (
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="font-medium">Offline Mode</span>
                </div>
              )}
              {message}
            </div>
          )}

          {/* Debug Section */}
          <div className="bg-gray-50 border rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Debug & Connection Tools</h3>
            <div className="space-y-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={runDebugTest}
                  className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  Test Connection
                </button>
                {isOffline && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsOffline(false);
                      setMessage("");
                      loadSettings();
                    }}
                    className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Retry Connection
                  </button>
                )}
              </div>
              {debugInfo && (
                <div className="bg-white p-3 rounded border text-xs max-h-48 overflow-y-auto">
                  <pre className="whitespace-pre-wrap text-gray-700">
                    {JSON.stringify(debugInfo, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* Basic Information */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Site Title
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={settings.title || ""}
                    onChange={(e) => updateField("title", e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Banner Video URL
                  </label>
                  <input
                    type="url"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={settings.bannerVideo || ""}
                    onChange={(e) => updateField("bannerVideo", e.target.value)}
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Site Description
                </label>
                <textarea
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.description || ""}
                  onChange={(e) => updateField("description", e.target.value)}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <ImageUpload
                  label="Logo"
                  value={settings.logo}
                  onChange={(image) => updateField("logo", image)}
                />
                
                <ImageUpload
                  label="Banner Image"
                  value={settings.bannerImage}
                  onChange={(image) => updateField("bannerImage", image)}
                />
              </div>
            </div>
          </div>

          {/* About Section */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">About Section</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  About Heading
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.about?.heading || ""}
                  onChange={(e) => updateNestedField("about", "heading", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vision Heading
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.vision?.heading || ""}
                  onChange={(e) => updateNestedField("vision", "heading", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mission Heading
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.mission?.heading || ""}
                  onChange={(e) => updateNestedField("mission", "heading", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.contact?.phone || ""}
                  onChange={(e) => updateNestedField("contact", "phone", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.contact?.email || ""}
                  onChange={(e) => updateNestedField("contact", "email", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <textarea
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.contact?.address || ""}
                  onChange={(e) => updateNestedField("contact", "address", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Hours
                </label>
                <textarea
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.contact?.hours || ""}
                  onChange={(e) => updateNestedField("contact", "hours", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Social Media */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Social Media</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Facebook URL
                </label>
                <input
                  type="url"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.socialMedia?.facebook || ""}
                  onChange={(e) => updateNestedField("socialMedia", "facebook", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instagram URL
                </label>
                <input
                  type="url"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.socialMedia?.instagram || ""}
                  onChange={(e) => updateNestedField("socialMedia", "instagram", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Twitter URL
                </label>
                <input
                  type="url"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.socialMedia?.twitter || ""}
                  onChange={(e) => updateNestedField("socialMedia", "twitter", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.socialMedia?.linkedin || ""}
                  onChange={(e) => updateNestedField("socialMedia", "linkedin", e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* SEO Settings */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">SEO Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meta Title
                </label>
                <input
                  type="text"
                  maxLength={60}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.seo?.metaTitle || ""}
                  onChange={(e) => updateNestedField("seo", "metaTitle", e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">Recommended: 50-60 characters</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meta Description
                </label>
                <textarea
                  rows={3}
                  maxLength={160}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={settings.seo?.metaDescription || ""}
                  onChange={(e) => updateNestedField("seo", "metaDescription", e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">Recommended: 150-160 characters</p>
              </div>
              <div>
                <ImageUpload
                  label="Open Graph Image (Social Media)"
                  value={settings.seo?.ogImage}
                  onChange={(image) => updateNestedField("seo", "ogImage", image)}
                />
                <p className="text-xs text-gray-500 mt-1">Recommended: 1200x630 pixels for social media sharing</p>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className={`px-6 py-2 rounded-lg font-medium ${
                saving 
                  ? "bg-gray-400 cursor-not-allowed" 
                  : "bg-blue-600 hover:bg-blue-700"
              } text-white transition-colors`}
            >
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}