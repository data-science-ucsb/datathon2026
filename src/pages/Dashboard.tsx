import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { collection, doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { CURRENT_EVENT_YEAR, registrationsCollection } from '../firebase/eventYear';
import StudentDashboard from './StudentDashboard';
import OrganizerDashboard from './OrganizerDashboard';
import { motion } from 'framer-motion';

interface Registration {
  uid: string;
  email: string;
  name?: string;
  school?: string;
  year?: string;
  major?: string;
  phone?: string | null;
  smsOptIn?: boolean;
  dietaryRestrictions?: string;
  hasTeam?: string;
  hackathonExperience?: number;
  codingExperience?: number;
  heardFrom?: string;
  status: string;
  role: string;
  createdAt: string;
  emailVerified: boolean;
  applicationCompleted: boolean;
  isCheckedIn?: boolean;
  eventYear?: number;
}

const Dashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [userRole, setUserRole] = useState<string>('student');
  const [userRegistration, setUserRegistration] = useState<Registration | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState<number>(CURRENT_EVENT_YEAR);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    let cancelled = false;
    let unsubscribeUser: (() => void) | undefined;

    (async () => {
      // Organizer roles set on a 2026 account still count, and a 2026 account means a returning student.
      let legacy: Registration | null = null;
      try {
        const legacyDoc = await getDoc(doc(db, registrationsCollection(2026), currentUser.uid));
        legacy = legacyDoc.exists() ? (legacyDoc.data() as Registration) : null;
      } catch (error) {
        console.error('Error reading 2026 registration:', error);
      }
      if (cancelled) return;

      // Real-time listener for this year's registration
      unsubscribeUser = onSnapshot(
        doc(db, registrationsCollection(), currentUser.uid),
        (userDoc) => {
          const userData = userDoc.exists() ? (userDoc.data() as Registration) : null;
          const role =
            userData?.role === 'organizer' || legacy?.role === 'organizer' ? 'organizer' : userData?.role || 'student';

          if (!userData && role !== 'organizer') {
            if (!legacy) {
              console.error('No user document found!');
              setLoading(false);
              return;
            }
            // A returning student registers again for this year with a fresh doc; their 2026 doc is left as it was.
            // The listener fires again once the new doc exists.
            setDoc(doc(db, registrationsCollection(), currentUser.uid), {
              uid: currentUser.uid,
              email: currentUser.email ?? legacy.email,
              status: 'incomplete',
              role: 'student',
              eventYear: CURRENT_EVENT_YEAR,
              createdAt: new Date().toISOString(),
              applicationCompleted: false,
              isCheckedIn: false,
            }).catch((error) => {
              console.error('Error creating this year\'s registration:', error);
              setLoading(false);
            });
            return;
          }

          setUserRole(role);
          setUserRegistration(userData ?? legacy);
          setLoading(false);
        },
        (error) => {
          console.error('Error fetching user registration:', error);
          setLoading(false);
        }
      );
    })();

    return () => {
      cancelled = true;
      unsubscribeUser?.();
    };
  }, [currentUser, navigate]);

  // Separate effect for organizer registrations list
  useEffect(() => {
    if (userRole !== 'organizer') {
      setRegistrations(userRegistration ? [userRegistration] : []);
      return;
    }

    // Real-time listener for the selected year's registrations (organizer only)
    const unsubscribeRegistrations = onSnapshot(
      collection(db, registrationsCollection(selectedYear)),
      (snapshot) => {
        const regs: Registration[] = [];
        snapshot.forEach((doc) => {
          regs.push(doc.data() as Registration);
        });
        setRegistrations(regs);
      },
      (error) => {
        console.error('Error fetching registrations:', error);
      }
    );

    return () => unsubscribeRegistrations();
  }, [userRole, userRegistration, selectedYear]);

  if (loading) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen bg-[#151a2d] font-text pt-24 px-6 flex items-center justify-center"
      >
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#fcd20f] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#9aa0b4] text-lg">Loading your dashboard...</p>
        </div>
      </motion.div>
    );
  }

  // Route to appropriate dashboard based on role
  if (userRole === 'organizer') {
    return (
      <OrganizerDashboard
        registrations={registrations}
        selectedYear={selectedYear}
        onYearChange={setSelectedYear}
      />
    );
  }

  return (
    <StudentDashboard 
      userRegistration={userRegistration!} 
      currentUserId={currentUser!.uid}
      onRefresh={() => {}} // No longer needed since we have real-time updates
    />
  );
};

export default Dashboard;