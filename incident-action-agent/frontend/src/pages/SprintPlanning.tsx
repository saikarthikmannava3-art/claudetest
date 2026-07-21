import { useState } from 'react';
import { Upload, FileText, Sparkles, Download, Calendar, Users, TrendingUp, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

interface Epic {
  id: string;
  name: string;
  objective: string;
  phase: 'MVP' | 'Later';
}

interface Ticket {
  id: string;
  type: 'Story' | 'Task' | 'Bug' | 'Spike' | 'Epic';
  title: string;
  description: string;
  acceptanceCriteria: string[];
  storyPoints: number;
  assignee: string;
  sprint: number;
  labels: string[];
  component: string;
  dependencies: string[];
}

interface SprintPlan {
  sprintNumber: number;
  goal: string;
  tickets: Ticket[];
  demoMilestone: string;
}

interface WBSData {
  prdSummary: {
    problemStatement: string;
    targetUsers: string;
    businessValue: string;
    mvpScope: string;
    outOfScope: string;
  };
  epics: Epic[];
  tickets: Ticket[];
  sprints: SprintPlan[];
  criticalPath: string[];
  missingWork: string[];
  estimatedDuration: string;
  teamSize: number;
}

export const SprintPlanning = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [wbsData, setWbsData] = useState<WBSData | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'summary' | 'epics' | 'tickets' | 'sprints' | 'critical'>('upload');
  const [prdContent, setPrdContent] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);

    // Read file content
    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      setPrdContent(content);
    };
    reader.readAsText(uploadedFile);
  };

  const generateWBS = async () => {
    if (!prdContent) return;

    setUploading(true);
    try {
      const response = await fetch('http://localhost:8000/api/sprint-planning/generate-wbs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prdContent,
          teamStructure: {
            productManager: 1,
            designer: 1,
            frontendEngineers: 2,
            backendEngineers: 2,
            qaEngineer: 1,
            devopsEngineer: 1,
            techLead: 1,
          },
          constraints: {
            demoableValueEarly: true,
            internalProduct: true,
            jiraIntegrationPriority: 'high',
            aiHumanReview: true,
            mvpFocus: true,
          },
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setWbsData(data);
        setActiveTab('summary');
      } else {
        alert('Failed to generate WBS. Please try again.');
      }
    } catch (error) {
      console.error('Error generating WBS:', error);
      alert('Error generating WBS. Make sure the backend is running.');
    } finally {
      setUploading(false);
    }
  };

  const exportToJira = () => {
    if (!wbsData) return;

    // Convert to Jira import CSV format
    const csvRows = [
      ['Issue Type', 'Summary', 'Description', 'Story Points', 'Assignee', 'Sprint', 'Labels', 'Component'].join(',')
    ];

    wbsData.tickets.forEach(ticket => {
      csvRows.push([
        ticket.type,
        `"${ticket.title}"`,
        `"${ticket.description}"`,
        ticket.storyPoints.toString(),
        ticket.assignee,
        ticket.sprint.toString(),
        ticket.labels.join(';'),
        ticket.component,
      ].join(','));
    });

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jira-import.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Calendar className="w-7 h-7 text-teams-purple" />
                Sprint Planning & WBS Generator
              </h1>
              <p className="text-gray-600 mt-1">
                Upload your PRD and get an AI-generated Work Breakdown Structure with Jira-ready tickets
              </p>
            </div>
            {wbsData && (
              <button
                onClick={exportToJira}
                className="flex items-center gap-2 px-4 py-2 bg-teams-purple text-white rounded-lg hover:bg-teams-purple/90 transition"
              >
                <Download className="w-4 h-4" />
                Export to Jira
              </button>
            )}
          </div>
        </div>

        {/* Upload Section */}
        {!wbsData && (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-teams-light-purple rounded-full mb-4">
                  <FileText className="w-8 h-8 text-teams-purple" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Upload Your PRD or Epic Document</h2>
                <p className="text-gray-600">
                  Supported formats: .txt, .md, .doc, .docx, or paste content below
                </p>
              </div>

              {/* File Upload */}
              <div className="mb-6">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-teams-purple hover:bg-teams-light-purple/20 transition">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    {file && (
                      <p className="text-xs text-teams-purple mt-2">Selected: {file.name}</p>
                    )}
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept=".txt,.md,.doc,.docx"
                    onChange={handleFileUpload}
                  />
                </label>
              </div>

              {/* Or paste content */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Or paste your PRD content here
                </label>
                <textarea
                  value={prdContent}
                  onChange={(e) => setPrdContent(e.target.value)}
                  placeholder="Paste your PRD content here..."
                  className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teams-purple focus:border-transparent resize-none"
                />
              </div>

              {/* Generate Button */}
              <button
                onClick={generateWBS}
                disabled={!prdContent || uploading}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-teams-purple text-white rounded-lg hover:bg-teams-purple/90 disabled:bg-gray-300 disabled:cursor-not-allowed transition font-semibold"
              >
                {uploading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Generating WBS...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate Work Breakdown Structure
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* WBS Results */}
        {wbsData && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow-sm p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Tickets</p>
                    <p className="text-2xl font-bold text-gray-900">{wbsData.tickets.length}</p>
                  </div>
                  <FileText className="w-8 h-8 text-blue-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Sprints</p>
                    <p className="text-2xl font-bold text-gray-900">{wbsData.sprints.length}</p>
                  </div>
                  <Calendar className="w-8 h-8 text-green-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Epics</p>
                    <p className="text-2xl font-bold text-gray-900">{wbsData.epics.length}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-purple-500" />
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="text-2xl font-bold text-gray-900">{wbsData.estimatedDuration}</p>
                  </div>
                  <Clock className="w-8 h-8 text-orange-500" />
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-sm">
              <div className="border-b border-gray-200">
                <div className="flex space-x-1 p-2">
                  {[
                    { key: 'summary', label: 'PRD Summary' },
                    { key: 'epics', label: 'Epics' },
                    { key: 'tickets', label: 'Tickets' },
                    { key: 'sprints', label: 'Sprint Plan' },
                    { key: 'critical', label: 'Critical Path' },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key as any)}
                      className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                        activeTab === tab.key
                          ? 'bg-teams-light-purple text-teams-purple'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6">
                {/* Summary Tab */}
                {activeTab === 'summary' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-2">Problem Statement</h3>
                      <p className="text-gray-700">{wbsData.prdSummary.problemStatement}</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-2">Target Users</h3>
                      <p className="text-gray-700">{wbsData.prdSummary.targetUsers}</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-2">Business Value</h3>
                      <p className="text-gray-700">{wbsData.prdSummary.businessValue}</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-2">MVP Scope</h3>
                      <p className="text-gray-700">{wbsData.prdSummary.mvpScope}</p>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-2">Out of Scope</h3>
                      <p className="text-gray-700">{wbsData.prdSummary.outOfScope}</p>
                    </div>
                  </div>
                )}

                {/* Epics Tab */}
                {activeTab === 'epics' && (
                  <div className="space-y-4">
                    {wbsData.epics.map((epic) => (
                      <div key={epic.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{epic.name}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            epic.phase === 'MVP' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {epic.phase}
                          </span>
                        </div>
                        <p className="text-gray-700">{epic.objective}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tickets Tab */}
                {activeTab === 'tickets' && (
                  <div className="space-y-3">
                    {wbsData.tickets.map((ticket) => (
                      <div key={ticket.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                ticket.type === 'Story' ? 'bg-green-100 text-green-800' :
                                ticket.type === 'Task' ? 'bg-blue-100 text-blue-800' :
                                ticket.type === 'Bug' ? 'bg-red-100 text-red-800' :
                                ticket.type === 'Spike' ? 'bg-purple-100 text-purple-800' :
                                'bg-orange-100 text-orange-800'
                              }`}>
                                {ticket.type}
                              </span>
                              <span className="text-xs text-gray-500">Sprint {ticket.sprint}</span>
                              <span className="text-xs font-semibold text-teams-purple">{ticket.storyPoints} pts</span>
                            </div>
                            <h4 className="font-semibold text-gray-900">{ticket.title}</h4>
                            <p className="text-sm text-gray-600 mt-1">{ticket.description}</p>
                            {ticket.labels.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {ticket.labels.map((label, idx) => (
                                  <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">
                                    {label}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="ml-4 text-right">
                            <div className="flex items-center gap-1 text-sm text-gray-600">
                              <Users className="w-4 h-4" />
                              <span>{ticket.assignee}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Sprints Tab */}
                {activeTab === 'sprints' && (
                  <div className="space-y-6">
                    {wbsData.sprints.map((sprint) => (
                      <div key={sprint.sprintNumber} className="border border-gray-200 rounded-lg p-5">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-xl font-bold text-gray-900">Sprint {sprint.sprintNumber}</h3>
                          <span className="text-sm text-gray-600">{sprint.tickets.length} tickets</span>
                        </div>
                        <div className="bg-teams-light-purple rounded-lg p-4 mb-4">
                          <p className="font-semibold text-teams-purple mb-1">Goal:</p>
                          <p className="text-gray-800">{sprint.goal}</p>
                        </div>
                        <div className="mb-4">
                          <p className="font-semibold text-gray-900 mb-1">Demo Milestone:</p>
                          <p className="text-gray-700">{sprint.demoMilestone}</p>
                        </div>
                        <div className="space-y-2">
                          <p className="font-semibold text-gray-900">Tickets:</p>
                          {sprint.tickets.map((ticket) => (
                            <div key={ticket.id} className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded">
                              <span className="text-sm text-gray-800">{ticket.title}</span>
                              <span className="text-xs font-semibold text-teams-purple">{ticket.storyPoints} pts</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Critical Path Tab */}
                {activeTab === 'critical' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-red-500" />
                        Critical Path Items
                      </h3>
                      <div className="space-y-2">
                        {wbsData.criticalPath.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded">
                            <span className="font-semibold text-red-700 text-sm">{idx + 1}.</span>
                            <p className="text-gray-800 text-sm">{item}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-orange-500" />
                        Missing / Hidden Work
                      </h3>
                      <div className="space-y-2">
                        {wbsData.missingWork.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-2 p-3 bg-orange-50 border border-orange-200 rounded">
                            <span className="font-semibold text-orange-700 text-sm">•</span>
                            <p className="text-gray-800 text-sm">{item}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Reset Button */}
            <div className="flex justify-center">
              <button
                onClick={() => {
                  setWbsData(null);
                  setPrdContent('');
                  setFile(null);
                  setActiveTab('upload');
                }}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Start New Analysis
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
