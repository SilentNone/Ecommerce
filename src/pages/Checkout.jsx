import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";

import { clearCart } from "../redux/slices/cartSlice";
import { createOrder } from "../redux/slices/orderSlice";

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);
  const items = useSelector((state) => state.cart.items);
  const products = useSelector((state) => state.products.products);

  const [address, setAddress] = useState(user?.address || "");
  const [placing, setPlacing] = useState(false);

  // Match cart items with complete product details
  const cartProducts = items.map((item) => {
    const product = products.find(
      (product) => String(product.id) === String(item.productId),
    );

    return {
      ...product,
      productId: item.productId,
      quantity: item.quantity,
    };
  });

  // Calculate total
  const total = cartProducts.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * item.quantity,
    0,
  );

  const canCheckout =
    cartProducts.length > 0 &&
    cartProducts.every(
      (item) => item.id && item.inStock && Number(item.price) > 0,
    );

  if (items.length === 0 && !placing) {
    return (
      <div className="min-h-screen pt-32 text-center text-white">
        <p>Your cart is empty.</p>

        <Link
          to="/shop"
          className="mt-4 inline-block text-violet-400 underline"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user?.id) {
      toast.error("Please login before placing an order");
      return;
    }

    if (!canCheckout) {
      toast.error("Some products are unavailable or out of stock");
      return;
    }

    if (address.trim().length < 10) {
      toast.error("Please enter your full shipping address");
      return;
    }

    setPlacing(true);

    try {
      await dispatch(
        createOrder({
          userId: user.id,
          items: cartProducts,
          total,
          address: address.trim(),
          date: new Date().toISOString(),
          status: "placed",
        }),
      ).unwrap();

      toast.success("Order placed successfully");

      dispatch(clearCart());
      navigate("/orders");
    } catch {
      toast.error("Could not place the order. Please try again.");
      setPlacing(false);
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-6 pb-20 pt-28 text-white">
      <h1 className="text-3xl font-bold">Checkout</h1>

      <div className="mt-8 rounded-2xl border border-white/10 bg-zinc-900/50 p-6">
        <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>

        {cartProducts.map((item) => (
          <div
            key={item.productId}
            className="flex justify-between py-2 text-gray-300"
          >
            <span>
              {item.name || "Product unavailable"} x {item.quantity}
            </span>

            <span>
              ₹
              {((Number(item.price) || 0) * item.quantity).toLocaleString(
                "en-IN",
              )}
            </span>
          </div>
        ))}

        <div className="mt-4 flex justify-between border-t border-white/10 pt-4 text-xl font-bold">
          <span>Total</span>
          <span>₹{total.toLocaleString("en-IN")}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Shipping address"
          required
          rows={3}
          className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-violet-500"
        />

        <button
          type="submit"
          disabled={placing || !canCheckout}
          className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 py-4 font-semibold disabled:opacity-50"
        >
          {placing ? "Placing order..." : "Place Order"}
        </button>

        {!canCheckout && (
          <p className="text-center text-xs text-amber-400">
            Some products are unavailable or out of stock.
          </p>
        )}
      </form>
    </div>
  );
}

export default Checkout;
