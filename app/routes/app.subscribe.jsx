import { redirect } from "react-router";
import { authenticate } from "../shopify.server";

export async function loader({ request }) {
  const { billing } = await authenticate.admin(request);
  
  const url = new URL(request.url);
  const plan = url.searchParams.get("plan");
  
  if (!plan || !["growth", "advanced"].includes(plan.toLowerCase())) {
    return redirect("/app?error=invalid_plan");
  }
  
  const selectedPlan = plan.toLowerCase() === "growth" ? "Growth" : "Advanced";
  
  // Just call billing.request - it throws a redirect response
  // that React Router handles automatically
  await billing.request({
    plan: selectedPlan,
    isTest: false,
    returnUrl: `${process.env.SHOPIFY_APP_URL}/app`,
  });
  
  return redirect("/app");
}

export default function Subscribe() {
  return null;
}