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
import { register } from "../redux/Slices/AuthSlice";

const MIN_PASSWORD_LENGTH = 8;

const Register = () => {
  const dispatch = useDispatch();
  const { from } = useAuthRedirect();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (event) =>
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");

    // Quick check before calling the server, which validates again
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    // confirmPassword is only checked here; the server doesn't need it
    const { confirmPassword, ...details } = form;
    setSubmitting(true);
    const result = await dispatch(register(details));
    setSubmitting(false);

    if (register.rejected.match(result)) {
      setError(result.payload);
      return;
    }
    toast.success("Account created");
  };

  return (
    <AuthLayout
      title="Create an account"
      subtitle="It only takes a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            state={{ from }}
            className="font-medium text-brand-700 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          id="fullName"
          name="fullName"
          label="Full name"
          autoComplete="name"
          value={form.fullName}
          onChange={onChange}
          required
        />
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
          placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
          autoComplete="new-password"
          value={form.password}
          onChange={onChange}
          required
        />
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          label="Re-enter password"
          autoComplete="new-password"
          value={form.confirmPassword}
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
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
};

export default Register;
