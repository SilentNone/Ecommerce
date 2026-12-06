import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import BlockedWatcher from "../components/BlockedWatcher";
import CartSync from "../components/CartSync";
import WishlistSync from "../components/wishlistSync";

function UserLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#09090B]">
      <BlockedWatcher />
      <CartSync />
      <WishlistSync />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default UserLayout;
