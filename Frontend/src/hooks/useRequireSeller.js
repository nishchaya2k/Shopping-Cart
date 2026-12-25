import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useRequireAuth from "./useRequireAuth";
import { isSeller } from "../utils/userRoles";

/**
 * For seller-only pages. Guests go to Sign in; signed-in shoppers
 * who aren't sellers yet go to the "Become a seller" form.
 * Returns the seller once ready, otherwise null.
 */
const useRequireSeller = () => {
  const navigate = useNavigate();
  const { user, checking } = useRequireAuth();

  useEffect(() => {
    if (user && !isSeller(user)) {
      navigate("/seller/register", { replace: true });
    }
  }, [user, navigate]);

  return { seller: isSeller(user) ? user : null, checking };
};

export default useRequireSeller;
