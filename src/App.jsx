import React, { useState } from 'react';
import { Mail, Shield, AlertTriangle, CheckCircle, Loader2, Eye, Trash2 } from 'lucide-react';

export default function EmailSpamDetector() {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
    provider: 'gmail'
  });
  const [connected, setConnected] = useState(false);

  // Simulate fetching emails (In real implementation, you'd use IMAP)
  const connectToEmail = async () => {
    setLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock email data
    const mockEmails = [
      {
        id: 1,
        from: 'noreply@bank-security.com',
        subject: 'URGENT: Verify Your Account Now!',
        preview: 'Your account has been locked. Click here immediately to verify...',
        date: '2025-11-14T10:30:00',
        body: 'Dear valued customer, Your account has been locked due to suspicious activity. Click this link immediately to verify your identity and restore access. Act now or your account will be permanently closed!',
        isSpam: null
      },
      {
        id: 2,
        from: 'team@github.com',
        subject: 'Your pull request was merged',
        preview: 'Pull request #1234 has been successfully merged into main...',
        date: '2025-11-14T09:15:00',
        body: 'Hi there, Your pull request #1234 "Fix bug in authentication" has been successfully merged into the main branch. Great work!',
        isSpam: null
      },
      {
        id: 3,
        from: 'winner@lottery-claim.net',
        subject: 'Congratulations! You Won $1,000,000',
        preview: 'You have been selected as a winner in our international lottery...',
        date: '2025-11-14T08:45:00',
        body: 'CONGRATULATIONS!!! You have won $1,000,000 in our lottery. To claim your prize, send us your bank details and processing fee of $500. ACT FAST!!!',
        isSpam: null
      },
      {
        id: 4,
        from: 'notifications@linkedin.com',
        subject: 'You have 3 new messages',
        preview: 'Check out your new messages from recruiters...',
        date: '2025-11-14T07:20:00',
        body: 'You have 3 new messages waiting for you on LinkedIn. Connect with professionals in your industry.',
        isSpam: null
      },
      {
        id: 5,
        from: 'support@paypal-secure.xyz',
        subject: 'Payment Failed - Action Required',
        preview: 'We could not process your recent payment...',
        date: '2025-11-13T16:30:00',
        body: 'Dear PayPal User, We were unable to process your payment. Please update your payment information immediately by clicking the link below. Failure to do so will result in account suspension.',
        isSpam: null
      }
    ];
    
    setEmails(mockEmails);
    setConnected(true);
    setLoading(false);
  };

  const analyzeSpam = async (email) => {
    setAnalyzing(true);
    
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: `Analyze this email and determine if it's spam. Respond ONLY with a JSON object (no markdown formatting):

{
  "isSpam": true/false,
  "confidence": 0-100,
  "reasons": ["reason1", "reason2"],
  "category": "phishing/scam/legitimate/promotional"
}

Email Details:
From: ${email.from}
Subject: ${email.subject}
Body: ${email.body}`
            }
          ]
        })
      });

      const data = await response.json();
      const textContent = data.content.find(item => item.type === 'text')?.text || '';
      
      // Clean and parse JSON response
      const cleanedText = textContent.replace(/```json|```/g, '').trim();
      const result = JSON.parse(cleanedText);
      
      return result;
    } catch (error) {
      console.error('Error analyzing email:', error);
      return {
        isSpam: false,
        confidence: 0,
        reasons: ['Error analyzing email'],
        category: 'error'
      };
    }
  };

  const scanAllEmails = async () => {
    setAnalyzing(true);
    
    for (let i = 0; i < emails.length; i++) {
      const email = emails[i];
      const result = await analyzeSpam(email);
      
      setEmails(prevEmails => 
        prevEmails.map(e => 
          e.id === email.id 
            ? { ...e, isSpam: result.isSpam, spamAnalysis: result }
            : e
        )
      );
      
      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    setAnalyzing(false);
  };

  const getEmailStats = () => {
    const total = emails.length;
    const analyzed = emails.filter(e => e.isSpam !== null).length;
    const spam = emails.filter(e => e.isSpam === true).length;
    const safe = emails.filter(e => e.isSpam === false).length;
    
    return { total, analyzed, spam, safe };
  };

  const stats = getEmailStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-indigo-600 p-3 rounded-xl">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Live Email Spam Detector
              </h1>
              <p className="text-gray-600">AI-powered email security system</p>
            </div>
          </div>

          {/* Stats */}
          {connected && (
            <div className="grid grid-cols-4 gap-4 mt-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                <div className="text-sm text-gray-600">Total Emails</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-green-600">{stats.safe}</div>
                <div className="text-sm text-gray-600">Safe</div>
              </div>
              <div className="bg-red-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-red-600">{stats.spam}</div>
                <div className="text-sm text-gray-600">Spam</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-purple-600">{stats.analyzed}</div>
                <div className="text-sm text-gray-600">Analyzed</div>
              </div>
            </div>
          )}
        </div>

        {/* Connection Form */}
        {!connected ? (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-xl font-bold mb-6">Connect Your Email Account</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Provider
                </label>
                <select
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={credentials.provider}
                  onChange={(e) => setCredentials({...credentials, provider: e.target.value})}
                >
                  <option value="gmail">Gmail</option>
                  <option value="outlook">Outlook</option>
                  <option value="yahoo">Yahoo Mail</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="your.email@example.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={credentials.email}
                  onChange={(e) => setCredentials({...credentials, email: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  App Password (Read-Only Access)
                </label>
                <input
                  type="password"
                  placeholder="Enter app-specific password"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={credentials.password}
                  onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                />
                <p className="text-sm text-gray-500 mt-2">
                  For security, use an app-specific password with read-only IMAP access
                </p>
              </div>

              <button
                onClick={connectToEmail}
                disabled={loading}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:bg-gray-400 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Mail className="w-5 h-5" />
                    Connect & Load Emails
                  </>
                )}
              </button>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
                <p className="text-sm text-yellow-800">
                  <strong>Demo Mode:</strong> This demo uses sample emails. In production, you would implement IMAP protocol to fetch real emails in read-only mode.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-6">
            {/* Email List */}
            <div className="col-span-2 bg-white rounded-2xl shadow-xl p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Email Inbox</h2>
                <button
                  onClick={scanAllEmails}
                  disabled={analyzing}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:bg-gray-400 flex items-center gap-2"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4" />
                      Scan All Emails
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-3">
                {emails.map(email => (
                  <div
                    key={email.id}
                    onClick={() => setSelectedEmail(email)}
                    className={`p-4 border rounded-lg cursor-pointer transition hover:shadow-md ${
                      selectedEmail?.id === email.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'
                    } ${
                      email.isSpam === true ? 'bg-red-50 border-red-300' : 
                      email.isSpam === false ? 'bg-green-50 border-green-300' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-gray-900">{email.from}</span>
                          {email.isSpam === true && (
                            <span className="bg-red-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              SPAM
                            </span>
                          )}
                          {email.isSpam === false && (
                            <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" />
                              SAFE
                            </span>
                          )}
                        </div>
                        <div className="font-medium text-gray-800">{email.subject}</div>
                        <div className="text-sm text-gray-600 truncate">{email.preview}</div>
                      </div>
                      <div className="text-xs text-gray-500 ml-4">
                        {new Date(email.date).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Email Details */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              {selectedEmail ? (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold">Email Details</h3>
                    <Eye className="w-5 h-5 text-gray-400" />
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-semibold text-gray-600">From</label>
                      <p className="text-gray-900">{selectedEmail.from}</p>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-600">Subject</label>
                      <p className="text-gray-900">{selectedEmail.subject}</p>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-600">Date</label>
                      <p className="text-gray-900">
                        {new Date(selectedEmail.date).toLocaleString()}
                      </p>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-600">Body</label>
                      <p className="text-gray-700 text-sm bg-gray-50 p-3 rounded-lg">
                        {selectedEmail.body}
                      </p>
                    </div>

                    {selectedEmail.spamAnalysis && (
                      <div className={`p-4 rounded-lg ${
                        selectedEmail.isSpam ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'
                      }`}>
                        <div className="font-semibold mb-2">
                          Spam Analysis
                        </div>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="font-medium">Confidence: </span>
                            <span>{selectedEmail.spamAnalysis.confidence}%</span>
                          </div>
                          <div>
                            <span className="font-medium">Category: </span>
                            <span className="capitalize">{selectedEmail.spamAnalysis.category}</span>
                          </div>
                          <div>
                            <span className="font-medium">Reasons:</span>
                            <ul className="list-disc list-inside mt-1">
                              {selectedEmail.spamAnalysis.reasons.map((reason, idx) => (
                                <li key={idx}>{reason}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 py-12">
                  <Mail className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Select an email to view details</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}