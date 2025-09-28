# NotesGenius - AI Meeting Summary Tool

A powerful web application that transforms meeting transcripts into intelligent summaries using Google's Generative AI.

## 🚀 Features

- **File Upload**: Upload .txt transcript files
- **Text Input**: Paste content directly into the interface
- **AI-Powered Summaries**: Generate intelligent summaries using Google Gemini AI
- **Custom Instructions**: Provide specific instructions for how the AI should process your content
- **Edit & Refine**: Edit generated summaries before sharing
- **Email Sharing**: Send summaries via email with one click
- **Beautiful UI**: Modern, responsive design with smooth animations

## 🛠️ Setup Instructions

### Prerequisites

- Python 3.8+ (for backend)
- Node.js 16+ (for frontend)
- Google Generative AI API key

### Backend Setup

1. Navigate to the backend directory:

   ```bash
   cd backend
   ```

2. Create a virtual environment:

   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Set up your Google API key:

   - Get your API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Create a `.env` file in the backend directory:
     ```
     GOOGLE_API_KEY=your_google_api_key_here
     ```

5. Start the backend server:
   ```bash
   python server.py
   ```
   The server will run on `http://localhost:8001`

### Frontend Setup

1. Navigate to the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   # or
   yarn install
   ```

3. Start the development server:
   ```bash
   npm start
   # or
   yarn start
   ```
   The frontend will run on `http://localhost:3000`

## 🔧 Recent Fixes Applied

### ✅ Fixed Issues

1. **Response Format Consistency**:

   - Updated frontend to use `data.error` instead of `data.detail` for error handling
   - Ensures proper error message display from backend

2. **Security Enhancement**:

   - Removed hardcoded Google API key from backend
   - Added proper environment variable validation
   - API key now required via `.env` file

3. **Dependencies Cleanup**:

   - Updated `requirements.txt` to match actual Flask backend
   - Removed unused FastAPI dependencies
   - Streamlined to only necessary packages

4. **Code Consistency**:
   - Fixed both main and duplicate `Meeting_Summary` folders
   - Ensured all fetch calls handle errors consistently

### 🎯 API Endpoints

- `POST /api/upload-transcript` - Upload transcript file
- `POST /api/generate-summary` - Generate AI summary
- `PUT /api/update-summary` - Update existing summary
- `GET /api/get-summary/<id>` - Retrieve specific summary
- `GET /api/health` - Health check

## 🚨 Important Notes

- **API Key Required**: You must set up a Google Generative AI API key
- **File Format**: Only .txt files are supported for uploads
- **File Size Limit**: Maximum 10MB file size
- **CORS**: Configured for localhost:3000 and localhost:5173

## 🐛 Troubleshooting

### Common Issues

1. **Backend won't start**:

   - Ensure you have the correct dependencies: `pip install -r requirements.txt`
   - Check that your `.env` file has the correct `GOOGLE_API_KEY`

2. **Frontend can't connect to backend**:

   - Verify backend is running on port 8001
   - Check browser console for CORS errors

3. **API errors**:
   - Verify your Google API key is valid and has proper permissions
   - Check backend logs for detailed error messages

### Error Messages

The application now properly displays backend error messages. Common errors include:

- "No file provided" - No file uploaded
- "Only .txt files are allowed" - Wrong file format
- "File size too large" - File exceeds 10MB limit
- "Transcript cannot be empty" - No content provided

## 📁 Project Structure

```
Aadya_Summarise/
├── backend/
│   ├── server.py          # Flask backend server
│   ├── requirements.txt   # Python dependencies
│   └── .env              # Environment variables (create this)
├── frontend/
│   ├── src/
│   │   └── App.js        # Main React component
│   ├── package.json      # Node.js dependencies
│   └── public/           # Static files
└── Meeting_Summary/      # Duplicate folder (also fixed)
    └── frontend/         # Same structure as main frontend
```

## 🔄 Development

To make changes:

1. Modify backend code in `backend/server.py`
2. Modify frontend code in `frontend/src/App.js`
3. Restart both servers to see changes
4. Check console for any errors

## 📝 License

This project is for educational and development purposes.
