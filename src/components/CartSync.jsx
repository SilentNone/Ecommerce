import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getCart, saveCart } from "../redux/slices/cartSlice";

function CartSync() {
  const dispatch = useDispatch();

  const userId = useSelector((state) => state.auth.user?.id);

  const { items, cartId, loaded } = useSelector((state) => state.cart);

  const requestedUser = useRef(null);
  const previousItems = useRef(null);
  const saveQueue = useRef(Promise.resolve());

  // Fetch the user's cart from JSON Server
  useEffect(() => {
    if (!userId) {
      requestedUser.current = null;
      previousItems.current = null;
      return;
    }

    if (!loaded && requestedUser.current !== userId) {
      requestedUser.current = userId;

      dispatch(getCart(userId))
        .unwrap()
        .catch((error) => {
          console.error("Failed to fetch cart:", error);
          requestedUser.current = null;
        });
    }
  }, [userId, loaded, dispatch]);

  // Save Redux cart changes to JSON Server
  useEffect(() => {
    if (!userId || !loaded || !cartId) return;

    // First load: remember the existing cart without saving it again
    if (
      previousItems.current === null ||
      previousItems.current.cartId !== cartId
    ) {
      previousItems.current = {
        cartId,
        items,
      };
      return;
    }

    // Avoid unnecessary API requests
    if (JSON.stringify(previousItems.current.items) === JSON.stringify(items)) {
      return;
    }

    const cartSnapshot = [...items];

    previousItems.current = {
      cartId,
      items: cartSnapshot,
    };

    // Queue saves so requests execute in order
    saveQueue.current = saveQueue.current
      .catch(() => {})
      .then(() =>
        dispatch(
          saveCart({
            cartId,
            items: cartSnapshot,
          }),
        ).unwrap(),
      )
      .catch((error) => {
        console.error("Failed to save cart:", error);
      });
  }, [items, cartId, loaded, userId, dispatch]);

  return null;
}

export default CartSync;
