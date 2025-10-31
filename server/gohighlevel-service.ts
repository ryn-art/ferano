import type { Order } from '../shared/schema';

interface GoHighLevelConfig {
  apiKey: string;
  locationId: string;
  pipelineId?: string;
  pendingStageId?: string;
  paidStageId?: string;
}

interface GoHighLevelContact {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  locationId: string;
  tags?: string[];
  address1?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  source?: string;
  customField?: Record<string, any>;
}

interface ContactResponse {
  contact: {
    id: string;
    [key: string]: any;
  };
}

export class GoHighLevelService {
  private config: GoHighLevelConfig;
  private baseUrl = 'https://rest.gohighlevel.com/v1';

  constructor(config: GoHighLevelConfig) {
    this.config = config;
  }

  private async makeRequest<T>(
    endpoint: string,
    method: string,
    data?: any
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: data ? JSON.stringify(data) : undefined,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `GoHighLevel API error (${response.status}): ${errorText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error(`GoHighLevel API request failed:`, error);
      throw error;
    }
  }

  /**
   * Get memorial photo custom field ID from environment variable
   * The field ID is stored in GOHIGHLEVEL_MEMORIAL_PHOTO_FIELD_ID
   * This avoids API calls since GoHighLevel v1 API doesn't support custom fields listing
   */
  getMemorialPhotoFieldId(): string | null {
    const fieldId = process.env.GOHIGHLEVEL_MEMORIAL_PHOTO_FIELD_ID;
    
    if (!fieldId) {
      console.warn('📸 [PHOTO UPLOAD] GOHIGHLEVEL_MEMORIAL_PHOTO_FIELD_ID not set in environment variables');
      console.warn('📸 [PHOTO UPLOAD] Please set this variable to enable memorial photo uploads');
      return null;
    }
    
    console.log(`📸 [PHOTO UPLOAD] Using memorial photo field ID from env: ${fieldId}`);
    return fieldId;
  }

  /**
   * Upload a document to GoHighLevel's document storage
   * Returns document metadata including documentId and URL
   * Note: Uses v1 base URL but may try v2 if v1 fails
   */
  async uploadDocument(
    imageBuffer: Buffer,
    filename: string,
    mimeType: string
  ): Promise<{ documentId: string; url: string; meta: any } | null> {
    try {
      console.log(`📸 [DOCUMENT UPLOAD] Uploading to GoHighLevel documents API...`);
      console.log(`📸 [DOCUMENT UPLOAD] Filename: ${filename}, Size: ${imageBuffer.length} bytes`);
      
      const FormData = (await import('form-data')).default;
      const formData = new FormData();
      
      formData.append('file', imageBuffer, {
        filename,
        contentType: mimeType,
      });
      
      // Try v1 endpoint first
      let uploadUrl = `${this.baseUrl}/documents/upload?locationId=${this.config.locationId}`;
      console.log(`📸 [DOCUMENT UPLOAD] Trying v1 API: POST ${uploadUrl}`);
      
      let response = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          ...formData.getHeaders(),
        },
        body: formData as any,
      });
      
      console.log(`📸 [DOCUMENT UPLOAD] v1 Response status: ${response.status}`);
      
      // If v1 fails with 404, try v2 endpoint
      if (response.status === 404) {
        console.log(`📸 [DOCUMENT UPLOAD] v1 endpoint not found, trying v2 API...`);
        
        // Recreate form data (can't reuse consumed stream)
        const formData2 = new FormData();
        formData2.append('file', imageBuffer, {
          filename,
          contentType: mimeType,
        });
        formData2.append('locationId', this.config.locationId);
        
        uploadUrl = `https://services.leadconnectorhq.com/documents/upload`;
        console.log(`📸 [DOCUMENT UPLOAD] Trying v2 API: POST ${uploadUrl}`);
        
        response = await fetch(uploadUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Version': '2021-07-28',
            ...formData2.getHeaders(),
          },
          body: formData2 as any,
        });
        
        console.log(`📸 [DOCUMENT UPLOAD] v2 Response status: ${response.status}`);
      }
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`📸 [DOCUMENT UPLOAD] ❌ Upload failed (${response.status}): ${errorText}`);
        return null;
      }
      
      const result = await response.json();
      console.log(`📸 [DOCUMENT UPLOAD] ✅ Document uploaded successfully`);
      console.log(`📸 [DOCUMENT UPLOAD] Document ID: ${result.documentId || result.id}`);
      console.log(`📸 [DOCUMENT UPLOAD] URL: ${result.url || result.fileUrl}`);
      
      return {
        documentId: result.documentId || result.id,
        url: result.url || result.fileUrl,
        meta: {
          fieldname: filename,
          originalname: filename,
          encoding: '7bit',
          mimetype: mimeType,
          size: imageBuffer.length
        }
      };
    } catch (error) {
      console.error('📸 [DOCUMENT UPLOAD] ❌ Exception during upload:', error);
      return null;
    }
  }

  /**
   * Upload memorial photo to GoHighLevel contact
   * Two-step process: 1) Upload to documents API, 2) Update custom field with document reference
   */
  async uploadMemorialPhoto(
    contactId: string,
    base64DataUrl: string,
    customFieldId: string
  ): Promise<boolean> {
    try {
      console.log(`📸 [PHOTO UPLOAD] Starting upload for contact ${contactId}`);
      console.log(`📸 [PHOTO UPLOAD] Custom field ID: ${customFieldId}`);
      
      // Extract base64 data and mime type from data URL
      const matches = base64DataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        console.error('📸 [PHOTO UPLOAD] ❌ Invalid base64 data URL format');
        return false;
      }
      
      const mimeType = matches[1];
      const base64Data = matches[2];
      const imageBuffer = Buffer.from(base64Data, 'base64');
      const ext = mimeType.split('/')[1] || 'jpg';
      const filename = `memorial-photo.${ext}`;
      
      console.log(`📸 [PHOTO UPLOAD] File size: ${(imageBuffer.length / 1024).toFixed(2)} KB`);
      
      // Step 1: Upload document to GoHighLevel
      const document = await this.uploadDocument(imageBuffer, filename, mimeType);
      if (!document) {
        console.error('📸 [PHOTO UPLOAD] ❌ Document upload failed');
        return false;
      }
      
      // Step 2: Update contact's custom field with document reference
      const { randomUUID } = await import('crypto');
      const uuid = randomUUID();
      
      // Build the custom field value structure matching GoHighLevel's format
      const memorialPhotoValue = {
        [uuid]: {
          meta: document.meta,
          url: document.url,
          documentId: document.documentId,
          uuid: uuid
        }
      };
      
      console.log(`📸 [PHOTO UPLOAD] Updating contact custom field...`);
      
      await this.makeRequest(
        `/contacts/${contactId}`,
        'PUT',
        {
          customField: {
            [customFieldId]: memorialPhotoValue
          }
        }
      );
      
      console.log('📸 [PHOTO UPLOAD] ✅ Memorial photo uploaded successfully!');
      return true;
    } catch (error) {
      console.error('📸 [PHOTO UPLOAD] ❌ Exception during upload:', error);
      if (error instanceof Error) {
        console.error(`📸 [PHOTO UPLOAD] Error: ${error.message}`);
      }
      return false;
    }
  }

  async createContact(contactData: GoHighLevelContact): Promise<string> {
    const response = await this.makeRequest<ContactResponse>(
      '/contacts/',
      'POST',
      contactData
    );
    return response.contact.id;
  }

  async updateContactPaymentStatus(
    contactId: string,
    paymentStatus: 'pending' | 'paid' | 'failed',
    order?: Order
  ): Promise<void> {
    console.log(`Updating GoHighLevel contact ${contactId} payment status to: ${paymentStatus}`);
    
    // Map payment status to appropriate tag
    const tagMap = {
      'pending': 'payment pending',
      'paid': 'payment successful',
      'failed': 'payment failed',
    };
    
    const tag = tagMap[paymentStatus];
    
    // Build tags list: payment status tag + standard tags + supplier tag (if available)
    const updateTags = [tag, 'diy memorial', 'retail'];
    if (order?.supplierName) {
      updateTags.push(order.supplierName.toLowerCase().replace(/\s+/g, '-'));
    }
    
    // Build custom fields update
    const customFieldUpdate: Record<string, any> = {
      payment_status: paymentStatus,
    };
    
    // Add delivery information if order is provided
    if (order) {
      customFieldUpdate.delivery_method = order.deliveryDetails.deliveryMethod;
      
      if (order.deliveryDetails.address) {
        customFieldUpdate.delivery_address = order.deliveryDetails.address;
      }
      if (order.deliveryDetails.city) {
        customFieldUpdate.delivery_city = order.deliveryDetails.city;
      }
      if (order.deliveryDetails.province) {
        customFieldUpdate.delivery_province = order.deliveryDetails.province;
      }
      if (order.deliveryDetails.postalCode) {
        customFieldUpdate.delivery_postal_code = order.deliveryDetails.postalCode;
      }
      
      // Add installation-specific fields if applicable
      if (order.deliveryDetails.deliveryMethod === 'installation') {
        if (order.deliveryDetails.graveNumber) {
          customFieldUpdate.grave_number = order.deliveryDetails.graveNumber;
        }
        if (order.deliveryDetails.contactPersonName) {
          customFieldUpdate.installation_contact_name = order.deliveryDetails.contactPersonName;
        }
        if (order.deliveryDetails.contactPersonPhone) {
          customFieldUpdate.installation_contact_phone = order.deliveryDetails.contactPersonPhone;
        }
      }
    }
    
    await this.makeRequest(
      `/contacts/${contactId}`,
      'PUT',
      {
        tags: updateTags,
        customField: customFieldUpdate,
      }
    );
    
    console.log(`Updated contact with tags: ${updateTags.join(', ')}`);
  }

  async syncOrderToGoHighLevel(
    order: Order,
    stage: 'pending' | 'paid' | 'completed' = 'pending'
  ): Promise<{ contactId: string; opportunityId: string | null; isNew: boolean } | null> {
    try {
      // Determine payment status based on stage
      const paymentStatus = stage === 'paid' || stage === 'completed' ? 'paid' : 'pending';
      
      // Map payment status to appropriate tag
      const tagMap = {
        'pending': 'payment pending',
        'paid': 'payment successful',
      };
      const paymentTag = tagMap[paymentStatus];
      
      // If order already has contact, update tags and payment status (including for pending orders)
      if (order.gohighlevelContactId) {
        console.log(`Updating GoHighLevel contact for order ${order.id} (stage: ${stage})...`);
        
        // Build tags list: payment status tag + standard tags + supplier tag
        const updateTags = [paymentTag, 'diy memorial', 'retail'];
        if (order.supplierName) {
          updateTags.push(order.supplierName.toLowerCase().replace(/\s+/g, '-'));
        }
        
        // Build custom fields update with payment status and delivery information
        const customFieldUpdate: Record<string, any> = {
          payment_status: paymentStatus,
          delivery_method: order.deliveryDetails.deliveryMethod,
        };
        
        // Add delivery address fields if available
        if (order.deliveryDetails.address) {
          customFieldUpdate.delivery_address = order.deliveryDetails.address;
        }
        if (order.deliveryDetails.city) {
          customFieldUpdate.delivery_city = order.deliveryDetails.city;
        }
        if (order.deliveryDetails.province) {
          customFieldUpdate.delivery_province = order.deliveryDetails.province;
        }
        if (order.deliveryDetails.postalCode) {
          customFieldUpdate.delivery_postal_code = order.deliveryDetails.postalCode;
        }
        
        // Add installation-specific fields if applicable
        if (order.deliveryDetails.deliveryMethod === 'installation') {
          if (order.deliveryDetails.graveNumber) {
            customFieldUpdate.grave_number = order.deliveryDetails.graveNumber;
          }
          if (order.deliveryDetails.contactPersonName) {
            customFieldUpdate.installation_contact_name = order.deliveryDetails.contactPersonName;
          }
          if (order.deliveryDetails.contactPersonPhone) {
            customFieldUpdate.installation_contact_phone = order.deliveryDetails.contactPersonPhone;
          }
        }
        
        // Update contact with tags, payment_status, and delivery info
        await this.makeRequest(
          `/contacts/${order.gohighlevelContactId}`,
          'PUT',
          {
            tags: updateTags,
            customField: customFieldUpdate,
          }
        );
        
        console.log(`Updated contact payment status to: ${paymentStatus}, tags: ${updateTags.join(', ')}`);
        
        // Upload memorial photo if available (for existing contacts too)
        if (order.memorialDetails.uploadedImage) {
          console.log('📸 [PHOTO UPLOAD] Memorial photo detected for EXISTING contact, attempting upload to GoHighLevel...');
          console.log(`📸 [PHOTO UPLOAD] Order ID: ${order.id}, Contact ID: ${order.gohighlevelContactId}`);
          try {
            const customFieldId = this.getMemorialPhotoFieldId();
            if (customFieldId) {
              const uploadSuccess = await this.uploadMemorialPhoto(
                order.gohighlevelContactId,
                order.memorialDetails.uploadedImage,
                customFieldId
              );
              if (uploadSuccess) {
                console.log('📸 [PHOTO UPLOAD] ✅ Memorial photo uploaded successfully to GoHighLevel');
              } else {
                console.warn('📸 [PHOTO UPLOAD] ⚠️ Memorial photo upload failed, but order processing continues');
              }
            } else {
              console.warn('📸 [PHOTO UPLOAD] ⚠️ GOHIGHLEVEL_MEMORIAL_PHOTO_FIELD_ID not set - skipping photo upload');
            }
          } catch (photoError) {
            // Log error but don't fail the order sync
            console.error('📸 [PHOTO UPLOAD] ❌ Memorial photo upload error (non-blocking):', photoError);
          }
        } else {
          console.log('📸 [PHOTO UPLOAD] No memorial photo in order - skipping upload');
        }
        
        return {
          contactId: order.gohighlevelContactId,
          opportunityId: order.gohighlevelOpportunityId,
          isNew: false
        };
      }

      // Build initial tags: payment status tag + supplier tag + standard tags
      const tags = [paymentTag, 'diy memorial', 'retail'];
      if (order.supplierName) {
        tags.push(order.supplierName.toLowerCase().replace(/\s+/g, '-'));
      }

      // Helper function to convert DD/MM/YYYY to YYYY-MM-DD
      const convertDateFormat = (dateStr: string): string => {
        if (!dateStr) return '';
        const [day, month, year] = dateStr.split('/');
        return `${year}-${month}-${day}`;
      };

      // Build custom fields object
      const customFields: Record<string, any> = {
        order_id: order.id.toString(),
        supplier_name: order.supplierName || 'Unknown',
        deceased_name: order.memorialDetails.deceasedName,
        design_id: order.designId,
        birth_date: convertDateFormat(order.memorialDetails.birthDate),
        death_date: convertDateFormat(order.memorialDetails.deathDate),
        epitaph: order.memorialDetails.inscription || '',
        engraved_name: order.customizations.engravedName ? 'Yes' : 'No',
        engraving_color: order.customizations.engravingColor || 'N/A',
        engraved_pillars: order.customizations.engravedPillars ? 'Yes' : 'No',
        polished_back: order.customizations.polishedBack ? 'Yes' : 'No',
        delivery_method: order.deliveryDetails.deliveryMethod,
        total_amount: (order.pricing.totalPrice / 100).toString(),
        payment_status: paymentStatus,
      };

      // Add delivery address custom fields
      if (order.deliveryDetails.address) {
        customFields.delivery_address = order.deliveryDetails.address;
      }
      if (order.deliveryDetails.city) {
        customFields.delivery_city = order.deliveryDetails.city;
      }
      if (order.deliveryDetails.province) {
        customFields.delivery_province = order.deliveryDetails.province;
      }
      if (order.deliveryDetails.postalCode) {
        customFields.delivery_postal_code = order.deliveryDetails.postalCode;
      }

      // Add installation-specific custom fields
      if (order.deliveryDetails.deliveryMethod === 'installation') {
        if (order.deliveryDetails.graveNumber) {
          customFields.grave_number = order.deliveryDetails.graveNumber;
        }
        if (order.deliveryDetails.contactPersonName) {
          customFields.installation_contact_name = order.deliveryDetails.contactPersonName;
        }
        if (order.deliveryDetails.contactPersonPhone) {
          customFields.installation_contact_phone = order.deliveryDetails.contactPersonPhone;
        }
      }

      const contactData: GoHighLevelContact = {
        firstName: order.customerDetails.firstName,
        lastName: order.customerDetails.lastName,
        email: order.customerDetails.email,
        phone: order.customerDetails.phone,
        locationId: this.config.locationId,
        tags,
        source: 'tombstone-website',
        customField: customFields,
      };

      // Also set standard address fields for better integration
      if (order.deliveryDetails.address) {
        contactData.address1 = order.deliveryDetails.address;
        contactData.city = order.deliveryDetails.city;
        contactData.state = order.deliveryDetails.province;
        contactData.postalCode = order.deliveryDetails.postalCode;
        contactData.country = 'ZA';
      }

      console.log(`Creating GoHighLevel contact for order ${order.id}...`);
      console.log(`Contact tags: ${tags.join(', ')}`);
      const contactId = await this.createContact(contactData);
      console.log(`GoHighLevel contact created: ${contactId}`);
      console.log('Note: Opportunity should be auto-created by GoHighLevel automation based on tags');

      // Upload memorial photo if available (non-blocking)
      if (order.memorialDetails.uploadedImage) {
        console.log('📸 [PHOTO UPLOAD] Memorial photo detected in order, attempting upload to GoHighLevel...');
        console.log(`📸 [PHOTO UPLOAD] Order ID: ${order.id}, Contact ID: ${contactId}`);
        try {
          const customFieldId = this.getMemorialPhotoFieldId();
          if (customFieldId) {
            const uploadSuccess = await this.uploadMemorialPhoto(
              contactId,
              order.memorialDetails.uploadedImage,
              customFieldId
            );
            if (uploadSuccess) {
              console.log('📸 [PHOTO UPLOAD] ✅ Memorial photo uploaded successfully to GoHighLevel');
            } else {
              console.warn('📸 [PHOTO UPLOAD] ⚠️ Memorial photo upload failed, but order processing continues');
            }
          } else {
            console.warn('📸 [PHOTO UPLOAD] ⚠️ GOHIGHLEVEL_MEMORIAL_PHOTO_FIELD_ID not set - skipping photo upload');
          }
        } catch (photoError) {
          // Log error but don't fail the order sync
          console.error('📸 [PHOTO UPLOAD] ❌ Memorial photo upload error (non-blocking):', photoError);
        }
      } else {
        console.log('📸 [PHOTO UPLOAD] No memorial photo in order - skipping upload');
      }

      return { contactId, opportunityId: null, isNew: true };
    } catch (error) {
      console.error('Failed to sync order to GoHighLevel:', error);
      return null;
    }
  }
}

export function createGoHighLevelService(): GoHighLevelService | null {
  const apiKey = process.env.GOHIGHLEVEL_API_KEY;
  const locationId = process.env.GOHIGHLEVEL_LOCATION_ID;

  if (!apiKey || !locationId) {
    console.warn(
      'GoHighLevel integration not configured. Set GOHIGHLEVEL_API_KEY and GOHIGHLEVEL_LOCATION_ID environment variables.'
    );
    return null;
  }

  const config: GoHighLevelConfig = {
    apiKey,
    locationId,
    pipelineId: process.env.GOHIGHLEVEL_PIPELINE_ID,
    pendingStageId: process.env.GOHIGHLEVEL_PENDING_STAGE_ID,
    paidStageId: process.env.GOHIGHLEVEL_PAID_STAGE_ID,
  };

  console.log('GoHighLevel CRM integration configured successfully');
  console.log(`- Location ID: ${locationId}`);
  console.log('- Using contact tags for automation-based opportunity creation');

  return new GoHighLevelService(config);
}
