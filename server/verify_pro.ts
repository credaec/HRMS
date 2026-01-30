
import axios from 'axios';

const API_URL = 'http://localhost:3000/api/v1';
const COOKIE = ''; // We might need to login first to get cookie, or just assume we can use a hardcoded token if available, or use the login flow.

// Helper to login and get cookie
async function loginAndVerify() {
    try {
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'dhiraj@credaec.com',
            password: 'admin123'
        });

        const cookie = loginRes.headers['set-cookie'];
        const config = { headers: { Cookie: cookie } };
        console.log('Login successful. Verifying features...');

        // 1. Create Department
        console.log('1. Creating Department...');
        const deptRes = await axios.post(`${API_URL}/departments`, {
            name: 'Verification Dept ' + Date.now(),
            code: 'VD-' + Math.floor(Math.random() * 100)
        }, config);
        console.log('Department Created:', deptRes.data.name);

        // 2. Create Designation
        console.log('2. Creating Designation...');
        const desigRes = await axios.post(`${API_URL}/designations`, {
            name: 'Verification Desig ' + Date.now(),
            level: 5
        }, config);
        console.log('Designation Created:', desigRes.data.name);

        // 3. Filter Employees (Probation)
        console.log('3. Fetching Probationers...');
        const probRes = await axios.get(`${API_URL}/employees?status=PROBATION`, config);
        console.log(`Found ${probRes.data.length} probationers.`);

        // 4. Get Specific Employee Profile (360 View backend check)
        if (probRes.data.length > 0) {
            const empId = probRes.data[0].id;
            console.log(`4. Fetching Profile for ${empId}...`);
            const profileRes = await axios.get(`${API_URL}/employees/${empId}`, config);
            console.log('Profile Fetched:', profileRes.data.firstName);
        } else {
            console.log('Skipping profile fetch (no employees found).');
        }

        console.log('ALL VERIFICATIONS PASSED.');
    } catch (error: any) {
        console.error('Verification Failed:', error);
        if (error.response) console.error('Response Data:', error.response.data);
    }
}

loginAndVerify();
