import { LoginPage } from '../portal/LoginPage';

export function CrmLoginPage() {
  return (
    <LoginPage
      defaultEmail="staff@pawsoflarescue.org"
      heading="Paws of L.A. Staff CRM"
      subtitle="Sign in with your coordinator or admin account to manage rescue operations."
      stayInPlace
    />
  );
}
