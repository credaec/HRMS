
import axios from 'axios';

async function checkLogin() {
    try {
        console.log('Attempting login for dhiraj@credaec.com...');
        const res = await axios.post('http://localhost:3000/api/v1/auth/login', {
            email: 'dhiraj@credaec.com',
            password: 'admin123'
        });
        console.log('Login Success! User:', res.data.user.email, res.data.user.role);
    } catch (e: any) {
        console.error('Login Failed Status:', e.response?.status);
        console.error('Login Failed Data:', e.response?.data);
    }
}

checkLogin();
