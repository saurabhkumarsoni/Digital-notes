const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('./dist/models/userModel').default;
const Note = require('./dist/models/noteModel').default;
const Folder = require('./dist/models/folderModel').default;
const Tag = require('./dist/models/tagModel').default;
const Template = require('./dist/models/templateModel').default;

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/notes-app';

// Sample data
const sampleUsers = [
  {
    email: 'admin@notes.com',
    password: 'admin123',
    firstName: 'Admin',
    lastName: 'User',
    userId: 'admin_user',
    role: 'admin'
  },
  {
    email: 'john@example.com',
    password: 'john123',
    firstName: 'John',
    lastName: 'Doe',
    userId: 'john_doe',
    role: 'user'
  },
  {
    email: 'jane@example.com',
    password: 'jane123',
    firstName: 'Jane',
    lastName: 'Smith',
    userId: 'jane_smith',
    role: 'user'
  }
];

const sampleFolders = [
  { name: '📚 Work', color: '#3b82f6' },
  { name: '🏠 Personal', color: '#10b981' },
  { name: '💡 Ideas', color: '#f59e0b' },
  { name: '🎯 Projects', color: '#8b5cf6' },
  { name: '📝 Meeting Notes', color: '#ec4899' }
];

const sampleTags = [
  { name: 'urgent', color: '#ef4444' },
  { name: 'important', color: '#f59e0b' },
  { name: 'later', color: '#6b7280' },
  { name: 'review', color: '#3b82f6' },
  { name: 'completed', color: '#10b981' },
  { name: 'draft', color: '#8b5cf6' },
  { name: 'archived', color: '#6b7280' }
];

const sampleNotes = [
  {
    name: '🚀 Q1 Product Launch Plan',
    content: `# Q1 Product Launch Strategy

## Timeline
- **Week 1-2**: Final feature development
- **Week 3**: Internal testing and QA
- **Week 4**: Beta release to select users
- **Week 5**: Marketing campaign preparation
- **Week 6**: Public launch

## Key Deliverables
1. Product demo video
2. Landing page redesign
3. Email campaign templates
4. Social media content calendar

## Team Assignments
- **Dev Team**: Feature completion by Feb 15
- **Marketing**: Campaign materials by Feb 20
- **Sales**: Customer outreach starting Mar 1

## Success Metrics
- 1000+ beta signups
- 90% positive feedback score
- Zero critical bugs at launch`,
    category: 'Work',
    priority: 'High',
    color: '#d8e8ff',
    isPinned: true,
    tags: ['urgent', 'important']
  },
  {
    name: '📊 Weekly Team Meeting Notes',
    content: `# Team Sync - Week of Jan 15

## Attendees
- John (PM)
- Sarah (Dev Lead)
- Mike (Designer)
- Lisa (Marketing)

## Discussion Points

### Project Status
- Backend API: 85% complete
- Frontend: 70% complete
- Design system: 95% complete

### Blockers
1. Waiting for client feedback on mockups
2. Need additional server resources
3. Marketing copy pending legal review

### Action Items
- [ ] John: Follow up with client by EOD
- [ ] Sarah: Request server upgrade
- [ ] Lisa: Schedule meeting with legal team

### Next Steps
Review progress on Friday, finalize sprint goals for next week.`,
    category: 'Work',
    priority: 'Medium',
    color: '#d3f1df',
    tags: ['review']
  },
  {
    name: '💡 App Feature Ideas',
    content: `# Feature Brainstorm

## High Priority
1. **Dark Mode** - User requested feature
2. **Collaboration Tools** - Real-time editing
3. **Advanced Search** - Full-text search with filters

## Nice to Have
- Voice notes
- Mobile app
- Integration with Slack/Teams
- Custom themes
- Export to PDF/Word
- Keyboard shortcuts

## User Feedback
"Would love to see markdown support!" - @user123
"Offline mode is essential for my workflow" - @user456

## Technical Considerations
- May need to upgrade database
- Consider microservices architecture
- Implement caching strategy`,
    category: 'Ideas',
    priority: 'Low',
    color: '#fff1a8',
    isPinned: true,
    tags: ['draft', 'ideas']
  },
  {
    name: '🎯 2024 Personal Goals',
    content: `# My 2024 Goals

## Career
- [ ] Complete AWS certification
- [ ] Learn TypeScript & Next.js
- [ ] Contribute to 3 open-source projects
- [ ] Speak at a tech conference

## Health & Fitness
- [ ] Run a half-marathon
- [ ] Gym 4x per week
- [ ] Cook healthy meals (meal prep Sundays)
- [ ] 8 hours of sleep consistently

## Personal Development
- [ ] Read 24 books (2 per month)
- [ ] Learn Spanish (Duolingo daily)
- [ ] Start a side project
- [ ] Network: Attend 2 meetups per month

## Financial
- [ ] Save 30% of income
- [ ] Max out retirement contributions
- [ ] Build emergency fund (6 months)
- [ ] Research investment opportunities`,
    category: 'Personal',
    priority: 'Medium',
    color: '#e7dcfb',
    isPinned: true,
    tags: ['important']
  },
  {
    name: '🛒 Grocery List',
    content: `# Weekly Grocery List

## Produce
- [ ] Bananas
- [ ] Apples (Honeycrisp)
- [ ] Spinach
- [ ] Cherry tomatoes
- [ ] Avocados
- [ ] Sweet potatoes

## Protein
- [ ] Chicken breast (2 lbs)
- [ ] Ground turkey
- [ ] Salmon fillets
- [ ] Greek yogurt
- [ ] Eggs (dozen)

## Pantry
- [ ] Quinoa
- [ ] Brown rice
- [ ] Olive oil
- [ ] Almond butter
- [ ] Oats
- [ ] Honey

## Snacks
- [ ] Mixed nuts
- [ ] Hummus
- [ ] String cheese
- [ ] Dark chocolate

**Budget: $150**`,
    category: 'Personal',
    priority: 'Low',
    color: '#d3f1df',
    tags: ['later']
  },
  {
    name: '📚 Book Reading List',
    content: `# 2024 Reading List

## Currently Reading
- **Atomic Habits** by James Clear (Page 142/320)
- **The DevOps Handbook** (Technical)

## Up Next
1. Deep Work - Cal Newport
2. Designing Data-Intensive Applications
3. The Pragmatic Programmer
4. Clean Architecture - Robert Martin

## Completed ✅
- [x] Range - David Epstein ⭐⭐⭐⭐⭐
- [x] Thinking, Fast and Slow - Daniel Kahneman ⭐⭐⭐⭐
- [x] The Phoenix Project ⭐⭐⭐⭐⭐

## Wish List
- System Design Interview Vol. 1 & 2
- Staff Engineer: Leadership beyond the management track
- Building Microservices

## Reading Goals
- 📖 30 minutes daily reading
- 📝 Write brief review for each book
- 🎯 2 technical, 1 non-fiction per month`,
    category: 'Personal',
    priority: 'Low',
    color: '#f8d9e8',
    tags: ['later']
  },
  {
    name: '🔧 Bug Fixes & Technical Debt',
    content: `# Technical Debt Backlog

## Critical Bugs 🔴
1. **Memory leak in WebSocket connections**
   - Affects: Real-time collaboration
   - Priority: HIGH
   - Assigned: Backend team

2. **Race condition in note saving**
   - Users report lost changes
   - Need transaction handling

## High Priority Issues 🟡
- Slow search performance (needs indexing)
- Mobile UI broken on iPhone SE
- File upload fails for files >10MB
- Session timeout too aggressive

## Technical Debt
- [ ] Migrate from REST to GraphQL (Phase 1)
- [ ] Add comprehensive error logging
- [ ] Set up monitoring & alerting
- [ ] Improve test coverage (currently 45%)
- [ ] Refactor authentication middleware
- [ ] Update dependencies (12 outdated packages)

## Performance Improvements
- Implement Redis caching
- Optimize database queries
- Add CDN for static assets
- Lazy load components`,
    category: 'Work',
    priority: 'High',
    color: '#ffe0c2',
    isPinned: true,
    tags: ['urgent', 'important']
  },
  {
    name: '✈️ Vacation Planning - Japan 2024',
    content: `# Japan Trip - October 2024

## Dates
October 15-30 (15 days)

## Cities
1. **Tokyo** (5 days)
   - Shibuya & Shinjuku
   - Akihabara (electronics district)
   - TeamLab Borderless Museum
   - Tsukiji Fish Market

2. **Kyoto** (4 days)
   - Fushimi Inari Shrine
   - Arashiyama Bamboo Grove
   - Traditional tea ceremony
   - Golden Pavilion

3. **Osaka** (3 days)
   - Dotonbori food street
   - Osaka Castle
   - Universal Studios Japan

4. **Hiroshima** (2 days)
   - Peace Memorial Park
   - Miyajima Island

5. **Hakone** (1 day)
   - Hot springs
   - Mt. Fuji views

## Budget Estimate
- Flights: $1,200
- Accommodation: $1,500
- JR Pass (14 days): $400
- Food & Activities: $2,000
- **Total: ~$5,100**

## To Do
- [ ] Book flights (by March)
- [ ] Reserve hotels
- [ ] Purchase JR Pass
- [ ] Get pocket WiFi
- [ ] Download offline maps`,
    category: 'Personal',
    priority: 'Low',
    color: '#d8e8ff',
    tags: ['later']
  }
];

const sampleTemplates = [
  {
    name: 'Meeting Notes Template',
    description: 'Standard template for team meetings',
    content: `# Meeting Notes - [Date]

## Attendees
-
-
-

## Agenda
1.
2.
3.

## Discussion Points

### Topic 1


### Topic 2


## Action Items
- [ ] Task 1 - Owner:
- [ ] Task 2 - Owner:
- [ ] Task 3 - Owner:

## Next Meeting
Date:
Time:
Location:`,
    category: 'Meeting Notes',
    tags: ['template', 'meetings']
  },
  {
    name: 'Project Brief Template',
    description: 'Template for new project documentation',
    content: `# Project Brief: [Project Name]

## Overview
Brief description of the project

## Objectives
1.
2.
3.

## Scope
### In Scope
-
-

### Out of Scope
-
-

## Timeline
- **Start Date**:
- **End Date**:
- **Milestones**:

## Team
- **Project Manager**:
- **Tech Lead**:
- **Developers**:
- **Designer**:

## Success Criteria
1.
2.
3.

## Risks & Mitigation
| Risk | Impact | Mitigation |
|------|--------|------------|
|      |        |            |

## Resources
- Budget:
- Tools:
- Dependencies: `,
    category: 'Project Plan',
    tags: ['template', 'projects']
  },
  {
    name: 'Daily Journal Template',
    description: 'Simple daily reflection template',
    content: `# Daily Journal - [Date]

## 🌅 Morning
**Today's Focus:**

**Top 3 Priorities:**
1.
2.
3.

**Grateful For:**
-
-
-

## 🌆 Evening
**Accomplishments:**
-
-
-

**Challenges:**


**Learnings:**


**Tomorrow's Prep:**


**Mood:** ☐ Great ☐ Good ☐ Okay ☐ Rough`,
    category: 'Daily Journal',
    tags: ['template', 'journal']
  }
];

async function clearDatabase() {
  console.log('🗑️  Clearing existing data...');
  await User.deleteMany({});
  await Note.deleteMany({});
  await Folder.deleteMany({});
  await Tag.deleteMany({});
  await Template.deleteMany({});
  console.log('✅ Database cleared');
}

async function seedUsers() {
  console.log('👥 Creating users...');
  const users = [];

  for (const userData of sampleUsers) {
    // Don't hash password manually - let the User model's pre-save hook do it
    const user = await User.create({
      ...userData
      // password will be auto-hashed by the model's pre-save hook
    });
    users.push(user);
    console.log(`   ✓ Created user: ${user.email} (${user.role})`);
  }

  return users;
}

async function seedFolders(userId) {
  console.log('📁 Creating folders...');
  const folders = [];

  for (const folderData of sampleFolders) {
    const folder = await Folder.create({
      ...folderData,
      userId
    });
    folders.push(folder);
    console.log(`   ✓ Created folder: ${folder.name}`);
  }

  return folders;
}

async function seedTags(userId) {
  console.log('🏷️  Creating tags...');
  const tags = [];

  for (const tagData of sampleTags) {
    const tag = await Tag.create({
      ...tagData,
      userId
    });
    tags.push(tag);
    console.log(`   ✓ Created tag: ${tag.name}`);
  }

  return tags;
}

async function seedNotes(userId, folders, tags) {
  console.log('📝 Creating notes...');

  // Drop the publicId index temporarily to avoid null conflicts during seed
  try {
    await Note.collection.dropIndex('publicId_1');
    console.log('   ⚠ Dropped publicId index (will be recreated by model)');
  } catch (e) {
    // Index might not exist, that's okay
  }

  for (let i = 0; i < sampleNotes.length; i++) {
    const noteData = sampleNotes[i];

    // Assign folder (some notes without folder)
    const folderId = i < 5 ? folders[i % folders.length]._id : null;

    // Find tag objects by name
    const noteTags = noteData.tags
      ? tags.filter(t => noteData.tags.includes(t.name)).map(t => t._id)
      : [];

    // Remove tags array from noteData since we're passing it separately
    const { tags: _, ...cleanNoteData } = noteData;

    const note = await Note.create({
      ...cleanNoteData,
      userId,
      folderId,
      tags: noteTags,
      // Don't set publicId at all - let schema default handle it
      createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Random date in last 30 days
      updatedAt: new Date()
    });

    console.log(`   ✓ Created note: ${note.name}`);
  }
}

async function seedTemplates(userId, tags) {
  console.log('📋 Creating templates...');

  for (const templateData of sampleTemplates) {
    const templateTags = templateData.tags
      ? tags.filter(t => templateData.tags.includes(t.name)).map(t => t._id)
      : [];

    // Remove tags array from templateData since we're passing it separately
    const { tags: _, ...cleanTemplateData } = templateData;

    const template = await Template.create({
      ...cleanTemplateData,
      createdBy: userId,
      tags: templateTags
    });

    console.log(`   ✓ Created template: ${template.name}`);
  }
}

async function seed() {
  try {
    console.log('🌱 Starting database seed...\n');
    console.log(`📡 Connecting to: ${MONGO_URI.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@')}`);

    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Clear existing data
    await clearDatabase();
    console.log('');

    // Seed data
    const users = await seedUsers();
    console.log('');

    // Use the second user (john@example.com) as the main user for seeding
    const mainUser = users[1];

    const folders = await seedFolders(mainUser._id);
    console.log('');

    const tags = await seedTags(mainUser._id);
    console.log('');

    await seedNotes(mainUser._id, folders, tags);
    console.log('');

    await seedTemplates(mainUser._id, tags);
    console.log('');

    console.log('🎉 Database seeded successfully!\n');
    console.log('📧 Test Users:');
    console.log('   Admin: admin@notes.com / admin123');
    console.log('   User1: john@example.com / john123');
    console.log('   User2: jane@example.com / jane123');
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run seed
seed();
