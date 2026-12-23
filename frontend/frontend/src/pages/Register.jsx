
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  TrainFront,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Ticket,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const RAJDHANI_IMAGE =
  "https://upload.wikimedia.org/wikipedia/commons/3/37/22222_Rajdhani_Express.jpg";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.name.trim().length < 2) {
      return setError("Please enter your full name.");
    }

    if (formData.password.length < 8) {
      return setError("Password must contain at least 8 characters.");
    }

    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match.");
    }

    if (!agree) {
      return setError("Please accept the terms and conditions.");
    }

    try {
      setLoading(true);

      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      navigate("/dashboard");
    } catch (err) {
      setError(
        err?.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full h-[54px] rounded-xl border border-white/15 bg-[#171d2b]/90 text-white text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20";

  const iconClass =
    "absolute left-4 top-1/2 -translate-y-1/2 text-gray-400";

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#101827]">

      {/* RAJDHANI EXPRESS BACKGROUND */}
      <div className="fixed inset-0 z-0">
        <img
          src={RAJDHANI_IMAGE}
          alt="Rajdhani Express"
          className="h-full w-full object-cover object-center"
          onError={(e) => {
            console.error("Rajdhani background failed to load:", e.currentTarget.src);
          }}
        />

        {/* Dark overlay */}
        <div className="absolute inset-0 bg-[#080d18]/55" />

        {/* Bottom gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080d18]/80 via-transparent to-[#080d18]/35" />
      </div>

      {/* NAVBAR */}
      <header className="relative z-10 flex w-full items-center justify-between px-5 py-5 sm:px-10 lg:px-16">

        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-600/30">
            <TrainFront size={24} className="text-white" />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-wide text-white">
              SeatZen
            </h1>
            <p className="text-[10px] tracking-[3px] text-gray-300">
              TRAVEL SMARTER
            </p>
          </div>
        </Link>

        <div className="hidden items-center gap-2 text-sm text-gray-200 sm:flex">
          <ShieldCheck size={17} className="text-green-400" />
          Secure Railway Booking
        </div>
      </header>

      {/* REGISTER SECTION */}
      <main className="relative z-10 flex min-h-[calc(100vh-88px)] items-center justify-center px-4 py-8 sm:px-6">

        <div className="w-full max-w-[470px] rounded-3xl border border-white/15 bg-[#101827]/95 p-6 shadow-2xl shadow-black/40 sm:p-9">

          {/* CARD HEADER */}
          <div className="mb-7 text-center">

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600/20 text-violet-300">
              <Ticket size={29} />
            </div>

            <p className="mb-2 text-xs font-semibold uppercase tracking-[3px] text-violet-300">
              Start your journey
            </p>

            <h2 className="text-3xl font-bold text-white">
              Create Account
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Join SeatZen and make every journey easier.
            </p>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="mb-5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* FULL NAME */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-200">
                Full Name
              </label>

              <div className="relative">
                <User size={19} className={iconClass} />

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  className={inputClass}
                  style={{
                    boxSizing: "border-box",
                    paddingLeft: "50px",
                    paddingRight: "16px",
                  }}
                />
              </div>
            </div>

            {/* EMAIL */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-200">
                Email Address
              </label>

              <div className="relative">
                <Mail size={19} className={iconClass} />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                  className={inputClass}
                  style={{
                    boxSizing: "border-box",
                    paddingLeft: "50px",
                    paddingRight: "16px",
                  }}
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-200">
                Password
              </label>

              <div className="relative">
                <Lock size={19} className={iconClass} />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  required
                  className={inputClass}
                  style={{
                    boxSizing: "border-box",
                    paddingLeft: "50px",
                    paddingRight: "50px",
                  }}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-200">
                Confirm Password
              </label>

              <div className="relative">
                <Lock size={19} className={iconClass} />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  required
                  className={inputClass}
                  style={{
                    boxSizing: "border-box",
                    paddingLeft: "50px",
                    paddingRight: "50px",
                  }}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* TERMS */}
            <div className="flex items-start gap-3 pt-1">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="mt-1 h-4 w-4 cursor-pointer accent-violet-500"
              />

              <p className="text-xs leading-5 text-gray-400">
                I agree to the{" "}
                <Link to="/terms" className="text-violet-300 hover:text-white">
                  Terms & Conditions
                </Link>{" "}
                and{" "}
                <Link to="/privacy" className="text-violet-300 hover:text-white">
                  Privacy Policy
                </Link>.
              </p>
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-violet-600 font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}

              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          {/* LOGIN LINK */}
          <div className="mt-7 border-t border-white/10 pt-6 text-center">
            <p className="text-sm text-gray-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-violet-300 hover:text-white"
              >
                Sign In
              </Link>
            </p>
          </div>

        </div>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 pb-5 text-center text-xs text-gray-300/70">
        © {new Date().getFullYear()} SeatZen. Travel with comfort.
      </footer>

    </div>
  );
}

export default Register;
