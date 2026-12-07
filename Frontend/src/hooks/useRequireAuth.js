import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * For pages that need a signed-in user (checkout, orders).
 * Sends guests to Sign in, and back here afterwards.
 * Returns { user, checking }; render nothing useful until `user` is set.
 */
const useRequireAuth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, checking } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!checking && !user) {
      navigate("/login", { replace: true, state: { from: location.pathname } });
    }
  }, [checking, user, navigate, location.pathname]);

  return { user, checking };
};

export default useRequireAuth;
