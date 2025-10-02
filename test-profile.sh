#!/bin/bash
# Test the profile update endpoint
curl -X POST http://localhost:3000/api/profile \
  -H "Content-Type: application/json" \
  -d '{"avatarUrl": "https://test.example.com/avatar.jpg"}' \
  -v