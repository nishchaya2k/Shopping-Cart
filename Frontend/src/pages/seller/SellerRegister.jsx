import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";

import AuthLayout from "../../components/Auth/AuthLayout";
import FormError from "../../components/ui/FormError";
import Button from "../../components/ui/Button";
import AddressForm, {
  ADDRESS_LINE_FIELDS,
} from "../../components/Checkout/AddressForm";
import useRequireAuth from "../../hooks/useRequireAuth";
import useForm from "../../hooks/useForm";
import { signedIn } from "../../redux/Slices/AuthSlice";
import { registerSeller } from "../../services/sellerApi";
import { isSeller } from "../../utils/roles";

const SHOP_FIELDS = [
  {
    name: "shopName",
    label: "Shop name",
    autoComplete: "organization",
    wide: true,
  },
  {
    name: "phone",
    label: "Phone",
    autoComplete: "tel",
    type: "tel",
    wide: true,
  },
  ...ADDRESS_LINE_FIELDS,
];

/**
 * "Become a seller": a signed-in shopper adds their shop details.
 * Guests are sent to Sign in (or Create account) first, then come back here.
 */
const SellerRegister = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useRequireAuth();

  const { values: shop, setField } = useForm({
    shopName: "",
    phone: "",
    line1: "",
    city: "",
    postalCode: "",
    country: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Already a seller: go straight to the dashboard
  useEffect(() => {
    if (isSeller(user)) navigate("/seller", { replace: true });
  }, [user, navigate]);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (Object.values(shop).some((value) => !value.trim())) {
      setError("Please fill in all the shop details");
      return;
    }

    setSubmitting(true);
    try {
      const updatedUser = await registerSeller(shop);
      dispatch(signedIn(updatedUser));
      toast.success("Your seller account is ready");
      navigate("/seller");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Become a seller"
      subtitle="Sell your products to shoppers here. Tell us about your shop."
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <AddressForm address={shop} onChange={setField} fields={SHOP_FIELDS} />
        <FormError message={error} />
        <Button
          type="submit"
          variant="brand"
          size="lg"
          fullWidth
          loading={submitting}
          disabled={!user}
        >
          Create seller account
        </Button>
      </form>
    </AuthLayout>
  );
};

export default SellerRegister;
