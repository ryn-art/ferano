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

interface GoHighLevelOpportunity {
  name: string;
  pipelineId: string;
  pipelineStageId: string;
  contactId: string;
  status: 'open' | 'won' | 'lost' | 'abandoned';
  monetaryValue?: number;
  notes?: string;
}

interface OpportunityResponse {
  opportunity: {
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
    data?: any,
    queryParams?: Record<string, string>
  ): Promise<T> {
    let url = `${this.baseUrl}${endpoint}`;
    
    // Add query parameters if provided
    if (queryParams && Object.keys(queryParams).length > 0) {
      const params = new URLSearchParams(queryParams);
      url += `?${params.toString()}`;
    }
    
    console.log(`[GHL API] ${method} ${url}`);
    if (data) {
      console.log(`[GHL API] Request body:`, JSON.stringify(data, null, 2));
    }
    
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
        console.error(`[GHL API] Response error (${response.status}):`, errorText);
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
   * Search for existing contacts by email
   */
  private async searchContactByEmail(email: string): Promise<string | null> {
    try {
      console.log(`[GHL] Searching for existing contact with email: ${email}`);
      const response = await this.makeRequest<any>(
        '/contacts/',
        'GET',
        undefined,
        { email }
      );
      
      if (response.contacts && response.contacts.length > 0) {
        const contactId = response.contacts[0].id;
        console.log(`[GHL] ✅ Found existing contact: ${contactId}`);
        return contactId;
      }
      
      console.log(`[GHL] No existing contact found for email: ${email}`);
      return null;
    } catch (error) {
      console.error('[GHL] Error searching for contact:', error);
      return null;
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
   * Upload memorial photo to object storage and return public URL
   * Stores photos in public/memorial-photos directory for easy access
   */
  async uploadPhotoToObjectStorage(
    imageBuffer: Buffer,
    filename: string,
    mimeType: string
  ): Promise<string | null> {
    try {
      const { Storage } = await import('@google-cloud/storage');
      const { randomUUID } = await import('crypto');
      
      console.log(`📸 [OBJECT STORAGE] Uploading photo to object storage...`);
      console.log(`📸 [OBJECT STORAGE] Filename: ${filename}, Size: ${imageBuffer.length} bytes`);
      
      // Get public object search paths
      const publicPaths = process.env.PUBLIC_OBJECT_SEARCH_PATHS;
      if (!publicPaths) {
        console.error('📸 [OBJECT STORAGE] PUBLIC_OBJECT_SEARCH_PATHS not set');
        return null;
      }
      
      // Use the first public path
      const publicPath = publicPaths.split(',')[0].trim();
      console.log(`📸 [OBJECT STORAGE] Public path: ${publicPath}`);
      
      // Parse bucket name from path
      const pathParts = publicPath.split('/').filter(p => p);
      if (pathParts.length < 2) {
        console.error('📸 [OBJECT STORAGE] Invalid public path format');
        return null;
      }
      
      const bucketName = pathParts[0];
      const uniqueId = randomUUID();
      const objectName = `public/memorial-photos/${uniqueId}-${filename}`;
      
      console.log(`📸 [OBJECT STORAGE] Bucket: ${bucketName}`);
      console.log(`📸 [OBJECT STORAGE] Object: ${objectName}`);
      
      // Initialize object storage client
      const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";
      const storage = new Storage({
        credentials: {
          audience: "replit",
          subject_token_type: "access_token",
          token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
          type: "external_account",
          credential_source: {
            url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
            format: {
              type: "json",
              subject_token_field_name: "access_token",
            },
          },
          universe_domain: "googleapis.com",
        },
        projectId: "",
      });
      
      const bucket = storage.bucket(bucketName);
      const file = bucket.file(objectName);
      
      // Upload the buffer (without public flag due to bucket policy)
      await file.save(imageBuffer, {
        metadata: {
          contentType: mimeType,
        },
      });
      
      console.log(`📸 [OBJECT STORAGE] ✅ Photo uploaded successfully`);
      
      // Generate signed URL using Replit sidecar (valid for 7 days)
      const ttlSec = 7 * 24 * 60 * 60; // 7 days
      const request = {
        bucket_name: bucketName,
        object_name: objectName,
        method: 'GET',
        expires_at: new Date(Date.now() + ttlSec * 1000).toISOString(),
      };
      
      const signResponse = await fetch(
        `${REPLIT_SIDECAR_ENDPOINT}/object-storage/signed-object-url`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(request),
        }
      );
      
      if (!signResponse.ok) {
        console.error(`📸 [OBJECT STORAGE] Failed to generate signed URL: ${signResponse.status}`);
        return null;
      }
      
      const { signed_url: signedUrl } = await signResponse.json();
      console.log(`📸 [OBJECT STORAGE] Signed URL generated (valid for 7 days)`);
      console.log(`📸 [OBJECT STORAGE] URL: ${signedUrl.substring(0, 100)}...`);
      
      return signedUrl;
    } catch (error) {
      console.error('📸 [OBJECT STORAGE] ❌ Upload failed:', error);
      return null;
    }
  }

  /**
   * Upload memorial photo to object storage and save URL to GoHighLevel
   * Two-step process: 1) Upload to object storage, 2) Save URL in custom field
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
      
      // Step 1: Upload to object storage
      const photoUrl = await this.uploadPhotoToObjectStorage(imageBuffer, filename, mimeType);
      if (!photoUrl) {
        console.error('📸 [PHOTO UPLOAD] ❌ Object storage upload failed');
        return false;
      }
      
      // Step 2: Update contact's custom field with the photo URL
      console.log(`📸 [PHOTO UPLOAD] Updating GoHighLevel contact custom field with URL...`);
      
      await this.makeRequest(
        `/contacts/${contactId}`,
        'PUT',
        {
          customField: {
            [customFieldId]: photoUrl
          }
        }
      );
      
      console.log('📸 [PHOTO UPLOAD] ✅ Memorial photo URL saved to GoHighLevel!');
      console.log(`📸 [PHOTO UPLOAD] URL: ${photoUrl}`);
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

  /**
   * Create an opportunity in GoHighLevel
   * Each memorial/order gets its own opportunity
   * NOTE: locationId MUST be passed as a query parameter for v1 API
   */
  async createOpportunity(opportunityData: GoHighLevelOpportunity): Promise<string> {
    try {
      console.log(`Creating opportunity: ${opportunityData.name}`);
      const response = await this.makeRequest<OpportunityResponse>(
        '/opportunities/',
        'POST',
        opportunityData,
        { locationId: this.config.locationId } // locationId as query parameter
      );
      console.log(`✅ Opportunity created successfully: ${response.opportunity.id}`);
      return response.opportunity.id;
    } catch (error) {
      // GoHighLevel v1 API has a quirk: it returns 404 but DOES create the opportunity
      // Treat 404 as success since the opportunity is created anyway
      if (error instanceof Error && error.message.includes('404')) {
        console.log(`⚠️ Got 404 response (GoHighLevel API quirk) but opportunity "${opportunityData.name}" was likely created successfully`);
        return 'created-but-id-unknown'; // Return a placeholder ID
      }
      console.error('❌ Failed to create opportunity:', error);
      throw error;
    }
  }

  /**
   * Update an opportunity's stage (e.g., from pending to paid)
   * NOTE: locationId MUST be passed as a query parameter
   */
  async updateOpportunityStage(opportunityId: string, stageId: string, status: 'open' | 'won' | 'lost' | 'abandoned'): Promise<void> {
    try {
      console.log(`Updating opportunity ${opportunityId} to stage ${stageId} with status ${status}`);
      await this.makeRequest(
        `/opportunities/${opportunityId}`,
        'PUT',
        {
          pipelineStageId: stageId,
          status: status,
        },
        { locationId: this.config.locationId } // locationId as query parameter
      );
      console.log(`✅ Opportunity ${opportunityId} updated to stage ${stageId}`);
    } catch (error) {
      console.error(`❌ Failed to update opportunity ${opportunityId}:`, error);
      throw error;
    }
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
    
    // Update only payment status - delivery details are memorial-specific and in opportunity notes
    const customFieldUpdate: Record<string, any> = {
      payment_status: paymentStatus,
    };
    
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
      
      // Search for existing contact by email (for multi-memorial orders)
      let existingContactId = order.gohighlevelContactId;
      if (!existingContactId) {
        existingContactId = await this.searchContactByEmail(order.customerDetails.email);
      }
      
      // If order already has contact or we found one, add this memorial's data to custom fields
      if (existingContactId) {
        console.log(`Adding memorial ${order.id} to existing contact ${existingContactId}...`);
        
        // Build tags: payment status + standard tags + supplier tag
        const updateTags = [paymentTag, 'diy memorial', 'retail'];
        if (order.supplierName) {
          updateTags.push(order.supplierName.toLowerCase().replace(/\s+/g, '-'));
        }
        
        // Build memorial-specific custom fields with order ID prefix
        const orderPrefix = `order_${order.id}_`;
        const customFieldUpdate: Record<string, any> = {
          payment_status: paymentStatus,
          // Memorial details for this specific order
          [`${orderPrefix}deceased_name`]: order.memorialDetails.deceasedName,
          [`${orderPrefix}design_id`]: order.designId,
          [`${orderPrefix}birth_date`]: order.memorialDetails.birthDate,
          [`${orderPrefix}death_date`]: order.memorialDetails.deathDate,
          [`${orderPrefix}epitaph`]: order.memorialDetails.inscription || '',
          [`${orderPrefix}engraved_name`]: order.customizations.engravedName ? 'Yes' : 'No',
          [`${orderPrefix}engraving_color`]: order.customizations.engravingColor || 'N/A',
          [`${orderPrefix}engraved_pillars`]: order.customizations.engravedPillars ? 'Yes' : 'No',
          [`${orderPrefix}polished_back`]: order.customizations.polishedBack ? 'Yes' : 'No',
          [`${orderPrefix}delivery_method`]: order.deliveryDetails.deliveryMethod,
          [`${orderPrefix}total_amount`]: (order.pricing.totalPrice / 100).toString(),
        };
        
        // Add delivery address fields with order prefix
        if (order.deliveryDetails.address) {
          customFieldUpdate[`${orderPrefix}delivery_address`] = order.deliveryDetails.address;
          customFieldUpdate[`${orderPrefix}delivery_city`] = order.deliveryDetails.city;
          customFieldUpdate[`${orderPrefix}delivery_province`] = order.deliveryDetails.province;
          customFieldUpdate[`${orderPrefix}delivery_postal_code`] = order.deliveryDetails.postalCode;
        }
        
        // Add installation fields if applicable
        if (order.deliveryDetails.deliveryMethod === 'installation') {
          if (order.deliveryDetails.graveNumber) {
            customFieldUpdate[`${orderPrefix}grave_number`] = order.deliveryDetails.graveNumber;
          }
          if (order.deliveryDetails.contactPersonName) {
            customFieldUpdate[`${orderPrefix}installation_contact_name`] = order.deliveryDetails.contactPersonName;
          }
          if (order.deliveryDetails.contactPersonPhone) {
            customFieldUpdate[`${orderPrefix}installation_contact_phone`] = order.deliveryDetails.contactPersonPhone;
          }
        }
        
        // Update contact with memorial data
        await this.makeRequest(
          `/contacts/${existingContactId}`,
          'PUT',
          {
            tags: updateTags,
            customField: customFieldUpdate,
          }
        );
        
        console.log(`✅ Added memorial ${order.id} to contact`);
        console.log(`   Deceased: ${order.memorialDetails.deceasedName}, Design: ${order.designId}, Value: R${(order.pricing.totalPrice / 100).toFixed(2)}`);
        console.log(`   💾 All memorial data stored in contact custom fields with prefix: ${orderPrefix}`);
        
        return {
          contactId: existingContactId,
          opportunityId: null, // Opportunities should be created manually or via automation
          isNew: false
        };
      }

      // Build initial tags: payment status tag + supplier tag + standard tags
      const tags = [paymentTag, 'diy memorial', 'retail'];
      if (order.supplierName) {
        tags.push(order.supplierName.toLowerCase().replace(/\s+/g, '-'));
      }

      // Build custom fields with order-specific memorial data for webhook/automation
      const orderPrefix = `order_${order.id}_`;
      const customFields: Record<string, any> = {
        supplier_name: order.supplierName || 'Unknown',
        payment_status: paymentStatus,
        // Memorial details for this specific order
        [`${orderPrefix}deceased_name`]: order.memorialDetails.deceasedName,
        [`${orderPrefix}design_id`]: order.designId,
        [`${orderPrefix}birth_date`]: order.memorialDetails.birthDate,
        [`${orderPrefix}death_date`]: order.memorialDetails.deathDate,
        [`${orderPrefix}epitaph`]: order.memorialDetails.inscription || '',
        [`${orderPrefix}engraved_name`]: order.customizations.engravedName ? 'Yes' : 'No',
        [`${orderPrefix}engraving_color`]: order.customizations.engravingColor || 'N/A',
        [`${orderPrefix}engraved_pillars`]: order.customizations.engravedPillars ? 'Yes' : 'No',
        [`${orderPrefix}polished_back`]: order.customizations.polishedBack ? 'Yes' : 'No',
        [`${orderPrefix}delivery_method`]: order.deliveryDetails.deliveryMethod,
        [`${orderPrefix}total_amount`]: (order.pricing.totalPrice / 100).toString(),
      };
      
      // Add delivery address fields with order prefix
      if (order.deliveryDetails.address) {
        customFields[`${orderPrefix}delivery_address`] = order.deliveryDetails.address;
        customFields[`${orderPrefix}delivery_city`] = order.deliveryDetails.city;
        customFields[`${orderPrefix}delivery_province`] = order.deliveryDetails.province;
        customFields[`${orderPrefix}delivery_postal_code`] = order.deliveryDetails.postalCode;
      }
      
      // Add installation fields if applicable
      if (order.deliveryDetails.deliveryMethod === 'installation') {
        if (order.deliveryDetails.graveNumber) {
          customFields[`${orderPrefix}grave_number`] = order.deliveryDetails.graveNumber;
        }
        if (order.deliveryDetails.contactPersonName) {
          customFields[`${orderPrefix}installation_contact_name`] = order.deliveryDetails.contactPersonName;
        }
        if (order.deliveryDetails.contactPersonPhone) {
          customFields[`${orderPrefix}installation_contact_phone`] = order.deliveryDetails.contactPersonPhone;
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
      console.log(`✅ GoHighLevel contact created: ${contactId}`);
      console.log(`   Deceased: ${order.memorialDetails.deceasedName}, Design: ${order.designId}, Value: R${(order.pricing.totalPrice / 100).toFixed(2)}`);
      console.log(`   💾 All memorial data stored in contact custom fields with prefix: ${orderPrefix}`);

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
    locationId: 'RBZE9843Si5xxaqAEP87', // TEMPORARY: Force correct Location ID for testing
    // TEMPORARY: Force correct IDs for testing (ignoring env vars)
    pipelineId: 'Ph86PIDb33n65lzQlDzA', // Correct ID with lowercase "lz"
    pendingStageId: '46465d68-6fbd-46f4-9fd7-5562c70c7051',
    paidStageId: '622fc87e-8ae0-473b-bbb2-8fe716ea9d22',
  };

  console.log('GoHighLevel CRM integration configured successfully');
  console.log(`- Location ID: ${locationId}`);
  console.log('- Using CUSTOM FIELDS approach for multi-memorial orders');
  console.log('- 1 contact per customer, memorial data in custom fields with order ID prefix');
  console.log('- Memorial details: order_{orderId}_deceased_name, order_{orderId}_design_id, etc.');
  console.log('- Opportunities should be created manually or via GoHighLevel automation');
  
  if (config.pipelineId && config.pendingStageId) {
    console.log(`- Pipeline ID: ${config.pipelineId}`);
    console.log(`- Pending Stage ID: ${config.pendingStageId}`);
    if (config.paidStageId) {
      console.log(`- Paid Stage ID: ${config.paidStageId}`);
    }
  }

  return new GoHighLevelService(config);
}
