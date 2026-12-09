/**
 * Cleanup script to remove templates with invalid createdBy field
 * Run with: node -r dotenv/config cleanup-invalid-templates.js
 */
const mongoose = require('mongoose');

async function cleanupTemplates() {
  try {
    // Use production MongoDB URI
    const uri = 'mongodb+srv://saurabhsoni119_db_user:Admin123@cluster0.jn9qfmt.mongodb.net/notes-app?retryWrites=true&w=majority';
    await mongoose.connect(uri);
    console.log('✅ Connected to MongoDB');

    // Get templates collection
    const db = mongoose.connection.db;
    const templatesCollection = db.collection('templates');

    // Find templates where createdBy is not an ObjectId
    const templates = await templatesCollection.find({}).toArray();
    console.log(`📋 Found ${templates.length} total templates`);

    const invalidTemplates = templates.filter(t => typeof t.createdBy === 'string');
    console.log(`❌ Found ${invalidTemplates.length} invalid templates (createdBy is string)`);

    if (invalidTemplates.length > 0) {
      // Delete invalid templates
      const invalidIds = invalidTemplates.map(t => t._id);
      const result = await templatesCollection.deleteMany({ _id: { $in: invalidIds } });
      console.log(`🗑️  Deleted ${result.deletedCount} invalid templates`);

      invalidTemplates.forEach(t => {
        console.log(`   - ${t.name} (createdBy: ${t.createdBy})`);
      });
    }

    await mongoose.disconnect();
    console.log('✅ Cleanup complete');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

cleanupTemplates();
