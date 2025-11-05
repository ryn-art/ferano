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
  title: string;
  pipelineId: string;
  pipelineStageId: string;
  contactId: string;
  status: 'open' | 'won' | 'lost' | 'abandoned';
  monetaryValue: number;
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
   * NOTE: locationId MUST be passed as a query parameter, not in the request body
   */
  async createOpportunity(opportunityData: GoHighLevelOpportunity): Promise<string> {
    try {
      console.log(`Creating opportunity: ${opportunityData.title}`);
      const response = await this.makeRequest<OpportunityResponse>(
        '/opportunities/',
        'POST',
        opportunityData,
        { locationId: this.config.locationId } // locationId as query parameter
      );
      console.log(`✅ Opportunity created successfully: ${response.opportunity.id}`);
      return response.opportunity.id;
    } catch (error) {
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
        
        // Create opportunity for this order if it doesn't have one yet
        let opportunityId = order.gohighlevelOpportunityId;
        if (!opportunityId && this.config.pipelineId && this.config.pendingStageId) {
          try {
            const opportunityTitle = `${order.memorialDetails.deceasedName} Memorial - ${order.designId}`;
            
            const notesLines = [
              `Order ID: ${order.id}`,
              `Deceased: ${order.memorialDetails.deceasedName}`,
              `Birth Date: ${order.memorialDetails.birthDate}`,
              `Death Date: ${order.memorialDetails.deathDate}`,
              `Design: ${order.designId}`,
              ``,
              `Epitaph: ${order.memorialDetails.inscription || 'N/A'}`,
              ``,
              `Customizations:`,
              `- Engraved Name: ${order.customizations.engravedName ? 'Yes (' + (order.customizations.engravingColor || 'N/A') + ')' : 'No'}`,
              `- Engraved Pillars: ${order.customizations.engravedPillars ? 'Yes' : 'No'}`,
              `- Polished Back: ${order.customizations.polishedBack ? 'Yes' : 'No'}`,
              ``,
              `Delivery: ${order.deliveryDetails.deliveryMethod}`,
            ];
            
            if (order.deliveryDetails.address) {
              notesLines.push(`Address: ${order.deliveryDetails.address}, ${order.deliveryDetails.city}, ${order.deliveryDetails.province} ${order.deliveryDetails.postalCode}`);
            }
            
            if (order.deliveryDetails.deliveryMethod === 'installation' && order.deliveryDetails.graveNumber) {
              notesLines.push(`Grave Number: ${order.deliveryDetails.graveNumber}`);
              notesLines.push(`Contact: ${order.deliveryDetails.contactPersonName} (${order.deliveryDetails.contactPersonPhone})`);
            }
            
            const opportunityData: GoHighLevelOpportunity = {
              title: opportunityTitle,
              pipelineId: this.config.pipelineId,
              pipelineStageId: this.config.pendingStageId,
              contactId: order.gohighlevelContactId,
              status: 'open',
              monetaryValue: order.pricing.totalPrice / 100,
              notes: notesLines.join('\n'),
            };
            
            opportunityId = await this.createOpportunity(opportunityData);
            console.log(`✅ Opportunity created for existing contact: ${opportunityId} - "${opportunityTitle}" (R${(order.pricing.totalPrice / 100).toFixed(2)})`);
          } catch (oppError) {
            console.error('⚠️ Failed to create opportunity for existing contact (non-blocking):', oppError);
          }
        }
        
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
          opportunityId: opportunityId,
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
      
      // Create opportunity for this specific memorial/order
      let opportunityId: string | null = null;
      if (this.config.pipelineId && this.config.pendingStageId) {
        try {
          // Build opportunity title with deceased name and design
          const opportunityTitle = `${order.memorialDetails.deceasedName} Memorial - ${order.designId}`;
          
          // Build opportunity notes with memorial details
          const notesLines = [
            `Order ID: ${order.id}`,
            `Deceased: ${order.memorialDetails.deceasedName}`,
            `Birth Date: ${order.memorialDetails.birthDate}`,
            `Death Date: ${order.memorialDetails.deathDate}`,
            `Design: ${order.designId}`,
            ``,
            `Epitaph: ${order.memorialDetails.inscription || 'N/A'}`,
            ``,
            `Customizations:`,
            `- Engraved Name: ${order.customizations.engravedName ? 'Yes (' + (order.customizations.engravingColor || 'N/A') + ')' : 'No'}`,
            `- Engraved Pillars: ${order.customizations.engravedPillars ? 'Yes' : 'No'}`,
            `- Polished Back: ${order.customizations.polishedBack ? 'Yes' : 'No'}`,
            ``,
            `Delivery: ${order.deliveryDetails.deliveryMethod}`,
          ];
          
          if (order.deliveryDetails.address) {
            notesLines.push(`Address: ${order.deliveryDetails.address}, ${order.deliveryDetails.city}, ${order.deliveryDetails.province} ${order.deliveryDetails.postalCode}`);
          }
          
          if (order.deliveryDetails.deliveryMethod === 'installation' && order.deliveryDetails.graveNumber) {
            notesLines.push(`Grave Number: ${order.deliveryDetails.graveNumber}`);
            notesLines.push(`Contact: ${order.deliveryDetails.contactPersonName} (${order.deliveryDetails.contactPersonPhone})`);
          }
          
          const opportunityData: GoHighLevelOpportunity = {
            title: opportunityTitle,
            pipelineId: this.config.pipelineId,
            pipelineStageId: this.config.pendingStageId,
            contactId: contactId,
            status: 'open',
            monetaryValue: order.pricing.totalPrice / 100, // Convert cents to rands
            notes: notesLines.join('\n'),
          };
          
          opportunityId = await this.createOpportunity(opportunityData);
          console.log(`✅ Opportunity created: ${opportunityId} - "${opportunityTitle}" (R${(order.pricing.totalPrice / 100).toFixed(2)})`);
        } catch (oppError) {
          console.error('⚠️ Failed to create opportunity (non-blocking):', oppError);
          // Don't fail the contact creation if opportunity fails
        }
      } else {
        console.log('⚠️ Pipeline/Stage IDs not configured - skipping opportunity creation');
      }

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

      return { contactId, opportunityId, isNew: true };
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
  
  if (config.pipelineId && config.pendingStageId) {
    console.log(`- Pipeline ID: ${config.pipelineId}`);
    console.log(`- Pending Stage ID: ${config.pendingStageId}`);
    if (config.paidStageId) {
      console.log(`- Paid Stage ID: ${config.paidStageId}`);
    }
    console.log('- Creating opportunities via API for each memorial/order');
  } else {
    console.log('- Pipeline/Stage IDs not set - opportunities will not be created automatically');
    console.log('- Set GOHIGHLEVEL_PIPELINE_ID and GOHIGHLEVEL_PENDING_STAGE_ID to enable');
  }

  return new GoHighLevelService(config);
}
