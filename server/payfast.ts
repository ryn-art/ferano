import crypto from 'crypto';

// PayFast API Configuration
// Both sandbox and live payments use payfast.co.za domain
const PAYFAST_CONFIG = {
  merchantId: process.env.PAYFAST_MERCHANT_ID || '',
  merchantKey: process.env.PAYFAST_MERCHANT_KEY || '',
  passphrase: process.env.PAYFAST_PASSPHRASE || '',
  sandboxUrl: 'https://sandbox.payfast.co.za/eng/process',
  liveUrl: 'https://www.payfast.co.za/eng/process',
  isSandbox: process.env.PAYFAST_MODE === 'sandbox',
};

console.log(`PayFast Mode: ${PAYFAST_CONFIG.isSandbox ? 'SANDBOX' : 'LIVE'} (PAYFAST_MODE=${process.env.PAYFAST_MODE || 'not set - using live'})`);

export interface PayFastPaymentData {
  merchant_id: string;
  merchant_key: string;
  return_url: string;
  cancel_url: string;
  notify_url: string;
  name_first: string;
  name_last: string;
  email_address: string;
  m_payment_id: string;
  amount: string;
  item_name: string;
  item_description: string;
  custom_str1?: string;
  custom_str2?: string;
  custom_str3?: string;
  custom_str4?: string;
  custom_str5?: string;
}

export interface PayFastNotificationData {
  m_payment_id: string;
  pf_payment_id: string;
  payment_status: 'COMPLETE' | 'FAILED' | 'CANCELLED';
  item_name: string;
  item_description: string;
  amount_gross: string;
  amount_fee: string;
  amount_net: string;
  custom_str1?: string;
  custom_str2?: string;
  custom_str3?: string;
  custom_str4?: string;
  custom_str5?: string;
  name_first: string;
  name_last: string;
  email_address: string;
  merchant_id: string;
  signature: string;
}

export class PayFastAPI {
  private config = PAYFAST_CONFIG;

  /**
   * Generate PayFast signature for security
   * Parameters MUST be in PayFast's specific order, not alphabetically sorted
   */
  private generateSignature(data: Record<string, string>, passphrase?: string): string {
    // PayFast requires parameters in this exact order
    const payFastOrder = [
      'merchant_id',
      'merchant_key', 
      'return_url',
      'cancel_url',
      'notify_url',
      'name_first',
      'name_last',
      'email_address',
      'cell_number',
      'm_payment_id',
      'amount',
      'item_name',
      'item_description',
      'custom_str1',
      'custom_str2',
      'custom_str3',
      'custom_str4',
      'custom_str5'
    ];
    
    // Build parameter string in correct order, excluding empty values
    const paramPairs: string[] = [];
    
    for (const key of payFastOrder) {
      if (data[key] && data[key].toString().trim() !== '') {
        const value = data[key].toString().trim();
        // PayFast requires spaces as + and uppercase URL encoding
        const encodedValue = encodeURIComponent(value).replace(/%20/g, '+');
        paramPairs.push(`${key}=${encodedValue}`);
      }
    }
    
    const pfParamString = paramPairs.join('&');
    
    // Add passphrase last if provided and not empty
    let stringToSign = pfParamString;
    if (passphrase && passphrase.trim() !== '') {
      stringToSign = `${pfParamString}&passphrase=${encodeURIComponent(passphrase.trim())}`;
    }
    
    console.log('PayFast signature string:', stringToSign);
    
    // Generate MD5 hash (lowercase)
    const signature = crypto.createHash('md5').update(stringToSign).digest('hex');
    console.log('Generated signature:', signature);
    
    return signature;
  }

  /**
   * Prepare payment data for PayFast
   */
  createPaymentData(orderData: {
    orderId: string;
    customerName: string;
    customerEmail: string;
    amount: number; // in cents
    itemName: string;
    itemDescription: string;
    returnUrl: string;
    cancelUrl: string;
    notifyUrl: string;
    supplierId?: string;
    supplierName?: string;
    referralSource?: string;
  }): PayFastPaymentData & { signature: string; payment_url: string } {
    const [firstName, ...lastNameParts] = orderData.customerName.split(' ');
    const lastName = lastNameParts.join(' ') || firstName;

    const paymentData: PayFastPaymentData = {
      merchant_id: this.config.merchantId,
      merchant_key: this.config.merchantKey,
      return_url: orderData.returnUrl,
      cancel_url: orderData.cancelUrl,
      notify_url: orderData.notifyUrl,
      name_first: firstName,
      name_last: lastName,
      email_address: orderData.customerEmail,
      m_payment_id: orderData.orderId,
      amount: (orderData.amount / 100).toFixed(2), // Convert cents to rands
      item_name: orderData.itemName,
      item_description: orderData.itemDescription,
    };
    
    // Add supplier tracking via custom fields
    if (orderData.supplierId) {
      paymentData.custom_str1 = orderData.supplierId;
    }
    if (orderData.supplierName) {
      paymentData.custom_str2 = orderData.supplierName;
    }
    if (orderData.referralSource) {
      paymentData.custom_str3 = orderData.referralSource;
    }

    // Generate signature
    const signature = this.generateSignature(paymentData as unknown as Record<string, string>, this.config.passphrase);
    
    return {
      ...paymentData,
      signature,
      payment_url: this.config.isSandbox ? this.config.sandboxUrl : this.config.liveUrl,
    };
  }

  /**
   * Verify PayFast notification signature
   * Fields must be sorted by PayFast's field order (not alphabetically!)
   * Reference: https://developers.payfast.co.za/docs#step_2_signature
   */
  verifyNotification(notificationData: PayFastNotificationData): boolean {
    const { signature, ...dataToVerify } = notificationData;
    
    console.log('🔐 Verifying PayFast ITN signature...');
    console.log('Received signature:', signature);
    console.log('Notification data (excluding signature):', JSON.stringify(dataToVerify, null, 2));
    
    // PayFast field order (as specified in docs + ITN fields)
    // Reference: https://developers.payfast.co.za/docs
    const payfastFieldOrder = [
      // Merchant details
      'merchant_id',
      'merchant_key',
      'return_url',
      'cancel_url',
      'notify_url',
      // Buyer details
      'name_first',
      'name_last',
      'email_address',
      'cell_number',
      // Transaction details
      'm_payment_id',
      'amount',
      'item_name',
      'item_description',
      'custom_int1',
      'custom_int2',
      'custom_int3',
      'custom_int4',
      'custom_int5',
      'custom_str1',
      'custom_str2',
      'custom_str3',
      'custom_str4',
      'custom_str5',
      // Transaction options
      'email_confirmation',
      'confirmation_address',
      // Payment method
      'payment_method',
      // Recurring billing
      'subscription_type',
      'billing_date',
      'recurring_amount',
      'frequency',
      'cycles',
      // ITN-specific fields (fields PayFast sends in notifications)
      'pf_payment_id',
      'payment_id',  // Alternative field name
      'payment_status',
      'payment_date',  // ITN timestamp
      'amount_gross',
      'amount_fee',
      'amount_net',
      'token',  // For tokenized payments
      'billing_address',  // Billing details
      'billing_city',
      'billing_state',
      'billing_zip_code',
      'billing_country',
    ];
    
    // Filter out empty values
    const filteredData: Record<string, string> = {};
    for (const [key, value] of Object.entries(dataToVerify)) {
      if (value !== undefined && value !== null && value.toString().trim() !== '') {
        filteredData[key] = value.toString().trim();
      }
    }
    
    // Sort keys by PayFast field order
    const sortedKeys = Object.keys(filteredData).sort((a, b) => {
      const indexA = payfastFieldOrder.indexOf(a);
      const indexB = payfastFieldOrder.indexOf(b);
      
      // If field not in order list, put it at the end
      const priorityA = indexA === -1 ? 999 : indexA;
      const priorityB = indexB === -1 ? 999 : indexB;
      
      return priorityA - priorityB;
    });
    
    console.log('Sorted keys:', sortedKeys);
    
    // Build parameter string
    const paramPairs: string[] = [];
    for (const key of sortedKeys) {
      const encodedValue = encodeURIComponent(filteredData[key]).replace(/%20/g, '+');
      paramPairs.push(`${key}=${encodedValue}`);
    }
    
    let stringToSign = paramPairs.join('&');
    
    // Add passphrase last if provided and not empty
    if (this.config.passphrase && this.config.passphrase.trim() !== '') {
      stringToSign += `&passphrase=${encodeURIComponent(this.config.passphrase.trim()).replace(/%20/g, '+')}`;
    }
    
    console.log('String to sign:', stringToSign);
    
    // Generate MD5 hash (lowercase)
    const expectedSignature = crypto.createHash('md5').update(stringToSign).digest('hex');
    console.log('Expected signature:', expectedSignature);
    console.log('Signatures match:', signature === expectedSignature);
    
    return signature === expectedSignature;
  }

  /**
   * Validate notification source (PayFast IP addresses)
   */
  isValidPayFastIP(ipAddress: string): boolean {
    // Normalize IPv6-mapped IPv4 addresses (::ffff:10.x.x.x -> 10.x.x.x)
    let normalizedIP = ipAddress;
    if (ipAddress.startsWith('::ffff:')) {
      normalizedIP = ipAddress.substring(7);
    }
    
    console.log('🔍 PayFast IP Validation Check:', {
      receivedIP: ipAddress,
      normalizedIP: normalizedIP,
      environment: process.env.NODE_ENV,
      isSandbox: this.config.isSandbox
    });
    
    // For local development, skip IP validation
    const isDevelopment = process.env.NODE_ENV === 'development';
    const isLocalhost = normalizedIP === '127.0.0.1' || normalizedIP === '::1' || normalizedIP.includes('localhost');
    
    if (isDevelopment && isLocalhost) {
      console.log('✅ Skipping IP validation for development environment');
      return true;
    }
    
    if (this.config.isSandbox && isLocalhost) {
      console.log('✅ Skipping IP validation for sandbox mode');
      return true;
    }

    // Official PayFast IP addresses (Updated October 2025)
    // Source: https://support.payfast.help/portal/en/kb/articles/whitelisting-ip-addresses-2-7-2025
    
    // Valid IP subnets (PayFast uses multiple IPs in these ranges)
    const validSubnets = [
      '197.97.145.',   // 197.97.145.144/28 range (197.97.145.144 - 197.97.145.159)
      '41.74.179.',    // 41.74.179.192/27 range (41.74.179.192 - 41.74.179.223)
      '102.216.36.',   // 102.216.36.0/24 range (COMPLETE SUBNET) - OBSERVED IN PRODUCTION
      '3.163.',        // AWS/CDN IP range
      '34.111.',       // Google Cloud Platform (from x-forwarded-for)
      '35.191.',       // Google Cloud Platform (from x-forwarded-for)
      '104.198.',      // Google Cloud Platform (from x-forwarded-for)
    ];
    
    // Individual IPs (for exact matches and backward compatibility)
    const validIPs = [
      // Production IPs from official docs
      '41.74.179.194',
      '41.74.179.12',
      '41.74.179.13',
      '197.97.145.144',
      '102.133.120.144',
      '102.133.120.145',
      
      // IPs observed in production ITN logs
      '102.216.36.3',
      '102.216.36.15',
      
      // Sandbox IP
      '144.126.193.139',
      
      // AWS/CDN IPs (3.163.x.x range)
      '3.163.236.237',
      '3.163.238.237',
      '3.163.251.237',
      '3.163.232.237',
      '3.163.241.237',
      '3.163.245.237',
      '3.163.248.237',
      '3.163.234.237',
      '3.163.237.237',
      '3.163.243.237',
      '3.163.247.237',
      '3.163.242.237',
      '3.163.244.237',
      '3.163.249.237',
      '3.163.252.237',
      '3.163.235.237',
      '3.163.239.237',
      '3.163.250.237',
      '3.163.233.237',
      '3.163.246.237',
      '3.163.240.237',
    ];

    // Check exact IP match
    let isValid = validIPs.includes(normalizedIP);
    
    // If not exact match, check subnet ranges
    if (!isValid) {
      isValid = validSubnets.some(subnet => normalizedIP.startsWith(subnet));
    }
    
    if (isValid) {
      console.log(`✅ Valid PayFast IP: ${normalizedIP}`);
    } else {
      console.warn(`❌ Invalid PayFast IP: ${normalizedIP} - ITN will be rejected`);
    }
    
    return isValid;
  }

  /**
   * Validate ITN with PayFast server
   */
  async validateITN(notificationData: Record<string, string>): Promise<boolean> {
    try {
      // Remove signature for validation
      const { signature, ...dataToValidate } = notificationData;
      
      // Use same parameter ordering as signature generation
      const payFastOrder = [
        'merchant_id', 'merchant_key', 'return_url', 'cancel_url', 'notify_url',
        'name_first', 'name_last', 'email_address', 'cell_number', 'm_payment_id',
        'amount', 'item_name', 'item_description', 'amount_gross', 'amount_fee',
        'amount_net', 'pf_payment_id', 'payment_status', 'custom_str1', 'custom_str2',
        'custom_str3', 'custom_str4', 'custom_str5'
      ];
      
      // Build parameter string in correct order
      const paramPairs: string[] = [];
      for (const key of payFastOrder) {
        if (dataToValidate[key] && dataToValidate[key].toString().trim() !== '') {
          const value = dataToValidate[key].toString().trim();
          const encodedValue = encodeURIComponent(value).replace(/%20/g, '+');
          paramPairs.push(`${key}=${encodedValue}`);
        }
      }
      
      const postData = paramPairs.join('&');

      const validationUrl = this.config.isSandbox 
        ? 'https://sandbox.payfast.io/eng/query/validate'
        : 'https://www.payfast.io/eng/query/validate';

      const response = await fetch(validationUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: postData,
      });

      const responseText = await response.text();
      return responseText.trim() === 'VALID';
    } catch (error) {
      console.error('PayFast ITN validation failed:', error);
      return false;
    }
  }

  /**
   * Process payment notification from PayFast
   */
  async processNotification(
    notificationData: PayFastNotificationData, 
    sourceIP: string,
    validateWithPayFast: boolean = true
  ): Promise<{
    isValid: boolean;
    orderId: string;
    paymentId: string;
    status: 'completed' | 'failed' | 'cancelled';
    amount: number; // in cents
    error?: string;
  }> {
    // Verify IP address
    if (!this.isValidPayFastIP(sourceIP)) {
      return {
        isValid: false,
        orderId: notificationData.m_payment_id,
        paymentId: notificationData.pf_payment_id,
        status: 'failed',
        amount: 0,
        error: 'Invalid source IP address',
      };
    }

    // Verify signature (skip for simulations when validateWithPayFast is false)
    if (validateWithPayFast && !this.verifyNotification(notificationData)) {
      return {
        isValid: false,
        orderId: notificationData.m_payment_id,
        paymentId: notificationData.pf_payment_id,
        status: 'failed',
        amount: 0,
        error: 'Invalid signature',
      };
    }

    // Validate with PayFast server (server-to-server validation)
    if (validateWithPayFast) {
      const isValidITN = await this.validateITN(notificationData as unknown as Record<string, string>);
      if (!isValidITN) {
        return {
          isValid: false,
          orderId: notificationData.m_payment_id,
          paymentId: notificationData.pf_payment_id,
          status: 'failed',
          amount: 0,
          error: 'ITN validation with PayFast failed',
        };
      }
    }

    // Map PayFast status to our internal status
    let status: 'completed' | 'failed' | 'cancelled';
    switch (notificationData.payment_status) {
      case 'COMPLETE':
        status = 'completed';
        break;
      case 'FAILED':
        status = 'failed';
        break;
      case 'CANCELLED':
        status = 'cancelled';
        break;
      default:
        status = 'failed';
    }

    return {
      isValid: true,
      orderId: notificationData.m_payment_id,
      paymentId: notificationData.pf_payment_id,
      status,
      amount: Math.round(parseFloat(notificationData.amount_gross) * 100), // Convert to cents
    };
  }
}

export const payFastAPI = new PayFastAPI();