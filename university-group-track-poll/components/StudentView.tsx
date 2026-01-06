
import React, { useState, useEffect } from 'react';
import { GroupType, Track, Vote } from '../types';
import { storage } from '../services/storage';

const INGE_GROUPS = Array.from({ length: 35 }, (_, i) => `INGE${i + 1}`);
const GEST_GROUPS = Array.from({ length: 23 }, (_, i) => `GEST${i + 1}`);

interface Props {
  onSuccess: () => void;
}

const StudentView: React.FC<Props> = ({ onSuccess }) => {
  const [groupType, setGroupType] = useState<GroupType | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<string>('');
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const validate = () => {
    const errors: { [key: string]: string } = {};
    if (!groupType) errors.groupType = 'Please select your group type.';
    if (!selectedGroup) errors.group = 'Please select your group.';
    if (!selectedTrack) errors.track = 'Please select a track.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      if (storage.hasVoted(selectedGroup)) {
        setError("This group has already submitted a choice. If you think this is an error, please contact your teacher.");
        return;
      }
      setIsConfirming(true);
      setError(null);
    }
  };

  const handleFinalConfirm = () => {
    try {
      if (!groupType || !selectedTrack) return;
      const newVote: Vote = {
        groupName: selectedGroup,
        groupType: groupType,
        track: selectedTrack,
        timestamp: new Date().toLocaleString(),
      };
      storage.saveVote(newVote);
      onSuccess();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setIsConfirming(false);
    }
  };

  const availableGroups = groupType === 'INGE' ? INGE_GROUPS : GEST_GROUPS;

  if (isConfirming) {
    return (
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 animate-in fade-in duration-300">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Confirm your choice</h2>
        <div className="space-y-4 mb-8">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500 uppercase font-semibold tracking-wider">Group</p>
            <p className="text-xl font-medium text-gray-900">{selectedGroup}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500 uppercase font-semibold tracking-wider">Track</p>
            <p className="text-xl font-medium text-gray-900">{selectedTrack}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleFinalConfirm}
            className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors focus:ring-4 focus:ring-blue-200"
          >
            Confirm
          </button>
          <button
            onClick={() => setIsConfirming(false)}
            className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-300 transition-colors focus:ring-4 focus:ring-gray-100"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in duration-500">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Choose your track</h1>
        <p className="text-gray-600 max-w-lg mx-auto leading-relaxed">
          Each group must choose one track for this course. Please select your group and then choose between the Standard track and the Engagement track. One vote per group.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Step 1 */}
      <section>
        <h2 className="text-lg font-semibold mb-4 text-gray-800 flex items-center">
          <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs mr-2">1</span>
          Step 1 – Select your group type
        </h2>
        <div className="grid grid-cols-2 gap-4">
          {(['INGE', 'GEST'] as GroupType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                setGroupType(type);
                setSelectedGroup('');
              }}
              className={`py-4 rounded-xl border-2 transition-all font-bold text-lg ${
                groupType === type
                  ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                  : 'border-gray-200 hover:border-gray-300 text-gray-600'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
        {formErrors.groupType && <p className="text-red-500 text-sm mt-2">{formErrors.groupType}</p>}
      </section>

      {/* Step 2 */}
      {groupType && (
        <section className="animate-in slide-in-from-top-4 duration-300">
          <h2 className="text-lg font-semibold mb-4 text-gray-800 flex items-center">
            <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs mr-2">2</span>
            Step 2 – Select your group
          </h2>
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="w-full p-4 bg-white border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 outline-none transition-colors appearance-none cursor-pointer"
          >
            <option value="">Select your group...</option>
            {availableGroups.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
          {formErrors.group && <p className="text-red-500 text-sm mt-2">{formErrors.group}</p>}
        </section>
      )}

      {/* Step 3 */}
      <section>
        <h2 className="text-lg font-semibold mb-4 text-gray-800 flex items-center">
          <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs mr-2">3</span>
          Step 3 – Choose your track
        </h2>
        <div className="space-y-4">
          <div
            onClick={() => setSelectedTrack('Standard track')}
            className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${
              selectedTrack === 'Standard track'
                ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600'
                : 'border-gray-200 hover:border-gray-300 bg-white'
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold text-lg text-gray-900">Standard track</h3>
              {selectedTrack === 'Standard track' && (
                <div className="bg-blue-600 rounded-full p-1 text-white">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </div>
            <p className="text-gray-600 text-sm">
              Students engage in independent study without organized lectures, with understanding assessed by a final exam mainly featuring multiple-choice questions, promoting self-paced learning.
            </p>
          </div>

          <div
            onClick={() => setSelectedTrack('Engagement track')}
            className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${
              selectedTrack === 'Engagement track'
                ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600'
                : 'border-gray-200 hover:border-gray-300 bg-white'
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold text-lg text-gray-900">Engagement track</h3>
              {selectedTrack === 'Engagement track' && (
                <div className="bg-blue-600 rounded-full p-1 text-white">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </div>
            <p className="text-gray-600 text-sm">
              Students must prepare for each class session, where interactive activities enhance understanding and perspective, with assessments reflecting both preparation and participation.
            </p>
          </div>
        </div>
        {formErrors.track && <p className="text-red-500 text-sm mt-2">{formErrors.track}</p>}
      </section>

      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-4 px-6 rounded-xl font-bold text-lg hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-[0.98] disabled:bg-gray-300 disabled:shadow-none"
      >
        Submit my choice
      </button>
    </form>
  );
};

export default StudentView;
