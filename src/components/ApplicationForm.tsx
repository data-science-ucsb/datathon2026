import React, { useState, useEffect } from 'react';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { CURRENT_EVENT_YEAR, registrationsCollection } from '../firebase/eventYear';
import { db } from '../firebase/config';
import toast, { Toaster } from 'react-hot-toast';
import ApplicationConfirmation from './dashboard/ApplicationConfirmation';

interface ApplicationFormProps {
  uid: string;
  onComplete: () => void;
  onExit?: () => void;
}

const ApplicationForm: React.FC<ApplicationFormProps> = ({ uid, onComplete, onExit }) => {
  const [name, setName] = useState('');
  const [school, setSchool] = useState('');
  const [year, setYear] = useState('');
  const [major, setMajor] = useState('');
  const [phone, setPhone] = useState('');
  const [smsOptIn, setSmsOptIn] = useState(false);
  const [dietaryRestrictions, setDietaryRestrictions] = useState('');
  const [hasTeam, setHasTeam] = useState('');
  const [hackathonExperience, setHackathonExperience] = useState<number>(0);
  const [codingExperience, setCodingExperience] = useState<number>(0);
  const [heardFrom, setHeardFrom] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [initialLoad, setInitialLoad] = useState(true);
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    // Load existing draft data if available
    const loadDraft = async () => {
      try {
        const userDoc = await getDoc(doc(db, registrationsCollection(), uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setName(data.name || '');
          setSchool(data.school || '');
          setYear(data.year || '');
          setMajor(data.major || '');
          setPhone(data.phone || '');
          setSmsOptIn(data.smsOptIn === true);
          setDietaryRestrictions(data.dietaryRestrictions || '');
          setHasTeam(data.hasTeam || '');
          setHackathonExperience(data.hackathonExperience || 0);
          setCodingExperience(data.codingExperience || 0);
          setHeardFrom(data.heardFrom || '');
        }
      } catch (err) {
        console.error('Error loading draft:', err);
      } finally {
        setInitialLoad(false);
      }
    };

    loadDraft();
  }, [uid]);

  const handleSaveAndExit = async () => {
    setSaving(true);
    setError('');

    try {
      await updateDoc(doc(db, registrationsCollection(), uid), {
        name: name || null,
        school: school || null,
        year: year || null,
        major: major || null,
        phone: phone || null,
        smsOptIn,
        dietaryRestrictions: dietaryRestrictions || null,
        hasTeam: hasTeam || null,
        hackathonExperience: hackathonExperience || null,
        codingExperience: codingExperience || null,
        heardFrom: heardFrom || null,
        lastSavedAt: new Date().toISOString(),
      });

      setTimeout(() => {
        if (onExit) onExit();
      }, 1000);
    } catch (err: any) {
      toast.error('Failed to save progress');
      setError(err.message || 'Failed to save progress');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (hackathonExperience === 0 || codingExperience === 0) {
      setError('Please select your experience levels');
      toast.error('Please select your experience levels');
      return;
    }

    if (smsOptIn && phone.length < 10) {
      setError('Enter a phone number to get text notifications');
      toast.error('Enter a phone number to get text notifications');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await updateDoc(doc(db, registrationsCollection(), uid), {
        name,
        school,
        year,
        major,
        phone: phone || null,
        smsOptIn,
        dietaryRestrictions,
        hasTeam,
        hackathonExperience,
        codingExperience,
        heardFrom,
        status: 'submitted',
        applicationCompleted: true,
        applicationSubmittedAt: new Date().toISOString()
      });

      setShowConfirmation(true);
    } catch (err: any) {
      toast.error('Failed to submit application');
      setError(err.message || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoad) {
    return (
      <div className="font-text bg-[#1a2038] border border-[#f6f4ee]/[0.08] rounded-[28px] p-6 sm:p-10 text-[#f6f4ee] flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#fcd20f] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading application...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="font-text bg-[#1a2038] border border-[#f6f4ee]/[0.08] rounded-[28px] p-6 sm:p-10 text-[#f6f4ee]">
      <Toaster position="top-center" />
      {showConfirmation && (
        <ApplicationConfirmation
          firstName={name.trim().split(/\s+/)[0] || undefined}
          onClose={onComplete}
        />
      )}

      <div className="mb-6">
        <h2 className="font-display text-[34px] leading-tight tracking-[-0.03em] mb-2">Complete your application</h2>
        <p className="text-[#9aa0b4]">Tell us about yourself to finish registering for UCSB Datathon {CURRENT_EVENT_YEAR}.</p>
        <p className="text-sm text-[#fcd20f] mt-2">Use “Save and exit” to keep a draft and finish later.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Full Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full h-11 px-4 rounded-xl bg-[#f6f4ee]/[0.04] border border-[#f6f4ee]/[0.12] text-[#f6f4ee] hover:border-[#f6f4ee]/25 focus:outline-none focus:border-[#fcd20f]/70 focus:ring-2 focus:ring-[#fcd20f]/25 transition-colors"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">School/University *</label>
            <input
              type="text"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              required
              className="w-full h-11 px-4 rounded-xl bg-[#f6f4ee]/[0.04] border border-[#f6f4ee]/[0.12] text-[#f6f4ee] hover:border-[#f6f4ee]/25 focus:outline-none focus:border-[#fcd20f]/70 focus:ring-2 focus:ring-[#fcd20f]/25 transition-colors"
              placeholder="UC Santa Barbara"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Year *</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              required
              className="w-full h-11 px-4 rounded-xl bg-[#f6f4ee]/[0.04] border border-[#f6f4ee]/[0.12] text-[#f6f4ee] hover:border-[#f6f4ee]/25 focus:outline-none focus:border-[#fcd20f]/70 focus:ring-2 focus:ring-[#fcd20f]/25 transition-colors"
            >
              <option value="">Select Year</option>
              <option value="Freshman">Freshman</option>
              <option value="Sophomore">Sophomore</option>
              <option value="Junior">Junior</option>
              <option value="Senior">Senior</option>
              <option value="Graduate">Graduate</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Major *</label>
            <input
              type="text"
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              required
              className="w-full h-11 px-4 rounded-xl bg-[#f6f4ee]/[0.04] border border-[#f6f4ee]/[0.12] text-[#f6f4ee] hover:border-[#f6f4ee]/25 focus:outline-none focus:border-[#fcd20f]/70 focus:ring-2 focus:ring-[#fcd20f]/25 transition-colors"
              placeholder="Computer Science"
            />
          </div>
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium mb-2">
            Phone Number {smsOptIn ? '*' : '(Optional)'}
          </label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
            required={smsOptIn}
            minLength={smsOptIn ? 10 : undefined}
            className="w-full h-11 px-4 rounded-xl bg-[#f6f4ee]/[0.04] border border-[#f6f4ee]/[0.12] text-[#f6f4ee] hover:border-[#f6f4ee]/25 focus:outline-none focus:border-[#fcd20f]/70 focus:ring-2 focus:ring-[#fcd20f]/25 transition-colors"
            placeholder="1234567890"
          />
          <label className="mt-3 flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={smsOptIn}
              onChange={(e) => setSmsOptIn(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#fcd20f]"
            />
            <span className="text-sm text-[#9aa0b4]">
              Text me updates about UCSB Datathon {CURRENT_EVENT_YEAR} at this number. Message and data rates may apply.
            </span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Dietary Restrictions</label>
          <textarea
            value={dietaryRestrictions}
            onChange={(e) => setDietaryRestrictions(e.target.value)}
            className="w-full h-11 px-4 rounded-xl bg-[#f6f4ee]/[0.04] border border-[#f6f4ee]/[0.12] text-[#f6f4ee] hover:border-[#f6f4ee]/25 focus:outline-none focus:border-[#fcd20f]/70 focus:ring-2 focus:ring-[#fcd20f]/25 transition-colors"
            placeholder="e.g., Vegetarian, Vegan, Gluten-Free, Nut Allergy, etc."
            rows={2}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Do you have a team? *</label>
          <select
            value={hasTeam}
            onChange={(e) => setHasTeam(e.target.value)}
            required
            className="w-full h-11 px-4 rounded-xl bg-[#f6f4ee]/[0.04] border border-[#f6f4ee]/[0.12] text-[#f6f4ee] hover:border-[#f6f4ee]/25 focus:outline-none focus:border-[#fcd20f]/70 focus:ring-2 focus:ring-[#fcd20f]/25 transition-colors"
          >
            <option value="">Select an option</option>
            <option value="yes">Yes, I have a team</option>
            <option value="no">No, I'm looking for a team</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-3">
            Hackathon Experience Level * <span className="text-gray-500">(1 = Beginner, 5 = Expert)</span>
          </label>
          <div className="flex items-center justify-between gap-2">
            {[1, 2, 3, 4, 5].map((level) => (
              <label
                key={level}
                className="flex-1 cursor-pointer"
              >
                <input
                  type="radio"
                  name="hackathonExperience"
                  value={level}
                  checked={hackathonExperience === level}
                  onChange={(e) => setHackathonExperience(Number(e.target.value))}
                  className="sr-only"
                />
                <div className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${hackathonExperience === level
                  ? 'border-[#fcd20f] bg-[#fcd20f]/20'
                  : 'border-[#f6f4ee]/[0.12] bg-[#f6f4ee]/[0.03] hover:border-[#f6f4ee]/25'
                  }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold transition-all ${hackathonExperience === level
                    ? 'bg-[#fcd20f] text-[#151a2d] scale-110'
                    : 'bg-[#273f87] text-[#9aa0b4]'
                    }`}>
                    {level}
                  </div>
                  <span className="text-xs text-gray-500">
                    {level === 1 ? 'Beginner' : level === 5 ? 'Expert' : ''}
                  </span>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-3">
            Coding Experience Level * <span className="text-gray-500">(1 = Beginner, 5 = Expert)</span>
          </label>
          <div className="flex items-center justify-between gap-2">
            {[1, 2, 3, 4, 5].map((level) => (
              <label
                key={level}
                className="flex-1 cursor-pointer"
              >
                <input
                  type="radio"
                  name="codingExperience"
                  value={level}
                  checked={codingExperience === level}
                  onChange={(e) => setCodingExperience(Number(e.target.value))}
                  className="sr-only"
                />
                <div className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${codingExperience === level
                  ? 'border-[#fcd20f] bg-[#fcd20f]/20'
                  : 'border-[#f6f4ee]/[0.12] bg-[#f6f4ee]/[0.03] hover:border-[#f6f4ee]/25'
                  }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold transition-all ${codingExperience === level
                    ? 'bg-[#fcd20f] text-[#151a2d] scale-110'
                    : 'bg-[#273f87] text-[#9aa0b4]'
                    }`}>
                    {level}
                  </div>
                  <span className="text-xs text-gray-500">
                    {level === 1 ? 'Beginner' : level === 5 ? 'Expert' : ''}
                  </span>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Where did you hear about this event? *</label>
          <select
            value={heardFrom}
            onChange={(e) => setHeardFrom(e.target.value)}
            required
            className="w-full h-11 px-4 rounded-xl bg-[#f6f4ee]/[0.04] border border-[#f6f4ee]/[0.12] text-[#f6f4ee] hover:border-[#f6f4ee]/25 focus:outline-none focus:border-[#fcd20f]/70 focus:ring-2 focus:ring-[#fcd20f]/25 transition-colors"
          >
            <option value="">Select an option</option>
            <option value="Data Science UCSB Weekly Newsletter">Data Science UCSB Weekly Newsletter</option>
            <option value="UCSB Mailing List">UCSB Mailing List</option>
            <option value="In-Class Presentation/Message">In-Class Presentation/Message</option>
            <option value="DevPost">DevPost</option>
            <option value="Data Science UCSB website">Data Science UCSB website</option>
            <option value="Word of Mouth">Word of Mouth</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={handleSaveAndExit}
            disabled={saving}
            className="flex-1 h-12 px-6 rounded-full border border-[#f6f4ee]/20 text-[#f6f4ee] hover:border-[#f6f4ee]/45 hover:bg-[#f6f4ee]/[0.06] hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                Save & Exit
              </>
            )}
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex-1 h-12 px-6 rounded-full bg-[#fcd20f] text-[#151a2d] hover:bg-[#ffdd3d] hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Submitting...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Submit Application
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ApplicationForm;