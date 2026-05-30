import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
//
const Login = () => {
  //
  const API = import.meta.env.VITE_API_URL;
  const [loginBtn, setLoginBtn] = useState("Sign In");
  const [error, setError] = useState("");
  const { setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.target));

    try {
      setLoginBtn("Signing In....");
      setError("");
      const response = await axios.post(`${API}/api/auth/login`, formData, {
        withCredentials: true,
      });
      setUser(response.data.user);
      navigate("/music");
    } catch (error) {
      setError(error.response.data.message);
      setLoginBtn("Sign In");
    }
  };
  return (
    <div className="min-h-screen flex justify-center items-center bg-[url('https://images.unsplash.com/photo-1513346940221-6f673d962e97?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')] bg-cover bg-center">
      <div className="absolute inset-0 bg-black/60"></div>

      <div className="backdrop-blur-2xl border border-white/20 shadow-[0_8px_32px_0_rgba(255,255,255,0.15)] rounded-3xl p-8 w-[90%] max-w-sm">
        <h1 className="text-white text-3xl font-bold text-center mb-8">
          Login
        </h1>

        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <div>
            <label className="text-gray-300 text-sm mb-2 block">
              Username or Email
            </label>

            <input
              type="text"
              name="identifier"
              placeholder="Enter username or email"
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div>
            <label className="text-gray-300 text-sm mb-2 block">Password</label>

            <input
              type="password"
              name="password"
              placeholder="Enter password"
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}

          <button className="mt-4 bg-amber-700 hover:bg-amber-600  active:scale-90 transition-all duration-300 text-white py-3 rounded-xl font-semibold shadow-lg">
            {loginBtn}
          </button>
        </form>

        <p className="text-gray-400 text-sm text-center mt-6">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-amber-400 cursor-pointer hover:underline "
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
