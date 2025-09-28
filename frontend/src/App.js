import React, { useState, useRef } from 'react';
import { Upload, Sparkles, Mail, Edit, FileText, Send, CheckCircle, AlertCircle, Loader2, Copy, X } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8001'; // Updated to match backend port

function App() {
  const [transcript, setTranscript] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [summary, setSummary] = useState('');
  const [summaryId, setSummaryId] = useState('');
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [recipientEmails, setRecipientEmails] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [inputMethod, setInputMethod] = useState('paste');
  const fileInputRef = useRef(null);

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 4000);
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.txt')) {
      showAlert('error', 'Please upload a .txt file only');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${API_BASE_URL}/api/upload-transcript`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setTranscript(data.transcript);
        setFileName(file.name);
        showAlert('success', 'Transcript uploaded successfully!');
      } else {
        throw new Error(data.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      showAlert('error', error.message || 'Failed to upload transcript');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!transcript.trim()) {
      showAlert('error', 'Please provide a transcript first');
      return;
    }

    if (!customPrompt.trim()) {
      showAlert('error', 'Please enter a custom instruction');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/generate-summary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transcript,
          custom_prompt: customPrompt,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSummary(data.summary);
        setSummaryId(data.summary_id);
        setEditMode(true);
        showAlert('success', 'Summary generated successfully!');
      } else {
        throw new Error(data.error || 'Summary generation failed');
      }
    } catch (error) {
      console.error('Summary generation error:', error);
      showAlert('error', error.message || 'Failed to generate summary');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSummary = async () => {
    if (!summaryId || !summary.trim()) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/update-summary`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          summary_id: summaryId,
          updated_summary: summary,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showAlert('success', 'Summary updated successfully!');
        setEditMode(false);
      } else {
        throw new Error(data.error || 'Update failed');
      }
    } catch (error) {
      console.error('Update error:', error);
      showAlert('error', error.message || 'Failed to update summary');
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmail = () => {
    if (!summary.trim()) {
      showAlert('error', 'No summary to send');
      return;
    }

    if (editMode) {
      showAlert('error', 'Please save your edits before sending');
      return;
    }

    const subject = encodeURIComponent('Meeting Summary');
    const body = encodeURIComponent(`Hi,\n\nPlease find the meeting summary below:\n\n${summary}\n\nBest regards`);
    const recipients = recipientEmails ? `?subject=${subject}&body=${body}` : `?subject=${subject}&body=${body}`;
    
    window.location.href = `mailto:${recipientEmails}${recipients}`;
    showAlert('success', 'Email client opened with summary');
  };

  const clearAll = () => {
    setTranscript('');
    setSummary('');
    setCustomPrompt('');
    setFileName('');
    setSummaryId('');
    setEditMode(false);
    setRecipientEmails('');
  };

  const promptExamples = [
    "Summarize in bullet points for executives",
    "Extract key action items and deadlines",
    "Create executive summary with decisions",
    "List main discussion points and next steps"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 text-gray-900">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-32 w-96 h-96 bg-gradient-to-br from-purple-300/30 to-pink-300/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-32 -left-40 w-80 h-80 bg-gradient-to-tr from-blue-300/20 to-indigo-300/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-cyan-300/10 to-teal-300/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <div className="relative container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center mb-8 relative">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 rounded-3xl blur-lg opacity-75 animate-pulse"></div>
            <div className="relative flex items-center gap-4 bg-white/80 backdrop-blur-sm px-8 py-6 rounded-3xl shadow-2xl border border-white/50">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500 to-purple-500 rounded-2xl blur-md opacity-75"></div>
                <div className="relative p-3 bg-gradient-to-r from-violet-600 to-purple-600 rounded-2xl">
                  <Sparkles className="h-8 w-8 text-white" />
                </div>
              </div>
              <h1 className="text-4xl font-black bg-gradient-to-r from-violet-700 via-purple-700 to-blue-700 bg-clip-text text-transparent">
                NotesGenius
              </h1>
            </div>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto font-medium">
            Transform your meeting transcripts into intelligent summaries with advanced AI
          </p>
        </div>

        {/* Alert */}
        {alert.show && (
          <div className={`mb-8 relative overflow-hidden rounded-2xl shadow-lg ${
            alert.type === 'error' 
              ? 'bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200' 
              : 'bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-200'
          }`}>
            <div className="p-6 flex items-center gap-4">
              <div className={`p-2 rounded-full ${
                alert.type === 'error' 
                  ? 'bg-red-100 text-red-600' 
                  : 'bg-emerald-100 text-emerald-600'
              }`}>
                {alert.type === 'error' ? (
                  <AlertCircle className="h-5 w-5" />
                ) : (
                  <CheckCircle className="h-5 w-5" />
                )}
              </div>
              <span className={`font-semibold ${
                alert.type === 'error' ? 'text-red-800' : 'text-emerald-800'
              }`}>
                {alert.message}
              </span>
            </div>
            <div className={`absolute bottom-0 left-0 h-1 w-full ${
              alert.type === 'error' 
                ? 'bg-gradient-to-r from-red-400 to-pink-400' 
                : 'bg-gradient-to-r from-emerald-400 to-green-400'
            } animate-pulse`}></div>
          </div>
        )}

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left Column - Input */}
          <div className="lg:col-span-3 space-y-8">
            {/* Input Method Card */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-200 to-purple-200 rounded-3xl blur-xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
              <div className="relative bg-white/90 backdrop-blur-sm border-2 border-white/60 rounded-3xl shadow-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 p-8 pb-6">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">Content Input</h3>
                  <p className="text-gray-600">Choose your preferred method to add content</p>
                </div>
                
                <div className="p-8 pt-6">
                  <div className="flex rounded-2xl bg-gradient-to-r from-gray-100 to-gray-50 p-2 mb-8 border border-gray-200">
                    <button
                      onClick={() => setInputMethod('paste')}
                      className={`flex-1 flex items-center justify-center gap-3 py-4 px-6 rounded-xl text-base font-bold transition-all duration-300 transform ${
                        inputMethod === 'paste'
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-xl scale-105'
                          : 'text-gray-600 hover:text-gray-800 hover:bg-white/50'
                      }`}
                    >
                      <Copy className="h-5 w-5" />
                      Paste Content
                    </button>
                    <button
                      onClick={() => setInputMethod('upload')}
                      className={`flex-1 flex items-center justify-center gap-3 py-4 px-6 rounded-xl text-base font-bold transition-all duration-300 transform ${
                        inputMethod === 'upload'
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-xl scale-105'
                          : 'text-gray-600 hover:text-gray-800 hover:bg-white/50'
                      }`}
                    >
                      <Upload className="h-5 w-5" />
                      Upload File
                    </button>
                  </div>
                  
                  {inputMethod === 'paste' ? (
                    <div className="space-y-6">
                      <label className="text-gray-700 text-lg font-semibold block">
                        Enter Your Content
                      </label>
                      <div className="relative">
                        <textarea
                          placeholder="Paste your meeting notes, transcripts, or any content you'd like to summarize..."
                          value={transcript}
                          onChange={(e) => setTranscript(e.target.value)}
                          className="w-full min-h-[200px] p-6 bg-gradient-to-br from-white to-gray-50 border-2 border-gray-200 rounded-2xl text-gray-800 placeholder-gray-500 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 resize-none outline-none shadow-inner text-base leading-relaxed"
                        />
                        {transcript && (
                          <div className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-700 border-2 border-emerald-200 rounded-full text-sm font-semibold shadow-lg">
                            <CheckCircle className="h-4 w-4" />
                            {transcript.length} characters
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div 
                        className="border-4 border-dashed border-blue-300 rounded-2xl p-12 text-center hover:border-purple-400 transition-all cursor-pointer bg-gradient-to-br from-blue-50/50 to-purple-50/50 hover:from-blue-100/70 hover:to-purple-100/70 group-hover:scale-105 duration-300"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <div className="relative inline-block mb-6">
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur-lg opacity-50"></div>
                          <div className="relative p-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full">
                            <FileText className="h-12 w-12 text-white" />
                          </div>
                        </div>
                        <p className="text-xl font-bold text-gray-700 mb-3">
                          {fileName ? `✓ ${fileName}` : 'Upload Your Text File'}
                        </p>
                        <p className="text-gray-600 font-medium">Drag & drop or click to browse (.txt files only)</p>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".txt"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* AI Instructions Card */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-200 to-pink-200 rounded-3xl blur-xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
              <div className="relative bg-white/90 backdrop-blur-sm border-2 border-white/60 rounded-3xl shadow-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 p-8 pb-6">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">AI Instructions</h3>
                  <p className="text-gray-600">Tell our AI exactly how to process your content</p>
                </div>
                
                <div className="p-8 pt-6 space-y-8">
                  <div>
                    <label className="text-gray-700 text-lg font-semibold mb-4 block">
                      Custom Instructions
                    </label>
                    <textarea
                      placeholder="Describe exactly how you want the AI to summarize your content..."
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      className="w-full min-h-[120px] p-6 bg-gradient-to-br from-white to-gray-50 border-2 border-gray-200 rounded-2xl text-gray-800 placeholder-gray-500 focus:border-purple-400 focus:ring-4 focus:ring-purple-100 outline-none shadow-inner text-base leading-relaxed"
                    />
                  </div>
                  
                  {/* Quick Templates */}
                  <div>
                    <label className="text-gray-700 text-lg font-semibold mb-4 block">
                      Quick Templates
                    </label>
                    <div className="grid gap-3">
                      {promptExamples.map((example, index) => (
                        <button
                          key={index}
                          onClick={() => setCustomPrompt(example)}
                          className="text-left p-4 rounded-xl bg-gradient-to-r from-gray-50 to-white border-2 border-gray-200 hover:border-purple-300 hover:shadow-lg transition-all text-gray-700 hover:text-gray-900 font-medium hover:scale-105 duration-200"
                        >
                          {example}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button 
                      onClick={handleGenerateSummary}
                      disabled={loading || !transcript || !customPrompt}
                      className="flex-1 relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 rounded-2xl blur-lg opacity-75 group-hover:opacity-100 transition-opacity"></div>
                      <div className="relative bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 hover:from-violet-600 hover:via-purple-600 hover:to-pink-600 text-white font-bold py-6 px-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-3 transform hover:scale-105">
                        {loading ? (
                          <>
                            <Loader2 className="h-6 w-6 animate-spin" />
                            Generating Magic...
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-6 w-6" />
                            Generate Summary
                          </>
                        )}
                      </div>
                    </button>
                    
                    <button 
                      onClick={clearAll}
                      className="px-6 py-6 border-2 border-gray-300 text-gray-600 hover:bg-gradient-to-r hover:from-gray-50 hover:to-white hover:text-gray-800 hover:border-gray-400 rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-lg"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Summary & Actions */}
          <div className="lg:col-span-2 space-y-8">
            {/* Generated Summary Card */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-200 to-teal-200 rounded-3xl blur-xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
              <div className="relative bg-white/90 backdrop-blur-sm border-2 border-white/60 rounded-3xl shadow-2xl overflow-hidden h-fit">
                <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 p-8 pb-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800 mb-2">AI Summary</h3>
                      <p className="text-gray-600">
                        {editMode ? 'Edit and perfect your summary' : 'Your intelligent summary'}
                      </p>
                    </div>
                    {summary && (
                      <button
                        onClick={() => editMode ? handleUpdateSummary() : setEditMode(true)}
                        disabled={loading}
                        className={`flex items-center gap-2 px-6 py-3 border-2 rounded-xl font-semibold transition-all duration-300 hover:scale-105 disabled:opacity-50 ${
                          editMode 
                            ? 'border-emerald-300 bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-700 hover:border-emerald-400' 
                            : 'border-gray-300 bg-gradient-to-r from-gray-50 to-white text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        {loading ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : editMode ? (
                          <CheckCircle className="h-5 w-5" />
                        ) : (
                          <Edit className="h-5 w-5" />
                        )}
                        {editMode ? 'Save' : 'Edit'}
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="p-8 pt-6">
                  {summary ? (
                    <div className="space-y-6">
                      <textarea
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        readOnly={!editMode}
                        className={`w-full min-h-[300px] p-6 text-base leading-relaxed rounded-2xl outline-none transition-all ${
                          editMode 
                            ? 'bg-gradient-to-br from-white to-gray-50 border-2 border-emerald-200 text-gray-800 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100' 
                            : 'bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-200 text-gray-700 cursor-default'
                        }`}
                      />
                      {editMode && (
                        <div className="flex items-center gap-3 text-amber-700 bg-gradient-to-r from-amber-50 to-yellow-50 p-4 rounded-xl border-2 border-amber-200">
                          <div className="p-2 bg-amber-100 rounded-full">
                            <AlertCircle className="h-5 w-5" />
                          </div>
                          <span className="font-semibold">Save your changes before sharing</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-20">
                      <div className="relative inline-block mb-8">
                        <div className="absolute inset-0 bg-gradient-to-r from-gray-300 to-gray-400 rounded-full blur-lg opacity-30 animate-pulse"></div>
                        <div className="relative p-6 bg-gradient-to-r from-gray-400 to-gray-500 rounded-full">
                          <Sparkles className="h-16 w-16 text-white opacity-70" />
                        </div>
                      </div>
                      <p className="text-xl font-bold text-gray-500 mb-3">Waiting for your content...</p>
                      <p className="text-gray-400 font-medium">Your AI-generated summary will appear here</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Email Sharing Card */}
            {summary && (
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-200 to-blue-200 rounded-3xl blur-xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                <div className="relative bg-white/90 backdrop-blur-sm border-2 border-white/60 rounded-3xl shadow-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 p-8 pb-6">
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">Share Summary</h3>
                    <p className="text-gray-600">Send your summary via email instantly</p>
                  </div>
                  
                  <div className="p-8 pt-6 space-y-6">
                    <div>
                      <label className="text-gray-700 text-lg font-semibold mb-4 block">
                        Email Recipients
                      </label>
                      <input
                        type="email"
                        placeholder="recipient@company.com"
                        value={recipientEmails}
                        onChange={(e) => setRecipientEmails(e.target.value)}
                        className="w-full p-4 bg-gradient-to-br from-white to-gray-50 border-2 border-gray-200 rounded-2xl text-gray-800 placeholder-gray-500 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100 outline-none text-base"
                      />
                      <p className="text-sm text-gray-500 mt-2 font-medium">
                        Optional - Leave empty to open your default email client
                      </p>
                    </div>
                    
                    <button
                      onClick={handleSendEmail}
                      disabled={editMode}
                      className={`w-full font-bold py-6 px-8 rounded-2xl shadow-xl transition-all duration-300 flex items-center justify-center gap-3 relative overflow-hidden group ${
                        editMode 
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                          : 'transform hover:scale-105'
                      }`}
                    >
                      {!editMode && (
                        <>
                          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl blur-lg opacity-75 group-hover:opacity-100 transition-opacity"></div>
                          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-400 hover:from-cyan-500 hover:to-blue-500 rounded-2xl transition-all"></div>
                        </>
                      )}
                      <div className="relative flex items-center gap-3 text-white">
                        <Send className="h-6 w-6" />
                        {editMode ? 'Save Changes First' : 'Send Email'}
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;