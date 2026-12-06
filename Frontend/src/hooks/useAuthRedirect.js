import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * For the Sign in / Create account pages.
 * Once the user is signed in, sends them back to the page they came from
 * (or home). Returns `from` so links between the two pages can keep it.
 */
const useAuthRedirect = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const from = location.state?.from || "/";

  useEffect(() => {
    if (user) navigate(from, { replace: true });
  }, [user, from, navigate]);

  return { from };
};

export default useAuthRedirect;
