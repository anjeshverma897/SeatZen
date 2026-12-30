
import { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { api } from "../services/api";

import {
  TrainFront,
  Armchair,
  ArrowRight,
  LoaderCircle,
  AlertCircle
} from "lucide-react";

function SeatSelection() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    train,
    from,
    to,
    date,
    travelClass
  } = location.state || {};

  const [inventory, setInventory] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch seat inventory from backend
  useEffect(() => {
    if (!train?._id || !date || !travelClass) {
      setError("Journey details are missing. Please search again.");
      setLoading(false);
      return;
    }

    const fetchSeats = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          trainId: train._id,
          journeyDate: date,
          travelClass
        });

        const result = await api(
          `/seat-inventory/availability?${params.toString()}`
        );

        setInventory(result.data);

      } catch (err) {
        console.error("Seat inventory error:", err);
        setError(err.message || "Unable to load seats.");
      } finally {
        setLoading(false);
      }
    };

    fetchSeats();
  }, [train?._id, date, travelClass]);

  // Select or deselect a seat
  const toggleSeat = (seat) => {
    if (seat.status !== "AVAILABLE") return;

    setSelectedSeats(previous => {
      const alreadySelected = previous.some(
        item => item._id === seat._id
      );

      if (alreadySelected) {
        return previous.filter(
          item => item._id !== seat._id
        );
      }

      return [...previous, seat];
    });
  };

  // Continue to passenger details
  const handleContinue = () => {
    if (selectedSeats.length === 0) {
      alert("Please select at least one seat.");
      return;
    }

    navigate("/passenger-details", {
      state: {
        train,
        from,
        to,
        date,
        travelClass,
        inventoryId: inventory._id,
        selectedSeats
      }
    });
  };

  // Missing journey details
  if (!location.state) {
    return (
      <>
        <Navbar />

        <div className="text-center py-20 px-5">
          <h2 className="text-2xl font-bold">
            Journey details not found
          </h2>

          <Link
            to="/"
            className="text-blue-600 mt-4 inline-block"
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

        {/* Header */}
        <section className="bg-[#071B36] text-white">
          <div className="max-w-7xl mx-auto px-5 py-8">

            <p className="text-blue-300 text-sm font-semibold">
              SEAT SELECTION
            </p>

            <h1 className="text-2xl md:text-3xl font-bold mt-3">
              Select your seats
            </h1>

            <div className="flex flex-wrap gap-4 mt-4 text-sm text-slate-300">

              <span className="flex items-center gap-2">
                <TrainFront size={18} />
                {train.trainName}
              </span>

              <span>{from} → {to}</span>
              <span>{date}</span>
              <span>Class: {travelClass}</span>

            </div>

          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-5 py-6 md:py-8">

          {/* Loading */}
          {loading && (
            <div className="bg-white rounded-xl p-12 text-center">

              <LoaderCircle
                size={35}
                className="animate-spin mx-auto text-blue-600"
              />

              <p className="mt-4 text-slate-600">
                Loading available seats...
              </p>

            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="bg-white rounded-xl p-8 text-center">

              <AlertCircle
                size={40}
                className="mx-auto text-red-500"
              />

              <h2 className="text-xl font-bold mt-3">
                Unable to load seats
              </h2>

              <p className="text-slate-500 mt-2">
                {error}
              </p>

              <Link
                to="/"
                className="inline-block mt-5 bg-blue-700 text-white px-6 py-3 rounded-lg"
              >
                Search Again
              </Link>

            </div>
          )}

          {/* Seat layout */}
          {!loading && !error && inventory && (

            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] gap-6 items-start">

              {/* Seats container */}
              <div className="min-w-0 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 md:p-7">

                {/* Seat heading */}
                <div className="flex flex-wrap justify-between items-center gap-4">

                  <div>
                    <h2 className="text-xl font-bold text-[#071B36]">
                      Available Seats
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                      Select your preferred seats
                    </p>
                  </div>

                  <span className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-semibold">
                    {inventory.availableSeats} available
                  </span>

                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-5 mt-6 text-sm">

                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-white border-2 border-slate-300" />
                    Available
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-blue-600" />
                    Selected
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-slate-400" />
                    Booked / Locked
                  </div>

                </div>

                {/* Coach sections */}
                <div className="mt-8 space-y-8">

                  {inventory.coaches?.map(coach => {

                    const coachSeats = inventory.seats?.filter(
                      seat => seat.coachNumber === coach.coachNumber
                    ) || [];

                    return (
                      <div
                        key={coach.coachNumber}
                        className="border border-slate-200 rounded-xl p-3 sm:p-4"
                      >

                        {/* Coach heading */}
                        <div className="flex flex-wrap justify-between items-center gap-2 mb-5">

                          <h3 className="font-bold text-lg text-[#071B36]">
                            Coach {coach.coachNumber}
                          </h3>

                          <span className="text-sm text-slate-500">
                            {coach.availableSeats} / {coach.totalSeats} available
                          </span>

                        </div>

                        {/* Seats grid */}
                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 sm:gap-3">

                          {coachSeats.map(seat => {

                            const isSelected = selectedSeats.some(
                              item => item._id === seat._id
                            );

                            const isAvailable = seat.status === "AVAILABLE";

                            return (
                              <button
                                key={seat._id}
                                type="button"
                                disabled={!isAvailable}
                                onClick={() => toggleSeat(seat)}
                                title={`${coach.coachNumber}-${seat.seatNumber} | ${seat.berthType} | ${seat.status}`}
                                aria-pressed={isSelected}
                                className={`
                                  min-h-16 rounded-lg border-2
                                  flex flex-col items-center justify-center
                                  transition duration-200
                                  ${
                                    isSelected
                                      ? "bg-blue-600 border-blue-600 text-white"
                                      : isAvailable
                                        ? "bg-white border-slate-200 text-slate-700 hover:border-blue-500 hover:bg-blue-50"
                                        : "bg-slate-300 border-slate-300 text-slate-500 cursor-not-allowed"
                                  }
                                `}
                              >

                                <Armchair size={19} />

                                <span className="text-xs font-bold mt-1">
                                  {seat.seatNumber}
                                </span>

                              </button>
                            );
                          })}

                        </div>

                        {coachSeats.length === 0 && (
                          <p className="text-center text-slate-400 py-5">
                            No seats configured for this coach.
                          </p>
                        )}

                      </div>
                    );
                  })}

                  {(!inventory.seats || inventory.seats.length === 0) && (
                    <p className="text-center text-slate-500 py-8">
                      No seats configured for this journey.
                    </p>
                  )}

                </div>

              </div>

              {/* Booking summary */}
              <aside className="min-w-0 w-full bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 h-fit overflow-hidden lg:sticky lg:top-5">

                <h2 className="text-xl font-bold text-[#071B36]">
                  Booking Summary
                </h2>

                <div className="border-t border-slate-200 my-5" />

                {/* Journey information */}
                <div className="space-y-4 text-sm">

                  <div className="flex justify-between items-start gap-3">
                    <span className="text-slate-500 shrink-0">
                      Train
                    </span>

                    <span className="font-semibold text-right break-words">
                      {train.trainNumber}
                    </span>
                  </div>

                  <div className="flex justify-between items-start gap-3">
                    <span className="text-slate-500 shrink-0">
                      Journey
                    </span>

                    <span className="font-semibold text-right break-words">
                      {from} → {to}
                    </span>
                  </div>

                  <div className="flex justify-between items-start gap-3">
                    <span className="text-slate-500 shrink-0">
                      Journey date
                    </span>

                    <span className="font-semibold text-right">
                      {date}
                    </span>
                  </div>

                  <div className="flex justify-between items-start gap-3">
                    <span className="text-slate-500 shrink-0">
                      Travel class
                    </span>

                    <span className="font-semibold text-right">
                      {travelClass}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">
                      Selected seats
                    </span>

                    <span className="font-bold text-blue-700">
                      {selectedSeats.length}
                    </span>
                  </div>

                </div>

                <div className="border-t border-slate-200 my-5" />

                {/* Selected seats */}
                <h3 className="font-semibold mb-3">
                  Your selected seats
                </h3>

                {selectedSeats.length === 0 ? (

                  <p className="text-sm text-slate-400">
                    No seats selected yet.
                  </p>

                ) : (

                  <div className="space-y-2 max-h-52 overflow-y-auto">

                    {selectedSeats.map(seat => (

                      <div
                        key={seat._id}
                        className="flex justify-between items-center gap-3 bg-blue-50 text-blue-900 rounded-lg px-3 py-2 text-sm"
                      >

                        <span className="font-semibold">
                          {seat.coachNumber} - {seat.seatNumber}
                        </span>

                        <span className="text-xs">
                          {seat.berthType}
                        </span>

                      </div>

                    ))}

                  </div>
                )}

                {/* Continue button */}
                <button
                  type="button"
                  onClick={handleContinue}
                  disabled={selectedSeats.length === 0}
                  className="w-full mt-6 bg-blue-700 text-white rounded-xl py-3 font-semibold flex items-center justify-center gap-2 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition"
                >
                  Continue
                  <ArrowRight size={19} />
                </button>

                <p className="text-xs text-slate-400 text-center mt-3">
                  Seat availability will be checked again during booking.
                </p>

              </aside>

            </div>
          )}

        </section>

      </main>
    </>
  );
}

export default SeatSelection;
