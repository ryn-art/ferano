import crypto from 'crypto';

export interface OzowPaymentRequest {
  amount: number; // amount in cents
  currency: string; // ZAR
  reference: string; // unique order reference
  bankReference: string; // bank statement description
  customer: {
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
  };
  successUrl: string;
  cancelUrl: string;
  errorUrl: string;
  notifyUrl: string;
  optional1?: string;
  optional2?: string;
  optional3?: string;
  optional4?: string;
  optional5?: string;
}

export interface OzowPaymentResponse {
  url: string;
  transactionId: string;
}

export interface OzowNotification {
  SiteCode: string;
  TransactionId: string;
  TransactionReference: string;
  Amount: string;
  Status: string;
  Optional1?: string;
  Optional2?: string;
  Optional3?: string;
  Optional4?: string;
  Optional5?: string;
  CurrencyCode: string;
  IsTest: string;
  StatusMessage: string;
  Hash: string;
}

export class OzowService {
  private apiKey: string;
  private secretKey: string;
  private siteCode: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.OZOW_API_KEY!;
    this.secretKey = process.env.OZOW_SECRET_KEY!;
    this.siteCode = process.env.OZOW_SITE_CODE!;
    this.baseUrl = 'https://api.ozow.com';
    
    if (!this.apiKey || !this.secretKey || !this.siteCode) {
      throw new Error('Missing Ozow credentials in environment variables');
    }
  }

  /**
   * Generate hash for Ozow payment request (exact field order required)
   */
  private generateOzowHash(data: any): string {
    // Ozow requires fields to be concatenated in EXACT order as per documentation
    // ALL Optional fields must be included as empty strings per Ozow specification
    // Correct order from documentation table: SiteCode, CountryCode, CurrencyCode, Amount, 
    // TransactionReference, BankReference, Optional1, Optional2, Optional3, Optional4, 
    // Optional5, Customer, CancelUrl, ErrorUrl, SuccessUrl, NotifyUrl, IsTest, SecretKey
    const hashString = 
      data.SiteCode +
      data.CountryCode +
      data.CurrencyCode +
      data.Amount +
      data.TransactionReference +
      data.BankReference +
      (data.Optional1 || '') +
      (data.Optional2 || '') +
      (data.Optional3 || '') +
      (data.Optional4 || '') +
      (data.Optional5 || '') +
      data.Customer +
      data.CancelUrl +
      data.ErrorUrl +
      data.SuccessUrl +
      data.NotifyUrl +
      data.IsTest +
      this.secretKey; // Secret key at the end
    
    // Convert to lowercase and generate SHA512 hash
    const hash = crypto.createHash('sha512').update(hashString.toLowerCase()).digest('hex').toLowerCase();
    
    // Debug logging (WITHOUT exposing secret key) - only in development
    if (process.env.NODE_ENV === 'development') {
      const debugString = hashString.toLowerCase().replace(this.secretKey.toLowerCase(), '[SECRET_KEY]');
      console.log('Hash generation string (masked):', debugString);
      console.log('Generated hash:', hash);
    }
    
    return hash;
  }

  /**
   * Generate hash for Ozow notifications (exact field order required)
   */
  private generateNotificationHash(notification: any): string {
    // Ozow requires notification fields to be concatenated in exact order
    // Order: SiteCode, TransactionId, TransactionReference, Amount, Status,
    // Optional1, Optional2, Optional3, Optional4, Optional5, CurrencyCode, IsTest, StatusMessage, SecretKey
    const hashString = 
      notification.SiteCode +
      notification.TransactionId +
      notification.TransactionReference +
      notification.Amount +
      notification.Status +
      (notification.Optional1 || '') +
      (notification.Optional2 || '') +
      (notification.Optional3 || '') +
      (notification.Optional4 || '') +
      (notification.Optional5 || '') +
      notification.CurrencyCode +
      notification.IsTest +
      notification.StatusMessage +
      this.secretKey;
    
    // Convert to lowercase and generate SHA512 hash
    return crypto.createHash('sha512').update(hashString.toLowerCase()).digest('hex').toLowerCase();
  }

  /**
   * Sanitize bank reference to alphanumeric + spaces + dashes only, max 20 chars (per Ozow spec)
   */
  private sanitizeBankReference(bankRef: string): string {
    return bankRef
      .replace(/[^A-Za-z0-9 -]/g, '') // Remove special characters (only allow alphanumeric, spaces, dashes)
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .substring(0, 20) // Limit to 20 characters per Ozow specification
      .trim();
  }

  /**
   * Initiate payment with Ozow
   */
  async initiatePayment(paymentRequest: OzowPaymentRequest): Promise<OzowPaymentResponse> {
    // Format amount as decimal string (e.g., "25.00")
    const amountInRands = (paymentRequest.amount / 100).toFixed(2);
    
    // Sanitize bank reference for Ozow requirements
    const sanitizedBankRef = this.sanitizeBankReference(paymentRequest.bankReference);
    
    const requestData = {
      SiteCode: this.siteCode,
      CountryCode: 'ZA',
      CurrencyCode: paymentRequest.currency,
      Amount: amountInRands,
      TransactionReference: paymentRequest.reference,
      BankReference: sanitizedBankRef,
      Optional1: paymentRequest.reference, // Use order ID in Optional1
      Optional2: '',
      Optional3: '',
      Optional4: '',
      Optional5: '',
      Customer: paymentRequest.customer.email,
      CancelUrl: paymentRequest.cancelUrl,
      ErrorUrl: paymentRequest.errorUrl,
      SuccessUrl: paymentRequest.successUrl,
      NotifyUrl: paymentRequest.notifyUrl,
      IsTest: process.env.OZOW_IS_TEST === 'true' ? 'true' : 'false',
    };

    // Generate hash for request security using the correct Ozow method
    const hash = this.generateOzowHash(requestData);
    const requestWithHash = { ...requestData, HashCheck: hash };

    // Debug: Log the form data being sent to Ozow - only in development
    if (process.env.NODE_ENV === 'development') {
      console.log('Form data being sent to Ozow:', requestData);
      console.log('Secret key check (last 10 chars):', this.secretKey.slice(-10));
    }



    try {
      // Create a temporary HTML form that will auto-submit to Ozow
      const formFields = Object.entries(requestWithHash)
        .map(([key, value]) => `<input type="hidden" name="${key}" value="${value}">`)
        .join('\n');
      
      
      const formHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Redirecting to Payment...</title>
          <style>
            body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
            .spinner { border: 4px solid #f3f3f3; border-top: 4px solid #3498db; border-radius: 50%; width: 40px; height: 40px; animation: spin 2s linear infinite; margin: 20px auto; }
            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
          </style>
        </head>
        <body>
          <h2>Redirecting to Payment Gateway...</h2>
          <div class="spinner"></div>
          <p>Please wait while we redirect you to complete your payment.</p>
          <form id="ozowForm" method="POST" action="https://pay.ozow.com/">
            ${formFields}
          </form>
          <script>
            // Auto-submit the form
            document.getElementById('ozowForm').submit();
          </script>
        </body>
        </html>
      `;
      
      return {
        url: 'data:text/html;base64,' + Buffer.from(formHtml).toString('base64'),
        transactionId: paymentRequest.reference
      };
    } catch (error) {
      console.error('Ozow payment initiation failed:', error);
      throw new Error('Failed to initiate payment with Ozow');
    }
  }

  /**
   * Verify webhook notification from Ozow
   */
  verifyNotification(notification: OzowNotification): boolean {
    const expectedHash = this.generateNotificationHash(notification);
    return expectedHash.toLowerCase() === notification.Hash.toLowerCase();
  }

  /**
   * Check if transaction is successful based on Ozow status
   */
  isPaymentSuccessful(status: string): boolean {
    return status === 'Complete' || status === 'PendingInvestigation';
  }

  /**
   * Check if transaction failed
   */
  isPaymentFailed(status: string): boolean {
    return ['Error', 'Cancelled', 'Abandon'].includes(status);
  }

  /**
   * Get human-readable payment status
   */
  getPaymentStatusMessage(status: string): string {
    const statusMessages: Record<string, string> = {
      'Complete': 'Payment completed successfully',
      'PendingInvestigation': 'Payment completed - under verification',
      'Error': 'Payment failed due to an error',
      'Cancelled': 'Payment was cancelled by user',
      'Abandon': 'Payment was abandoned',
      'RequestInitiated': 'Payment request initiated',
      'InProgress': 'Payment in progress'
    };

    return statusMessages[status] || `Payment status: ${status}`;
  }
}

export const ozowService = new OzowService();