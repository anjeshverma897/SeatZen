
import { Link } from "react-router-dom";
import {
  TrainFront,
  Menu,
  UserRound
} from "lucide-react";

function Navbar() {
  return (
    <nav className="bg-[#071B36] text-white">
      <div className="max-w-7xl mx-auto px-6 py-4 flex
        justify-between items-center">

        <Link to="/" className="flex items-center gap-2">
          <TrainFront size={32} className="text-blue-400" />
          <span className="text-2xl font-bold">SeatZen</span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm">
          <Link to="/">Home</Link>
          <Link to="/trains">Trains</Link>
          <Link to="/pnr-status">PNR Status</Link>
          <Link to="/bookings">My Bookings</Link>
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link to="/login"
            className="border border-slate-400 px-5 py-2 rounded-lg">
            Login
          </Link>

          <Link to="/register"
            className="bg-blue-600 px-5 py-2 rounded-lg">
            Register
          </Link>
        </div>

        <button className="md:hidden">
          <Menu size={26} />
        </button>

      </div>
    </nav>
  );
}

export default Navbar;
