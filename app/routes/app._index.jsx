import { useLoaderData, useSearchParams, Link } from "react-router";
import { authenticate } from "../shopify.server";
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Text,
  Badge,
  Button,
  Banner,
  Icon,
  Box,
  Divider,
} from "@shopify/polaris";
import { CheckCircleIcon } from "@shopify/polaris-icons";

// Loader - Check billing and show current plan
export async function loader({ request }) {
  const { billing } = await authenticate.admin(request);

  try {
    const { hasActivePayment, appSubscriptions } = await billing.check({
      plans: ["Growth", "Advanced"],
      isTest: false,
    });

    let currentPlan = "free";
    let sectionsLimit = 1;

    if (hasActivePayment && appSubscriptions.length > 0) {
      const subscription = appSubscriptions[0];
      if (subscription.name === "Growth") {
        currentPlan = "growth";
        sectionsLimit = 3;
      } else if (subscription.name === "Advanced") {
        currentPlan = "advanced";
        sectionsLimit = 10;
      }
    }

    return {
      plan: currentPlan,
      sectionsUsed: 1,
      sectionsLimit,
    };
  } catch (error) {
    console.error("Billing check error:", error);
    return {
      plan: "free",
      sectionsUsed: 1,
      sectionsLimit: 1,
    };
  }
}

export default function Index() {
  const { plan, sectionsUsed, sectionsLimit } = useLoaderData();
  const [searchParams] = useSearchParams();
  const upgraded = searchParams.get("upgraded");
  const error = searchParams.get("error");

  const plans = {
    free: {
      name: "Free",
      price: "$0",
      features: [
        "1 announcement bar",
        "Basic scroll animation",
        "Single message",
        "Fixed styling",
      ],
      badgeText: "Current Plan",
      badgeTone: "info",
    },
    growth: {
      name: "Growth",
      price: "$1.99",
      period: "/month",
      features: [
        "3 announcement bars",
        "Multiple rotating messages",
        "Custom colors and fonts",
        "Speed and direction control",
        "Clickable links",
        "Pause on hover",
      ],
      badgeText: "Popular",
      badgeTone: "attention",
    },
    advanced: {
      name: "Advanced",
      price: "$4.99",
      period: "/month",
      features: [
        "10 announcement bars",
        "Everything in Growth",
        "Campaign scheduling",
        "Auto show/hide by date",
        "Perfect for flash sales",
        "Priority support",
      ],
      badgeText: "Best Value",
      badgeTone: "success",
    },
  };

  const currentPlan = plans[plan];

  return (
    <Page
      title="Marquee Scroll Pro"
      subtitle="Create eye-catching scrolling announcements that capture attention and drive conversions"
    >
      <BlockStack gap="500">
        {/* Success/Error Banners */}
        {upgraded === "true" && (
          <Banner
            title="Successfully upgraded!"
            tone="success"
            onDismiss={() => {
              window.history.replaceState({}, "", "/app");
            }}
          >
            <p>Your new plan is now active and ready to use.</p>
          </Banner>
        )}

        {upgraded === "false" && (
          <Banner
            title="Upgrade cancelled"
            tone="info"
            onDismiss={() => {
              window.history.replaceState({}, "", "/app");
            }}
          >
            <p>Your current plan remains active.</p>
          </Banner>
        )}

        {error === "subscription_failed" && (
          <Banner
            title="Subscription error"
            tone="critical"
            onDismiss={() => {
              window.history.replaceState({}, "", "/app");
            }}
          >
            <p>
              There was an error processing your subscription. Please try again
              or contact support at labsatdevloop@gmail.com
            </p>
          </Banner>
        )}

        {error === "invalid_plan" && (
          <Banner
            title="Invalid plan selected"
            tone="warning"
            onDismiss={() => {
              window.history.replaceState({}, "", "/app");
            }}
          >
            <p>Please select a valid plan to upgrade.</p>
          </Banner>
        )}

        {error === "already_subscribed" && (
          <Banner
            title="Already subscribed"
            tone="info"
            onDismiss={() => {
              window.history.replaceState({}, "", "/app");
            }}
          >
            <p>You are already subscribed to this plan.</p>
          </Banner>
        )}

        {error === "cannot_downgrade" && (
          <Banner
            title="Cannot downgrade"
            tone="warning"
            onDismiss={() => {
              window.history.replaceState({}, "", "/app");
            }}
          >
            <p>You cannot downgrade from Advanced to Growth plan. Please contact support if you need assistance.</p>
          </Banner>
        )}

        <Layout>
          {/* Current Plan Status */}
          <Layout.Section>
            <Card>
              <BlockStack gap="400">
                <InlineStack align="space-between" blockAlign="center">
                  <Text variant="headingMd" as="h2">
                    Current Plan
                  </Text>
                  <Badge tone={currentPlan.badgeTone}>
                    {currentPlan.badgeText}
                  </Badge>
                </InlineStack>

                <Box>
                  <InlineStack gap="200" blockAlign="center">
                    <Text variant="headingLg" as="p">
                      {currentPlan.name}
                    </Text>
                    <Text variant="bodyLg" as="span" tone="subdued">
                      {currentPlan.price}
                      {currentPlan.period}
                    </Text>
                  </InlineStack>
                </Box>

                <Text tone="subdued">
                  Using {sectionsUsed} of {sectionsLimit} announcement bar
                  {sectionsLimit > 1 ? "s" : ""}
                </Text>

                {sectionsUsed >= sectionsLimit && plan === "free" && (
                  <Banner tone="warning">
                    <p>
                      You have reached your limit! Upgrade to add more
                      announcement bars.
                    </p>
                  </Banner>
                )}

                {plan !== "advanced" && (
                  <Box paddingBlockStart="200">
                    <InlineStack gap="300">
                      {plan === "free" && (
                        <Link to="/app/subscribe?plan=growth" style={{ textDecoration: 'none' }}>
                          <Button variant="primary">Upgrade to Growth</Button>
                        </Link>
                      )}
                      <Link to="/app/subscribe?plan=advanced" style={{ textDecoration: 'none' }}>
                        <Button variant="primary">
                          {plan === "free"
                            ? "Upgrade to Advanced"
                            : "Upgrade to Advanced"}
                        </Button>
                      </Link>
                    </InlineStack>
                  </Box>
                )}
              </BlockStack>
            </Card>
          </Layout.Section>

          {/* Quick Start Guide */}
          <Layout.Section>
            <Card>
              <BlockStack gap="400">
                <Text variant="headingMd" as="h2">
                  Quick Start Guide
                </Text>
                <Text tone="subdued">
                  Get your scrolling announcement bar up and running in 5 simple
                  steps:
                </Text>

                <BlockStack gap="300">
                  <InlineStack gap="300" blockAlign="start">
                    <Box
                      background="bg-surface-success"
                      borderRadius="100"
                      padding="200"
                      minWidth="32px"
                      minHeight="32px"
                    >
                      <Text variant="headingSm" as="span" alignment="center">
                        1
                      </Text>
                    </Box>
                    <BlockStack gap="100">
                      <Text variant="headingSm" as="h3">
                        Go to your Online Store
                      </Text>
                      <Text tone="subdued">
                        Navigate to Online Store, then Themes in your Shopify admin
                      </Text>
                    </BlockStack>
                  </InlineStack>

                  <InlineStack gap="300" blockAlign="start">
                    <Box
                      background="bg-surface-success"
                      borderRadius="100"
                      padding="200"
                      minWidth="32px"
                      minHeight="32px"
                    >
                      <Text variant="headingSm" as="span" alignment="center">
                        2
                      </Text>
                    </Box>
                    <BlockStack gap="100">
                      <Text variant="headingSm" as="h3">
                        Open Theme Customizer
                      </Text>
                      <Text tone="subdued">
                        Click the Customize button on your active theme
                      </Text>
                    </BlockStack>
                  </InlineStack>

                  <InlineStack gap="300" blockAlign="start">
                    <Box
                      background="bg-surface-success"
                      borderRadius="100"
                      padding="200"
                      minWidth="32px"
                      minHeight="32px"
                    >
                      <Text variant="headingSm" as="span" alignment="center">
                        3
                      </Text>
                    </Box>
                    <BlockStack gap="100">
                      <Text variant="headingSm" as="h3">
                        Add the Section
                      </Text>
                      <Text tone="subdued">
                        Click Add section and search for Marquee Scroll Bar
                      </Text>
                    </BlockStack>
                  </InlineStack>

                  <InlineStack gap="300" blockAlign="start">
                    <Box
                      background="bg-surface-success"
                      borderRadius="100"
                      padding="200"
                      minWidth="32px"
                      minHeight="32px"
                    >
                      <Text variant="headingSm" as="span" alignment="center">
                        4
                      </Text>
                    </Box>
                    <BlockStack gap="100">
                      <Text variant="headingSm" as="h3">
                        Customize Your Message
                      </Text>
                      <Text tone="subdued">
                        Set your text, colors, animation speed, and styling
                      </Text>
                    </BlockStack>
                  </InlineStack>

                  <InlineStack gap="300" blockAlign="start">
                    <Box
                      background="bg-surface-success"
                      borderRadius="100"
                      padding="200"
                      minWidth="32px"
                      minHeight="32px"
                    >
                      <Text variant="headingSm" as="span" alignment="center">
                        5
                      </Text>
                    </Box>
                    <BlockStack gap="100">
                      <Text variant="headingSm" as="h3">
                        Save and Publish
                      </Text>
                      <Text tone="subdued">
                        Click Save and your announcement bar will go live!
                      </Text>
                    </BlockStack>
                  </InlineStack>
                </BlockStack>
              </BlockStack>
            </Card>
          </Layout.Section>

          {/* Upgrade Process Guide */}
          <Layout.Section>
            <Card>
              <BlockStack gap="400">
                <Text variant="headingMd" as="h2">
                  How to Upgrade Your Plan
                </Text>
                <Text tone="subdued">
                  Follow these steps to successfully upgrade your subscription:
                </Text>

                <BlockStack gap="300">
                  <InlineStack gap="300" blockAlign="start">
                    <Box
                      background="bg-surface-info"
                      borderRadius="100"
                      padding="200"
                      minWidth="32px"
                      minHeight="32px"
                    >
                      <Text variant="headingSm" as="span" alignment="center">
                        1
                      </Text>
                    </Box>
                    <BlockStack gap="100">
                      <Text variant="headingSm" as="h3">
                        Click Upgrade Button
                      </Text>
                      <Text tone="subdued">
                        Select your desired plan and click the Upgrade button below
                      </Text>
                    </BlockStack>
                  </InlineStack>

                  <InlineStack gap="300" blockAlign="start">
                    <Box
                      background="bg-surface-info"
                      borderRadius="100"
                      padding="200"
                      minWidth="32px"
                      minHeight="32px"
                    >
                      <Text variant="headingSm" as="span" alignment="center">
                        2
                      </Text>
                    </Box>
                    <BlockStack gap="100">
                      <Text variant="headingSm" as="h3">
                        Login If Prompted
                      </Text>
                      <Text tone="subdued">
                        You may be asked to login using your store URL (mystore.myshopify.com)
                      </Text>
                    </BlockStack>
                  </InlineStack>

                  <InlineStack gap="300" blockAlign="start">
                    <Box
                      background="bg-surface-info"
                      borderRadius="100"
                      padding="200"
                      minWidth="32px"
                      minHeight="32px"
                    >
                      <Text variant="headingSm" as="span" alignment="center">
                        3
                      </Text>
                    </Box>
                    <BlockStack gap="100">
                      <Text variant="headingSm" as="h3">
                        Reload If You See 401 Error
                      </Text>
                      <Text tone="subdued">
                        If you see a "401 Unauthorised" error page, simply reload the page and wait
                      </Text>
                    </BlockStack>
                  </InlineStack>

                  <InlineStack gap="300" blockAlign="start">
                    <Box
                      background="bg-surface-info"
                      borderRadius="100"
                      padding="200"
                      minWidth="32px"
                      minHeight="32px"
                    >
                      <Text variant="headingSm" as="span" alignment="center">
                        4
                      </Text>
                    </Box>
                    <BlockStack gap="100">
                      <Text variant="headingSm" as="h3">
                        Wait for Redirect
                      </Text>
                      <Text tone="subdued">
                        The page will automatically redirect you to the billing page
                      </Text>
                    </BlockStack>
                  </InlineStack>

                  <InlineStack gap="300" blockAlign="start">
                    <Box
                      background="bg-surface-info"
                      borderRadius="100"
                      padding="200"
                      minWidth="32px"
                      minHeight="32px"
                    >
                      <Text variant="headingSm" as="span" alignment="center">
                        5
                      </Text>
                    </Box>
                    <BlockStack gap="100">
                      <Text variant="headingSm" as="h3">
                        Approve Payment
                      </Text>
                      <Text tone="subdued">
                        Review and approve the payment on the Shopify billing page
                      </Text>
                    </BlockStack>
                  </InlineStack>
                </BlockStack>
              </BlockStack>
            </Card>
          </Layout.Section>

          {/* Upgrade Plans */}
          {plan !== "advanced" && (
            <Layout.Section>
              <BlockStack gap="400">
                <Text variant="headingLg" as="h2">
                  Upgrade Your Plan
                </Text>
                <Text tone="subdued">
                  Unlock more features and announcement bars to maximize your
                  store potential
                </Text>
              </BlockStack>
            </Layout.Section>
          )}

          {plan === "free" && (
            <>
              <Layout.Section variant="oneHalf">
                <Card>
                  <BlockStack gap="400">
                    <InlineStack align="space-between" blockAlign="start">
                      <Text variant="headingMd" as="h3">
                        {plans.growth.name}
                      </Text>
                      <Badge tone={plans.growth.badgeTone}>
                        {plans.growth.badgeText}
                      </Badge>
                    </InlineStack>

                    <Box>
                      <InlineStack gap="100" blockAlign="baseline">
                        <Text variant="heading2xl" as="p">
                          {plans.growth.price}
                        </Text>
                        <Text tone="subdued">{plans.growth.period}</Text>
                      </InlineStack>
                    </Box>

                    <Divider />

                    <BlockStack gap="200">
                      {plans.growth.features.map((feature, i) => (
                        <InlineStack key={i} gap="200" blockAlign="start" align="start">
                          <Icon source={CheckCircleIcon} tone="success" />
                          <Text>{feature}</Text>
                        </InlineStack>
                      ))}
                    </BlockStack>

                    <Box paddingBlockStart="200">
                      <Link to="/app/subscribe?plan=growth" style={{ textDecoration: 'none', display: 'block' }}>
                        <Button variant="primary" size="large" fullWidth>
                          Upgrade to Growth
                        </Button>
                      </Link>
                    </Box>
                  </BlockStack>
                </Card>
              </Layout.Section>

              <Layout.Section variant="oneHalf">
                <Card>
                  <BlockStack gap="400">
                    <InlineStack align="space-between" blockAlign="start">
                      <Text variant="headingMd" as="h3">
                        {plans.advanced.name}
                      </Text>
                      <Badge tone={plans.advanced.badgeTone}>
                        {plans.advanced.badgeText}
                      </Badge>
                    </InlineStack>

                    <Box>
                      <InlineStack gap="100" blockAlign="baseline">
                        <Text variant="heading2xl" as="p">
                          {plans.advanced.price}
                        </Text>
                        <Text tone="subdued">{plans.advanced.period}</Text>
                      </InlineStack>
                    </Box>

                    <Divider />

                    <BlockStack gap="200">
                      {plans.advanced.features.map((feature, i) => (
                        <InlineStack key={i} gap="200" blockAlign="start" align="start">
                          <Icon source={CheckCircleIcon} tone="success" />
                          <Text>{feature}</Text>
                        </InlineStack>
                      ))}
                    </BlockStack>

                    <Box paddingBlockStart="200">
                      <Link to="/app/subscribe?plan=advanced" style={{ textDecoration: 'none', display: 'block' }}>
                        <Button variant="primary" size="large" fullWidth>
                          Upgrade to Advanced
                        </Button>
                      </Link>
                    </Box>
                  </BlockStack>
                </Card>
              </Layout.Section>
            </>
          )}

          {plan === "growth" && (
            <Layout.Section>
              <Card>
                <BlockStack gap="400">
                  <InlineStack align="space-between" blockAlign="start">
                    <Text variant="headingMd" as="h3">
                      {plans.advanced.name}
                    </Text>
                    <Badge tone={plans.advanced.badgeTone}>
                      {plans.advanced.badgeText}
                    </Badge>
                  </InlineStack>

                  <Box>
                    <InlineStack gap="100" blockAlign="baseline">
                      <Text variant="heading2xl" as="p">
                        {plans.advanced.price}
                      </Text>
                      <Text tone="subdued">{plans.advanced.period}</Text>
                    </InlineStack>
                  </Box>

                  <Divider />

                  <BlockStack gap="200">
                    {plans.advanced.features.map((feature, i) => (
                      <InlineStack key={i} gap="200" blockAlign="start" align="start">
                        <Icon source={CheckCircleIcon} tone="success" />
                        <Text>{feature}</Text>
                      </InlineStack>
                    ))}
                  </BlockStack>

                  <Box paddingBlockStart="200">
                    <Link to="/app/subscribe?plan=advanced" style={{ textDecoration: 'none' }}>
                      <Button variant="primary" size="large">
                        Upgrade to Advanced
                      </Button>
                    </Link>
                  </Box>
                </BlockStack>
              </Card>
            </Layout.Section>
          )}

          {/* Help Section */}
          <Layout.Section>
            <Card>
              <BlockStack gap="300">
                <Text variant="headingMd" as="h2">
                  Need Help?
                </Text>
                <Text tone="subdued">
                  Have questions or need assistance? We are here to help!
                </Text>
                <Text>
                  Email us at{" "}
                  <a
                    href="mailto:labsatdevloop@gmail.com"
                    style={{ color: "#2c6ecb", textDecoration: "none" }}
                  >
                    labsatdevloop@gmail.com
                  </a>
                </Text>
              </BlockStack>
            </Card>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}