import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import EditItem from "./pages/EditItem";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AddItem from "./pages/AddItem";
import Marketplace from "./pages/Marketplace";
import ItemDetail from "./pages/ItemDetail";
import TradeOffers from "./pages/TradeOffers";
import DashboardNavbar from "./components/DashboardNavbar";
import Profile from "./pages/Profile";
import UserProfileView from "./pages/UserProfileView";

function Layout() {
  const location = useLocation();

  // Pages that use the Dashboard Navbar (when logged in)
  const dashboardRoutes = [
    "/items",
    "/edit-item",
    "/dashboard",
    "/add-item",
    "/marketplace",
    "/trade-offers",
    "/profile",
    "/users",
  ];

  const isDashboardPage = dashboardRoutes.some((route) =>
    location.pathname.startsWith(route)
  );

  return (
    <>
      {/* Landing Navbar */}
      {isDashboardPage ? <DashboardNavbar /> : <Navbar />}

      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/items/:id" element={<ItemDetail />} />
        <Route path="/users/:userId" element={<UserProfileView />} />

        {/* Dashboard & User Pages */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add-item" element={<AddItem />} />
        <Route path="/edit-item/:id" element={<EditItem />} />
        <Route path="/trade-offers" element={<TradeOffers />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>

      {/* Landing Footer */}
      {!isDashboardPage && <Footer />}
    </>
  );
}


function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

export default App;