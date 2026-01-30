const axios = require('axios');

async function testCheckIn() {
    try {
        console.log('Logging in...');
        const loginRes = await axios.post('http://localhost:3000/api/v1/auth/login', {
            email: 'naresh@example.com',
            password: 'password123'
        });

        const token = loginRes.data.token;
        console.log('Login successful. Token obtained.');
        console.log('User Role:', loginRes.data.user.role);

        console.log('Attempting Clock-In...');
        try {
            const clockInRes = await axios.post('http://localhost:3000/api/v1/attendance/clock-in', {
                latitude: 12.9716,
                longitude: 77.5946,
                address: "Debug Script Location"
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Clock-In Successful:', clockInRes.data);
        } catch (clockInError) {
            console.error('Clock-In Failed:', clockInError.response?.data || clockInError.message);
        }

    } catch (error) {
        console.error('Login Failed:', error.response?.data || error.message);
    }
}

testCheckIn();
