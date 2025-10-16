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

interface GoHighLevelOpportunity {
  pipelineId: string;
  locationId: string;
  contactId: string;
  name: string;
  pipelineStageId?: string;
  status: string;
  monetaryValue?: number;
  customFields?: Record<string, any>;
}

interface ContactResponse {
  contact: {
    id: string;
    [key: string]: any;
  };
}

interface OpportunityResponse {
  opportunity: {
    id: string;
    [key: string]: any;
  };
}

export class GoHighLevelService {
  private config: GoHighLevelConfig;
  private baseUrl = 'https://services.leadconnectorhq.com';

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
          'Version': '2021-07-28',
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

  async createContact(contactData: GoHighLevelContact): Promise<string> {
    const response = await this.makeRequest<ContactResponse>(
      '/contacts',
      'POST',
      contactData
    );
    return response.contact.id;
  }

  async createOpportunity(
    opportunityData: GoHighLevelOpportunity
  ): Promise<string> {
    const response = await this.makeRequest<OpportunityResponse>(
      '/opportunities',
      'POST',
      opportunityData
    );
    return response.opportunity.id;
  }

  async updateOpportunityStage(
    opportunityId: string,
    pipelineStageId: string
  ): Promise<void> {
    await this.makeRequest(
      `/opportunities/${opportunityId}`,
      'PUT',
      { pipelineStageId }
    );
  }

  async syncOrderToGoHighLevel(
    order: Order,
    stage: 'pending' | 'paid' | 'completed' = 'pending'
  ): Promise<{ contactId: string; opportunityId: string; isNew: boolean } | null> {
    try {
      // If order already has GoHighLevel IDs and we're updating the stage, update instead of creating
      if (order.gohighlevelOpportunityId && order.gohighlevelContactId && stage !== 'pending') {
        console.log(`Updating GoHighLevel opportunity stage for order ${order.id} to ${stage}...`);
        // Update opportunity to paid stage and mark as "won" if payment is completed
        if (this.config.paidStageId && stage === 'paid') {
          await this.updateOpportunityStage(order.gohighlevelOpportunityId, this.config.paidStageId);
          // Also update status to "won" via the opportunity update
          await this.makeRequest(
            `/opportunities/${order.gohighlevelOpportunityId}`,
            'PUT',
            { status: 'won' }
          );
        }
        return {
          contactId: order.gohighlevelContactId,
          opportunityId: order.gohighlevelOpportunityId,
          isNew: false
        };
      }

      const contactData: GoHighLevelContact = {
        firstName: order.customerDetails.firstName,
        lastName: order.customerDetails.lastName,
        email: order.customerDetails.email,
        phone: order.customerDetails.phone,
        locationId: this.config.locationId,
        tags: ['tombstone-order', order.supplierName || 'unknown-supplier'],
        source: 'tombstone-website',
        customField: {
          order_id: order.id.toString(),
          supplier_name: order.supplierName || 'Unknown',
          deceased_name: order.memorialDetails.deceasedName,
        },
      };

      if (order.deliveryDetails.address) {
        contactData.address1 = order.deliveryDetails.address;
        contactData.city = order.deliveryDetails.city;
        contactData.state = order.deliveryDetails.province;
        contactData.postalCode = order.deliveryDetails.postalCode;
        contactData.country = 'ZA';
      }

      console.log(`Creating GoHighLevel contact for order ${order.id}...`);
      const contactId = await this.createContact(contactData);
      console.log(`GoHighLevel contact created: ${contactId}`);

      const opportunityData: GoHighLevelOpportunity = {
        pipelineId: this.config.pipelineId || '',
        locationId: this.config.locationId,
        contactId,
        name: `Tombstone Order #${order.id} - ${order.memorialDetails.deceasedName}`,
        status: stage === 'paid' || stage === 'completed' ? 'won' : 'open',
        monetaryValue: order.pricing.totalPrice / 100,
        customFields: {
          order_id: order.id.toString(),
          design_id: order.designId,
          deceased_name: order.memorialDetails.deceasedName,
          birth_date: order.memorialDetails.birthDate,
          death_date: order.memorialDetails.deathDate,
          epitaph: order.memorialDetails.inscription || '',
          engraved_name: order.customizations.engravedName ? 'Yes' : 'No',
          engraving_color: order.customizations.engravingColor || 'N/A',
          engraved_pillars: order.customizations.engravedPillars ? 'Yes' : 'No',
          polished_back: order.customizations.polishedBack ? 'Yes' : 'No',
          delivery_method: order.deliveryDetails.deliveryMethod,
          supplier: order.supplierName || 'Unknown',
        },
      };

      // Use the appropriate stage ID based on the current stage
      if (stage === 'paid' || stage === 'completed') {
        if (this.config.paidStageId) {
          opportunityData.pipelineStageId = this.config.paidStageId;
        }
      } else {
        if (this.config.pendingStageId) {
          opportunityData.pipelineStageId = this.config.pendingStageId;
        }
      }

      console.log(`Creating GoHighLevel opportunity for order ${order.id}...`);
      console.log('Opportunity data:', JSON.stringify(opportunityData, null, 2));
      const opportunityId = await this.createOpportunity(opportunityData);
      console.log(`GoHighLevel opportunity created: ${opportunityId}`);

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
    locationId,
    pipelineId: process.env.GOHIGHLEVEL_PIPELINE_ID,
    pendingStageId: process.env.GOHIGHLEVEL_PENDING_STAGE_ID,
    paidStageId: process.env.GOHIGHLEVEL_PAID_STAGE_ID,
  };

  console.log('GoHighLevel CRM integration configured successfully');
  console.log(`- Location ID: ${locationId}`);
  console.log(`- Pipeline ID: ${config.pipelineId || 'not set'}`);
  console.log(`- Pending Stage ID: ${config.pendingStageId || 'not set'}`);
  console.log(`- Paid Stage ID: ${config.paidStageId || 'not set'}`);

  return new GoHighLevelService(config);
}
