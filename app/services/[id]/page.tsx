"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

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

export default function ServiceDetail({ params }: { params: Promise<{ id: string }> }) {
  const [service, setService] = useState<any>(null);
  const [aiDescription, setAiDescription] = useState("");
  const [benefits, setBenefits] = useState<string[]>([]);
  const [preparations, setPreparations] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getParams() {
      const resolvedParams = await params;
      const serviceId = parseInt(resolvedParams.id);
      const foundService = services.find(s => s.id === serviceId);
      setService(foundService);
      
      if (foundService) {
        generateAIContent(foundService);
      } else {
        setLoading(false);
      }
    }
    
    getParams();
  }, [params]);

  const generateAIContent = (service: any) => {
    setTimeout(() => {
      const descriptions: { [key: string]: string } = {
        "Swedish Massage": "A classic therapeutic massage technique using long, flowing strokes to promote relaxation and improve circulation. This gentle yet effective treatment helps reduce muscle tension and stress while promoting overall well-being.",
        "Deep Tissue Massage": "An intensive therapeutic massage targeting deep layers of muscle and connective tissue. Perfect for chronic tension, sports injuries, and muscle knots, this treatment provides lasting relief and improved mobility.",
        "Hot Stone Massage": "A luxurious treatment combining traditional massage with heated stones placed on key energy points. The warmth penetrates deep into muscles, promoting profound relaxation and enhanced healing.",
        "European Facial": "A comprehensive skincare treatment featuring deep cleansing, exfoliation, extraction, and hydration. Customized to your skin type for optimal results and a radiant complexion.",
        "Body Wrap": "A detoxifying treatment that wraps your body in nourishing ingredients to hydrate, firm, and rejuvenate your skin while promoting relaxation and well-being.",
      };

      const benefitsList: { [key: string]: string[] } = {
        "Swedish Massage": ["Reduces stress and anxiety", "Improves circulation", "Relieves muscle tension", "Promotes better sleep", "Boosts immune system"],
        "Deep Tissue Massage": ["Targets chronic pain", "Improves range of motion", "Reduces inflammation", "Breaks down scar tissue", "Enhances athletic performance"],
        "Hot Stone Massage": ["Deep muscle relaxation", "Improved circulation", "Stress relief", "Pain reduction", "Enhanced mental clarity"],
        "European Facial": ["Deep pore cleansing", "Improved skin texture", "Reduced fine lines", "Enhanced hydration", "Glowing complexion"],
        "Body Wrap": ["Skin detoxification", "Improved circulation", "Temporary inch loss", "Skin hydration", "Stress relief"],
      };

      const preparationsList: { [key: string]: string[] } = {
        "Swedish Massage": ["Arrive 15 minutes early", "Avoid heavy meals 2 hours before", "Stay hydrated", "Communicate any preferences", "Wear comfortable clothing"],
        "Deep Tissue Massage": ["Discuss any injuries or conditions", "Avoid alcohol before treatment", "Take a warm shower", "Communicate pressure preferences", "Plan rest time after"],
        "Hot Stone Massage": ["Inform about heat sensitivity", "Avoid sun exposure before", "Stay well hydrated", "Arrive early for consultation", "Wear minimal jewelry"],
        "European Facial": ["Remove makeup before arriving", "Avoid retinoids 3 days prior", "Stay hydrated", "Inform about skin allergies", "Avoid sun exposure after"],
        "Body Wrap": ["Exfoliate skin beforehand", "Stay hydrated", "Avoid tight clothing", "Plan relaxation time", "Discuss any skin conditions"],
      };

      setAiDescription(descriptions[service.name] || "Experience this premium spa service designed for your ultimate relaxation and wellness. Our expert therapists provide personalized treatment in a serene environment.");
      setBenefits(benefitsList[service.name] || ["Promotes relaxation", "Improves well-being", "Reduces stress", "Enhances mood", "Provides therapeutic benefits"]);
      setPreparations(preparationsList[service.name] || ["Arrive 15 minutes early", "Stay hydrated", "Communicate preferences", "Wear comfortable attire", "Relax and enjoy"]);
      setLoading(false);
    }, 1500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Generating personalized content with AI...</p>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Service Not Found</h1>
          <Link href="/services" className="text-blue-600 hover:text-blue-800">Back to Services</Link>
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
              <Link href="/booking" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Book Now</Link>
            </div>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-8">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-blue-200 text-sm">{service.category}</span>
                  <h1 className="text-3xl font-bold mt-2">{service.name}</h1>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{service.price}</div>
                  <div className="text-blue-200">{service.duration}</div>
                </div>
              </div>
            </div>

            <div className="p-8">
              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Description</h2>
                <p className="text-gray-600 leading-relaxed">{aiDescription}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Benefits</h3>
                  <ul className="space-y-2">
                    {benefits.map((benefit, index) => (
                      <li key={index} className="flex items-center text-gray-600">
                        <span className="text-green-500 mr-2">✓</span>
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">How to Prepare</h3>
                  <ul className="space-y-2">
                    {preparations.map((prep, index) => (
                      <li key={index} className="flex items-start text-gray-600">
                        <span className="text-blue-500 mr-2 mt-1">•</span>
                        {prep}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-8">
                <div className="flex gap-4">
                  <Link 
                    href={`/booking?service=${service.id}`}
                    className="flex-1 bg-blue-600 text-white text-center py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                  >
                    Book This Service
                  </Link>
                  <Link 
                    href="/services"
                    className="flex-1 border border-gray-300 text-gray-700 text-center py-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Browse Other Services
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}