import { useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getWishlist, saveWishlist } from "../redux/slices/wishlistSlice";

function WishlistSync() {
  const dispatch = useDispatch();

  const userId = useSelector((state) => state.auth.user?.id);

  const { items, wishlistId, loaded } = useSelector((state) => state.wishlist);

  const requestedUser = useRef(null);
  const previousItems = useRef(null);
  const saveQueue = useRef(Promise.resolve());

  // Fetch the logged-in user's wishlist
  useEffect(() => {
    if (!userId) {
      requestedUser.current = null;
      previousItems.current = null;
      return;
    }

    if (!loaded && requestedUser.current !== userId) {
      requestedUser.current = userId;

      dispatch(getWishlist(userId))
        .unwrap()
        .catch((error) => {
          console.error("Failed to fetch wishlist:", error);
          requestedUser.current = null;
        });
    }
  }, [userId, loaded, dispatch]);

  // Save wishlist changes to JSON Server
  useEffect(() => {
    if (!userId || !loaded || !wishlistId) return;

    // Remember the initial wishlist without saving it again
    if (
      previousItems.current === null ||
      previousItems.current.wishlistId !== wishlistId
    ) {
      previousItems.current = {
        wishlistId,
        items,
      };
      return;
    }

    // Avoid unnecessary API requests
    if (JSON.stringify(previousItems.current.items) === JSON.stringify(items)) {
      return;
    }

    const wishlistSnapshot = [...items];

    previousItems.current = {
      wishlistId,
      items: wishlistSnapshot,
    };

    // Queue saves so requests execute in order
    saveQueue.current = saveQueue.current
      .catch(() => {})
      .then(() =>
        dispatch(
          saveWishlist({
            wishlistId,
            items: wishlistSnapshot,
          }),
        ).unwrap(),
      )
      .catch((error) => {
        console.error("Failed to save wishlist:", error);
      });
  }, [items, wishlistId, loaded, userId, dispatch]);

  return null;
}

export default WishlistSync;
