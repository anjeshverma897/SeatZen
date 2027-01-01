
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import Navbar from "../components/Navbar";
import { api } from "../services/api";
import {
  TrainFront,
  UserRound,
  Ticket,
  ArrowRight
} from "lucide-react";

function BookingReview() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  if (!state || !state.train || !state.passengers?.length) {
    return (
      <>
        <Navbar />
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold">Booking details not found</h2>
          <Link to="/" className="text-blue-600 mt-4 inline-block">
            Return Home
          </Link>
        </div>
      </>
    );
  }

  const {
    train,
    from,
    to,
    date,
    travelClass,
    passengers
  } = state;

  const handleConfirmBooking = async () => {
    try {
      setLoading(true);

      const result = await api("/bookings", {
        method: "POST",
        body: JSON.stringify({
          trainId: train._id,
          journeyDate: date,
          travelClass,
          seatIds: passengers.map(p => p.seatId),
          passengers: passengers.map(p => ({
            name: p.name.trim(),
            age: Number(p.age),
            gender: p.gender.toUpperCase()
          }))
        })
      });

      navigate("/booking-confirmation", {
        state: {
          booking: result.data
        }
      });

    } catch (error) {
      alert(error.message || "Booking failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-slate-100 py-10 px-5">
        <div className="max-w-4xl mx-auto">

          <h1 className="text-3xl font-bold text-[#071B36]">
            Review Your Booking
          </h1>

          <p className="text-slate-500 mt-2">
            Check all details before confirming your reservation.
          </p>

          <div className="bg-white rounded-xl border p-6 mt-8">
            <h2 className="font-bold text-xl flex items-center gap-2">
              <TrainFront className="text-blue-600" />
              {train.trainName}
            </h2>

            <p className="text-slate-500 mt-2">
              Train No: {train.trainNumber}
            </p>

            <div className="grid grid-cols-2 gap-5 mt-6">
              <div>
                <p className="text-sm text-slate-500">From</p>
                <h3 className="font-bold">{from}</h3>
              </div>

              <div>
                <p className="text-sm text-slate-500">To</p>
                <h3 className="font-bold">{to}</h3>
              </div>

              <div>
                <p className="text-sm text-slate-500">Journey Date</p>
                <h3 className="font-bold">{date}</h3>
              </div>

              <div>
                <p className="text-sm text-slate-500">Travel Class</p>
                <h3 className="font-bold">{travelClass}</h3>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6 mt-6">
            <h2 className="font-bold text-xl flex items-center gap-2 mb-5">
              <UserRound className="text-blue-600" />
              Passenger Information
            </h2>

            {passengers.map((p, index) => (
              <div
                key={p.seatId}
                className="border-b last:border-0 py-4"
              >
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      Passenger {index + 1}: {p.name}
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Age: {p.age} · Gender: {p.gender}
                    </p>
                  </div>

                  <span className="text-sm font-semibold text-blue-700">
                    {p.coachNumber}-{p.seatNumber}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border p-6 mt-6">
            <div className="flex items-center gap-2 font-bold text-lg">
              <Ticket className="text-blue-600" />
              Booking Summary
            </div>

            <p className="text-slate-500 mt-3">
              Total passengers: {passengers.length}
            </p>

            <p className="text-sm text-slate-500 mt-2">
              Payment integration will be added in a later phase.
            </p>

            <button
              onClick={handleConfirmBooking}
              disabled={loading}
              className="w-full mt-6 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white py-4 rounded-xl font-semibold flex justify-center items-center gap-2"
            >
              {loading ? "Processing..." : "Confirm Booking"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </div>

        </div>
      </main>
    </>
  );
}

export default BookingReview;
