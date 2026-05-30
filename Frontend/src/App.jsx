import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { useContext, useEffect } from "react";
import { AuthContext } from "./context/AuthContext";
import axios from "axios";
import Musics from "./pages/Musics";
import Home from "./pages/Home";

const App = () => {
  const { setUser } = useContext(AuthContext);
  useEffect(() => {
    axios
      .get("http://localhost:3000/api/auth/me", {
        withCredentials: true,
      })
      .then((res) => {
        setUser(res.data.user);
      })
      .catch(() => {
        setUser(null);
      });
  });
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />}></Route>
        <Route path="/register" element={<Register />}></Route>
        <Route path="/music" element={<Musics />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
