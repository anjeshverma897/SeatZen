
import { useState } from "react";
import { Link } from "react-router-dom";
import { TrainFront, User, Mail, Lock } from "lucide-react";

function Register() {

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (Object.values(formData).some(value => !value.trim())) {
      alert("Please fill all fields");
      return;
    }

    if (formData.password.length < 8) {
      alert("Password must contain at least 8 characters");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    console.log(formData);
    alert("Registration form submitted!");
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-5">

      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-8">

        <div className="flex justify-center items-center gap-2 mb-6">
          <TrainFront size={35} className="text-blue-700" />
          <h1 className="text-3xl font-bold text-[#071B36]">
            SeatZen
          </h1>
        </div>

        <h2 className="text-2xl font-bold text-center">
          Create Account
        </h2>

        <p className="text-center text-slate-500 mt-2 mb-7">
          Join SeatZen and plan your journeys.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">

          {[
            { name: "name", label: "Full Name", icon: User, type: "text" },
            { name: "email", label: "Email Address", icon: Mail, type: "email" },
            { name: "password", label: "Password", icon: Lock, type: "password" },
            { name: "confirmPassword", label: "Confirm Password", icon: Lock, type: "password" }
          ].map((field) => {
            const Icon = field.icon;

            return (
              <div key={field.name}>
                <label className="text-sm font-medium">
                  {field.label}
                </label>

                <div className="flex items-center border rounded-xl px-3 mt-2">
                  <Icon size={19} className="text-slate-400" />

                  <input
                    type={field.type}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    placeholder={field.label}
                    className="w-full p-3 outline-none"
                  />
                </div>
              </div>
            );
          })}

          <button
            type="submit"
            className="w-full bg-blue-700 text-white py-3 rounded-xl
            font-semibold hover:bg-blue-800 transition"
          >
            Create Account
          </button>

        </form>

        <p className="text-center text-sm mt-6 text-slate-600">
          Already have an account?
          <Link to="/login" className="text-blue-700 font-semibold ml-1">
            Login
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Register;
