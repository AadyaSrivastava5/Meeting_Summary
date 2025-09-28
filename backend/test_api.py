#!/usr/bin/env python3
"""
Test script to verify Google Gemini API setup
Run this to test your API key and available models
"""

import os
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

if not GOOGLE_API_KEY:
    print("❌ ERROR: GOOGLE_API_KEY environment variable is not set!")
    print("Please create a .env file in the backend directory with:")
    print("GOOGLE_API_KEY=your_google_api_key_here")
    exit(1)

print(f"✅ API Key found: {GOOGLE_API_KEY[:10]}...")

# Test different models
MODEL_NAMES = [
    "gemini-2.5-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro", 
    "gemini-pro",
    "gemini-1.0-pro"
]

print("\n🔍 Testing available models...")

working_models = []
for model in MODEL_NAMES:
    test_url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={GOOGLE_API_KEY}"
    try:
        test_payload = {
            "contents": [{"parts": [{"text": "Hello, say 'test successful'"}]}]
        }
        response = requests.post(test_url, json=test_payload, timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ {model}: Working")
            working_models.append(model)
        else:
            error_data = response.json() if response.headers.get('content-type', '').startswith('application/json') else {}
            print(f"❌ {model}: Error {response.status_code}")
            if 'error' in error_data:
                print(f"   Error: {error_data['error'].get('message', 'Unknown error')}")
                
    except Exception as e:
        print(f"❌ {model}: Exception - {str(e)}")

print(f"\n📊 Summary:")
print(f"Working models: {len(working_models)}")
if working_models:
    print(f"Recommended model: {working_models[0]}")
    print(f"✅ Your API key is working correctly!")
else:
    print(f"❌ No working models found. Please check your API key and permissions.")

print(f"\n🔗 Get your API key from: https://aistudio.google.com/app/apikey")
