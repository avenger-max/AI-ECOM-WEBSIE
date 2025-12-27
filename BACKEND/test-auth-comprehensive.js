/**
 * Comprehensive Authentication Flow Testing Script
 * Tests both backend APIs and simulates frontend behavior
 */

const axios = require('axios');

const API_URL = 'http://localhost:5001/api';
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

function log(message, color = 'white') {
  console.log(colors[color] + message + colors.reset);
}

function logSection(title) {
  console.log('\n' + '='.repeat(60));
  log(title, 'cyan');
  console.log('='.repeat(60) + '\n');
}

async function test1_BackendLogin() {
  log('TEST 1: Backend Login API', 'yellow');
  
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@ecommerce.com',
      password: 'admin123'
    });

    const { data } = response;
    
    if (data.success && data.data && data.data.token && data.data.user) {
      log('✅ Backend Login API: WORKING', 'green');
      console.log('   Response Structure: Correct');
      console.log(`   Token: ${data.data.token.substring(0, 20)}...`);
      console.log(`   User: ${data.data.user.name} (${data.data.user.email})`);
      console.log(`   Role: ${data.data.user.role}`);
      return { success: true, data: data.data };
    } else {
      log('❌ Backend Login API: UNEXPECTED STRUCTURE', 'red');
      console.log(JSON.stringify(data, null, 2));
      return { success: false };
    }
  } catch (error) {
    log('❌ Backend Login API: FAILED', 'red');
    console.log(`   Error: ${error.message}`);
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Data:`, error.response.data);
    }
    return { success: false };
  }
}

async function test2_BackendRegister() {
  log('\nTEST 2: Backend Register API', 'yellow');
  
  const randomEmail = `testuser${Math.floor(Math.random() * 10000)}@test.com`;
  
  try {
    const response = await axios.post(`${API_URL}/auth/register`, {
      name: 'Test User',
      email: randomEmail,
      password: 'test123456'
    });

    const { data } = response;
    
    if (data.success && data.data && data.data.token && data.data.user) {
      log('✅ Backend Register API: WORKING', 'green');
      console.log('   Response Structure: Correct');
      console.log(`   User Created: ${data.data.user.name}`);
      console.log(`   Email: ${data.data.user.email}`);
      console.log(`   Token Generated: ${data.data.token ? 'Yes' : 'No'}`);
      return { success: true, data: data.data };
    } else {
      log('❌ Backend Register API: UNEXPECTED STRUCTURE', 'red');
      console.log(JSON.stringify(data, null, 2));
      return { success: false };
    }
  } catch (error) {
    log('❌ Backend Register API: FAILED', 'red');
    console.log(`   Error: ${error.message}`);
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Data:`, error.response.data);
    }
    return { success: false };
  }
}

async function test3_InvalidCredentials() {
  log('\nTEST 3: Invalid Credentials Handling', 'yellow');
  
  try {
    await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@ecommerce.com',
      password: 'wrongpassword'
    });
    
    log('❌ Invalid Credentials: NOT REJECTED', 'red');
    return { success: false };
  } catch (error) {
    if (error.response && error.response.data) {
      const errorMessage = error.response.data.message || error.response.data.error?.message;
      log('✅ Invalid Credentials: CORRECTLY REJECTED', 'green');
      console.log(`   Error Message: "${errorMessage}"`);
      console.log(`   HTTP Status: ${error.response.status}`);
      return { success: true };
    } else {
      log('❌ Invalid Credentials: UNEXPECTED ERROR', 'red');
      console.log(`   Error: ${error.message}`);
      return { success: false };
    }
  }
}

async function test4_FrontendLoginFlow() {
  log('\nTEST 4: Frontend Login Flow Simulation', 'yellow');
  
  try {
    // Step 1: API Call (like authService.login does)
    log('   Step 1: Making API call...', 'cyan');
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: 'john@example.com',
      password: 'user123'
    });

    // Step 2: Extract data (like authService does)
    log('   Step 2: Extracting response data...', 'cyan');
    const responseData = response.data;
    const token = responseData.data.token;
    const user = responseData.data.user;
    
    console.log(`      Token extracted: ${token ? 'YES' : 'NO'}`);
    console.log(`      User extracted: ${user ? 'YES' : 'NO'}`);

    // Step 3: Simulate localStorage storage
    log('   Step 3: Simulating localStorage storage...', 'cyan');
    const simulatedStorage = {
      token: token,
      user: JSON.stringify(user)
    };
    console.log(`      Token would be stored: ${simulatedStorage.token.substring(0, 30)}...`);
    console.log(`      User would be stored: ${user.name} (${user.email})`);

    // Step 4: Verify data integrity
    log('   Step 4: Verifying data integrity...', 'cyan');
    const storedUser = JSON.parse(simulatedStorage.user);
    console.log(`      User name: ${storedUser.name}`);
    console.log(`      User email: ${storedUser.email}`);
    console.log(`      User role: ${storedUser.role}`);
    console.log(`      Is authenticated: ${!!(simulatedStorage.token && storedUser)}`);

    log('✅ Frontend Login Flow: WORKING CORRECTLY', 'green');
    console.log('   All steps completed successfully');
    console.log('   Token and user data would be properly stored');
    console.log('   User would be authenticated after login');
    
    return { success: true };
  } catch (error) {
    log('❌ Frontend Login Flow: FAILED', 'red');
    console.log(`   Error: ${error.message}`);
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Data:`, error.response.data);
    }
    return { success: false };
  }
}

async function test5_FrontendRegisterFlow() {
  log('\nTEST 5: Frontend Register Flow Simulation', 'yellow');
  
  const randomEmail = `frontendtest${Math.floor(Math.random() * 10000)}@test.com`;
  
  try {
    // Step 1: API Call (like authService.register does)
    log('   Step 1: Making API call...', 'cyan');
    const response = await axios.post(`${API_URL}/auth/register`, {
      name: 'Frontend Test User',
      email: randomEmail,
      password: 'test123456'
    });

    // Step 2: Extract data
    log('   Step 2: Extracting response data...', 'cyan');
    const responseData = response.data;
    const token = responseData.data.token;
    const user = responseData.data.user;
    
    console.log(`      Token extracted: ${token ? 'YES' : 'NO'}`);
    console.log(`      User extracted: ${user ? 'YES' : 'NO'}`);

    // Step 3: Simulate localStorage storage
    log('   Step 3: Simulating localStorage storage...', 'cyan');
    const simulatedStorage = {
      token: token,
      user: JSON.stringify(user)
    };
    console.log(`      User created: ${user.name}`);
    console.log(`      Email: ${user.email}`);
    console.log(`      Auto-login: ${!!(token && user)}`);

    log('✅ Frontend Register Flow: WORKING CORRECTLY', 'green');
    console.log('   User would be registered and automatically logged in');
    
    return { success: true };
  } catch (error) {
    log('❌ Frontend Register Flow: FAILED', 'red');
    console.log(`   Error: ${error.message}`);
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Data:`, error.response.data);
    }
    return { success: false };
  }
}

async function test6_ErrorMessageExtraction() {
  log('\nTEST 6: Error Message Extraction', 'yellow');
  
  const testCases = [
    { email: 'nonexistent@test.com', password: 'test123' },
    { email: 'admin@ecommerce.com', password: 'wrongpass' },
    { email: 'invalid-email', password: 'test123' }
  ];

  let passedTests = 0;
  
  for (const [index, testCase] of testCases.entries()) {
    try {
      await axios.post(`${API_URL}/auth/login`, testCase);
      console.log(`   Test ${index + 1}: ❌ Should have failed but didn't`);
    } catch (error) {
      if (error.response && error.response.data) {
        const errorMessage = error.response.data.message || error.response.data.error?.message;
        if (errorMessage && errorMessage !== 'Server error') {
          console.log(`   Test ${index + 1}: ✅ Error message: "${errorMessage}"`);
          passedTests++;
        } else {
          console.log(`   Test ${index + 1}: ❌ Generic/Missing error message`);
        }
      }
    }
  }

  if (passedTests === testCases.length) {
    log('✅ Error Message Extraction: WORKING', 'green');
    console.log('   All error messages are specific and helpful');
    return { success: true };
  } else {
    log('⚠️  Error Message Extraction: PARTIAL', 'yellow');
    console.log(`   ${passedTests}/${testCases.length} tests passed`);
    return { success: false };
  }
}

async function runAllTests() {
  logSection('🧪 COMPREHENSIVE AUTHENTICATION TESTING');

  const results = {
    backendLogin: await test1_BackendLogin(),
    backendRegister: await test2_BackendRegister(),
    invalidCredentials: await test3_InvalidCredentials(),
    frontendLogin: await test4_FrontendLoginFlow(),
    frontendRegister: await test5_FrontendRegisterFlow(),
    errorMessages: await test6_ErrorMessageExtraction()
  };

  logSection('📊 TEST RESULTS SUMMARY');

  const allTests = [
    { name: 'Backend Login API', result: results.backendLogin },
    { name: 'Backend Register API', result: results.backendRegister },
    { name: 'Invalid Credentials Handling', result: results.invalidCredentials },
    { name: 'Frontend Login Flow', result: results.frontendLogin },
    { name: 'Frontend Register Flow', result: results.frontendRegister },
    { name: 'Error Message Extraction', result: results.errorMessages }
  ];

  const passedTests = allTests.filter(t => t.result.success).length;
  const totalTests = allTests.length;

  allTests.forEach(test => {
    const status = test.result.success ? '✅ PASS' : '❌ FAIL';
    const color = test.result.success ? 'green' : 'red';
    log(`${status} - ${test.name}`, color);
  });

  console.log('\n' + '='.repeat(60));
  const finalColor = passedTests === totalTests ? 'green' : (passedTests > 0 ? 'yellow' : 'red');
  log(`FINAL RESULT: ${passedTests}/${totalTests} TESTS PASSED`, finalColor);
  console.log('='.repeat(60) + '\n');

  if (passedTests === totalTests) {
    log('🎉 ALL AUTHENTICATION TESTS PASSED!', 'green');
    log('✅ Backend APIs are working correctly', 'green');
    log('✅ Frontend flow simulation successful', 'green');
    log('✅ Error handling is properly implemented', 'green');
    log('\n✨ The authentication system is ready for use!', 'cyan');
  } else {
    log('⚠️  SOME TESTS FAILED', 'yellow');
    log('Please review the failed tests above', 'yellow');
  }
}

// Run all tests
runAllTests().catch(error => {
  log('❌ CRITICAL ERROR IN TEST SUITE', 'red');
  console.error(error);
  process.exit(1);
});
