
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  TrainFront,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Ticket,
  MapPin,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const TRAIN_IMAGE =
  "https://commons.wikimedia.org/wiki/Special:FilePath/Vande_Bharat_Express_train.jpg";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(formData);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    display: "block",
    width: "100%",
    height: "58px",
    boxSizing: "border-box",
    paddingLeft: "52px",
    paddingRight: "48px",
    borderRadius: "12px",
    backgroundColor: "#353142",
    border: "1px solid #494457",
    color: "#ffffff",
    fontSize: "16px",
    lineHeight: "1.4",
    outline: "none",
  };

  const iconStyle = {
    position: "absolute",
    left: "17px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#9992ad",
    pointerEvents: "none",
    zIndex: 2,
  };

  return (
    <main className="min-h-screen w-full bg-[#777185] flex items-center justify-center p-4 sm:p-6">

      {/* MAIN LOGIN CARD */}
      <div className="w-full max-w-[1240px] grid grid-cols-1 lg:grid-cols-2 gap-3 rounded-2xl bg-[#211e2c] p-3 sm:p-4 shadow-2xl">

        {/* ================================= */}
        {/* LEFT PANEL */}
        {/* ================================= */}

        <section className="relative min-w-0 min-h-[580px] lg:min-h-[690px] rounded-xl overflow-hidden bg-[#292044]">

          {/* Vande Bharat image */}
          {!imageError ? (
            <img
              src={TRAIN_IMAGE}
              alt="Vande Bharat Express train"
              onError={() => setImageError(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#6651b5] via-[#34275d] to-[#171326] flex items-center justify-center">
              <div className="text-center text-white/70 px-6">
                <TrainFront size={65} className="mx-auto mb-4" />
                <p className="text-lg font-semibold">
                  Vande Bharat Express
                </p>
                <p className="text-sm mt-2">
                  Add a train photograph to display it here.
                </p>
              </div>
            </div>
          )}

          {/* Image overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#171326]/60 via-transparent to-[#100e1d]/95 pointer-events-none" />

          {/* TOP HEADER */}
          <div className="relative z-10 flex items-center justify-between gap-3 p-5 sm:p-8">

            <Link to="/" className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-white/15 border border-white/20 backdrop-blur-md flex items-center justify-center">
                <TrainFront size={27} className="text-white" />
              </div>

              <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Seat<span className="text-[#b9a6ff]">Zen</span>
              </span>
            </Link>

            <Link
              to="/"
              className="shrink-0 flex items-center gap-2 rounded-full bg-white/15 border border-white/20 px-3 sm:px-4 py-2 text-xs sm:text-sm text-white hover:bg-white/25 transition"
            >
              Back to website
              <ArrowRight size={15} />
            </Link>
          </div>

          {/* LEFT BOTTOM CONTENT */}
          <div className="absolute bottom-0 left-0 right-0 z-10 p-6 sm:p-9 lg:p-10">

            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/20 px-4 py-2 text-xs sm:text-sm text-white mb-6">
              <TrainFront size={16} />
              EXPERIENCE INDIAN RAILWAYS
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.15] text-white">
              Every Journey,
              <span className="block text-[#c2afff] mt-2">
                A New Experience.
              </span>
            </h1>

            <p className="mt-5 max-w-md text-sm sm:text-base text-white/80 leading-7">
              Discover destinations, explore trains, and make
              every railway journey memorable with SeatZen.
            </p>

            {/* FEATURED TRAIN */}
            <div className="mt-7 p-5 rounded-2xl bg-black/40 backdrop-blur-md border border-white/20">

              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-3">
                    <Ticket size={16} className="text-[#c2afff]" />
                    <span className="text-xs tracking-wider font-semibold text-white/70">
                      FEATURED TRAIN
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    Vande Bharat Express
                  </h2>

                  <p className="text-sm text-white/70 mt-2">
                    Experience modern Indian rail travel.
                  </p>
                </div>

                <div className="w-12 h-12 shrink-0 rounded-xl bg-white/15 flex items-center justify-center">
                  <TrainFront size={26} className="text-[#c2afff]" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-6 text-xs text-white/65">
              <MapPin size={15} />
              Connecting journeys across India
            </div>

          </div>
        </section>

        {/* ================================= */}
        {/* RIGHT PANEL - LOGIN */}
        {/* ================================= */}

        <section className="min-w-0 w-full flex items-center justify-center px-5 py-12 sm:px-10 sm:py-14 lg:px-12 xl:px-16">

          <div className="w-full max-w-[420px]">

            {/* FORM HEADER */}
            <div className="mb-9">

              <div className="w-16 h-16 rounded-2xl bg-[#765bc9]/20 border border-[#9b83ec]/20 flex items-center justify-center mb-7">
                <ShieldCheck size={32} className="text-[#b7a5ff]" />
              </div>

              <p className="text-sm font-bold tracking-[3px] text-[#b7a5ff] mb-4">
                WELCOME BACK TO SEATZEN
              </p>

              <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
                Sign in to your account
              </h2>

              <p className="mt-4 text-sm text-gray-400">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="text-[#b7a5ff] underline underline-offset-4 hover:text-white"
                >
                  Sign up
                </Link>
              </p>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-400/20 text-red-300 text-sm">
                {error}
              </div>
            )}

            {/* LOGIN FORM */}
            <form onSubmit={handleSubmit}>

              {/* EMAIL */}
              <div className="mb-6">
                <label
                  htmlFor="login-email"
                  className="block text-sm font-semibold text-gray-300 mb-3"
                >
                  Email address
                </label>

                <div className="relative w-full">
                  <Mail size={20} style={iconStyle} />

                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                    style={inputStyle}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "#9d85f5";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "#494457";
                    }}
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="mb-8">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-gray-300 mb-3"
                >
                  Password
                </label>

                <div className="relative w-full">
                  <Lock size={20} style={iconStyle} />

                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    style={inputStyle}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = "#9d85f5";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = "#494457";
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white z-10"
                  >
                    {showPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
              </div>

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[58px] rounded-xl bg-gradient-to-r from-[#6953c8] to-[#8564d8] hover:from-[#7964d9] hover:to-[#9674e8] text-white font-bold flex items-center justify-center gap-3 shadow-lg shadow-purple-900/20 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? "Signing in..." : "Sign in to SeatZen"}

                {!loading && <ArrowRight size={21} />}
              </button>
            </form>

            {/* DIVIDER */}
            <div className="flex items-center gap-4 my-8">
              <div className="h-px flex-1 bg-[#454052]" />
              <span className="text-xs text-gray-500 whitespace-nowrap">
                YOUR JOURNEY STARTS HERE
              </span>
              <div className="h-px flex-1 bg-[#454052]" />
            </div>

            {/* REGISTER LINK */}
            <div className="text-center">
              <p className="text-sm text-gray-400 mb-4">
                New to SeatZen?
              </p>

              <Link
                to="/register"
                className="w-full min-h-[54px] rounded-xl border border-[#62567e] text-white font-semibold flex items-center justify-center hover:bg-white/5 hover:border-[#a995ff] transition"
              >
                Create a new account
              </Link>
            </div>

            {/* FOOTER */}
            <div className="flex items-center justify-center gap-2 mt-8 text-xs text-gray-500">
              <ShieldCheck size={16} className="text-[#a995ff]" />
              Secure authentication powered by SeatZen
            </div>

          </div>
        </section>

      </div>
    </main>
  );
}
