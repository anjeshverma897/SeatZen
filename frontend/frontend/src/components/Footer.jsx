
import { Link } from "react-router-dom";
import { TrainFront } from "lucide-react";

function Footer() {
  return (
    <footer className="bg-[#071B36] text-white py-12">

      <div className="max-w-7xl mx-auto px-6">

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">

          <div>
            <div className="flex items-center gap-2">
              <TrainFront size={28} />
              <h2 className="text-2xl font-bold">SeatZen</h2>
            </div>

            <p className="text-slate-400 mt-5 text-sm leading-6">
              A modern railway reservation platform
              designed to simplify your journeys.
            </p>
          </div>

          <div>
            <h3 className="font-bold mb-4">Quick Links</h3>
            <div className="flex flex-col gap-3 text-slate-400 text-sm">
              <Link to="/">Home</Link>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-4">Services</h3>
            <div className="flex flex-col gap-3 text-slate-400 text-sm">
              <Link to="/trains">Train Search</Link>
              <Link to="/pnr-status">PNR Status</Link>
              <Link to="/bookings">My Bookings</Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-4">Contact</h3>
            <p className="text-slate-400 text-sm">
              support@seatzen.example
            </p>
          </div>

        </div>

        <div className="border-t border-slate-700 mt-12 pt-6
          text-center text-slate-400 text-sm">
          © 2026 SeatZen. Educational project.
        </div>

      </div>

    </footer>
  );
}

export default Footer;
