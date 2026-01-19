"use client";

import Link from "next/link";
import { ScrollFlyIn } from "@/components/ui/hero-section-3";
import { Marquee } from "@/components/ui/marquee";
import { AnimatedText } from "@/components/ui/animated-underline-text-one";
import { queries, sanityHelpers, urlFor } from "@/lib/sanity";
import { useEffect, useState } from "react";

export default function Home() {
  const [siteSettings, setSiteSettings] = useState<any>(null);

  useEffect(() => {
    const loadSiteSettings = async () => {
      try {
        const settings = await sanityHelpers.fetch(queries.getSiteSettings);
        setSiteSettings(settings);
      } catch (error) {
        console.error("Error loading site settings:", error);
      }
    };

    loadSiteSettings();
  }, []);

  const logoUrl = siteSettings?.logo ? urlFor(siteSettings.logo).width(120).height(60).url() : null;
  const bannerImageUrl = siteSettings?.bannerImage ? urlFor(siteSettings.bannerImage).width(400).height(200).url() : "https://images.unsplash.com/photo-1540555700478-4be289fbecef?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=400&q=80";
  const siteTitle = siteSettings?.title || "Debari Spa";

  return (
    <div className="min-h-screen">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <nav className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              {logoUrl ? (
                <img src={logoUrl} alt={`${siteTitle} Logo`} className="h-12 w-auto" />
              ) : (
                <h1 className="text-2xl font-bold text-blue-900">{siteTitle}</h1>
              )}
              {logoUrl && (
                <h1 className="text-2xl font-bold text-blue-900">{siteTitle}</h1>
              )}
            </div>
            <div className="space-x-6">
              <Link href="/services" className="text-blue-600 hover:text-blue-800">Services</Link>
              <Link href="/booking" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Book Now</Link>
            </div>
          </nav>
        </div>
      </header>

      <ScrollFlyIn 
        imageUrl={bannerImageUrl}
        imageAlt={siteSettings?.bannerImage?.alt || "Spa wellness elements"}
        className="bg-gradient-to-b from-blue-50 to-white"
      >
        <div className="text-center max-w-4xl mx-auto px-6">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            {siteSettings?.about?.heading || "Rejuvenate Your Mind, Body & Soul"}
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            {siteSettings?.description || "Experience luxury spa treatments and wellness services in a serene environment. Our expert therapists provide personalized care to help you achieve ultimate relaxation."}
          </p>
          <div className="mb-6">
            <AnimatedText 
              text="Book a Session"
              textClassName="text-3xl font-bold text-blue-700"
              underlineClassName="text-blue-500"
              underlineDuration={1.5}
            />
          </div>
          <div className="space-x-4">
            <Link href="/services" className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg hover:bg-blue-700 inline-block">
              View Services
            </Link>
            <Link href="/booking" className="border border-blue-600 text-blue-600 px-8 py-3 rounded-lg text-lg hover:bg-blue-50 inline-block">
              Book Appointment
            </Link>
          </div>
        </div>
      </ScrollFlyIn>

      <main className="bg-white">
        {/* Featured Services Marquee */}
        <section className="py-12 bg-blue-50">
          <div className="container mx-auto px-6 mb-8">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-2">Our Signature Services</h2>
            <p className="text-center text-gray-600">Experience luxury treatments that rejuvenate your mind, body, and soul</p>
          </div>
          <div className="relative">
            {/* Left fade */}
            <div className="absolute left-0 top-0 w-20 h-full bg-gradient-to-r from-blue-50 to-transparent z-10 pointer-events-none"></div>
            {/* Right fade */}
            <div className="absolute right-0 top-0 w-20 h-full bg-gradient-to-l from-blue-50 to-transparent z-10 pointer-events-none"></div>
            
            <div className="space-y-4">
              {/* First row */}
              <Marquee pauseOnHover className="[--duration:30s]">
                <div className="flex items-center space-x-8">
                  <div className="bg-white rounded-lg p-4 shadow-md min-w-[250px] text-center">
                    <h3 className="font-semibold text-base mb-1">Deep Tissue Massage</h3>
                    <p className="text-gray-600 text-xs">Therapeutic massage for muscle tension relief</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-md min-w-[250px] text-center">
                    <h3 className="font-semibold text-base mb-1">Facial Treatment</h3>
                    <p className="text-gray-600 text-xs">Rejuvenating skincare for glowing complexion</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-md min-w-[250px] text-center">
                    <h3 className="font-semibold text-base mb-1">Aromatherapy</h3>
                    <p className="text-gray-600 text-xs">Essential oils for relaxation and healing</p>
                  </div>
                </div>
              </Marquee>
              
              {/* Second row */}
              <Marquee pauseOnHover reverse className="[--duration:25s]">
                <div className="flex items-center space-x-8">
                  <div className="bg-white rounded-lg p-4 shadow-md min-w-[250px] text-center">
                    <h3 className="font-semibold text-base mb-1">Hot Stone Therapy</h3>
                    <p className="text-gray-600 text-xs">Warm stones for deep muscle relaxation</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-md min-w-[250px] text-center">
                    <h3 className="font-semibold text-base mb-1">Body Scrub</h3>
                    <p className="text-gray-600 text-xs">Exfoliating treatment for silky smooth skin</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-md min-w-[250px] text-center">
                    <h3 className="font-semibold text-base mb-1">Swedish Massage</h3>
                    <p className="text-gray-600 text-xs">Gentle massage for ultimate relaxation</p>
                  </div>
                </div>
              </Marquee>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-6 py-16">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center">
              </div>
              <h3 className="text-xl font-semibold mb-2">Relaxation</h3>
              <p className="text-gray-600">Unwind with our therapeutic massage and meditation services</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center">
              </div>
              <h3 className="text-xl font-semibold mb-2">Beauty</h3>
              <p className="text-gray-600">Enhance your natural beauty with our skincare treatments</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center">
              </div>
              <h3 className="text-xl font-semibold mb-2">Wellness</h3>
              <p className="text-gray-600">Restore your body's balance with holistic wellness treatments</p>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
