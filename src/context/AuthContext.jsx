import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';
import { auth, googleProvider, hasValidConfig } from '../firebase/config';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [isFirebaseConfigured, setIsFirebaseConfigured] = useState(hasValidConfig());

  // 1. Sign up with Name, Email & Password + Send Real Firebase Verification Email
  const signup = async (name, email, password) => {
    setAuthError('');
    if (!auth) {
      const err = new Error('Firebase credentials not set up. Please enter your Firebase config keys.');
      setAuthError(err.message);
      throw err;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update display name
      if (name && userCredential.user) {
        await updateProfile(userCredential.user, {
          displayName: name,
          photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=0e3422`
        });
      }

      // Send real email verification to user's actual inbox
      try {
        await sendEmailVerification(userCredential.user);
      } catch (emailErr) {
        console.warn('sendEmailVerification notice:', emailErr);
      }

      return userCredential.user;
    } catch (err) {
      setAuthError(mapFirebaseError(err.code || err.message));
      throw err;
    }
  };

  // 2. Resend Firebase Email Verification
  const sendVerificationEmailAgain = async () => {
    setAuthError('');
    if (!auth?.currentUser) {
      throw new Error('No user is currently signed in.');
    }

    try {
      await sendEmailVerification(auth.currentUser);
      return true;
    } catch (err) {
      setAuthError(mapFirebaseError(err.code || err.message));
      throw err;
    }
  };

  // 3. Check if user clicked the email link in their inbox
  const checkEmailVerified = async () => {
    if (!auth?.currentUser) return false;
    try {
      // Reload Firebase user token directly from Firebase servers
      await auth.currentUser.reload();
      const updatedUser = { ...auth.currentUser };
      setCurrentUser(auth.currentUser);
      return auth.currentUser.emailVerified;
    } catch (err) {
      console.error('Error reloading user:', err);
      return false;
    }
  };

  // 4. Sign in with Email & Password
  const login = async (email, password) => {
    setAuthError('');
    if (!auth) {
      const err = new Error('Firebase credentials not set up.');
      setAuthError(err.message);
      throw err;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (err) {
      setAuthError(mapFirebaseError(err.code || err.message));
      throw err;
    }
  };

  // 5. Sign in with Google Popup
  const loginWithGoogle = async () => {
    setAuthError('');
    if (!auth || !googleProvider) {
      const err = new Error('Google Auth provider not ready. Make sure Google Sign-in is enabled in Firebase Console.');
      setAuthError(err.message);
      throw err;
    }

    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (err) {
      setAuthError(mapFirebaseError(err.code || err.message));
      throw err;
    }
  };

  // 6. Send Password Reset Email
  const resetPassword = async (email) => {
    setAuthError('');
    if (!auth) throw new Error('Firebase is not initialized.');

    try {
      await sendPasswordResetEmail(auth, email);
      return true;
    } catch (err) {
      setAuthError(mapFirebaseError(err.code || err.message));
      throw err;
    }
  };

  // 7. Update User Profile Info
  const updateUserProfile = async (displayName, photoURL) => {
    if (!auth?.currentUser) return;
    try {
      await updateProfile(auth.currentUser, { displayName, photoURL });
      await auth.currentUser.reload();
      setCurrentUser(auth.currentUser);
    } catch (err) {
      setAuthError(mapFirebaseError(err.code || err.message));
      throw err;
    }
  };

  // 8. Sign Out
  const logout = async () => {
    setAuthError('');
    if (auth) {
      await signOut(auth);
    }
    setCurrentUser(null);
  };

  // Save new Firebase Config directly from the app
  const saveFirebaseConfig = (config) => {
    localStorage.setItem('knot_firebase_custom_config', JSON.stringify(config));
    window.location.reload();
  };

  // On Auth state changed
  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = {
    currentUser,
    loading,
    authError,
    setAuthError,
    isFirebaseConfigured,
    signup,
    login,
    loginWithGoogle,
    resetPassword,
    sendVerificationEmailAgain,
    checkEmailVerified,
    updateUserProfile,
    logout,
    saveFirebaseConfig
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

function mapFirebaseError(code) {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'This email address is already registered in Firebase. Please sign in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please verify your credentials.';
    case 'auth/too-many-requests':
      return 'Access temporarily blocked due to many failed attempts. Please try again later or reset password.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/unauthorized-domain':
      return 'Domain unauthorized: Please add "localhost" in Firebase Console > Authentication > Settings > Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'Email/Password provider is not enabled in Firebase Console. Go to Firebase Console > Authentication > Sign-in method and enable Email/Password.';
    default:
      return code || 'An authentication error occurred.';
  }
}
