import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";

import AuthLayout from "../components/Auth/AuthLayout";
import FormError from "../components/Auth/FormError";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import useAuthRedirect from "../hooks/useAuthRedirect";
import { login } from "../redux/Slices/AuthSlice";

const Login = () => {
  const dispatch = useDispatch();
  const { from } = useAuthRedirect();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (event) =>
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const result = await dispatch(login(form));
    setSubmitting(false);

    if (login.rejected.match(result)) {
      setError(result.payload);
      return;
    }
    // useAuthRedirect sends the user back once they're signed in
    toast.success(`Welcome back, ${result.payload.fullName.split(" ")[0]}`);
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Welcome back. Sign in to your account."
      footer={
        <>
          New here?{" "}
          <Link
            to="/register"
            state={{ from }}
            className="font-medium text-brand-700 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          value={form.email}
          onChange={onChange}
          required
        />
        <PasswordInput
          id="password"
          name="password"
          label="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={onChange}
          required
        />
        <FormError message={error} />
        <Button
          type="submit"
          variant="brand"
          size="lg"
          fullWidth
          loading={submitting}
        >
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
};

export default Login;
