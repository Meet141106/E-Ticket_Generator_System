import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const testConnection = async () => {
  try {
    console.log('\n🔍 Testing MongoDB Connection...\n');
    
    // Hide password in log
    const safeUri = process.env.MONGODB_URI.replace(/:[^:]*@/, ':****@');
    console.log('📍 Connection URI:', safeUri);
    console.log('');
    
    console.log('⏳ Connecting...');
    await mongoose.connect(process.env.MONGODB_URI);
    
    console.log('✅ MongoDB Connected Successfully!');
    console.log(`📊 Database: ${mongoose.connection.name}`);
    console.log(`🌐 Host: ${mongoose.connection.host}`);
    console.log('');
    
    // Test creating a simple document
    console.log('🧪 Testing database operations...');
    const testSchema = new mongoose.Schema({ test: String });
    const TestModel = mongoose.model('Test', testSchema);
    
    await TestModel.create({ test: 'Connection test' });
    console.log('✅ Write operation successful');
    
    const doc = await TestModel.findOne({ test: 'Connection test' });
    console.log('✅ Read operation successful');
    
    await TestModel.deleteOne({ test: 'Connection test' });
    console.log('✅ Delete operation successful');
    
    console.log('\n🎉 All tests passed! MongoDB is working correctly.\n');
    
    await mongoose.connection.close();
    console.log('🔌 Connection closed');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Connection Failed!');
    console.error('Error:', error.message);
    console.error('\n💡 Possible solutions:');
    console.error('1. Check if MongoDB Atlas credentials are correct');
    console.error('2. Verify your IP is whitelisted in MongoDB Atlas');
    console.error('3. Ensure the database user has proper permissions');
    console.error('4. Try using local MongoDB instead');
    console.error('\nSee FIX_MONGODB_AUTH.md for detailed solutions.\n');
    process.exit(1);
  }
};

testConnection();
