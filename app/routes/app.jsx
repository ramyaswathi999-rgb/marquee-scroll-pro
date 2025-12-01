import { Outlet } from "react-router";
import { AppProvider } from "@shopify/polaris";
import { authenticate } from "../shopify.server";

export async function loader({ request }) {
  await authenticate.admin(request);
  return null;
}

export default function AppLayout() {
  return (
    <AppProvider i18n={{}}>
      <Outlet />
    </AppProvider>
  );
}