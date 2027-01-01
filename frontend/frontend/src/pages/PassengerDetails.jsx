
import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { TrainFront, ArrowRight, UserRound } from "lucide-react";

function PassengerDetails() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    train,
    from,
    to,
    date,
    travelClass,
    inventoryId,
    selectedSeats = []
  } = location.state || {};

  const [passengers, setPassengers] = useState(
    selectedSeats.map((seat) => ({
      seatId: seat._id,
      coachNumber: seat.coachNumber,
      seatNumber: seat.seatNumber,
      name: "",
      age: "",
      gender: "Male",
      berthPreference: seat.berthType
    }))
  );

  const handleChange = (index, field, value) => {
    setPassengers((previous) =>
      previous.map((passenger, i) =>
        i === index
          ? { ...passenger, [field]: value }
          : passenger
      )
    );
  };

  const handleContinue = (e) => {
    e.preventDefault();

    const invalidPassenger = passengers.some(
      (passenger) =>
        !passenger.name.trim() ||
        !passenger.age ||
        Number(passenger.age) < 1 ||
        Number(passenger.age) > 120
    );

    if (invalidPassenger) {
      alert("Please enter valid details for every passenger.");
      return;
    }

    navigate("/booking-review", {
      state: {
        train,
        from,
        to,
        date,
        travelClass,
        inventoryId,
        selectedSeats,
        passengers
      }
    });
  };

  if (!location.state || !train || selectedSeats.length === 0) {
    return (
      <>
        <Navbar />
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold">
            Passenger details not found
          </h2>
          <Link to="/" className="text-blue-600 mt-4 inline-block">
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

        <section className="bg-[#071B36] text-white">
          <div className="max-w-5xl mx-auto px-5 py-8">
            <p className="text-blue-300 text-sm font-semibold">
              PASSENGER DETAILS
            </p>

            <h1 className="text-3xl font-bold mt-3">
              Enter passenger information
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

        <section className="max-w-5xl mx-auto px-5 py-8">

          <form onSubmit={handleContinue}>

            <div className="space-y-6">

              {passengers.map((passenger, index) => (
                <div
                  key={passenger.seatId}
                  className="bg-white rounded-2xl border border-slate-200 p-6"
                >
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-lg font-bold text-[#071B36] flex items-center gap-2">
                      <UserRound size={20} />
                      Passenger {index + 1}
                    </h2>

                    <span className="text-sm font-semibold text-blue-700 bg-blue-50 px-3 py-2 rounded-lg">
                      {passenger.coachNumber} - {passenger.seatNumber}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={passenger.name}
                        onChange={(e) =>
                          handleChange(index, "name", e.target.value)
                        }
                        placeholder="Enter passenger name"
                        className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-600"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Age
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="120"
                        value={passenger.age}
                        onChange={(e) =>
                          handleChange(index, "age", e.target.value)
                        }
                        placeholder="Enter age"
                        className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-600"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Gender
                      </label>
                      <select
                        value={passenger.gender}
                        onChange={(e) =>
                          handleChange(index, "gender", e.target.value)
                        }
                        className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-600"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Berth Preference
                      </label>
                      <select
                        value={passenger.berthPreference}
                        onChange={(e) =>
                          handleChange(
                            index,
                            "berthPreference",
                            e.target.value
                          )
                        }
                        className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-600"
                      >
                        <option value="LOWER">Lower</option>
                        <option value="MIDDLE">Middle</option>
                        <option value="UPPER">Upper</option>
                        <option value="SIDE_LOWER">Side Lower</option>
                        <option value="SIDE_UPPER">Side Upper</option>
                        <option value="SEAT">Seat</option>
                      </select>
                    </div>

                  </div>
                </div>
              ))}

            </div>

            <div className="bg-white rounded-xl p-5 mt-6 flex flex-wrap justify-between items-center gap-4">
              <p className="text-slate-600">
                Total passengers:{" "}
                <strong>{passengers.length}</strong>
              </p>

              <button
                type="submit"
                className="bg-blue-700 hover:bg-blue-800 text-white px-7 py-3 rounded-xl font-semibold flex items-center gap-2"
              >
                Continue to Review
                <ArrowRight size={19} />
              </button>
            </div>

          </form>
        </section>
      </main>
    </>
  );
}

export default PassengerDetails;
