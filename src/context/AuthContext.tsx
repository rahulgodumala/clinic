import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase/config';
import { UserAccount, UserRole } from '../types/clinic';
import {
  getCurrentUser,
  setCurrentUser,
  getUsers,
  saveUsers,
  INITIAL_USERS,
} from '../utils/storage';

interface AuthContextType {
  firebaseUser: FirebaseUser | null;
  currentUser: UserAccount | null;
  isLoading: boolean;
  signInWithGoogle: (rolePreference?: UserRole) => Promise<UserAccount>;
  signInCustomer: (phoneOrEmail: string, password?: string) => Promise<UserAccount>;
  signInAdmin: (emailOrId: string, password?: string) => Promise<UserAccount>;
  signUpCustomer: (details: {
    name: string;
    phone: string;
    email: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other';
    password?: string;
  }) => Promise<UserAccount>;
  signOut: () => Promise<void>;
  switchDemoUser: (userId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [currentUser, setCurrentUserState] = useState<UserAccount | null>(() => getCurrentUser());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const userDocRef = doc(db, 'users', fbUser.uid);
          const snap = await getDoc(userDocRef);
          const isBootstrappedAdmin =
            fbUser.email?.toLowerCase() === 'rahulgodumala@gmail.com' ||
            fbUser.email?.toLowerCase().includes('admin');

          if (snap.exists()) {
            const data = snap.data() as UserAccount;
            const updated = {
              ...data,
              role: isBootstrappedAdmin ? ('admin' as const) : data.role,
            };
            setCurrentUserState(updated);
            setCurrentUser(updated);
          } else {
            const newUser: UserAccount = {
              id: fbUser.uid,
              name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Clinic Patient',
              email: fbUser.email || '',
              phone: fbUser.phoneNumber || '',
              role: isBootstrappedAdmin ? 'admin' : 'customer',
              createdAt: new Date().toISOString(),
            };
            await setDoc(userDocRef, newUser);
            setCurrentUserState(newUser);
            setCurrentUser(newUser);
          }
        } catch (err) {
          console.warn('Firestore user fetch note:', err);
        }
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Google Sign-In with Firebase Auth
  const signInWithGoogle = async (rolePreference: UserRole = 'customer'): Promise<UserAccount> => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const fbUser = res.user;
      const isBootstrappedAdmin =
        fbUser.email?.toLowerCase() === 'rahulgodumala@gmail.com' ||
        rolePreference === 'admin';

      const userDocRef = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(userDocRef);

      let userProfile: UserAccount;
      if (snap.exists()) {
        userProfile = snap.data() as UserAccount;
        if (isBootstrappedAdmin && userProfile.role !== 'admin') {
          userProfile.role = 'admin';
          await setDoc(userDocRef, userProfile);
        }
      } else {
        userProfile = {
          id: fbUser.uid,
          name: fbUser.displayName || 'Google User',
          email: fbUser.email || '',
          phone: fbUser.phoneNumber || '',
          role: isBootstrappedAdmin ? 'admin' : rolePreference,
          createdAt: new Date().toISOString(),
        };
        await setDoc(userDocRef, userProfile);
      }

      setCurrentUserState(userProfile);
      setCurrentUser(userProfile);
      return userProfile;
    } catch (err) {
      console.error('Google Sign In Error:', err);
      throw err;
    }
  };

  // Customer Login Form handler
  const signInCustomer = async (phoneOrEmail: string, password?: string): Promise<UserAccount> => {
    const clean = phoneOrEmail.trim().toLowerCase();
    const allUsers = getUsers();
    const matched = allUsers.find(
      (u) =>
        u.role === 'customer' &&
        (u.phone === clean || u.email.toLowerCase() === clean)
    );

    if (matched) {
      setCurrentUserState(matched);
      setCurrentUser(matched);
      return matched;
    }

    // Auto-create or login with patient phone
    const newCustomer: UserAccount = {
      id: `CUST-${Math.floor(100 + Math.random() * 900)}`,
      name: phoneOrEmail.includes('@') ? phoneOrEmail.split('@')[0] : `Patient (${phoneOrEmail})`,
      email: phoneOrEmail.includes('@') ? phoneOrEmail : `${phoneOrEmail}@patient.srclinic.com`,
      phone: phoneOrEmail.replace(/\D/g, '') || '9845012345',
      role: 'customer',
      createdAt: new Date().toISOString(),
    };

    saveUsers([newCustomer, ...allUsers]);
    setCurrentUserState(newCustomer);
    setCurrentUser(newCustomer);
    return newCustomer;
  };

  // Administrator Login Form handler (High level clearance)
  const signInAdmin = async (emailOrId: string, password?: string): Promise<UserAccount> => {
    const clean = emailOrId.trim().toLowerCase();
    // Validate credentials: password "admin123" or PIN "1234"
    if (password && password !== 'admin123' && password !== '1234') {
      throw new Error('Invalid administrator password or clearance code.');
    }

    const allUsers = getUsers();
    let admin = allUsers.find((u) => u.role === 'admin' && (u.email.toLowerCase() === clean || u.id === emailOrId));
    if (!admin) {
      admin = INITIAL_USERS.find((u) => u.role === 'admin') || {
        id: 'ADM-01',
        name: 'Dr. Shiva Ranjani',
        email: clean.includes('@') ? clean : 'admin@shivaranjani.com',
        phone: '9845000000',
        role: 'admin',
        designation: 'Chief Audiologist & Clinic Director',
        createdAt: new Date().toISOString(),
      };
    }

    setCurrentUserState(admin);
    setCurrentUser(admin);
    return admin;
  };

  // Customer Sign-Up Form handler
  const signUpCustomer = async (details: {
    name: string;
    phone: string;
    email: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other';
    password?: string;
  }): Promise<UserAccount> => {
    const allUsers = getUsers();
    const newCust: UserAccount = {
      id: `CUST-${Math.floor(100 + Math.random() * 900)}`,
      name: details.name.trim(),
      phone: details.phone.trim(),
      email: details.email.trim(),
      age: details.age,
      gender: details.gender,
      role: 'customer',
      createdAt: new Date().toISOString(),
    };

    saveUsers([newCust, ...allUsers]);
    setCurrentUserState(newCust);
    setCurrentUser(newCust);
    return newCust;
  };

  const signOut = async () => {
    if (firebaseUser) {
      await firebaseSignOut(auth);
    }
    setCurrentUserState(null);
    setCurrentUser(null);
  };

  const switchDemoUser = (userId: string) => {
    const allUsers = getUsers();
    const target = allUsers.find((u) => u.id === userId) || INITIAL_USERS.find((u) => u.id === userId);
    if (target) {
      setCurrentUserState(target);
      setCurrentUser(target);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        currentUser,
        isLoading,
        signInWithGoogle,
        signInCustomer,
        signInAdmin,
        signUpCustomer,
        signOut,
        switchDemoUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
