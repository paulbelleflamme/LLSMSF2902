
import React, { useState, useEffect } from 'react';
import StudentView from './components/StudentView';
import TeacherView from './components/TeacherView';

const App: React.FC = () => {
  const [view, setView] = useState<'student' | 'teacher' | 'success'>('student');

  useEffect(() => {
    // Basic routing via URL parameter
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'teacher') {
      setView('teacher');
    }
  }, []);

  const handleVoteSuccess = () => {
    setView('success');
  };

  const toggleTeacher = () => {
    // Toggle logic for easy testing/access
    if (view === 'teacher') {
      setView('student');
    } else {
      setView('teacher');
    }
  };

  return (
    <div className="max-w-[800px] mx-auto min-h-screen flex flex-col px-4 py-12 md:py-20">
      <main className="flex-grow">
        {view === 'student' && (
          <StudentView onSuccess={handleVoteSuccess} />
        )}

        {view === 'teacher' && (
          <TeacherView />
        )}

        {view === 'success' && (
          <div className="text-center py-20 animate-in zoom-in-95 duration-300">
            <div className="bg-green-100 text-green-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Your choice has been recorded.</h1>
            <p className="text-gray-600 mb-8">Thank you for participating in the track selection.</p>
            <button
              onClick={() => setView('student')}
              className="text-blue-600 font-semibold hover:underline"
            >
              Back to form
            </button>
          </div>
        )}
      </main>

      <footer className="mt-20 pt-8 border-t border-gray-100 text-center">
        <p className="text-xs text-gray-400 mb-2">University Course Management System</p>
        <button
          onClick={toggleTeacher}
          className="text-[10px] text-gray-300 hover:text-gray-500 transition-colors uppercase tracking-widest font-bold"
        >
          {view === 'teacher' ? 'Switch to Student View' : 'Teacher Access'}
        </button>
      </footer>
    </div>
  );
};

export default App;
