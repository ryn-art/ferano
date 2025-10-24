# PayFast ITN (Instant Transaction Notification) Troubleshooting Guide

## Problem Summary
Payments are successful in PayFast dashboard but orders remain "Processing" in the system instead of "Completed". This prevents GoHighLevel CRM updates and customer notifications.

## Root Cause
PayFast is not successfully delivering ITN (Instant Transaction Notification) callbacks to your server at:
```
https://shop.elitememorials.co.za/api/payment/payfast/notify
```

## Why This Happens

### 1. **Notify URL Not Whitelisted in PayFast**
PayFast requires you to whitelist the notify_url in your merchant dashboard for security.

**Fix:**
1. Log into PayFast merchant dashboard: https://www.payfast.co.za
2. Go to Settings → Integration
3. Find "Instant Payment Notification (IPN/ITN)" section
4. Add your notify URL: `https://shop.elitememorials.co.za/api/payment/payfast/notify`
5. Save changes

### 2. **Passphrase Mismatch**
The passphrase in your environment variables must EXACTLY match PayFast dashboard (case-sensitive).

**Fix:**
1. Check PassFast dashboard Settings → Integration
2. Copy the exact passphrase
3. Update `PAYFAST_PASSPHRASE` environment variable
4. Restart the application

### 3. **IP Blocking / Firewall**
PayFast sends ITN from specific IP addresses that might be blocked by your hosting provider.

**PayFast IPs to Whitelist:**
- 197.97.145.144
- 41.74.179.194
- 102.133.120.144
- 102.133.120.145

**Fix:**
Contact your hosting provider to ensure these IPs can reach your server.

### 4. **SSL Certificate Issue**
PayFast requires valid HTTPS with a trusted SSL certificate.

**Fix:**
Verify your SSL certificate is valid: https://www.ssllabs.com/ssltest/analyze.html?d=shop.elitememorials.co.za

## Immediate Relief: Manual Payment Completion

For stuck orders, you can manually complete the payment using either the Admin UI or API.

### Using Admin UI (Easiest):
1. Log into Admin Dashboard: https://shop.elitememorials.co.za/admin
2. Find the order with "Processing" payment status
3. Click "View Details" 
4. You'll see a yellow "Manual Payment Completion" card
5. Enter the PayFast transaction ID from PayFast dashboard
6. Click "Complete Payment"

### Using API (Alternative):
```bash
curl -X POST https://shop.elitememorials.co.za/api/payment/payfast/manual-complete/ORDER_ID \
  -H "X-Admin-Token: YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"payfastTransactionId": "PAYFAST_TRANSACTION_ID"}'
```

Replace:
- `ORDER_ID` with the order ID (e.g., EL-251024-00001)
- `YOUR_ADMIN_TOKEN` with your secure admin token from environment variables
- `PAYFAST_TRANSACTION_ID` with the actual transaction ID from PayFast dashboard

### What This Does:
1. Updates order payment status to "completed"
2. Updates order status to "confirmed"
3. Sends payment confirmation email to customer
4. Updates GoHighLevel CRM with "paid" status
5. Creates opportunity in GoHighLevel if not already synced

## Diagnostic Tools

### 1. Check PayFast Configuration
```bash
curl -H "X-Admin-Token: YOUR_ADMIN_TOKEN" \
  https://shop.elitememorials.co.za/api/payment/payfast/diagnostic
```

Replace `YOUR_ADMIN_TOKEN` with your secure admin token.

This shows:
- Current environment settings
- Configured URLs
- Whether secrets are set
- Recommendations

### 2. Test Notify URL Reachability
```bash
curl -X POST https://shop.elitememorials.co.za/api/payment/payfast/notify-test \
  -d "test=data"
```

If this returns "TEST OK - Endpoint is reachable", the URL is accessible.

### 3. Monitor Server Logs
After placing a test order, check server logs for:
```
===== PayFast ITN Request Received =====
```

If you don't see this, PayFast is not reaching your server.

## Testing the Fix

1. **Make a R1.00 test order**
2. **Pay with PayFast**
3. **Check server logs** - Should see "PayFast ITN Request Received"
4. **Verify order status** - Should change to "Completed"
5. **Check GoHighLevel** - Contact should be marked as "Paid"

## If Still Not Working

### Check These:
1. ✅ Notify URL whitelisted in PayFast dashboard
2. ✅ Passphrase exactly matches (case-sensitive)
3. ✅ PayFast IPs not blocked by firewall
4. ✅ SSL certificate valid and trusted
5. ✅ Server logs show ITN attempts
6. ✅ Environment is "production" (not development)

### Contact PayFast Support
If all above are correct and still not working, contact PayFast support with:
- Merchant ID
- Transaction ID of failed order
- Notify URL: https://shop.elitememorials.co.za/api/payment/payfast/notify
- Request ITN delivery logs for debugging

## Long-term Solution: ITN Fallback Polling

We've enhanced logging to capture all ITN attempts. If PayFast continues having issues, we can implement a fallback polling mechanism that periodically checks PayFast for completed payments.

## Admin Dashboard Enhancement

You can also manually complete payments from the admin dashboard:

1. Go to admin dashboard
2. Find the order
3. Click "Manual Complete Payment"
4. Enter PayFast transaction ID
5. Click "Complete"

This immediately:
- Updates order to "Completed"
- Sends customer notification
- Updates GoHighLevel CRM
- Marks payment as successful
