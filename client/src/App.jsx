
import { useEffect, useState } from "react";

function App() {
  const [message, setMessage] = useState("Checking server...");

  useEffect(() => {
    fetch("http://localhost:5000/api/health")
      .then((res) => res.json())
      .then((data) => setMessage(data.message))
      .catch(() => setMessage("Backend connection failed"));
  }, []);

  return (
    <div>
      <h1>SeatZen</h1>
      <p>Railway Ticket Booking System</p>
      <p>{message}</p>
    </div>
  );
}

export default App;
