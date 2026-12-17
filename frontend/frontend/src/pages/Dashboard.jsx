
import { Link } from "react-router-dom";
import { TrainFront, Ticket, UserRound } from "lucide-react";

function Dashboard() {
  return (
    <div className="min-h-screen bg-slate-100">

      <nav className="bg-[#071B36] text-white p-5 flex justify-between">
        <h1 className="text-2xl font-bold flex gap-2 items-center">
          <TrainFront /> SeatZen
        </h1>

        <Link to="/" className="hover:text-blue-300">
          Home
        </Link>
      </nav>

      <main className="max-w-6xl mx-auto p-8">

        <h1 className="text-3xl font-bold">
          Welcome to SeatZen!
        </h1>

        <p className="text-slate-500 mt-2">
          Manage your railway journeys from one place.
        </p>

        <div className="grid md:grid-cols-3 gap-6 mt-10">

          <div className="bg-white p-6 rounded-xl shadow">
            <Ticket className="text-blue-700" size={35} />
            <h2 className="font-bold text-xl mt-4">
              My Bookings
            </h2>
            <p className="text-slate-500 mt-2">
              View your reservations.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <TrainFront className="text-blue-700" size={35} />
            <h2 className="font-bold text-xl mt-4">
              Search Trains
            </h2>
            <p className="text-slate-500 mt-2">
              Find your next journey.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <UserRound className="text-blue-700" size={35} />
            <h2 className="font-bold text-xl mt-4">
              My Profile
            </h2>
            <p className="text-slate-500 mt-2">
              Manage account details.
            </p>
          </div>

        </div>

      </main>
    </div>
  );
}

export default Dashboard;
