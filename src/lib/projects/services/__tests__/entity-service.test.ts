/**
 * Tests for EntityService
 * Tests core CRUD operations without database dependency
 */

import { EntityService } from '../entity-service';
import { CreateEntityRequest, EntityType, EntityStatus, VisibilityType } from '../../types';

// Mock Supabase client
const mockSupabase = {
  auth: {
    getUser: jest.fn().mockResolvedValue({
      data: { user: { id: 'test-user-id' } },
      error: null
    })
  },
  from: jest.fn().mockReturnThis(),
  insert: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  single: jest.fn().mockReturnThis(),
  eq: jest.fn().mockReturnThis(),
  or: jest.fn().mockReturnThis(),
  ilike: jest.fn().mockReturnThis(),
  order: jest.fn().mockReturnThis()
};

describe('EntityService', () => {
  let entityService: EntityService;
  
  beforeEach(() => {
    jest.clearAllMocks();
    entityService = new EntityService(mockSupabase as any);
  });

  describe('createEntity', () => {
    it('should create entity with valid request', async () => {
      const mockEntity = {
        id: 'test-entity-id',
        entity_type: 'project' as EntityType,
        title: 'Test Project',
        metadata: {},
        status: 'active' as EntityStatus,
        visibility: 'private' as VisibilityType,
        user_id: 'test-user-id',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      mockSupabase.insert.mockReturnValue({
        select: () => ({
          single: () => Promise.resolve({
            data: mockEntity,
            error: null
          })
        })
      });

      const request: CreateEntityRequest = {
        entity_type: 'project',
        title: 'Test Project',
        metadata: {}
      };

      const result = await entityService.createEntity(request);

      expect(result.success).toBe(true);
      expect(result.data?.entity).toEqual(mockEntity);
      expect(mockSupabase.from).toHaveBeenCalledWith('entities');
    });

    it('should handle creation errors', async () => {
      mockSupabase.insert.mockReturnValue({
        select: () => ({
          single: () => Promise.resolve({
            data: null,
            error: { message: 'Database error' }
          })
        })
      });

      const request: CreateEntityRequest = {
        entity_type: 'project',
        title: 'Test Project',
        metadata: {}
      };

      const result = await entityService.createEntity(request);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Database error');
    });
  });

  describe('searchEntities', () => {
    it('should search entities by query', async () => {
      const mockEntities = [
        {
          id: 'entity-1',
          entity_type: 'project' as EntityType,
          title: 'Project One',
          metadata: {},
          status: 'active' as EntityStatus,
          visibility: 'private' as VisibilityType
        }
      ];

      mockSupabase.select.mockResolvedValue({
        data: mockEntities,
        error: null
      });

      const result = await entityService.searchEntities({
        query: 'Project',
        entityTypes: ['project']
      });

      expect(result.success).toBe(true);
      expect(result.data?.entities).toEqual(mockEntities);
    });
  });

  describe('input validation', () => {
    it('should validate required fields', async () => {
      const invalidRequest = {
        entity_type: 'invalid' as EntityType,
        title: '',
        metadata: {}
      };

      const result = await entityService.createEntity(invalidRequest);

      expect(result.success).toBe(false);
      expect(result.error).toContain('validation');
    });
  });
});