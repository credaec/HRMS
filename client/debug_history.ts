import axios from 'axios';

async function testHistory() {
    try {
        // 1. Login
        console.log("Logging in...");
        const loginRes = await axios.post('http://localhost:3000/api/v1/auth/login', {
            email: 'admin@hrms.com',
            password: 'admin123'
        });
        const token = loginRes.data.token;
        console.log("Logged in. Token retrieved.");
        const headers = { Authorization: `Bearer ${token}` };

        // 2. Clock In (Ensure today has data)
        console.log("Clocking In...");
        try {
            const clockInRes = await axios.post('http://localhost:3000/api/v1/attendance/clock-in', {
                latitude: 12.9716,
                longitude: 77.5946,
                address: "Test Scripts Loc"
            }, { headers });
            console.log("Clock In Successful:", clockInRes.data);
        } catch (e: any) {
            console.log("Clock In skipped (maybe already checked in):", e.response?.data?.message || e.message);
        }

        // 3. Fetch History
        const startDate = '2025-12-01';
        const endDate = '2025-12-31';

        console.log(`Fetching history for ${startDate} to ${endDate}...`);
        const res = await axios.get(`http://localhost:3000/api/v1/attendance/history`, {
            params: { startDate, endDate },
            headers: headers
        });

        console.log("Response Count:", res.data.length);
        console.log("Response Data:", JSON.stringify(res.data, null, 2));

    } catch (error: any) {
        console.error("Error:", error.response?.data || error.message);
    }
}

testHistory();
