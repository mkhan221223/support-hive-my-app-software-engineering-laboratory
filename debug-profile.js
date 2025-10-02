// Test script to debug profile API
import { NextRequest } from 'next/server';

const testUrl = 'http://localhost:3000/api/profile';

async function testProfileUpdate() {
    console.log('Testing profile update with avatar URL...');

    const body = JSON.stringify({
        avatarUrl: 'https://example.com/test-avatar.jpg'
    });

    try {
        const response = await fetch(testUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Cookie': 'session=test' // You'll need actual session cookie
            },
            body
        });

        const data = await response.json();
        console.log('Response status:', response.status);
        console.log('Response data:', data);

        if (!response.ok) {
            console.error('Error:', data.error);
        }
    } catch (error) {
        console.error('Fetch error:', error);
    }
}

// Run test
testProfileUpdate();