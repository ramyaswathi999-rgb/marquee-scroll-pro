// app/routes/webhooks.jsx
// CRITICAL: This file handles mandatory Shopify GDPR compliance webhooks
// Place this file in your app/routes/ directory

import { authenticate } from "../shopify.server";
import db from "../db.server";

/**
 * Handles all incoming webhook requests from Shopify
 * Required webhooks for App Store approval:
 * - CUSTOMERS_DATA_REQUEST
 * - CUSTOMERS_REDACT
 * - SHOP_REDACT
 * - APP_UNINSTALLED (recommended)
 */
export async function action({ request }) {
  // Authenticate the webhook request
  const { topic, shop, payload } = await authenticate.webhook(request);

  console.log(`[WEBHOOK] Received: ${topic} for shop: ${shop}`);

  try {
    switch (topic) {
      // ============================================
      // GDPR: Customer requests their data
      // ============================================
      case "CUSTOMERS_DATA_REQUEST": {
        console.log(`[GDPR] Customer data request for shop: ${shop}`);
        console.log(`Customer ID: ${payload.customer?.id}`);
        
        // Our app doesn't store ANY customer data, so we return empty result
        return new Response(
          JSON.stringify({
            shop_domain: shop,
            customer_id: payload.customer?.id,
            message: "Marquee-scroll-Pro does not collect or store any customer personal information.",
            data_stored: null,
            timestamp: new Date().toISOString()
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" }
          }
        );
      }

      // ============================================
      // GDPR: Delete customer data
      // ============================================
      case "CUSTOMERS_REDACT": {
        console.log(`[GDPR] Customer redaction requested for shop: ${shop}`);
        console.log(`Customer ID: ${payload.customer?.id}`);
        
        // Our app doesn't store customer data, so nothing to delete
        // But we still log the request for compliance records
        return new Response(
          JSON.stringify({
            shop_domain: shop,
            customer_id: payload.customer?.id,
            message: "No customer data to delete. Scrolling Announcement Bar PRO does not store customer information.",
            action_taken: "none_required",
            timestamp: new Date().toISOString()
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" }
          }
        );
      }

      // ============================================
      // GDPR: Delete ALL shop data (Critical!)
      // Triggered 48 hours after uninstall
      // ============================================
      case "SHOP_REDACT": {
        console.log(`[GDPR] SHOP REDACT - Deleting all data for: ${shop}`);
        
        try {
          // Delete all sessions for this shop
          const deletedSessions = await db.session.deleteMany({
            where: { shop: shop }
          });

          console.log(`[GDPR] Successfully deleted ${deletedSessions.count} sessions for shop: ${shop}`);
          
          // If you add more tables in the future, delete them here:
          // await db.yourOtherTable.deleteMany({ where: { shop } });
          
          return new Response(
            JSON.stringify({
              shop_domain: shop,
              message: "All shop data successfully deleted",
              sessions_deleted: deletedSessions.count,
              timestamp: new Date().toISOString(),
              status: "completed"
            }),
            {
              status: 200,
              headers: { "Content-Type": "application/json" }
            }
          );
        } catch (error) {
          console.error(`[GDPR] ERROR deleting shop data for ${shop}:`, error);
          
          // Still return 200 to acknowledge receipt, but log the error
          return new Response(
            JSON.stringify({
              shop_domain: shop,
              message: "Error occurred during data deletion",
              error: error.message,
              timestamp: new Date().toISOString(),
              status: "error"
            }),
            {
              status: 200, // Shopify requires 200 even on errors
              headers: { "Content-Type": "application/json" }
            }
          );
        }
      }

      // ============================================
      // Optional: Clean up immediately on uninstall
      // ============================================
      case "APP_UNINSTALLED": {
        console.log(`[WEBHOOK] App uninstalled from shop: ${shop}`);
        
        try {
          // Optional: Delete data immediately instead of waiting for SHOP_REDACT
          const deletedSessions = await db.session.deleteMany({
            where: { shop: shop }
          });

          console.log(`[CLEANUP] Deleted ${deletedSessions.count} sessions for uninstalled shop: ${shop}`);
          
          // Cancel any active subscriptions (if applicable)
          // Note: Shopify usually handles this automatically
          
          return new Response(null, { status: 200 });
        } catch (error) {
          console.error(`[CLEANUP] Error during uninstall cleanup for ${shop}:`, error);
          // Return 200 anyway - Shopify requires it
          return new Response(null, { status: 200 });
        }
      }

      // ============================================
      // Handle unknown webhook topics
      // ============================================
      default: {
        console.log(`[WEBHOOK] Unhandled topic: ${topic} for shop: ${shop}`);
        return new Response(
          JSON.stringify({
            message: `Webhook ${topic} received but not handled`,
            timestamp: new Date().toISOString()
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" }
          }
        );
      }
    }
  } catch (error) {
    // Catch any unexpected errors
    console.error(`[WEBHOOK] Unexpected error processing ${topic}:`, error);
    
    // Always return 200 to Shopify to avoid retries
    return new Response(
      JSON.stringify({
        error: "Internal webhook processing error",
        message: error.message,
        timestamp: new Date().toISOString()
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
}

/**
 * Important Notes:
 * 
 * 1. ALWAYS return status 200 for webhooks, even on errors
 *    - Shopify will retry non-200 responses
 *    - This can cause issues with data deletion
 * 
 * 2. SHOP_REDACT vs APP_UNINSTALLED:
 *    - APP_UNINSTALLED: Fires immediately when merchant uninstalls
 *    - SHOP_REDACT: Fires 48 hours after uninstall (GDPR requirement)
 *    - You can delete data in either/both
 * 
 * 3. Testing webhooks:
 *    - Use Shopify CLI: `shopify app webhook trigger`
 *    - Check Shopify Partner Dashboard for webhook delivery logs
 * 
 * 4. Webhook registration:
 *    - Make sure webhooks are registered in shopify.server.js
 *    - See separate file for webhook registration code
 * 
 * 5. Future data additions:
 *    - If you add new database tables, update SHOP_REDACT handler
 *    - Delete all shop-specific data in the SHOP_REDACT case
 */