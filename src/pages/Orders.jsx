import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import toast from "react-hot-toast";
import {
  getOrders,
  cancelOrder,
  removeOrder,
} from "../redux/slices/orderSlice";

function getStatusColor(status) {
  switch (status) {
    case "placed":
    case "pending":
      return "text-yellow-400";
    case "processing":
      return "text-blue-400";
    case "shipped":
      return "text-purple-400";
    case "delivered":
      return "text-green-400";
    case "cancelled":
      return "text-red-400";
    default:
      return "text-gray-400";
  }
}

function Orders() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { orders, loading } = useSelector((state) => state.orders);

  useEffect(() => {
    if (!user?.id) return;

    dispatch(getOrders(user.id));

    const interval = setInterval(() => {
      dispatch(getOrders(user.id));
    }, 5000);

    return () => clearInterval(interval);
  }, [dispatch, user?.id]);

  const myOrders = orders
    .filter((order) => order.userId === user?.id)
    .slice()
    .reverse();

  const handleCancel = async (order) => {
    if (!window.confirm("Cancel this order?")) return;

    try {
      await dispatch(cancelOrder(order.id)).unwrap();
      toast.success("Order cancelled");
    } catch {
      toast.error("Could not cancel the order");
    }
  };

  const handleRemove = async (order) => {
    try {
      await dispatch(removeOrder(order.id)).unwrap();
      toast.success("Order removed from history");
    } catch {
      toast.error("Could not remove the order");
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-4xl px-6 pb-20 pt-28 text-white">
      <div className="mb-8 flex gap-3">
        {[
          ["Profile", "/profile"],
          ["Orders", "/orders"],
        ].map(([name, path]) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `rounded-full px-5 py-2 text-sm ${
                isActive
                  ? "bg-white text-black"
                  : "border border-white/10 text-gray-400"
              }`
            }
          >
            {name}
          </NavLink>
        ))}
      </div>

      <h1 className="text-3xl font-bold">My Orders</h1>

      {loading && <p className="mt-8 text-gray-400">Loading orders...</p>}

      {!loading && myOrders.length === 0 && (
        <div className="mt-8 rounded-2xl border border-white/10 bg-zinc-900/30 p-10 text-center">
          <p className="text-gray-400">You haven't placed any orders yet.</p>
          <Link
            to="/shop"
            className="mt-5 inline-block rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-8 py-3 font-medium"
          >
            Explore Products
          </Link>
        </div>
      )}

      <div className="mt-8 space-y-5">
        {myOrders.map((order) => {
          const estimatedDate = new Date(order.date);
          estimatedDate.setDate(estimatedDate.getDate() + 5);

          return (
            <div
              key={order.id}
              className="rounded-2xl border border-white/10 bg-zinc-900/50 p-6"
            >
              <div className="flex flex-wrap justify-between gap-2 text-sm text-gray-400">
                <span>Order {order.id}</span>

                <span>
                  Ordered: {new Date(order.date).toLocaleDateString("en-IN")}
                </span>

                <span className={`capitalize ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </div>

              {order.status !== "delivered" && order.status !== "cancelled" && (
                <p className="mt-3 text-sm text-green-400">
                  Estimated delivery:{" "}
                  {estimatedDate.toLocaleDateString("en-IN")}
                </p>
              )}

              {order.items.map((item) => (
                <div
                  key={item.productId || item.id}
                  className="flex justify-between py-2 text-gray-300"
                >
                  <span>
                    {item.name} x {item.quantity}
                  </span>

                  <span>
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}

              <div className="mt-3 flex justify-between border-t border-white/10 pt-3 font-bold">
                <span>Total</span>
                <span>₹{order.total.toLocaleString("en-IN")}</span>
              </div>

              {(order.status === "placed" || order.status === "pending") && (
                <button
                  onClick={() => handleCancel(order)}
                  className="mt-4 rounded-lg border border-red-400/40 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
                >
                  Cancel Order
                </button>
              )}

              {order.status === "cancelled" && (
                <button
                  onClick={() => handleRemove(order)}
                  className="mt-4 rounded-lg border border-white/20 px-4 py-2 text-sm text-gray-400 transition hover:bg-white/10"
                >
                  Remove from history
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Orders;
