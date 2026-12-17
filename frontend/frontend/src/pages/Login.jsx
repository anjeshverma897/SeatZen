
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { TrainFront, Mail, Lock } from "lucide-react";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      alert("Please fill all fields");
      return;
    }

    console.log(formData);

    // Backend API integration will come next.
    alert("Login form submitted!");
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-5">

      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8">

        <Link to="/" className="flex justify-center items-center gap-2 mb-8">
          <TrainFront size={35} className="text-blue-700" />
          <h1 className="text-3xl font-bold text-[#071B36]">
            SeatZen
          </h1>
        </Link>

        <h2 className="text-2xl font-bold text-center">
          Welcome Back!
        </h2>

        <p className="text-slate-500 text-center mt-2 mb-8">
          Login to manage your train journeys.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="font-medium text-sm">Email Address</label>

            <div className="flex items-center border rounded-xl px-3 mt-2">
              <Mail size={20} className="text-slate-400" />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="font-medium text-sm">Password</label>

            <div className="flex items-center border rounded-xl px-3 mt-2">
              <Lock size={20} className="text-slate-400" />

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password"
                className="w-full p-3 outline-none"
              />
            </div>
          </div>

          <div className="text-right">
            <Link to="/forgot-password"
              className="text-blue-700 text-sm">
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-700 text-white py-3 rounded-xl
            font-semibold hover:bg-blue-800 transition"
          >
            Login
          </button>

        </form>

        <p className="text-center text-sm mt-7 text-slate-600">
          Don't have an account?
          <Link to="/register" className="text-blue-700 font-semibold ml-1">
            Register
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Login;

