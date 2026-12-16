import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { doc, setDoc } from 'firebase/firestore';
import { CURRENT_EVENT_YEAR, registrationsCollection } from '../firebase/eventYear';
import { db, auth } from '../firebase/config';
import { signOut } from 'firebase/auth';
import toast, { Toaster } from 'react-hot-toast';
import AuthShell, { AuthDivider, FormError } from '../components/AuthShell';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

const Register: React.FC = () => {
  const [email, setEmail] = useState('');
  const [confirmEmail, setConfirmEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [countdown, setCountdown] = useState(3);

  const { signup } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (success && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (success && countdown === 0) {
      navigate('/login');
    }
  }, [success, countdown, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (email !== confirmEmail) {
      setError('Emails do not match');
      toast.error('Emails do not match');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      setError('');
      setLoading(true);

      // Create the account (this automatically signs them in)
      const userCredential = await signup(email, password);

      // Save user data to Firestore
      await setDoc(doc(db, registrationsCollection(), userCredential.user.uid), {
        uid: userCredential.user.uid,
        email: email,
        status: 'incomplete',
        role: 'student',
        eventYear: CURRENT_EVENT_YEAR,
        createdAt: new Date().toISOString(),
        applicationCompleted: false,
        isCheckedIn: false
      });

      // IMPORTANT: Sign them out immediately after registration
      await signOut(auth);

      toast.success('Account created successfully!');
      setSuccess(true);
    } catch (err: any) {
      let errorMessage = 'Failed to create account. Please try again.';

      if (err.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already in use. Please sign in instead.';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Please enter a valid email address.';
      } else if (err.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Please use a stronger password.';
      } else if (err.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your connection.';
      }

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <AuthShell
        title="Your account is ready"
        subtitle={`Taking you to the login page in ${countdown}…`}
        photo="team"
        photoAlt="Students sharing snacks around a table at the datathon"
      >
        <p className="mb-6 text-[15px] leading-relaxed text-[#f6f4ee]/80">
          Log in with the same email and password to fill out your application for UCSB Datathon {CURRENT_EVENT_YEAR}.
        </p>
        <Button asChild size="lg" className="w-full">
          <Link to="/login">Log in now</Link>
        </Button>
      </AuthShell>
    );
  }

  const fields = [
    { id: 'reg-email', label: 'Email', type: 'email', value: email, set: setEmail, auto: 'email', placeholder: 'you@ucsb.edu' },
    { id: 'reg-email-confirm', label: 'Confirm email', type: 'email', value: confirmEmail, set: setConfirmEmail, auto: 'email', placeholder: 'you@ucsb.edu' },
    { id: 'reg-password', label: 'Password', type: 'password', value: password, set: setPassword, auto: 'new-password', placeholder: 'At least 6 characters' },
    { id: 'reg-password-confirm', label: 'Confirm password', type: 'password', value: confirmPassword, set: setConfirmPassword, auto: 'new-password', placeholder: '' },
  ];

  return (
    <>
      <Toaster position="top-center" />
      <AuthShell
        title="Create your account"
        subtitle={`Sign up for UCSB Datathon ${CURRENT_EVENT_YEAR}. You'll fill out the application after you log in.`}
        photo="team"
        photoAlt="Students sharing snacks around a table at the datathon"
      >
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.id} className="space-y-2">
              <Label htmlFor={f.id}>{f.label}</Label>
              <Input
                id={f.id}
                type={f.type}
                autoComplete={f.auto}
                value={f.value}
                onChange={(e) => f.set(e.target.value)}
                required
                placeholder={f.placeholder}
              />
            </div>
          ))}
          <div className="sm:col-span-2">
            <FormError message={error} />
          </div>
          <Button type="submit" size="lg" className="w-full sm:col-span-2" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </Button>
        </form>

        <AuthDivider label="Already have an account?" />
        <Button asChild variant="outline" size="lg" className="w-full">
          <Link to="/login">Log in</Link>
        </Button>
      </AuthShell>
    </>
  );
};

export default Register;
