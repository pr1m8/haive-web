/**
 * Core Entity Service
 * Handles CRUD operations for the graph-based entity system
 */

import { createClient } from '@/utils/supabase/client';
import type {
  Entity,
  EntityWithRelationships,
  Relationship,
  CreateEntityRequest,
  UpdateEntityRequest,
  CreateRelationshipRequest,
  UpdateRelationshipRequest,
  SearchFilters,
  SortOptions,
  PaginationOptions,
  EntityListResponse,
  EntityDetailsResponse,
  ActionResult,
  GetEntitiesResult,
  GetEntityResult,
  CreateEntityResult,
  UpdateEntityResult,
  DeleteEntityResult
} from '../types';

export class EntityService {
  private supabase = createClient();

  // ==================== ENTITY OPERATIONS ====================

  /**
   * Create a new entity
   */
  async createEntity(request: CreateEntityRequest): Promise<CreateEntityResult> {
    try {
      const { data: user } = await this.supabase.auth.getUser();
      if (!user.user) {
        return { error: 'User not authenticated' };
      }

      // Create the entity
      const { data: entity, error } = await this.supabase
        .from('entities')
        .insert({
          entity_type: request.entity_type,
          title: request.title,
          description: request.description || null,
          content: request.content || null,
          metadata: request.metadata || {},
          visibility: request.visibility || 'private',
          status: 'active',
          created_by: user.user.id,
          owned_by: user.user.id
        })
        .select()
        .single();

      if (error) {
        console.error('Entity creation error:', error);
        return { error: error.message };
      }

      // If parent_entity_id is provided, create a 'contains' relationship
      if (request.parent_entity_id) {
        await this.createRelationship({
          relationship_type: 'contains',
          from_entity_id: request.parent_entity_id,
          to_entity_id: entity.id,
          properties: {
            auto_created: true,
            created_reason: 'parent_child_hierarchy'
          }
        });
      }

      return { data: entity };
    } catch (error) {
      console.error('Entity creation exception:', error);
      return { error: 'Failed to create entity' };
    }
  }

  /**
   * Get entity by ID with relationships
   */
  async getEntity(id: string): Promise<GetEntityResult> {
    try {
      // Get the entity
      const { data: entity, error } = await this.supabase
        .from('entities')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        return { error: error.message };
      }

      // Get user preferences
      const { data: preferences } = await this.supabase
        .from('user_preferences')
        .select('*')
        .eq('entity_id', id)
        .eq('user_id', (await this.supabase.auth.getUser()).data.user?.id)
        .maybeSingle();

      // Get relationships
      const { data: outgoingRels } = await this.supabase
        .from('relationships')
        .select(`
          *,
          to_entity:entities!relationships_to_entity_id_fkey(*)
        `)
        .eq('from_entity_id', id)
        .eq('status', 'active');

      const { data: incomingRels } = await this.supabase
        .from('relationships')
        .select(`
          *,
          from_entity:entities!relationships_from_entity_id_fkey(*)
        `)
        .eq('to_entity_id', id)
        .eq('status', 'active');

      // Get breadcrumb (path to root)
      const breadcrumb = await this.getBreadcrumb(id);

      // Build enhanced entity with relationships
      const entityWithRelationships: EntityDetailsResponse = {
        ...entity,
        child_count: outgoingRels?.filter(r => r.relationship_type === 'contains').length || 0,
        parent_count: incomingRels?.filter(r => r.relationship_type === 'contains').length || 0,
        reference_count: outgoingRels?.filter(r => r.relationship_type === 'references').length || 0,
        dependency_count: outgoingRels?.filter(r => r.relationship_type === 'depends_on').length || 0,
        path: breadcrumb.map(e => e.id),
        depth: breadcrumb.length - 1,
        breadcrumb,
        is_starred: preferences?.is_starred || false,
        is_pinned: preferences?.is_pinned || false,
        is_hidden: preferences?.is_hidden || false,
        outgoing_relationships: outgoingRels || [],
        incoming_relationships: incomingRels || [],
        permissions: {
          can_read: true, // TODO: Implement proper permission checking
          can_edit: entity.owned_by === (await this.supabase.auth.getUser()).data.user?.id,
          can_delete: entity.owned_by === (await this.supabase.auth.getUser()).data.user?.id,
          can_share: entity.owned_by === (await this.supabase.auth.getUser()).data.user?.id,
          can_manage_permissions: entity.owned_by === (await this.supabase.auth.getUser()).data.user?.id
        },
        team_access: [], // TODO: Implement team access loading
        recent_activities: [], // TODO: Implement activity loading
        related_entities: {
          children: outgoingRels?.filter(r => r.relationship_type === 'contains').map(r => r.to_entity) || [],
          parents: incomingRels?.filter(r => r.relationship_type === 'contains').map(r => r.from_entity) || [],
          references: outgoingRels?.filter(r => r.relationship_type === 'references').map(r => r.to_entity) || [],
          dependencies: outgoingRels?.filter(r => r.relationship_type === 'depends_on').map(r => r.to_entity) || []
        }
      };

      return { data: entityWithRelationships };
    } catch (error) {
      console.error('Get entity exception:', error);
      return { error: 'Failed to get entity' };
    }
  }

  /**
   * Get entities with filtering, sorting, and pagination
   */
  async getEntities(
    filters: SearchFilters = {},
    sort: SortOptions = { field: 'updated_at', direction: 'desc' },
    pagination: PaginationOptions = { page: 1, page_size: 20 }
  ): Promise<GetEntitiesResult> {
    try {
      let query = this.supabase
        .from('entities')
        .select('*, user_preferences!left(*)', { count: 'exact' });

      // Apply filters
      if (filters.query) {
        query = query.textSearch('content_vector', filters.query);
      }

      if (filters.entity_types?.length) {
        query = query.in('entity_type', filters.entity_types);
      }

      if (filters.status?.length) {
        query = query.in('status', filters.status);
      }

      if (filters.visibility?.length) {
        query = query.in('visibility', filters.visibility);
      }

      if (filters.owned_by?.length) {
        query = query.in('owned_by', filters.owned_by);
      }

      if (filters.created_by?.length) {
        query = query.in('created_by', filters.created_by);
      }

      if (filters.has_files) {
        query = query.not('file_path', 'is', null);
      }

      if (filters.tags?.length) {
        query = query.contains('metadata->tags', filters.tags);
      }

      if (filters.date_range) {
        const { start, end, field } = filters.date_range;
        query = query.gte(field, start).lte(field, end);
      }

      // Apply metadata filters
      if (filters.metadata_filters?.length) {
        for (const filter of filters.metadata_filters) {
          const path = `metadata->${filter.key}`;
          switch (filter.operator) {
            case 'eq':
              query = query.eq(path, filter.value);
              break;
            case 'ne':
              query = query.neq(path, filter.value);
              break;
            case 'gt':
              query = query.gt(path, filter.value);
              break;
            case 'gte':
              query = query.gte(path, filter.value);
              break;
            case 'lt':
              query = query.lt(path, filter.value);
              break;
            case 'lte':
              query = query.lte(path, filter.value);
              break;
            case 'in':
              query = query.in(path, filter.value);
              break;
            case 'contains':
              query = query.contains(path, filter.value);
              break;
            case 'exists':
              if (filter.value) {
                query = query.not(path, 'is', null);
              } else {
                query = query.is(path, null);
              }
              break;
          }
        }
      }

      // Apply sorting
      query = query.order(sort.field, { ascending: sort.direction === 'asc' });

      // Apply pagination
      const offset = (pagination.page - 1) * pagination.page_size;
      query = query.range(offset, offset + pagination.page_size - 1);

      const { data: entities, error, count } = await query;

      if (error) {
        return { error: error.message };
      }

      // Transform entities to include computed fields
      const entitiesWithRelationships: EntityWithRelationships[] = entities?.map(entity => ({
        ...entity,
        child_count: 0, // TODO: Add relationship counts
        parent_count: 0,
        reference_count: 0,
        dependency_count: 0,
        path: [entity.id],
        depth: 0,
        breadcrumb: [entity],
        is_starred: entity.user_preferences?.[0]?.is_starred || false,
        is_pinned: entity.user_preferences?.[0]?.is_pinned || false,
        is_hidden: entity.user_preferences?.[0]?.is_hidden || false
      })) || [];

      const response: EntityListResponse = {
        entities: entitiesWithRelationships,
        total_count: count || 0,
        page: pagination.page,
        page_size: pagination.page_size,
        has_more: (count || 0) > offset + pagination.page_size,
        filters_applied: filters,
        sort_applied: sort
      };

      return { data: response };
    } catch (error) {
      console.error('Get entities exception:', error);
      return { error: 'Failed to get entities' };
    }
  }

  /**
   * Update entity
   */
  async updateEntity(request: UpdateEntityRequest): Promise<UpdateEntityResult> {
    try {
      const updateData: any = {
        updated_at: new Date().toISOString()
      };

      if (request.title !== undefined) updateData.title = request.title;
      if (request.description !== undefined) updateData.description = request.description;
      if (request.content !== undefined) updateData.content = request.content;
      if (request.metadata !== undefined) updateData.metadata = request.metadata;
      if (request.status !== undefined) updateData.status = request.status;
      if (request.visibility !== undefined) updateData.visibility = request.visibility;

      const { data: entity, error } = await this.supabase
        .from('entities')
        .update(updateData)
        .eq('id', request.id)
        .select()
        .single();

      if (error) {
        return { error: error.message };
      }

      return { data: entity };
    } catch (error) {
      console.error('Update entity exception:', error);
      return { error: 'Failed to update entity' };
    }
  }

  /**
   * Delete entity (soft delete)
   */
  async deleteEntity(id: string): Promise<DeleteEntityResult> {
    try {
      const { error } = await this.supabase
        .from('entities')
        .update({
          status: 'deleted',
          deleted_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) {
        return { error: error.message };
      }

      return { data: { success: true } };
    } catch (error) {
      console.error('Delete entity exception:', error);
      return { error: 'Failed to delete entity' };
    }
  }

  // ==================== RELATIONSHIP OPERATIONS ====================

  /**
   * Create a relationship between entities
   */
  async createRelationship(request: CreateRelationshipRequest): Promise<ActionResult<Relationship>> {
    try {
      const { data: user } = await this.supabase.auth.getUser();
      if (!user.user) {
        return { error: 'User not authenticated' };
      }

      const { data: relationship, error } = await this.supabase
        .from('relationships')
        .insert({
          relationship_type: request.relationship_type,
          from_entity_id: request.from_entity_id,
          to_entity_id: request.to_entity_id,
          properties: request.properties || {},
          weight: request.weight || 1.0,
          is_bidirectional: request.is_bidirectional || false,
          status: 'active',
          created_by: user.user.id
        })
        .select()
        .single();

      if (error) {
        return { error: error.message };
      }

      return { data: relationship };
    } catch (error) {
      console.error('Create relationship exception:', error);
      return { error: 'Failed to create relationship' };
    }
  }

  /**
   * Update relationship
   */
  async updateRelationship(request: UpdateRelationshipRequest): Promise<ActionResult<Relationship>> {
    try {
      const updateData: any = {
        updated_at: new Date().toISOString()
      };

      if (request.properties !== undefined) updateData.properties = request.properties;
      if (request.weight !== undefined) updateData.weight = request.weight;
      if (request.status !== undefined) updateData.status = request.status;
      if (request.expires_at !== undefined) updateData.expires_at = request.expires_at;

      const { data: relationship, error } = await this.supabase
        .from('relationships')
        .update(updateData)
        .eq('id', request.id)
        .select()
        .single();

      if (error) {
        return { error: error.message };
      }

      return { data: relationship };
    } catch (error) {
      console.error('Update relationship exception:', error);
      return { error: 'Failed to update relationship' };
    }
  }

  /**
   * Delete relationship
   */
  async deleteRelationship(id: string): Promise<ActionResult<{ success: true }>> {
    try {
      const { error } = await this.supabase
        .from('relationships')
        .delete()
        .eq('id', id);

      if (error) {
        return { error: error.message };
      }

      return { data: { success: true } };
    } catch (error) {
      console.error('Delete relationship exception:', error);
      return { error: 'Failed to delete relationship' };
    }
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Get breadcrumb path to root entity
   */
  private async getBreadcrumb(entityId: string): Promise<Entity[]> {
    try {
      const { data } = await this.supabase.rpc('get_entity_breadcrumb', {
        entity_id: entityId
      });

      return data || [];
    } catch (error) {
      console.error('Get breadcrumb exception:', error);
      return [];
    }
  }

  /**
   * Get entity children
   */
  async getEntityChildren(entityId: string): Promise<ActionResult<Entity[]>> {
    try {
      const { data: relationships, error } = await this.supabase
        .from('relationships')
        .select(`
          to_entity:entities!relationships_to_entity_id_fkey(*)
        `)
        .eq('from_entity_id', entityId)
        .eq('relationship_type', 'contains')
        .eq('status', 'active');

      if (error) {
        return { error: error.message };
      }

      const children = relationships?.map(r => r.to_entity).filter(Boolean) || [];
      return { data: children };
    } catch (error) {
      console.error('Get entity children exception:', error);
      return { error: 'Failed to get entity children' };
    }
  }

  /**
   * Search entities with full-text search
   */
  async searchEntities(query: string, options: {
    entity_types?: string[];
    limit?: number;
  } = {}): Promise<ActionResult<Entity[]>> {
    try {
      let searchQuery = this.supabase
        .from('entities')
        .select('*')
        .textSearch('content_vector', query)
        .eq('status', 'active')
        .limit(options.limit || 20);

      if (options.entity_types?.length) {
        searchQuery = searchQuery.in('entity_type', options.entity_types);
      }

      const { data: entities, error } = await searchQuery;

      if (error) {
        return { error: error.message };
      }

      return { data: entities || [] };
    } catch (error) {
      console.error('Search entities exception:', error);
      return { error: 'Failed to search entities' };
    }
  }
}

export const entityService = new EntityService();