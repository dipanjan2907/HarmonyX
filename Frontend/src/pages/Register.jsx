import { useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
const Register = () => {
  const API = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();
  const [msg, setMsg] = useState("");
  const [registerBtn, setRegisterBtn] = useState("Register");
  const [error, setError] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.target));

    try {
      setMsg("");
      await axios.post(`${API}/api/auth/register`, formData);
      registerBtn["Creating Account"];
      setMsg("Registered Successfully.\nRedirecting to Login Page");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.response.data.message);
      setRegisterBtn("Register");
    }
  };
  return (
    <div className="min-h-screen flex justify-center items-center bg-black bg-[url('https://st.depositphotos.com/2793427/4619/i/450/depositphotos_46192335-stock-photo-defocused-entertainment-concert-lighting-on.jpg')] bg-cover bg-center">
      <div className="absolute inset-0 bg-black/50"></div>
      <div className="relative backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 w-[90%] max-w-sm shadow-2xl overflow-hidden">
        <div className="absolute inset-0 pointer-events-none"></div>

        <div className="relative z-10">
          <h1 className="text-white text-3xl font-bold text-center mb-8">
            Register
          </h1>

          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            <div>
              <label className="text-gray-300 text-sm mb-2 block">
                Username
              </label>

              <input
                type="text"
                name="username"
                placeholder="Enter username"
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-indigo-400"
                required
              />
            </div>
            <div>
              <label className="text-gray-300 text-sm mb-2 block">E-mail</label>

              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-indigo-400"
                required
              />
            </div>
            <div>
              <label className="text-gray-300 text-sm mb-2 block">
                Password
              </label>

              <input
                type="password"
                placeholder="Enter password"
                name="password"
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-indigo-400"
                required
              />
            </div>
            <div>
              <label className="text-gray-300 text-sm mb-2 block">Role</label>
              <select
                name="role"
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-gray-300 outline-none focus:ring-2 focus:ring-indigo-400"
                required
                defaultValue=""
              >
                <option value="" disabled className="text-black">
                  Select Role
                </option>

                <option value="user" className="text-black">
                  User
                </option>

                <option value="artist" className="text-black">
                  Artist
                </option>
              </select>
            </div>

            <p className="text-green-400 text-center whitespace-pre-line">
              {msg}
            </p>
            {error && (
              <p className="text-red-400 text-sm text-center">{error}</p>
            )}

            <button className="mt-4 bg-indigo-700 hover:bg-indigo-800 transition-all duration-300 text-white py-3 rounded-xl font-semibold shadow-lg active:scale-90">
              Create Account
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
