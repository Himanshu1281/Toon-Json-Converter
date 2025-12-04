const axios = require('axios');

async function testInitiate() {
  try {
    const response = await axios.post('http://localhost:5000/api/payment/initiate', {
      amount: "100.00",
      productinfo: "Test Product",
      firstname: "Test User",
      email: "test@example.com",
      phone: "9999999999"
    }, {
        // Mock auth header if needed, or disable auth for testing
        // For now, assuming we need a valid token or we can temporarily disable auth in the route
        // But better to test with a token if we have one.
        // Since I can't easily get a token, I'll rely on the user's failure or disable auth for this test.
        // Actually, let's just try to hit it and see if we get 401, which confirms server is up.
    });
    console.log('Response:', response.data);
  } catch (error) {
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', error.response.data);
    } else {
      console.log('Error:', error.message);
    }
  }
}

testInitiate();
