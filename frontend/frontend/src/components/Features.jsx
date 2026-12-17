
import {
  Search,
  Armchair,
  CreditCard,
  Headphones
} from "lucide-react";

const features = [
  {
    icon: Search,
    title: "Smart Train Search",
    description: "Find trains using your source and destination."
  },
  {
    icon: Armchair,
    title: "Seat Selection",
    description: "Choose your preferred seats and coach."
  },
  {
    icon: CreditCard,
    title: "Simple Payments",
    description: "Experience a streamlined payment interface."
  },
  {
    icon: Headphones,
    title: "Easy Support",
    description: "Get assistance throughout your booking journey."
  }
];

function Features() {
  return (
    <section className="bg-slate-100 py-20">

      <div className="max-w-7xl mx-auto px-6">

        <h2 className="text-3xl font-bold text-center">
          Why Choose SeatZen?
        </h2>

        <p className="text-center text-slate-500 mt-3 mb-12">
          Everything you need for a smoother booking experience.
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {features.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={index}
                className="bg-white p-7 rounded-2xl
                hover:shadow-lg transition"
              >
                <div className="bg-blue-50 p-4 rounded-xl
                  inline-block">
                  <Icon size={28} className="text-blue-700" />
                </div>

                <h3 className="font-bold text-lg mt-5">
                  {item.title}
                </h3>

                <p className="text-slate-500 text-sm mt-3 leading-6">
                  {item.description}
                </p>
              </div>
            );
          })}

        </div>

      </div>

    </section>
  );
}

export default Features;
