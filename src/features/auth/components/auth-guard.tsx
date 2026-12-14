

import { getAuthOrRedirect } from "../queries/get-auth-or-redirect";

type AuthGuardProps = {
  children: React.ReactNode;
};

export const AuthGuard = async ({ children }: AuthGuardProps) => {
  await getAuthOrRedirect();

  return <>{children}</>;
};