import React from "react";
import Navbar from "../Header/Navbar";
import { joinClassNames } from "../../utils/joinClassNames";

/** Navbar + centered page content, used by most pages. */
const PageLayout = ({ className, children }) => (
  <>
    <Navbar />
    <main className={joinClassNames("container-page py-8 lg:py-12", className)}>
      {children}
    </main>
  </>
);

export default PageLayout;
