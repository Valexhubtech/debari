import Link from "next/link";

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

export default function Services() {
  const categories = [...new Set(services.map(service => service.category))];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <nav className="flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold text-blue-900">Debari Spa</Link>
            <div className="space-x-6">
              <Link href="/" className="text-gray-600 hover:text-blue-600">Home</Link>
              <Link href="/booking" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Book Now</Link>
            </div>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Our Services</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover our comprehensive range of spa and wellness services designed to rejuvenate your mind, body, and spirit.
          </p>
        </div>

        {categories.map(category => (
          <div key={category} className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 border-b border-gray-200 pb-2">
              {category}
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services
                .filter(service => service.category === category)
                .map(service => (
                  <div key={service.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{service.name}</h3>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-2xl font-bold text-blue-600">{service.price}</span>
                      <span className="text-gray-500">{service.duration}</span>
                    </div>
                    <div className="space-y-2">
                      <Link 
                        href={`/services/${service.id}`}
                        className="block w-full bg-blue-600 text-white text-center py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Learn More
                      </Link>
                      <Link 
                        href={`/booking?service=${service.id}`}
                        className="block w-full border border-blue-600 text-blue-600 text-center py-2 rounded-lg hover:bg-blue-50 transition-colors"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}