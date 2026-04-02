import { createBrowserRouter, Navigate } from "react-router-dom";
import Layout from "../components/Layout";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Profile from "../pages/Profile";
import PublishPet from "../pages/PublishPet";
import Application from "../pages/Application";
import PetDetail from "../pages/PetDetail";
import MyPets from "../pages/MyPets";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "profile", element: <Profile /> },
      { path: "publish", element: <PublishPet /> },
      { path: "apply/:petId", element: <Application /> },
      { path: "pet/:id", element: <PetDetail /> },
      { path: "my-pets", element: <MyPets /> },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

export default router;
