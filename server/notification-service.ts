import nodemailer from 'nodemailer';
import type { Order, SupplierBranding } from '../shared/schema.js';

// Utility function to format price in South African Rand
function formatPrice(priceInCents: number): string {
  return `R${(priceInCents / 100).toLocaleString()}`;
}

// Check SMTP configuration - make it optional to prevent deployment crashes
const smtpConfigured = process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASS;

// Create SMTP transporter only if configuration is available
let transporter: nodemailer.Transporter | null = null;

if (smtpConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT!),
    secure: true, // SSL enabled for port 465
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false // Allow self-signed certificates
    }
  });
  console.log('SMTP email service configured successfully');
} else {
  console.warn('SMTP configuration not found. Email notifications will be disabled. Please add SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS environment variables to enable email notifications.');
}

// Configuration - add these to your environment variables
const FROM_EMAIL = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || 'ryn@elitememorials.co.za';
const TO_EMAIL = process.env.NOTIFICATION_TO_EMAIL || 'ryn@elitememorials.co.za';

interface EmailParams {
  to: string;
  from: string;
  subject: string;
  html: string;
  attachments?: Array<{
    content: string;
    filename: string;
    contentType: string;
    encoding: string;
  }>;
}

async function sendEmail(params: EmailParams): Promise<boolean> {
  // Check if SMTP is configured
  if (!transporter) {
    console.warn(`Email not sent (SMTP not configured): ${params.subject}`);
    return false;
  }

  try {
    console.log(`Attempting to send email from ${params.from} to ${params.to}`);
    console.log(`Subject: ${params.subject}`);
    console.log(`Attachments: ${params.attachments?.length || 0}`);
    
    const info = await transporter.sendMail({
      from: params.from,
      to: params.to,
      subject: params.subject,
      html: params.html,
      attachments: params.attachments || [],
    });
    
    console.log(`Email sent successfully: ${params.subject}`);
    console.log(`Message ID: ${info.messageId}`);
    console.log(`Response: ${info.response}`);
    return true;
  } catch (error) {
    console.error('Email sending failed:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    return false;
  }
}

function generateOrderPlacedEmailTemplate(order: Order): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>New Order Placed - Elite Memorials</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
            .header { background-color: #2c5530; color: white; padding: 20px; text-align: center; margin-bottom: 30px; }
            .section { background-color: #f9f9f9; padding: 20px; margin-bottom: 20px; border-radius: 8px; border-left: 4px solid #d4af37; }
            .section h3 { margin-top: 0; color: #2c5530; font-size: 18px; }
            .detail-row { margin-bottom: 10px; }
            .label { font-weight: bold; color: #2c5530; }
            .value { margin-left: 10px; }
            .total { background-color: #2c5530; color: white; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; border-radius: 8px; margin: 20px 0; }
            .customizations { background-color: #fff3cd; padding: 15px; border-radius: 6px; }
            .customizations ul { margin: 10px 0; padding-left: 20px; }
            .alert { background-color: #d1ecf1; padding: 15px; border-radius: 6px; border-left: 4px solid #bee5eb; margin: 15px 0; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🏛️ New Order Received - Elite Memorials</h1>
            <p>Order #${order.id} has been placed</p>
        </div>

        <div class="section">
            <h3>📋 Order Summary</h3>
            <div class="detail-row">
                <span class="label">Order ID:</span>
                <span class="value">${order.id}</span>
            </div>
            <div class="detail-row">
                <span class="label">Order Date:</span>
                <span class="value">${new Date().toLocaleDateString('en-ZA', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                })}</span>
            </div>
            <div class="detail-row">
                <span class="label">Status:</span>
                <span class="value">${order.status}</span>
            </div>
            <div class="detail-row">
                <span class="label">Payment Method:</span>
                <span class="value">${order.paymentMethod === 'ozow' ? 'Ozow EFT Payment' : 'Bank Transfer'}</span>
            </div>
        </div>

        <div class="section">
            <h3>🎨 Selected Design</h3>
            <div class="detail-row">
                <span class="label">Design ID:</span>
                <span class="value">${order.designId}</span>
            </div>
            <div class="detail-row">
                <span class="label">Base Price:</span>
                <span class="value">${formatPrice(order.pricing.basePrice)}</span>
            </div>
        </div>

        ${Object.values(order.customizations).some(Boolean) ? `
        <div class="section">
            <h3>✨ Customizations Selected</h3>
            <div class="customizations">
                <ul>
                    ${order.customizations.engravedName ? `<li><strong>Engraved Name on Base</strong> - ${formatPrice(order.pricing.engravedNamePrice)}</li>` : ''}
                    ${order.customizations.engravedPillars ? `<li><strong>Engraved Pillars</strong> - ${formatPrice(order.pricing.engravedPillarsPrice)}</li>` : ''}
                    ${order.customizations.polishedBack ? `<li><strong>Polish back and sides</strong> - ${formatPrice(order.pricing.polishedBackPrice)}</li>` : ''}
                </ul>
            </div>
        </div>
        ` : '<div class="section"><h3>✨ Customizations Selected</h3><p>No additional customizations selected</p></div>'}

        <div class="section">
            <h3>🕊️ Memorial Information</h3>
            <div class="detail-row">
                <span class="label">Deceased Name:</span>
                <span class="value">${order.memorialDetails.deceasedName}</span>
            </div>
            <div class="detail-row">
                <span class="label">Birth Date:</span>
                <span class="value">${order.memorialDetails.birthDate}</span>
            </div>
            <div class="detail-row">
                <span class="label">Death Date:</span>
                <span class="value">${order.memorialDetails.deathDate}</span>
            </div>
            ${order.memorialDetails.inscription ? `
            <div class="detail-row">
                <span class="label">Inscription:</span>
                <span class="value">"${order.memorialDetails.inscription}"</span>
            </div>
            ` : ''}
            ${order.memorialDetails.baseblockText ? `
            <div class="detail-row">
                <span class="label">Baseblock Engraving Text:</span>
                <span class="value">"${order.memorialDetails.baseblockText}"</span>
            </div>
            ` : ''}
            ${(order.memorialDetails as any).uploadedImage ? `
            <div style="margin-top: 15px;">
                <span class="label">📷 Uploaded Photo for Memorial:</span>
                <div style="margin-top: 10px; text-align: center;">
                    <img src="${(order.memorialDetails as any).uploadedImage}" alt="Memorial Photo" style="max-width: 400px; max-height: 400px; border: 2px solid #d4af37; border-radius: 8px;" />
                    <p style="margin-top: 5px; font-size: 12px; color: #666;">Photo attached to email as separate file</p>
                </div>
            </div>
            ` : ''}
        </div>

        <div class="section">
            <h3>👤 Customer Contact Details</h3>
            <div class="detail-row">
                <span class="label">Name:</span>
                <span class="value">${order.customerDetails.firstName} ${order.customerDetails.lastName}</span>
            </div>
            <div class="detail-row">
                <span class="label">Email:</span>
                <span class="value">${order.customerDetails.email}</span>
            </div>
            <div class="detail-row">
                <span class="label">Phone:</span>
                <span class="value">${order.customerDetails.phone}</span>
            </div>
        </div>

        <div class="section">
            <h3>🚚 Delivery / Installation Details</h3>
            ${order.deliveryDetails.deliveryMethod === 'factory-pickup' ? `
                <div class="alert">
                    <h4>🏭 Factory Pickup Selected</h4>
                    <p><strong>Elite Memorials Factory</strong><br>
                    7 Bantjes Road, City Deep<br>
                    Johannesburg, Gauteng 2197<br>
                    South Africa</p>
                    <p><strong>Collection Hours:</strong> Monday - Friday, 8:00 AM - 4:30 PM<br>
                    <strong>Contact:</strong> 087 806 1678</p>
                    <p><strong>Timeline:</strong> 5-6 working days from order confirmation</p>
                </div>
            ` : `
                <div class="detail-row">
                    <span class="label">Method:</span>
                    <span class="value">${order.deliveryDetails.deliveryMethod === 'installation' ? 'Installation' : 'Delivery'}</span>
                </div>
                <div class="detail-row">
                    <span class="label">Address:</span>
                    <span class="value">${order.deliveryDetails.address}</span>
                </div>
                <div class="detail-row">
                    <span class="label">City:</span>
                    <span class="value">${order.deliveryDetails.city}, ${order.deliveryDetails.province} ${order.deliveryDetails.postalCode}</span>
                </div>
                <div class="detail-row">
                    <span class="label">Fee:</span>
                    <span class="value">${formatPrice(order.pricing.deliveryPrice)}</span>
                </div>
                <div class="detail-row">
                    <span class="label">Timeline:</span>
                    <span class="value">${order.deliveryDetails.deliveryMethod === 'installation' ? '10 to 14 days' : '7 to 10 days from order placement'}</span>
                </div>
                ${order.deliveryDetails.deliveryMethod === 'installation' && order.deliveryDetails.graveNumber ? `
                <div style="margin-top: 15px; padding: 15px; background-color: #e8f4f8; border-radius: 6px;">
                    <h4 style="margin-top: 0;">Installation Details</h4>
                    <div class="detail-row">
                        <span class="label">Grave Number:</span>
                        <span class="value">${order.deliveryDetails.graveNumber}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Contact Person:</span>
                        <span class="value">${order.deliveryDetails.contactPersonName}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Contact Phone:</span>
                        <span class="value">${order.deliveryDetails.contactPersonPhone}</span>
                    </div>
                </div>
                ` : ''}
            `}
        </div>

        <div class="total">
            Total Order Value: ${formatPrice(order.pricing.totalPrice)}
        </div>

        <div class="alert">
            <h4>⚡ Next Steps</h4>
            <p><strong>Immediate Action Required:</strong></p>
            <ul>
                <li>Contact customer within 24 hours to confirm order details</li>
                <li>Begin production planning for 2-3 business day start</li>
                ${order.paymentMethod === 'ozow' ? '<li>Monitor payment completion via Ozow dashboard</li>' : '<li>Send bank transfer payment instructions to customer</li>'}
                <li>Update customer on production timeline once confirmed</li>
            </ul>
        </div>

        <div style="text-align: center; margin-top: 30px; padding: 20px; background-color: #f8f9fa; border-radius: 8px;">
            <p><strong>Elite Memorials</strong><br>
            Premium Memorial Services<br>
            📞 078 095 5187 | 📧 info@elitememorials.co.za</p>
        </div>
    </body>
    </html>
  `;
}

function generatePaymentCompletedEmailTemplate(order: Order, transactionId?: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Payment Confirmed - Elite Memorials</title>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
            .header { background-color: #28a745; color: white; padding: 20px; text-align: center; margin-bottom: 30px; }
            .section { background-color: #f9f9f9; padding: 20px; margin-bottom: 20px; border-radius: 8px; border-left: 4px solid #28a745; }
            .section h3 { margin-top: 0; color: #28a745; font-size: 18px; }
            .detail-row { margin-bottom: 10px; }
            .label { font-weight: bold; color: #28a745; }
            .value { margin-left: 10px; }
            .success { background-color: #d4edda; padding: 15px; border-radius: 6px; border-left: 4px solid #28a745; margin: 15px 0; }
            .alert { background-color: #fff3cd; padding: 15px; border-radius: 6px; border-left: 4px solid #ffc107; margin: 15px 0; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>✅ Payment Confirmed - Elite Memorials</h1>
            <p>Order #${order.id} Payment Received</p>
        </div>

        <div class="success">
            <h4>🎉 Payment Successfully Processed</h4>
            <p>The payment for order #${order.id} has been confirmed and received.</p>
        </div>

        <div class="section">
            <h3>💳 Payment Details</h3>
            <div class="detail-row">
                <span class="label">Order ID:</span>
                <span class="value">${order.id}</span>
            </div>
            ${transactionId ? `
            <div class="detail-row">
                <span class="label">Transaction ID:</span>
                <span class="value">${transactionId}</span>
            </div>
            ` : ''}
            <div class="detail-row">
                <span class="label">Payment Method:</span>
                <span class="value">${order.paymentMethod === 'ozow' ? 'Ozow EFT Payment' : 'Bank Transfer'}</span>
            </div>
            <div class="detail-row">
                <span class="label">Amount Paid:</span>
                <span class="value">${formatPrice(order.pricing.totalPrice)}</span>
            </div>
            <div class="detail-row">
                <span class="label">Payment Date:</span>
                <span class="value">${new Date().toLocaleDateString('en-ZA', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                })}</span>
            </div>
        </div>

        <div class="section">
            <h3>👤 Customer Information</h3>
            <div class="detail-row">
                <span class="label">Customer:</span>
                <span class="value">${order.customerDetails.firstName} ${order.customerDetails.lastName}</span>
            </div>
            <div class="detail-row">
                <span class="label">Email:</span>
                <span class="value">${order.customerDetails.email}</span>
            </div>
            <div class="detail-row">
                <span class="label">Phone:</span>
                <span class="value">${order.customerDetails.phone}</span>
            </div>
        </div>

        <div class="section">
            <h3>🎨 Order Summary</h3>
            <div class="detail-row">
                <span class="label">Design:</span>
                <span class="value">${order.designId}</span>
            </div>
            <div class="detail-row">
                <span class="label">Base Price:</span>
                <span class="value">${formatPrice(order.pricing.basePrice)}</span>
            </div>
        </div>

        ${Object.values(order.customizations).some(Boolean) ? `
        <div class="section">
            <h3>✨ Customizations Selected</h3>
            <div class="customizations">
                <ul>
                    ${order.customizations.engravedName ? `<li><strong>Engraved Name on Base</strong>${order.customizations.engravingColor ? ` (${order.customizations.engravingColor})` : ''} - ${formatPrice(order.pricing.engravedNamePrice)}</li>` : ''}
                    ${order.customizations.engravedPillars ? `<li><strong>Engraved Pillars</strong> - ${formatPrice(order.pricing.engravedPillarsPrice)}</li>` : ''}
                    ${order.customizations.polishedBack ? `<li><strong>Polish back and sides</strong> - ${formatPrice(order.pricing.polishedBackPrice)}</li>` : ''}
                </ul>
            </div>
        </div>
        ` : ''}

        <div class="section">
            <h3>🕊️ Memorial Details</h3>
            <div class="detail-row">
                <span class="label">Deceased Name:</span>
                <span class="value">${order.memorialDetails.deceasedName}</span>
            </div>
            <div class="detail-row">
                <span class="label">Birth Date:</span>
                <span class="value">${order.memorialDetails.birthDate}</span>
            </div>
            <div class="detail-row">
                <span class="label">Death Date:</span>
                <span class="value">${order.memorialDetails.deathDate}</span>
            </div>
            ${order.memorialDetails.inscription ? `
            <div class="detail-row">
                <span class="label">Inscription:</span>
                <span class="value">${order.memorialDetails.inscription}</span>
            </div>
            ` : ''}
            ${order.memorialDetails.baseblockText ? `
            <div class="detail-row">
                <span class="label">Baseblock Text:</span>
                <span class="value">${order.memorialDetails.baseblockText}</span>
            </div>
            ` : ''}
        </div>

        <div class="section">
            <h3>🚚 Delivery Information</h3>
            <div class="detail-row">
                <span class="label">Delivery Method:</span>
                <span class="value">${
                    order.deliveryDetails.deliveryMethod === 'factory-pickup' ? 'Factory Pickup' :
                    order.deliveryDetails.deliveryMethod === 'delivery' ? 'Delivery' :
                    'Installation'
                }</span>
            </div>
            ${order.deliveryDetails.address ? `
            <div class="detail-row">
                <span class="label">Address:</span>
                <span class="value">${order.deliveryDetails.address}</span>
            </div>
            ` : ''}
            ${order.deliveryDetails.city ? `
            <div class="detail-row">
                <span class="label">City:</span>
                <span class="value">${order.deliveryDetails.city}</span>
            </div>
            ` : ''}
            ${order.deliveryDetails.province ? `
            <div class="detail-row">
                <span class="label">Province:</span>
                <span class="value">${order.deliveryDetails.province}</span>
            </div>
            ` : ''}
            ${order.deliveryDetails.postalCode ? `
            <div class="detail-row">
                <span class="label">Postal Code:</span>
                <span class="value">${order.deliveryDetails.postalCode}</span>
            </div>
            ` : ''}
            ${order.deliveryDetails.graveNumber ? `
            <div class="detail-row">
                <span class="label">Grave Number:</span>
                <span class="value">${order.deliveryDetails.graveNumber}</span>
            </div>
            ` : ''}
            ${order.deliveryDetails.contactPersonName ? `
            <div class="detail-row">
                <span class="label">Installation Contact:</span>
                <span class="value">${order.deliveryDetails.contactPersonName} (${order.deliveryDetails.contactPersonPhone})</span>
            </div>
            ` : ''}
            ${order.deliveryDetails.deliveryNotes ? `
            <div class="detail-row">
                <span class="label">Delivery Notes:</span>
                <span class="value">${order.deliveryDetails.deliveryNotes}</span>
            </div>
            ` : ''}
        </div>

        <div class="alert">
            <h4>🚀 Production Ready to Begin</h4>
            <p><strong>Action Required:</strong></p>
            <ul>
                <li><strong>Start Production:</strong> Payment confirmed - begin manufacturing within 2-3 business days</li>
                <li><strong>Update Customer:</strong> Send production start confirmation to ${order.customerDetails.email}</li>
                <li><strong>Timeline:</strong> Normal production timeline of 5-6 working days applies</li>
                <li><strong>Quality Check:</strong> Ensure all memorial details and customizations are accurate before production</li>
            </ul>
        </div>

        <div style="text-align: center; margin-top: 30px; padding: 20px; background-color: #f8f9fa; border-radius: 8px;">
            <p><strong>Elite Memorials</strong><br>
            Premium Memorial Services<br>
            📞 078 095 5187 | 📧 info@elitememorials.co.za</p>
        </div>
    </body>
    </html>
  `;
}

export async function sendOrderPlacedNotification(order: Order, supplierBranding?: SupplierBranding): Promise<boolean> {
  const emailTemplate = generateOrderPlacedEmailTemplate(order);
  
  // Use supplier-specific notification emails if available, otherwise fallback to generic
  let recipients = TO_EMAIL;
  if (supplierBranding && supplierBranding.notificationEmails.length > 0) {
    recipients = supplierBranding.notificationEmails.join(',');
    console.log(`Sending order notification to supplier emails: ${recipients}`);
  } else {
    console.log(`Sending order notification to generic email: ${recipients}`);
  }
  
  // Prepare attachments array
  const attachments: Array<{content: string; filename: string; contentType: string; encoding: string}> = [];
  
  // Add uploaded image as attachment if it exists
  const uploadedImage = (order.memorialDetails as any).uploadedImage;
  if (uploadedImage && uploadedImage.startsWith('data:image/')) {
    try {
      // Extract base64 content and image type
      const matches = uploadedImage.match(/^data:image\/(\w+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        const imageType = matches[1]; // jpeg, png, etc.
        const base64Content = matches[2];
        
        attachments.push({
          content: base64Content,
          filename: `memorial-photo-${order.id}.${imageType}`,
          contentType: `image/${imageType}`,
          encoding: 'base64'
        });
        console.log(`Added uploaded image attachment: memorial-photo-${order.id}.${imageType}`);
      }
    } catch (error) {
      console.error('Failed to process uploaded image for email attachment:', error);
    }
  }
  
  return await sendEmail({
    to: recipients,
    from: FROM_EMAIL,
    subject: `🏛️ New Memorial Order #${order.id} - ${order.memorialDetails.deceasedName}`,
    html: emailTemplate,
    attachments: attachments.length > 0 ? attachments : undefined,
  });
}

export async function sendPaymentCompletedNotification(order: Order, transactionId?: string, supplierBranding?: SupplierBranding): Promise<boolean> {
  const emailTemplate = generatePaymentCompletedEmailTemplate(order, transactionId);
  
  // Use supplier-specific notification emails if available, otherwise fallback to generic
  let recipients = TO_EMAIL;
  if (supplierBranding && supplierBranding.notificationEmails.length > 0) {
    recipients = supplierBranding.notificationEmails.join(',');
    console.log(`Sending payment notification to supplier emails: ${recipients}`);
  } else {
    console.log(`Sending payment notification to generic email: ${recipients}`);
  }
  
  // Prepare attachments array
  const attachments: Array<{content: string; filename: string; contentType: string; encoding: string}> = [];
  
  // Add uploaded image as attachment if it exists
  const uploadedImage = (order.memorialDetails as any).uploadedImage;
  if (uploadedImage && uploadedImage.startsWith('data:image/')) {
    try {
      // Extract base64 content and image type
      const matches = uploadedImage.match(/^data:image\/(\w+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        const imageType = matches[1]; // jpeg, png, etc.
        const base64Content = matches[2];
        
        attachments.push({
          content: base64Content,
          filename: `memorial-photo-${order.id}.${imageType}`,
          contentType: `image/${imageType}`,
          encoding: 'base64'
        });
        console.log(`Added uploaded image attachment to payment notification: memorial-photo-${order.id}.${imageType}`);
      }
    } catch (error) {
      console.error('Failed to process uploaded image for payment email attachment:', error);
    }
  }
  
  return await sendEmail({
    to: recipients,
    from: FROM_EMAIL,
    subject: `✅ Payment Confirmed - Order #${order.id} - ${formatPrice(order.pricing.totalPrice)}`,
    html: emailTemplate,
    attachments: attachments.length > 0 ? attachments : undefined,
  });
}

export async function sendReminderEmailNotification(
  orderGroup: { id: string; customerDetails: any },
  pendingOrders: Array<{ id: string; designId: string }>,
  supplierBranding?: SupplierBranding
): Promise<boolean> {
  const emailTemplate = generateReminderEmailTemplate(orderGroup, pendingOrders, supplierBranding);
  
  // Send reminder to customer (not supplier)
  const customerEmail = orderGroup.customerDetails.email;
  const customerName = `${orderGroup.customerDetails.firstName} ${orderGroup.customerDetails.lastName}`;
  
  console.log(`Sending reminder email to customer: ${customerEmail}`);
  
  return await sendEmail({
    to: customerEmail,
    from: FROM_EMAIL,
    subject: `⏰ Complete Your Memorial Details - Order Group #${orderGroup.id}`,
    html: emailTemplate,
  });
}

function generateReminderEmailTemplate(
  orderGroup: { id: string; customerDetails: any },
  pendingOrders: Array<{ id: string; designId: string }>,
  supplierBranding?: SupplierBranding
): string {
  const customerName = orderGroup.customerDetails.firstName;
  const continueUrl = `${process.env.REPLIT_DEV_DOMAIN || 'https://d2dmemorial.co.za'}/memorial-wizard?orderGroupId=${orderGroup.id}`;
  
  const brandingColors = supplierBranding ? {
    primary: supplierBranding.primaryColor,
    secondary: supplierBranding.secondaryColor
  } : {
    primary: '#2c1810',
    secondary: '#d4af37'
  };
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #333333;
          background-color: #f5f5f5;
          margin: 0;
          padding: 0;
        }
        .email-container {
          max-width: 600px;
          margin: 20px auto;
          background-color: #ffffff;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
        .header {
          background: linear-gradient(135deg, ${brandingColors.primary} 0%, ${brandingColors.secondary} 100%);
          color: #ffffff;
          padding: 30px 20px;
          text-align: center;
        }
        .header h1 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
        }
        .content {
          padding: 30px 20px;
        }
        .greeting {
          font-size: 18px;
          color: ${brandingColors.primary};
          margin-bottom: 20px;
        }
        .message {
          margin-bottom: 25px;
          color: #555555;
        }
        .pending-list {
          background-color: #f9f9f9;
          border-left: 4px solid ${brandingColors.secondary};
          padding: 15px 20px;
          margin: 20px 0;
        }
        .pending-list h3 {
          margin: 0 0 10px 0;
          color: ${brandingColors.primary};
          font-size: 16px;
        }
        .pending-item {
          padding: 8px 0;
          border-bottom: 1px solid #e0e0e0;
        }
        .pending-item:last-child {
          border-bottom: none;
        }
        .cta-button {
          display: inline-block;
          background: linear-gradient(135deg, ${brandingColors.primary} 0%, ${brandingColors.secondary} 100%);
          color: #ffffff;
          text-decoration: none;
          padding: 14px 32px;
          border-radius: 6px;
          font-weight: 600;
          font-size: 16px;
          margin: 20px 0;
          text-align: center;
        }
        .cta-container {
          text-align: center;
          margin: 30px 0;
        }
        .footer {
          background-color: #f9f9f9;
          padding: 20px;
          text-align: center;
          color: #777777;
          font-size: 14px;
          border-top: 1px solid #e0e0e0;
        }
        .note {
          background-color: #fff9e6;
          border-left: 4px solid ${brandingColors.secondary};
          padding: 12px 16px;
          margin: 20px 0;
          color: #666666;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="email-container">
        <div class="header">
          <h1>⏰ Memorial Details Reminder</h1>
        </div>
        
        <div class="content">
          <div class="greeting">
            Hello ${customerName},
          </div>
          
          <div class="message">
            <p>Thank you for your recent order with us. We noticed that you haven't completed the memorial details for your order yet.</p>
            
            <p>To finalize your memorial order, we need you to provide the details for each design you've selected. This includes information about the deceased, customization options, and delivery preferences.</p>
          </div>
          
          <div class="pending-list">
            <h3>📋 Pending Memorial Details (${pendingOrders.length} ${pendingOrders.length === 1 ? 'design' : 'designs'})</h3>
            ${pendingOrders.map((order, index) => `
              <div class="pending-item">
                <strong>Memorial ${index + 1}:</strong> Design ${order.designId}
              </div>
            `).join('')}
          </div>
          
          <div class="cta-container">
            <a href="${continueUrl}" class="cta-button">
              Continue Memorial Details
            </a>
          </div>
          
          <div class="note">
            <strong>💡 Why is this important?</strong><br>
            We can only begin production on your memorial once all details are provided. The sooner you complete this step, the sooner we can start creating your beautiful tribute.
          </div>
          
          <div class="message">
            <p>If you need any assistance or have questions, please don't hesitate to reach out to us.</p>
            
            <p>With care and respect,<br>
            <strong>${supplierBranding?.supplierName || 'Elite Memorials'} Team</strong></p>
          </div>
        </div>
        
        <div class="footer">
          <p>Order Group ID: ${orderGroup.id}</p>
          <p>This is an automated reminder to help you complete your memorial order.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}