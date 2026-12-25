import React from "react";
import Navbar from "../Header/Navbar";
import Card from "../ui/Card";

/**
 * Centered card used by the Sign in and Create account pages.
 */
const AuthLayout = ({ title, subtitle, children, footer }) => (
  <>
    <Navbar />
    <main className="container-page flex justify-center py-10 sm:py-16">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
        <div className="mt-6">{children}</div>
        {footer && (
          <p className="mt-6 text-center text-sm text-ink-600">{footer}</p>
        )}
      </Card>
    </main>
  </>
);

export default AuthLayout;
