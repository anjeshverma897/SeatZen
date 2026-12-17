
import SearchForm from "./SearchForm";
import { ShieldCheck, Clock, Ticket } from "lucide-react";

function Hero() {
  return (
    <section className="bg-[#071B36] text-white">
      <div className="max-w-7xl mx-auto px-6 pt-20 pb-24">

        <div className="max-w-3xl mb-12">
          <span className="bg-blue-900 text-blue-200 px-4 py-2 rounded-full text-sm">
            Your journey starts here
          </span>

          <h1 className="text-4xl md:text-6xl font-bold leading-tight mt-7">
            Travel Smarter.
            <span className="text-blue-400"> Travel Better.</span>
          </h1>

          <p className="text-slate-300 mt-6 text-lg">
            Discover trains, plan your journey and book tickets
            effortlessly with SeatZen.
          </p>
        </div>

        <SearchForm />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-14">
          {[
            { icon: ShieldCheck, title: "Secure Booking", text: "Designed for safer journeys" },
            { icon: Clock, title: "Quick Search", text: "Find trains easily" },
            { icon: Ticket, title: "Easy Booking", text: "A simple booking experience" }
          ].map((item, index) => {
            const Icon = item.icon;

            return (
              <div key={index} className="flex gap-3 items-center">
                <Icon size={30} className="text-blue-400" />
                <div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-sm text-slate-400">{item.text}</p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

export default Hero;
