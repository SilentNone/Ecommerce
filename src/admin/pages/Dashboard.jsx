import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";

import { getProducts } from "../../redux/slices/productSlice";
import { getAllOrders } from "../redux/slices/adminOrderSlice";
import { getUsers } from "../redux/slices/adminUserSlice";

function Dashboard() {
  const dispatch = useDispatch();

  const { products } = useSelector((state) => state.products);
  const { orders } = useSelector((state) => state.adminOrders);
  const { users } = useSelector((state) => state.users);

  useEffect(() => {
    if (products.length === 0) {
      dispatch(getProducts());
    }
  }, [dispatch, products.length]);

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

  const totalProducts = products.filter(
    (product) => product.isDeleted !== true,
  ).length;

  const totalCustomers = users.filter((user) => user.role !== "admin").length;

  const totalRevenue = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  // Get the latest 5 orders
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const cards = [
    { label: "Total Products", value: totalProducts },
    { label: "Total Customers", value: totalCustomers },
    { label: "Total Orders", value: orders.length },
    { label: "Revenue", value: `₹${totalRevenue.toLocaleString("en-IN")}` },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold">Dashboard</h2>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-white/10 bg-white/5 p-6"
          >
            <h3 className="text-sm text-gray-400">{card.label}</h3>
            <p className="mt-2 text-2xl font-semibold">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-6">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Recent Orders</h3>

          <Link
            to="/admin/orders"
            className="text-sm text-violet-400 hover:text-violet-300"
          >
            View All
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="text-sm text-gray-400">No recent orders.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-gray-400">
                <tr>
                  <th className="pb-3">Order ID</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-t border-white/10">
                    <td className="py-3">#{String(order.id).slice(0, 6)}</td>

                    <td className="py-3 text-gray-400">
                      {order.date
                        ? new Date(order.date).toLocaleDateString("en-IN")
                        : "N/A"}
                    </td>

                    <td className="py-3">
                      ₹{Number(order.total || 0).toLocaleString("en-IN")}
                    </td>

                    <td className="py-3 capitalize">{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
