import os
import uuid
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.exceptions import BadRequest, NotFound, InternalServerError
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Configure CORS
CORS(app, origins=["http://localhost:3000", "http://localhost:5173", "*"], 
     supports_credentials=True)

# Google Generative AI API configuration
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
if not GOOGLE_API_KEY:
    raise ValueError("GOOGLE_API_KEY environment variable is required")

# Try different model names in order of preference
MODEL_NAMES = [
    "gemini-2.5-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro", 
    "gemini-pro",
    "gemini-1.0-pro"
]

GOOGLE_API_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GOOGLE_API_KEY}"

# In-memory storage for summaries (for this session only)
summaries_store = {}

def get_working_model():
    """Try to find a working Gemini model"""
    for model in MODEL_NAMES:
        test_url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={GOOGLE_API_KEY}"
        try:
            # Test with a simple request
            test_payload = {
                "contents": [{"parts": [{"text": "Hello"}]}]
            }
            response = requests.post(test_url, json=test_payload, timeout=10)
            if response.status_code == 200:
                print(f"Using model: {model}")
                return model
        except:
            continue
    return None

@app.route("/")
def root():
    return jsonify({"message": "Meeting Notes API is running", "status": "healthy"})

@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "healthy", "message": "Meeting Notes API is running"})

@app.route("/api/test-models", methods=["GET"])
def test_models():
    """Test available Gemini models"""
    working_models = []
    for model in MODEL_NAMES:
        test_url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={GOOGLE_API_KEY}"
        try:
            test_payload = {
                "contents": [{"parts": [{"text": "Hello"}]}]
            }
            response = requests.post(test_url, json=test_payload, timeout=10)
            if response.status_code == 200:
                working_models.append({"model": model, "status": "working"})
            else:
                working_models.append({"model": model, "status": f"error {response.status_code}"})
        except Exception as e:
            working_models.append({"model": model, "status": f"error: {str(e)}"})
    
    return jsonify({
        "available_models": working_models,
        "current_working_model": get_working_model()
    })

@app.route("/api/upload-transcript", methods=["POST"])
def upload_transcript():
    """Upload and process transcript file"""
    try:
        # Check if file is present
        if 'file' not in request.files:
            return jsonify({"error": "No file provided"}), 400
        
        file = request.files['file']
        
        # Check if file is selected
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        # Check file type
        if not file.filename.endswith('.txt'):
            return jsonify({"error": "Only .txt files are allowed"}), 400
        
        # Read file content
        file_content = file.read()
        
        # Check file size (limit to 10MB)
        if len(file_content) > 10 * 1024 * 1024:  # 10MB limit
            return jsonify({"error": "File size too large. Maximum 10MB allowed"}), 400
        
        # Decode content
        try:
            transcript_text = file_content.decode('utf-8')
        except UnicodeDecodeError:
            try:
                transcript_text = file_content.decode('latin-1')
            except UnicodeDecodeError:
                return jsonify({"error": "File encoding not supported. Please use UTF-8"}), 400
        
        if not transcript_text.strip():
            return jsonify({"error": "File is empty"}), 400
        
        return jsonify({
            "success": True,
            "transcript": transcript_text,
            "filename": file.filename,
            "message": "Transcript uploaded successfully"
        })
    
    except Exception as e:
        return jsonify({"error": f"Error processing file: {str(e)}"}), 500

@app.route("/api/generate-summary", methods=["POST"])
def generate_summary():
    """Generate AI summary using Google Generative AI"""
    try:
        # Get JSON data from request
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "Request body must be JSON"}), 400
        
        transcript = data.get('transcript', '').strip()
        custom_prompt = data.get('custom_prompt', '').strip()
        
        # Validate input
        if not transcript:
            return jsonify({"error": "Transcript cannot be empty"}), 400
        
        if not custom_prompt:
            return jsonify({"error": "Custom prompt cannot be empty"}), 400
        
        # Prepare the prompt for Gemini
        combined_prompt = f"""
        Transcript:
        {transcript}
        
        Instruction:
        {custom_prompt}
        
        Please provide a well-structured summary based on the instruction above.
        """
        
        # Prepare request payload for Google Generative AI
        payload = {
            "contents": [
                {
                    "parts": [
                        {"text": combined_prompt}
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0.7,
                "topP": 0.8,
                "topK": 40,
                "maxOutputTokens": 2048,
            }
        }
        
        # Find a working model
        working_model = get_working_model()
        if not working_model:
            return jsonify({"error": "No working Gemini model found. Please check your API key and model availability."}), 500
        
        # Make API call to Google Generative AI
        api_url = f"https://generativelanguage.googleapis.com/v1beta/models/{working_model}:generateContent?key={GOOGLE_API_KEY}"
        headers = {"Content-Type": "application/json"}
        
        response = requests.post(
            api_url,
            headers=headers,
            json=payload,
            timeout=60
        )
        
        if response.status_code != 200:
            error_detail = f"Google API error: {response.status_code}"
            try:
                error_data = response.json()
                if "error" in error_data:
                    error_detail += f" - {error_data['error'].get('message', 'Unknown error')}"
                print(f"API Error Response: {error_data}")
            except:
                error_detail += f" - {response.text[:200]}"
                print(f"API Error Response (raw): {response.text[:200]}")
            return jsonify({"error": error_detail}), 500
        
        api_response = response.json()
        
        # Extract summary from response
        summary = "No summary generated."
        if (api_response.get("candidates") and 
            len(api_response["candidates"]) > 0 and 
            api_response["candidates"][0].get("content") and 
            api_response["candidates"][0]["content"].get("parts") and 
            len(api_response["candidates"][0]["content"]["parts"]) > 0):
            
            summary = api_response["candidates"][0]["content"]["parts"][0].get("text", "No summary generated.")
        
        # Generate unique summary ID
        summary_id = str(uuid.uuid4())
        
        # Store in memory (temporary storage for this session)
        summaries_store[summary_id] = {
            "summary_id": summary_id,
            "transcript": transcript,
            "custom_prompt": custom_prompt,
            "summary": summary
        }
        
        return jsonify({
            "success": True,
            "summary_id": summary_id,
            "summary": summary,
            "message": "Summary generated successfully"
        })
    
    except requests.exceptions.Timeout:
        return jsonify({"error": "AI service timeout. Please try again."}), 504
    except requests.exceptions.RequestException as e:
        return jsonify({"error": f"AI service unavailable: {str(e)}"}), 503
    except Exception as e:
        return jsonify({"error": f"Error generating summary: {str(e)}"}), 500

@app.route("/api/update-summary", methods=["PUT"])
def update_summary():
    """Update an existing summary"""
    try:
        # Get JSON data from request
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "Request body must be JSON"}), 400
        
        summary_id = data.get('summary_id', '').strip()
        updated_summary = data.get('updated_summary', '').strip()
        
        if not summary_id:
            return jsonify({"error": "Summary ID is required"}), 400
        
        if not updated_summary:
            return jsonify({"error": "Updated summary cannot be empty"}), 400
        
        # Check if summary exists in memory
        if summary_id not in summaries_store:
            return jsonify({"error": "Summary not found"}), 404
        
        # Update summary in memory
        summaries_store[summary_id]["summary"] = updated_summary
        
        return jsonify({
            "success": True,
            "message": "Summary updated successfully"
        })
    
    except Exception as e:
        return jsonify({"error": f"Error updating summary: {str(e)}"}), 500

@app.route("/api/get-summary/<summary_id>", methods=["GET"])
def get_summary(summary_id):
    """Get a specific summary by ID"""
    try:
        if summary_id not in summaries_store:
            return jsonify({"error": "Summary not found"}), 404
        
        summary_data = summaries_store[summary_id]
        
        return jsonify({
            "success": True,
            "summary": summary_data
        })
    
    except Exception as e:
        return jsonify({"error": f"Error retrieving summary: {str(e)}"}), 500

# Error handlers
@app.errorhandler(400)
def bad_request(error):
    return jsonify({"error": "Bad request"}), 400

@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Not found"}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({"error": "Internal server error"}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8001, debug=True)