"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminHeader } from "@/components/admin/admin-header";
import { useState } from "react";
import { sanityHelpers, sanityClient, sanityWriteClient } from "@/lib/sanity";

export default function TestSanityPage() {
  const [testResults, setTestResults] = useState<any[]>([]);

  const runTests = async () => {
    const results: any[] = [];
    
    // Test 1: Check environment variables
    results.push({
      test: "Environment Variables",
      status: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ? "✅ PASS" : "❌ FAIL",
      details: {
        projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "Missing",
        dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "Missing",
        apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "Missing",
        hasToken: !!process.env.SANITY_API_TOKEN
      }
    });

    // Test 2: Basic client connection
    try {
      const basicResult = await sanityClient.fetch('*[0]');
      results.push({
        test: "Basic Client Connection", 
        status: "✅ PASS",
        details: basicResult
      });
    } catch (error) {
      results.push({
        test: "Basic Client Connection",
        status: "❌ FAIL", 
        details: error
      });
    }

    // Test 3: Simple query
    try {
      const simpleResult = await sanityClient.fetch('*[_type == "siteSettings"]');
      results.push({
        test: "Site Settings Query",
        status: "✅ PASS",
        details: simpleResult
      });
    } catch (error) {
      results.push({
        test: "Site Settings Query", 
        status: "❌ FAIL",
        details: error
      });
    }

    // Test 4: Create a test document
    try {
      const createResult = await sanityWriteClient.create({
        _type: 'siteSettings',
        _id: 'test-settings',
        title: 'Test Title',
        description: 'Test Description'
      });
      results.push({
        test: "Create Document",
        status: "✅ PASS", 
        details: createResult
      });
    } catch (error) {
      results.push({
        test: "Create Document",
        status: "❌ FAIL",
        details: error
      });
    }

    setTestResults(results);
  };

  return (
    <AdminLayout>
      <AdminHeader 
        title="Sanity Connection Test" 
        description="Test Sanity CMS connection and functionality." 
      />
      
      <div className="p-6">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">Connection Tests</h3>
            <button
              onClick={runTests}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Run Tests
            </button>
          </div>

          {testResults.length > 0 && (
            <div className="space-y-4">
              {testResults.map((result, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-medium">{result.test}</h4>
                    <span className="text-sm">{result.status}</span>
                  </div>
                  <pre className="bg-gray-100 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify(result.details, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          )}

          {testResults.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              Click "Run Tests" to check Sanity connection
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}