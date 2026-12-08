# Phase 2: Advanced Collaboration & Security - Implementation Plan

## Overview
This phase adds real-time collaboration, note sharing, full-text search, templates, export functionality, and encryption to transform the Notes API into a fully-featured collaborative platform.

## Features to Implement

### 1. Real-time Collaboration
- [ ] WebSocket server setup (Socket.IO)
- [ ] Real-time note editing with operational transformation
- [ ] User presence indicators (who's viewing/editing)
- [ ] Live cursor positions and selections
- [ ] Conflict resolution strategy
- [ ] Session management
- [ ] Reconnection handling
- [ ] Edit history broadcast

### 2. Note Sharing and Permissions
- [ ] Create SharedNote model
- [ ] Permission system (view, edit, comment, admin)
- [ ] Share note with users (by email/username)
- [ ] Public link generation (with optional password)
- [ ] Permission inheritance for folders
- [ ] Share revocation
- [ ] Activity log (who accessed/edited)
- [ ] Notification system for shares

### 3. Full-Text Search (Elasticsearch)
- [ ] Elasticsearch setup and integration
- [ ] Index notes on create/update
- [ ] Advanced search query builder
- [ ] Search filters (tags, folders, date ranges, users)
- [ ] Search result highlighting
- [ ] Relevance ranking
- [ ] Search suggestions/autocomplete
- [ ] Fallback to MongoDB text search

### 4. Note Templates
- [ ] Create Template model
- [ ] Pre-built templates (meeting notes, to-do, project plan)
- [ ] Custom template creation from notes
- [ ] Template categories/tags
- [ ] Template variables/placeholders
- [ ] Template preview
- [ ] Public template marketplace (optional)
- [ ] Template usage tracking

### 5. Export Functionality
- [ ] PDF export (with formatting)
- [ ] Word/DOCX export
- [ ] HTML export
- [ ] Markdown export
- [ ] Batch export (multiple notes)
- [ ] Export with attachments (ZIP)
- [ ] Custom export templates
- [ ] Background job processing for large exports

### 6. Note Encryption
- [ ] End-to-end encryption for sensitive notes
- [ ] Encryption key management
- [ ] Password-protected notes
- [ ] Encrypted note indicator
- [ ] Secure key derivation (PBKDF2/Argon2)
- [ ] Encrypted search metadata
- [ ] Master password setup
- [ ] Recovery mechanism

---

## Database Schema Changes

### Note Model Extensions
```typescript
interface INote {
  // Phase 1 fields...
  
  // NEW: Sharing
  isPublic: boolean;
  publicId: string | null;  // UUID for public access
  publicPassword: string | null;  // Hashed password for public links
  sharedWith: mongoose.Types.ObjectId[];  // References to SharedNote
  
  // NEW: Encryption
  isEncrypted: boolean;
  encryptionMetadata: {
    algorithm: string;
    iv: string;
    salt: string;
  } | null;
  
  // NEW: Collaboration
  activeEditors: string[];  // Socket IDs of active editors
  lastEditedBy: mongoose.Types.ObjectId;
  
  // NEW: Search
  searchVector: string;  // For MongoDB fallback
}
```

### New Models

#### SharedNote Model
```typescript
interface ISharedNote {
  noteId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  sharedWithUserId: mongoose.Types.ObjectId;
  permission: 'view' | 'edit' | 'comment' | 'admin';
  sharedAt: Date;
  sharedBy: mongoose.Types.ObjectId;
  expiresAt: Date | null;
  revokedAt: Date | null;
}
```

#### Template Model
```typescript
interface ITemplate {
  name: string;
  description: string;
  content: string;
  contentType: 'plain' | 'markdown' | 'html';
  category: string;
  tags: string[];
  variables: {
    name: string;
    placeholder: string;
    defaultValue: string;
  }[];
  isPublic: boolean;
  createdBy: mongoose.Types.ObjectId;
  usageCount: number;
  thumbnail: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

#### CollaborationSession Model
```typescript
interface ICollaborationSession {
  noteId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  socketId: string;
  cursorPosition: number | null;
  selection: { start: number; end: number } | null;
  joinedAt: Date;
  lastActivityAt: Date;
}
```

#### ExportJob Model
```typescript
interface IExportJob {
  userId: mongoose.Types.ObjectId;
  noteIds: mongoose.Types.ObjectId[];
  format: 'pdf' | 'docx' | 'html' | 'markdown' | 'zip';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  downloadUrl: string | null;
  error: string | null;
  createdAt: Date;
  completedAt: Date | null;
  expiresAt: Date;
}
```

#### ActivityLog Model
```typescript
interface IActivityLog {
  noteId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  action: 'viewed' | 'edited' | 'shared' | 'exported' | 'deleted';
  metadata: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}
```

---

## API Endpoints to Add

### Real-time Collaboration (WebSocket)
- `socket.on('join-note')` - Join note editing session
- `socket.on('leave-note')` - Leave editing session
- `socket.on('edit')` - Broadcast edit operation
- `socket.on('cursor-move')` - Broadcast cursor position
- `socket.on('selection-change')` - Broadcast selection
- `socket.emit('user-joined')` - Notify users of new editor
- `socket.emit('user-left')` - Notify users of editor leaving
- `socket.emit('edit-applied')` - Broadcast applied edit

### Sharing & Permissions
- `POST /api/notes/:id/share` - Share note with user
- `GET /api/notes/:id/shares` - List note shares
- `PUT /api/shares/:id` - Update share permissions
- `DELETE /api/shares/:id` - Revoke share
- `POST /api/notes/:id/public-link` - Generate public link
- `DELETE /api/notes/:id/public-link` - Remove public access
- `GET /api/public/:publicId` - Access public note
- `GET /api/notes/shared-with-me` - List notes shared with user
- `GET /api/notes/:id/activity` - Get activity log

### Search
- `GET /api/search` - Full-text search notes
- `POST /api/search/reindex` - Reindex notes (admin)
- `GET /api/search/suggestions` - Search autocomplete

### Templates
- `POST /api/templates` - Create template
- `GET /api/templates` - List templates (with filters)
- `GET /api/templates/:id` - Get template details
- `PUT /api/templates/:id` - Update template
- `DELETE /api/templates/:id` - Delete template
- `POST /api/notes/from-template/:templateId` - Create note from template
- `POST /api/notes/:id/save-as-template` - Save note as template

### Export
- `POST /api/notes/:id/export` - Export single note
- `POST /api/notes/export/batch` - Batch export notes
- `GET /api/exports/:jobId` - Check export status
- `GET /api/exports/:jobId/download` - Download exported file

### Encryption
- `POST /api/notes/:id/encrypt` - Encrypt note
- `POST /api/notes/:id/decrypt` - Decrypt note (requires password)
- `PUT /api/notes/:id/change-password` - Change note password
- `POST /api/user/master-password` - Set master password
- `POST /api/user/master-password/verify` - Verify master password

---

## Implementation Steps

### Step 1: Note Sharing & Permissions (Foundation)
1. Create SharedNote and ActivityLog models
2. Add sharing fields to Note model
3. Create sharing service (share, revoke, check permissions)
4. Create sharing routes and controllers
5. Add permission middleware for protected routes
6. Implement public link generation with optional password
7. Add activity logging for sensitive actions
8. Add email notifications for shares
9. Add tests for sharing functionality

**Priority:** High | **Estimated Time:** 12-16 hours

### Step 2: Real-time Collaboration
1. Install and configure Socket.IO
2. Create WebSocket server integration
3. Create CollaborationSession model
4. Implement join/leave room logic
5. Add operational transformation for concurrent edits
6. Broadcast cursor positions and selections
7. Add user presence indicators
8. Implement conflict resolution
9. Add reconnection handling
10. Test with multiple concurrent users

**Priority:** High | **Estimated Time:** 20-24 hours

### Step 3: Full-Text Search with Elasticsearch
1. Install Elasticsearch and client library
2. Configure Elasticsearch connection
3. Create note index schema
4. Add indexing on note create/update/delete
5. Build search query service
6. Create search routes with filters
7. Add search result highlighting
8. Implement search suggestions
9. Add MongoDB text search fallback
10. Add bulk reindexing endpoint
11. Add tests for search functionality

**Priority:** Medium | **Estimated Time:** 16-20 hours

### Step 4: Note Templates
1. Create Template model and schema
2. Create template service (CRUD operations)
3. Add pre-built templates (seed data)
4. Create template routes and controllers
5. Implement template variable substitution
6. Add template preview endpoint
7. Add "save as template" functionality
8. Add template usage tracking
9. Add tests for templates

**Priority:** Medium | **Estimated Time:** 10-12 hours

### Step 5: Export Functionality
1. Create ExportJob model
2. Install PDF generation library (puppeteer, pdfkit)
3. Install DOCX generation library (docx, officegen)
4. Create export service with format handlers
5. Implement background job processing (Bull/BullMQ)
6. Add export templates (styling)
7. Create export routes and controllers
8. Implement batch export with ZIP
9. Add automatic cleanup of old exports
10. Add tests for export functionality

**Priority:** Medium | **Estimated Time:** 16-20 hours

### Step 6: Note Encryption
1. Add encryption fields to Note model
2. Install encryption library (crypto built-in, tweetnacl)
3. Create encryption service (encrypt/decrypt)
4. Implement key derivation (Argon2)
5. Add password protection for notes
6. Create encryption routes and controllers
7. Add master password functionality
8. Implement encrypted note indicators
9. Add recovery mechanism
10. Add tests for encryption

**Priority:** High (Security) | **Estimated Time:** 14-18 hours

---

## Technical Decisions

### Real-time Architecture
- **WebSocket Library:** Socket.IO (fallback support, room management)
- **Operational Transformation:** Use OT.js or custom implementation
- **Conflict Resolution:** Last-write-wins with merge strategies
- **Scaling:** Redis adapter for multi-server Socket.IO

### Search Implementation
- **Primary:** Elasticsearch (powerful, scalable)
- **Fallback:** MongoDB text indexes (if Elasticsearch unavailable)
- **Indexing Strategy:** Async indexing on write operations
- **Performance:** Debounce search requests, cache results

### Export Strategy
- **Background Jobs:** Use Bull/BullMQ with Redis
- **PDF Generation:** Puppeteer (render HTML to PDF)
- **DOCX Generation:** officegen or docx library
- **Storage:** Temporary S3/local storage with TTL (24 hours)
- **Queue Processing:** Separate worker process

### Encryption Strategy
- **Algorithm:** AES-256-GCM (authenticated encryption)
- **Key Derivation:** Argon2id (memory-hard, resistant to attacks)
- **Storage:** Store encrypted content, IV, and salt
- **Master Password:** Optional, encrypts individual note passwords
- **Recovery:** Backup codes generated on master password creation

### Sharing Strategy
- **Permissions:** Hierarchical (view < comment < edit < admin)
- **Public Links:** UUID-based, optional password protection
- **Expiration:** Configurable TTL for shares
- **Notifications:** Email notifications for share events

---

## Package Dependencies

### New Production Dependencies
```json
{
  "socket.io": "^4.7.0",              // Real-time WebSocket
  "socket.io-redis": "^6.1.1",        // Redis adapter for Socket.IO
  "redis": "^4.6.0",                  // Redis client
  "@elastic/elasticsearch": "^8.11.0", // Elasticsearch client
  "bull": "^4.12.0",                  // Job queue
  "puppeteer": "^21.11.0",            // PDF generation
  "officegen": "^0.6.5",              // DOCX generation
  "archiver": "^7.0.0",               // ZIP creation
  "nodemailer": "^6.9.0",             // Email notifications
  "argon2": "^0.31.0",                // Password hashing
  "tweetnacl": "^1.0.3",              // Encryption utilities
  "nanoid": "^5.0.0",                 // UUID generation
  "ot": "^0.0.15"                     // Operational transformation
}
```

### New Dev Dependencies
```json
{
  "@types/socket.io": "^3.0.2",
  "@types/bull": "^4.10.0",
  "@types/nodemailer": "^6.4.14",
  "@types/archiver": "^6.0.2",
  "socket.io-client": "^4.7.0"        // For testing
}
```

---

## Infrastructure Requirements

### Elasticsearch
- **Setup:** Docker container or cloud service (AWS OpenSearch, Elastic Cloud)
- **Resources:** 2GB RAM minimum, 10GB disk
- **Configuration:** Index mappings, analyzers, synonyms

### Redis
- **Purpose:** Socket.IO scaling, job queue, caching
- **Setup:** Docker container or cloud service (AWS ElastiCache)
- **Resources:** 512MB RAM minimum

### Worker Process
- **Purpose:** Background job processing (exports, emails)
- **Deployment:** Separate Node.js process
- **Scaling:** Multiple workers for high load

---

## Security Considerations

### Real-time Collaboration
1. **Authentication:** Verify JWT before WebSocket connection
2. **Authorization:** Check note access permissions on join
3. **Rate Limiting:** Limit edit operations per user per second
4. **Input Validation:** Sanitize all edit operations

### Sharing & Permissions
1. **Access Control:** Verify permissions on every operation
2. **Public Links:** Rate limit access, optional CAPTCHA
3. **Activity Logging:** Log all access and modification events
4. **Data Leakage:** Prevent permission escalation attacks

### Encryption
1. **Key Security:** Never store encryption keys server-side
2. **Password Strength:** Enforce strong password requirements
3. **Brute Force Protection:** Rate limit decryption attempts
4. **Side Channels:** Constant-time comparison for passwords

### Export
1. **Injection Prevention:** Sanitize content before PDF/DOCX generation
2. **Resource Limits:** Prevent large exports from DoS
3. **Access Control:** Verify user owns notes before export
4. **Cleanup:** Auto-delete exports after 24 hours

### Search
1. **Query Injection:** Sanitize Elasticsearch queries
2. **Privacy:** Respect note permissions in search results
3. **Rate Limiting:** Prevent search abuse

---

## Testing Strategy

### Unit Tests
- Sharing service (permissions, public links)
- Encryption service (encrypt/decrypt, key derivation)
- Export formatters (PDF, DOCX, ZIP)
- Template variable substitution
- Search query builder

### Integration Tests
- WebSocket connection and collaboration
- Sharing workflows (share, edit, revoke)
- Export job processing end-to-end
- Elasticsearch indexing and search
- Template creation from notes

### Load Tests
- Concurrent WebSocket connections (50+ users)
- Search performance with large datasets
- Export queue processing under load

### Security Tests
- Permission bypass attempts
- Encryption brute force attempts
- WebSocket authentication bypass
- SQL/NoSQL injection in search
- XSS in exported documents

**Coverage Target:** Maintain 75%+

---

## Migration Strategy

### Database Migrations
1. Add new fields to Note model (backward compatible)
2. Create new collections: sharedNotes, templates, collaborationSessions, exportJobs, activityLogs
3. Run migration script to initialize default values
4. Create indexes for performance (sharedWith, isPublic, searchVector)

### Elasticsearch Migration
1. Set up Elasticsearch cluster/service
2. Create note index with mapping
3. Run bulk indexing for existing notes
4. Add indexing hooks to note operations

### Redis Migration
1. Set up Redis instance
2. Configure Socket.IO Redis adapter
3. Configure Bull queue with Redis

### Zero-Downtime Deployment
1. Deploy with feature flags (enable per feature)
2. Gradual rollout to beta users
3. Monitor performance and errors
4. Full rollout after validation

---

## Performance Optimization

### Real-time Collaboration
- Debounce edit broadcasts (100ms)
- Use binary protocol for efficiency
- Compress large payloads
- Implement connection pooling

### Search
- Cache frequently searched queries (5 minutes)
- Use Elasticsearch scroll API for large result sets
- Pre-compute search vectors for MongoDB fallback
- Index only searchable fields

### Export
- Limit concurrent export jobs (5 per user)
- Stream large exports instead of loading in memory
- Use PDF generation with minimal assets
- Compress exported files

### Database
- Add compound indexes for common queries
- Use aggregation pipelines efficiently
- Implement pagination for all list endpoints
- Use Redis caching for shared notes list

---

## Monitoring & Observability

### Metrics to Track
- WebSocket connections (active, peak)
- Collaboration sessions (concurrent, average duration)
- Search query latency (p50, p95, p99)
- Export job processing time
- Encryption/decryption operations per second
- Share creation rate
- Failed permission checks

### Alerts
- Elasticsearch cluster health
- Redis connection failures
- Export queue backlog > 100 jobs
- WebSocket connection errors > 5% rate
- Failed encryption attempts (potential attack)

### Logging
- All sharing events (create, update, revoke)
- All encryption operations
- Export job status changes
- WebSocket connection lifecycle
- Search queries (for analytics)

---

## Success Criteria

- [ ] Multiple users can edit notes simultaneously without data loss
- [ ] Notes can be shared with granular permissions
- [ ] Full-text search returns relevant results in <500ms
- [ ] Templates can be created and used to generate notes
- [ ] Notes export to PDF/DOCX with proper formatting
- [ ] Encrypted notes are secure and only accessible with password
- [ ] All new endpoints documented in Swagger
- [ ] Test coverage remains above 75%
- [ ] No breaking changes to Phase 1 API
- [ ] Real-time collaboration works with 50+ concurrent users
- [ ] Elasticsearch indexes all notes correctly
- [ ] Export jobs complete within 30 seconds for single notes

---

## Timeline Estimate

| Feature | Priority | Estimated Time |
|---------|----------|---------------|
| **Sharing & Permissions** | High | 12-16 hours |
| **Real-time Collaboration** | High | 20-24 hours |
| **Full-Text Search** | Medium | 16-20 hours |
| **Note Templates** | Medium | 10-12 hours |
| **Export Functionality** | Medium | 16-20 hours |
| **Note Encryption** | High | 14-18 hours |
| **Testing & Documentation** | High | 16-20 hours |
| **Infrastructure Setup** | - | 8-10 hours |

**Total:** ~110-140 hours (3-4 weeks for 1 developer)

---

## Implementation Order (Recommended)

### Week 1: Foundation
1. **Sharing & Permissions** (foundation for collaboration)
2. **Activity Logging** (track all actions)
3. **Email Notifications** (inform users of shares)

### Week 2: Security & Search
4. **Note Encryption** (security feature)
5. **Full-Text Search** (improves usability)

### Week 3: Collaboration
6. **Real-time Collaboration** (most complex feature)
7. **WebSocket Infrastructure** (scaling)

### Week 4: Productivity Features
8. **Note Templates** (user productivity)
9. **Export Functionality** (data portability)
10. **Final Testing & Documentation**

---

## Risk Assessment

### High Risk
- **Real-time Collaboration:** Complex operational transformation, requires thorough testing
- **Elasticsearch:** External dependency, needs fallback strategy
- **Encryption:** Security-critical, must be implemented correctly

### Medium Risk
- **Export PDF/DOCX:** Third-party libraries may have limitations
- **Redis Scaling:** Requires proper configuration for high availability
- **Background Jobs:** Queue processing must be reliable

### Low Risk
- **Templates:** Straightforward CRUD operations
- **Sharing:** Well-established patterns
- **Activity Logging:** Simple database operations

### Mitigation Strategies
- Comprehensive testing (unit, integration, load)
- Feature flags for gradual rollout
- Extensive documentation
- Monitoring and alerting
- Regular security audits
- Fallback mechanisms for external services

---

## Next Phase Preview (Phase 3)

- Mobile app (React Native or Flutter)
- AI-powered features (summarization, suggestions)
- Integration with third-party services (Google Drive, Dropbox)
- Advanced analytics and insights
- Note linking and bidirectional references
- Kanban/board view for tasks
- Calendar integration
- Voice notes and transcription
- OCR for image attachments
- Advanced workflow automation

---

## Documentation Requirements

- [ ] Update API documentation (Swagger)
- [ ] Create WebSocket API documentation
- [ ] Write encryption best practices guide
- [ ] Document sharing and permission model
- [ ] Create export format specifications
- [ ] Write operational runbook for Elasticsearch
- [ ] Document Redis configuration
- [ ] Create user guide for new features
- [ ] Write migration guide from Phase 1

---

## Deployment Checklist

- [ ] Set up Elasticsearch cluster
- [ ] Set up Redis instance
- [ ] Configure worker process
- [ ] Update environment variables
- [ ] Run database migrations
- [ ] Bulk index existing notes to Elasticsearch
- [ ] Configure email service (SMTP)
- [ ] Set up monitoring and alerts
- [ ] Update nginx/load balancer for WebSocket
- [ ] Test all features in staging
- [ ] Run security audit
- [ ] Update API documentation
- [ ] Prepare rollback plan
- [ ] Deploy with feature flags
- [ ] Monitor production metrics

---

**Status:** 📋 Ready to Plan
**Prerequisites:** Phase 1 Complete ✅
**Next Step:** Set up infrastructure (Elasticsearch, Redis)
**Recommended Start:** Implement Sharing & Permissions (foundation)
