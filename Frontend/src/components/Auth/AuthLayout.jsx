import React from "react";
import Navbar from "../Header/Navbar";

/**
 * Centered card used by the Sign in and Create account pages.
 */
const AuthLayout = ({ title, subtitle, children, footer }) => (
  <>
    <Navbar />
    <main className="container-page flex justify-center py-10 sm:py-16">
      <div className="w-full max-w-md rounded-2xl border border-ink-200/80 bg-white p-6 shadow-card sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
        <div className="mt-6">{children}</div>
        {footer && (
          <p className="mt-6 text-center text-sm text-ink-600">{footer}</p>
        )}
      </div>
    </main>
  </>
);

export default AuthLayout;
