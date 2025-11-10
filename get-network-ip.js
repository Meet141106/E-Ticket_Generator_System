import os from 'os';

const getNetworkIP = () => {
  const interfaces = os.networkInterfaces();
  
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  
  return 'localhost';
};

const networkIP = getNetworkIP();

console.log('\n🌐 Network Information for Mobile Testing\n');
console.log('═══════════════════════════════════════════════════════════');
console.log(`\n📱 Access your app on mobile using:\n`);
console.log(`   Frontend: http://${networkIP}:3000`);
console.log(`   Backend:  http://${networkIP}:5000/api`);
console.log('\n═══════════════════════════════════════════════════════════');
console.log('\n📋 Steps to test on mobile:\n');
console.log('   1. Make sure your mobile is on the same WiFi network');
console.log('   2. Start both backend and frontend servers');
console.log('   3. Open the frontend URL above in your mobile browser');
console.log('   4. The app will automatically use the correct API URL');
console.log('\n═══════════════════════════════════════════════════════════\n');
