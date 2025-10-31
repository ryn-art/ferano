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
   * Fetch custom field ID by field name from GoHighLevel API
   */
  async getCustomFieldId(fieldName: string): Promise<string | null> {
    try {
      console.log(`Fetching custom field ID for: ${fieldName}`);
      console.log(`Using location ID: ${this.config.locationId}`);
      
      // Try the correct GoHighLevel v1 API endpoint for custom fields
      // The v1 API uses /locations/{locationId}/customFields
      const response = await this.makeRequest<{ customFields: Array<{ id: string; name: string; fieldKey: string }> }>(
        `/locations/${this.config.locationId}/customFields`,
        'GET'
      );
      
      console.log(`Received ${response.customFields?.length || 0} custom fields from GoHighLevel`);
      
      // Search by fieldKey (e.g., "memorial_photo")
      const customField = response.customFields.find(
        (field) => field.fieldKey === fieldName || field.name === fieldName
      );
      
      if (customField) {
        console.log(`Found custom field ID: ${customField.id} for ${fieldName}`);
        return customField.id;
      }
      
      console.warn(`Custom field not found: ${fieldName}`);
      console.warn(`Available custom fields: ${response.customFields.map(f => f.fieldKey || f.name).join(', ')}`);
      return null;
    } catch (error) {
      console.error(`Failed to fetch custom field ID for ${fieldName}:`, error);
      return null;
    }
  }

  /**
   * Upload memorial photo to GoHighLevel contact using file upload API
   * Converts base64 data URL to buffer and uploads via multipart/form-data
   */
  async uploadMemorialPhoto(
    contactId: string,
    base64DataUrl: string,
    customFieldId: string
  ): Promise<boolean> {
    try {
      console.log(`📸 [PHOTO UPLOAD] Starting upload for contact ${contactId}`);
      console.log(`📸 [PHOTO UPLOAD] Custom field ID: ${customFieldId}`);
      console.log(`📸 [PHOTO UPLOAD] Base64 data length: ${base64DataUrl.length} chars`);
      
      // Extract base64 data and mime type from data URL
      // Format: data:image/jpeg;base64,/9j/4AAQSkZJRg...
      const matches = base64DataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        console.error('📸 [PHOTO UPLOAD] ❌ Invalid base64 data URL format');
        console.error(`📸 [PHOTO UPLOAD] Data URL starts with: ${base64DataUrl.substring(0, 50)}...`);
        return false;
      }
      
      const mimeType = matches[1];
      const base64Data = matches[2];
      console.log(`📸 [PHOTO UPLOAD] MIME type: ${mimeType}`);
      
      // Convert base64 to Buffer
      const imageBuffer = Buffer.from(base64Data, 'base64');
      console.log(`📸 [PHOTO UPLOAD] Buffer size: ${imageBuffer.length} bytes (${(imageBuffer.length / 1024).toFixed(2)} KB)`);
      
      // Determine file extension from mime type
      const ext = mimeType.split('/')[1] || 'jpg';
      const filename = `memorial-photo.${ext}`;
      console.log(`📸 [PHOTO UPLOAD] Filename: ${filename}`);
      
      // Generate unique file ID (UUID)
      const { randomUUID } = await import('crypto');
      const fileId = randomUUID();
      console.log(`📸 [PHOTO UPLOAD] File ID: ${fileId}`);
      
      // Create form data using node FormData
      const FormData = (await import('form-data')).default;
      const formData = new FormData();
      
      // Add file with format: customFieldId_uuid
      const fieldName = `${customFieldId}_${fileId}`;
      console.log(`📸 [PHOTO UPLOAD] Form field name: ${fieldName}`);
      
      formData.append(fieldName, imageBuffer, {
        filename,
        contentType: mimeType,
      });
      
      // Build upload URL
      const uploadUrl = `${this.baseUrl}/forms/upload-custom-files?contactId=${contactId}&locationId=${this.config.locationId}`;
      console.log(`📸 [PHOTO UPLOAD] Upload URL: ${uploadUrl}`);
      
      // Make multipart/form-data request
      console.log(`📸 [PHOTO UPLOAD] Sending POST request...`);
      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          ...formData.getHeaders(),
        },
        body: formData as any,
      });
      
      console.log(`📸 [PHOTO UPLOAD] Response status: ${response.status}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`📸 [PHOTO UPLOAD] ❌ Upload failed (${response.status}): ${errorText}`);
        return false;
      }
      
      const responseData = await response.text();
      console.log(`📸 [PHOTO UPLOAD] ✅ SUCCESS! Response: ${responseData}`);
      return true;
    } catch (error) {
      console.error('📸 [PHOTO UPLOAD] ❌ Exception during upload:', error);
      if (error instanceof Error) {
        console.error(`📸 [PHOTO UPLOAD] Error message: ${error.message}`);
        console.error(`📸 [PHOTO UPLOAD] Error stack: ${error.stack}`);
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
            const customFieldId = await this.getCustomFieldId('memorial_photo');
            if (customFieldId) {
              console.log(`📸 [PHOTO UPLOAD] Custom field ID retrieved: ${customFieldId}`);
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
              console.warn('📸 [PHOTO UPLOAD] ⚠️ Custom field "memorial_photo" not found in GoHighLevel. Please create a File Upload custom field with key "memorial_photo"');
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
          const customFieldId = await this.getCustomFieldId('memorial_photo');
          if (customFieldId) {
            console.log(`📸 [PHOTO UPLOAD] Custom field ID retrieved: ${customFieldId}`);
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
            console.warn('📸 [PHOTO UPLOAD] ⚠️ Custom field "memorial_photo" not found in GoHighLevel. Please create a File Upload custom field with key "memorial_photo"');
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
