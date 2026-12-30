
import { useLocation, Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import {
  TrainFront,
  Clock,
  ArrowRight,
  CalendarDays,
  MapPin,
  ArrowRightLeft,
  Armchair
} from "lucide-react";

function SearchResults() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    trains = [],
    from,
    to,
    date,
    travelClass
  } = location.state || {};

  const classMap = {
    "AC First Class": "1A",
    "AC 2 Tier": "2A",
    "AC 3 Tier": "3A",
    "Sleeper": "SL",
    "General": "SL"
  };

  const classNames = {
    "1A": "AC First Class",
    "2A": "AC 2 Tier",
    "3A": "AC 3 Tier",
    "SL": "Sleeper",
    "CC": "AC Chair Car",
    "EC": "Executive Chair Car"
  };

  const filteredTrains = travelClass === "All Classes"
    ? trains
    : trains.filter(train =>
        train.classes?.some(
          item => item.classCode === classMap[travelClass]
        )
      );

  // Match station name or station code.
  // Also supports partial station names like Bhopal -> Bhopal Junction.
  const getStop = (train, station) => {
    const search = station?.trim().toLowerCase();

    return train.stops?.find(stop => {
      const name = stop.stationName?.trim().toLowerCase();
      const code = stop.stationCode?.trim().toLowerCase();

      return (
        name === search ||
        code === search ||
        name?.startsWith(search + " ") ||
        name?.includes(search)
      );
    });
  };

  const handleViewSeats = (train, item) => {
    navigate("/seat-selection", {
      state: {
        train,
        from,
        to,
        date,
        travelClass: item.classCode
      }
    });
  };

  if (!location.state) {
    return (
      <>
        <Navbar />

        <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-5">
          <TrainFront size={55} className="text-blue-600" />

          <h2 className="text-2xl font-bold mt-5">
            No search details found
          </h2>

          <p className="text-slate-500 mt-2">
            Please search for trains first.
          </p>

          <Link
            to="/"
            className="bg-blue-700 text-white px-6 py-3 rounded-lg mt-5"
          >
            Return to Home
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-100">

        {/* Search summary */}
        <section className="bg-[#071B36] text-white">
          <div className="max-w-7xl mx-auto px-5 py-10">

            <p className="text-blue-300 font-semibold text-sm tracking-wider">
              TRAIN SEARCH RESULTS
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-4">
              <h1 className="text-3xl md:text-4xl font-bold">
                {from}
              </h1>

              <ArrowRight size={28} className="text-blue-400" />

              <h1 className="text-3xl md:text-4xl font-bold">
                {to}
              </h1>
            </div>

            <div className="flex flex-wrap gap-5 mt-5 text-slate-300 text-sm">
              <span className="flex items-center gap-2">
                <CalendarDays size={17} />
                Journey date: {date}
              </span>

              <span className="flex items-center gap-2">
                <Armchair size={17} />
                Class: {travelClass}
              </span>
            </div>

            <div className="mt-6 flex flex-wrap justify-between items-center gap-4">
              <p className="font-semibold">
                {filteredTrains.length} trains found
              </p>

              <Link
                to="/"
                className="border border-blue-300 text-blue-200 px-5 py-2 rounded-lg hover:bg-blue-900 transition"
              >
                Modify Search
              </Link>
            </div>

          </div>
        </section>

        {/* Results */}
        <section className="max-w-7xl mx-auto px-5 py-10">

          {filteredTrains.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center">

              <TrainFront
                size={55}
                className="mx-auto text-slate-400"
              />

              <h2 className="text-2xl font-bold mt-5">
                No trains found
              </h2>

              <p className="text-slate-500 mt-2">
                Try another station, date or travel class.
              </p>

              <Link
                to="/"
                className="inline-block mt-6 bg-blue-700 text-white px-6 py-3 rounded-lg hover:bg-blue-800"
              >
                Search Again
              </Link>

            </div>
          ) : (
            <div className="space-y-6">

              {filteredTrains.map(train => {
                const departure = getStop(train, from);
                const arrival = getStop(train, to);

                const availableClasses = train.classes?.filter(item =>
                  travelClass === "All Classes" ||
                  item.classCode === classMap[travelClass]
                ) || [];

                return (
                  <div
                    key={train._id}
                    className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition overflow-hidden"
                  >

                    {/* Train heading */}
                    <div className="flex flex-wrap justify-between items-center gap-4 p-6">

                      <div className="flex items-center gap-4">
                        <div className="bg-blue-50 text-blue-700 p-3 rounded-xl">
                          <TrainFront size={30} />
                        </div>

                        <div>
                          <h2 className="text-xl font-bold text-slate-900">
                            {train.trainName}
                          </h2>

                          <p className="text-sm text-slate-500 mt-1">
                            Train No: {train.trainNumber}
                          </p>
                        </div>
                      </div>

                      <div className="text-sm text-green-700 font-semibold bg-green-50 px-4 py-2 rounded-lg">
                        {train.runningDays?.join(" · ")}
                      </div>

                    </div>

                    {/* Journey information */}
                    <div className="mx-6 border-t border-slate-100" />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center p-6">

                      {/* Departure */}
                      <div>
                        <p className="text-sm text-slate-500 mb-2">
                          Departure
                        </p>

                        <h3 className="text-3xl font-bold text-[#071B36]">
                          {departure?.departureTime ||
                            departure?.arrivalTime || "--"}
                        </h3>

                        <p className="font-semibold mt-1">
                          {departure?.stationName || from}
                        </p>

                        <p className="text-sm text-slate-500">
                          {departure?.stationCode || ""}
                        </p>
                      </div>

                      {/* Journey line */}
                      <div className="flex flex-col items-center text-slate-500">
                        <Clock size={22} className="text-blue-600" />

                        <p className="text-sm mt-2">
                          Train journey
                        </p>

                        <div className="w-full flex items-center gap-2 mt-3">
                          <div className="h-2 w-2 rounded-full bg-blue-600" />

                          <div className="flex-1 border-t-2 border-dashed border-blue-300" />

                          <TrainFront size={22} className="text-blue-600" />

                          <div className="flex-1 border-t-2 border-dashed border-blue-300" />

                          <div className="h-2 w-2 rounded-full bg-blue-600" />
                        </div>
                      </div>

                      {/* Arrival */}
                      <div className="md:text-right">
                        <p className="text-sm text-slate-500 mb-2">
                          Arrival
                        </p>

                        <h3 className="text-3xl font-bold text-[#071B36]">
                          {arrival?.arrivalTime ||
                            arrival?.departureTime || "--"}
                        </h3>

                        <p className="font-semibold mt-1">
                          {arrival?.stationName || to}
                        </p>

                        <p className="text-sm text-slate-500">
                          {arrival?.stationCode || ""}
                        </p>
                      </div>

                    </div>

                    {/* Travel classes */}
                    <div className="bg-slate-50 border-t border-slate-200 p-6">

                      <h3 className="font-bold text-slate-800 mb-4">
                        Select Travel Class
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                        {availableClasses.map(item => (
                          <div
                            key={item.classCode}
                            className="bg-white border border-slate-200 rounded-xl p-4 hover:border-blue-500 hover:shadow-sm transition"
                          >

                            <div className="flex justify-between items-center">
                              <span className="text-lg font-bold text-[#071B36]">
                                {item.classCode}
                              </span>

                              <Armchair
                                size={20}
                                className="text-blue-600"
                              />
                            </div>

                            <p className="text-sm text-slate-500 mt-1">
                              {classNames[item.classCode] || item.classCode}
                            </p>

                            <p className="text-xs text-slate-500 mt-3">
                              {item.totalSeats} configured seats
                            </p>

                            <button
                              onClick={() => handleViewSeats(train, item)}
                              className="w-full mt-4 bg-[#071B36] text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
                            >
                              View Seats
                            </button>

                          </div>
                        ))}

                      </div>

                    </div>

                  </div>
                );
              })}

            </div>
          )}

        </section>

      </main>
    </>
  );
}

export default SearchResults;
