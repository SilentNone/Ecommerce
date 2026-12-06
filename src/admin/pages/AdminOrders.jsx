import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { X } from "lucide-react";
import {
  getAllOrders,
  changeOrderStatus,
} from "../redux/slices/adminOrderSlice";
import { getUsers } from "../redux/slices/adminUserSlice";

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

function StatusSelect({ order, loading, handleStatusChange }) {
  return (
    <select
      value={order.status}
      disabled={loading || order.status === "cancelled"}
      onChange={(e) => handleStatusChange(order.id, e.target.value)}
      className={`rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs capitalize outline-none ${getStatusColor(order.status)}`}
    >
      <option value="placed">Placed</option>
      <option value="pending">Pending</option>
      <option value="processing">Processing</option>
      <option value="shipped">Shipped</option>
      <option value="delivered">Delivered</option>
      <option value="cancelled">Cancelled</option>
    </select>
  );
}

function AdminOrders() {
  const { orders, loading, error } = useSelector((state) => state.adminOrders);

  const users = useSelector((state) => state.users.users);
  const dispatch = useDispatch();

  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    if (orders.length === 0) {
      dispatch(getAllOrders());
    }
  }, [dispatch, orders.length]);

  useEffect(() => {
    if (users.length === 0) {
      dispatch(getUsers());
    }
  }, [dispatch, users.length]);

  const getCustomerName = (userId) => {
    const user = users.find((u) => u.id === userId);
    return user ? user.name : "Unknown";
  };

  const newest = [...orders].reverse();

  const openOrder = orders.find((order) => order.id === openId);

  const handleView = (id) => {
    setOpenId(id);
  };

  function handleStatusChange(id, status) {
    dispatch(changeOrderStatus({ id, status }));
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">
        Orders <span className="text-sm text-gray-400">({orders.length})</span>
      </h1>

      {loading && <p className="mt-8 text-gray-400">Loading orders...</p>}

      {error && <p className="mt-8 text-red-400">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <p className="mt-8 text-gray-400">No orders yet.</p>
      )}

      {orders.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-white/5 text-gray-400">
              <tr>
                <th className="px-4 py-3 font-medium">Order ID</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody>
              {newest.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-white/10 hover:bg-white/5"
                >
                  <td className="px-4 py-3 text-gray-300">
                    #{String(order.id).slice(0, 6)}
                  </td>

                  <td className="px-4 py-3 font-medium">
                    {getCustomerName(order.userId)}
                  </td>

                  <td className="px-4 py-3 text-gray-300">
                    {new Date(order.date).toLocaleDateString("en-IN")}
                  </td>

                  <td className="px-4 py-3">
                    ₹{Number(order.total).toLocaleString("en-IN")}
                  </td>

                  <td className="px-4 py-3">
                    <StatusSelect
                      order={order}
                      loading={loading}
                      handleStatusChange={handleStatusChange}
                    />
                  </td>

                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleView(order.id)}
                      className="rounded-lg border border-white/20 px-3 py-1.5 text-xs transition-colors hover:bg-white/10"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {openOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setOpenId(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-white/10 bg-zinc-900 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="text-xl font-semibold">Order Details</h2>
                <p className="mt-1 text-xs text-gray-400">
                  Order #{String(openOrder.id).slice(0, 6)}
                </p>
              </div>

              <button
                onClick={() => setOpenId(null)}
                aria-label="Close order details"
                className="rounded-full p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <p>
                <span className="text-gray-400">Customer: </span>
                {getCustomerName(openOrder.userId)}
              </p>

              <p>
                <span className="text-gray-400">Date: </span>
                {new Date(openOrder.date).toLocaleString("en-IN")}
              </p>

              <p>
                <span className="text-gray-400">Address: </span>
                {openOrder.address || "-"}
              </p>

              <div>
                <span className="text-gray-400">Status: </span>
                <span
                  className={`capitalize ${getStatusColor(openOrder.status)}`}
                >
                  {openOrder.status}
                </span>
              </div>

              <div>
                <p className="mb-2 text-gray-400">Update order status</p>
                <StatusSelect
                  order={openOrder}
                  loading={loading}
                  handleStatusChange={handleStatusChange}
                />
              </div>
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <h3 className="mb-3 font-semibold">Ordered Items</h3>

              {openOrder.items.map((item) => (
                <div
                  key={item.productId || item.id}
                  className="flex justify-between gap-4 py-2 text-sm"
                >
                  <span className="text-gray-300">
                    {item.name} × {item.quantity}
                  </span>

                  <span>
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-3 flex justify-between border-t border-white/10 pt-4 text-lg font-bold">
              <span>Total</span>
              <span>₹{Number(openOrder.total).toLocaleString("en-IN")}</span>
            </div>

            <button
              onClick={() => setOpenId(null)}
              className="mt-6 w-full rounded-lg bg-white py-3 font-semibold text-black transition hover:bg-gray-300"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
