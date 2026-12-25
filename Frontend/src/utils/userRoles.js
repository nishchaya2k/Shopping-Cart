// Admins can use seller pages too
export const isSeller = (user) =>
  user?.role === "seller" || user?.role === "admin";
