import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import {
  addToCart,
  removeFromCart,
  setQuantity,
} from "../redux/Slices/CartSlice";

/**
 * Everything components need for the cart.
 * Actions return true on success; on failure they show the error as a toast
 * and return false, so components only handle the success case.
 */
const useCart = () => {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.cart.cart);

  const run = async (action) => {
    try {
      await dispatch(action).unwrap();
      return true;
    } catch (err) {
      toast.error(err.message, { id: err.message }); // never show it twice
      return false;
    }
  };

  return {
    items,
    count: items.reduce((total, entry) => total + entry.quantity, 0),
    isInCart: (productId) => items.some((entry) => entry.item.id === productId),
    add: (product, quantity = 1) => run(addToCart({ product, quantity })),
    setQuantity: (product, quantity) => run(setQuantity({ product, quantity })),
    remove: (product) => run(removeFromCart(product)),
  };
};

export default useCart;
