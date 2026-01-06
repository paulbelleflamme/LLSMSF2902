
import React, { useState, useMemo } from 'react';
import { storage } from '../services/storage';
import { Stats, Vote } from '../types';

const TeacherView: React.FC = () => {
  const [votes, setVotes] = useState<Vote[]>(() => storage.getVotes());
  const [showCSV, setShowCSV] = useState(false);

  const stats = useMemo<Stats>(() => {
    const s: Stats = {
      inge: { standard: 0, engagement: 0 },
      gest: { standard: 0, engagement: 0 },
    };

    votes.forEach((v) => {
      const type = v.groupType.toLowerCase() as 'inge' | 'gest';
      if (v.track === 'Standard track') {
        s[type].standard++;
      } else {
        s[type].engagement++;
      }
    });

    return s;
  }, [votes]);

  const csvContent = useMemo(() => {
    const headers = 'Group,Track,Timestamp\n';
    const rows = votes
      .map((v) => `"${v.groupName}","${v.track}","${v.timestamp}"`)
      .join('\n');
    return headers + rows;
  }, [votes]);

  const handleExport = () => {
    setShowCSV(true);
  };

  const handleRefresh = () => {
    setVotes(storage.getVotes());
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Poll Results – Group Track Choices</h1>
          <p className="text-gray-500 mt-1">Review student group choices and export the data for grading.</p>
        </div>
        <div className="flex gap-2">
            <button
                onClick={handleRefresh}
                className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center"
            >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
            </button>
            <button
            onClick={handleExport}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center font-medium shadow-sm"
            >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export as CSV
            </button>
        </div>
      </div>

      <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold mb-6 text-gray-800">Summary by group type and track</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">INGE Groups</h3>
            <div className="flex justify-between items-center border-b border-gray-100 py-3">
              <span className="text-gray-700">Standard track</span>
              <span className="bg-gray-100 text-gray-900 px-3 py-1 rounded-full font-bold">{stats.inge.standard}</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-gray-700">Engagement track</span>
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-bold">{stats.inge.engagement}</span>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">GEST Groups</h3>
            <div className="flex justify-between items-center border-b border-gray-100 py-3">
              <span className="text-gray-700">Standard track</span>
              <span className="bg-gray-100 text-gray-900 px-3 py-1 rounded-full font-bold">{stats.gest.standard}</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-gray-700">Engagement track</span>
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-bold">{stats.gest.engagement}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase">Group</th>
                <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase">Track</th>
                <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {votes.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-gray-400 italic">
                    No results found yet.
                  </td>
                </tr>
              ) : (
                votes.sort((a,b) => b.timestamp.localeCompare(a.timestamp)).map((v, i) => (
                  <tr key={i} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{v.groupName}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        v.track === 'Standard track' ? 'bg-gray-100 text-gray-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {v.track}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-sm">{v.timestamp}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showCSV && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-8 relative animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowCSV(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h3 className="text-xl font-bold mb-4">Copy CSV Data</h3>
            <p className="text-sm text-gray-500 mb-4">Paste this into Excel or Google Sheets.</p>
            <textarea
              readOnly
              className="w-full h-64 p-4 font-mono text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none"
              value={csvContent}
            />
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(csvContent);
                  alert('CSV copied to clipboard!');
                }}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700"
              >
                Copy to Clipboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherView;
