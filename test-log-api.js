// Test script untuk log aktivitas API
const testLogAPI = async () => {
    try {
        // Ambil token dari localStorage (simulate browser)
        const response = await fetch('http://localhost:3000/api/log-aktivitas?page=1&limit=20', {
            method: 'GET',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        const data = await response.json();

        console.log('Status:', response.status);
        console.log('Response:', JSON.stringify(data, null, 2));

        if (!response.ok) {
            console.error('Error details:', data);
        }
    } catch (error) {
        console.error('Fetch error:', error);
    }
};

testLogAPI();
