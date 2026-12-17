
import { ArrowRight, TrainFront } from "lucide-react";

const routes = [
  {
    from: "New Delhi",
    to: "Mumbai Central",
    duration: "15h 30m"
  },
  {
    from: "New Delhi",
    to: "Lucknow",
    duration: "6h 45m"
  },
  {
    from: "Mumbai",
    to: "Pune",
    duration: "3h 15m"
  },
  {
    from: "Bengaluru",
    to: "Chennai",
    duration: "5h 00m"
  }
];

function PopularRoutes() {
  return (
    <section className="max-w-7xl mx-auto px-6 py-20">

      <div className="mb-10">
        <p className="text-blue-700 font-semibold">
          EXPLORE DESTINATIONS
        </p>

        <h2 className="text-3xl font-bold mt-2">
          Popular Routes
        </h2>

        <p className="text-slate-500 mt-3">
          Discover some frequently explored railway routes.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">

        {routes.map((route, index) => (

          <div
            key={index}
            className="bg-white border rounded-2xl p-6
            hover:shadow-lg transition"
          >

            <TrainFront size={30} className="text-blue-700" />

            <h3 className="font-bold text-lg mt-5">
              {route.from}
            </h3>

            <div className="flex items-center gap-2 my-3 text-blue-600">
              <ArrowRight size={18} />
              <span className="text-sm">{route.duration}</span>
            </div>

            <h3 className="font-bold text-lg">
              {route.to}
            </h3>

          </div>

        ))}

      </div>

    </section>
  );
}

export default PopularRoutes;
