
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  MapPin,
  CalendarDays,
  ArrowLeftRight,
  Search
} from "lucide-react";

import { api } from "../services/api";

function SearchForm() {
  const navigate = useNavigate();

  const [from, setFrom] = useState("New Delhi");
  const [to, setTo] = useState("Mumbai Central");
  const [date, setDate] = useState("");
  const [travelClass, setTravelClass] = useState("All Classes");
  const [loading, setLoading] = useState(false);

  // Swap stations
  const swapStations = () => {
    setFrom(to);
    setTo(from);
  };

  // Search trains
  const handleSearch = async (e) => {
    e.preventDefault();

    if (!from.trim() || !to.trim() || !date) {
      alert("Please fill all journey details");
      return;
    }

    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      alert("Departure and destination must be different");
      return;
    }

    try {
      setLoading(true);

      const params = new URLSearchParams({
        source: from.trim(),
        destination: to.trim()
      });

      const result = await api(
        `/trains/search?${params.toString()}`
      );

      navigate("/search-results", {
        state: {
          trains: result.data,
          from,
          to,
          date,
          travelClass
        }
      });

    } catch (error) {
      console.error("Train search failed:", error);
      alert(error.message || "Unable to search trains");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSearch}
      className="bg-white text-slate-900 rounded-2xl shadow-xl p-6
      grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
    >

      <div>
        <label className="text-sm font-medium">From</label>

        <div className="flex items-center border rounded-xl p-3 mt-2">
          <MapPin className="text-blue-600" />

          <input
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full outline-none ml-2"
            placeholder="Departure station"
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">To</label>

        <div className="flex items-center border rounded-xl p-3 mt-2">
          <MapPin className="text-blue-600" />

          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full outline-none ml-2"
            placeholder="Destination station"
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Journey Date</label>

        <div className="flex items-center border rounded-xl p-3 mt-2">
          <CalendarDays className="text-blue-600" />

          <input
            type="date"
            value={date}
            min={new Date().toLocaleDateString("en-CA")}
            onChange={(e) => setDate(e.target.value)}
            className="w-full outline-none ml-2"
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Travel Class</label>

        <select
          value={travelClass}
          onChange={(e) => setTravelClass(e.target.value)}
          className="w-full border rounded-xl p-3 mt-2"
        >
          <option>All Classes</option>
          <option>AC First Class</option>
          <option>AC 2 Tier</option>
          <option>AC 3 Tier</option>
          <option>Sleeper</option>
          <option>General</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="lg:col-span-4 bg-blue-700 text-white rounded-xl
        py-4 flex justify-center items-center gap-2
        hover:bg-blue-800 transition disabled:opacity-60"
      >
        <Search size={20} />

        {loading ? "Searching..." : "Search Trains"}

        <ArrowLeftRight size={18} />
      </button>

    </form>
  );
}

export default SearchForm;
