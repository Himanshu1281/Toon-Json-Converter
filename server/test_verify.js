const axios = require('axios');

async function testVerify() {
  try {
    // Try to hit the verify endpoint with a dummy ID
    // We expect 404 from the controller if payment not found, 
    // OR 404 from Express if route doesn't exist (if server not updated).
    // To distinguish, we can check the message.
    // Controller returns { message: 'Payment not found' }
    // Express default 404 is usually different (Cannot POST /...)
    
    const response = await axios.post('http://localhost:5000/api/payment/verify', {
      txnid: 'DUMMY_ID'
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

testVerify();
