/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { motion } from 'motion/react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  sendPasswordResetEmail,
  updatePassword
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  where, 
  updateDoc 
} from 'firebase/firestore';
import { auth, db } from './firebase';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Hero from './components/Hero';

// কোড স্প্লিটিং ও লেজি লোডিং (FCP ও LCP এক ধাক্কায় কমিয়ে আনার জন্য)
const AboutView = lazy(() => import('./components/AboutView'));
const LeadershipView = lazy(() => import('./components/LeadershipView'));
const DepartmentView = lazy(() => import('./components/DepartmentView'));
const ActivitiesView = lazy(() => import('./components/ActivitiesView'));
const EventPortal = lazy(() => import('./components/EventPortal'));
const GalleryView = lazy(() => import('./components/GalleryView'));
const ContactView = lazy(() => import('./components/ContactView'));
const ComplaintView = lazy(() => import('./components/ComplaintView'));
const DashboardView = lazy(() => import('./components/DashboardView'));
const AuthView = lazy(() => import('./components/AuthView'));

import { UserProfile, Complaint, Ticket, AppNotification } from './types';

interface SparkleParticle {
  id: number;
  left: string;
  top: string;
  size: number;
  color: string;
  delay: number;
  duration: number;
}

// অপ্টিমাইজড লাইটওয়েট স্পার্কল ব্যাকগ্রাউন্ড
function GlobalSparkleBackground() {
  const [particles, setParticles] = useState<SparkleParticle[]>([]);
  const colors = ['#38bdf8', '#818cf8', '#fbbf24', '#34d399', '#f472b6', '#ffffff'];

  useEffect(() => {
    // পেজ ফার্স্ট পেইন্ট হওয়ার সামান্য পরে এটি লোড হবে যেন LCP স্কোর ঠিক থাকে
    const timer = setTimeout(() => {
      // মোবাইল ডিভাইসের লোড কমাতে কণার সংখ্যা ৫০ থেকে কমিয়ে ২৫ করা হয়েছে
      const isMobile = window.innerWidth < 768;
      const count = isMobile ? 20 : 40;

      const generated = Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        size: Math.random() * 10 + 4, 
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 4,
        duration: Math.random() * 3 + 2, 
      }));
      setParticles(generated);
    }, 1000); 

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((p) => (
        <motion.svg
          key={p.id}
          initial={{ scale: 0, opacity: 0, rotate: 0 }}
          animate={{
            scale: [0, 1, 1, 0],
            opacity: [0, 0.5, 0.5, 0],
            rotate: [0, 90, 180],
            y: [0, -30],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeInOut",
          }}
          style={{
            left: p.left,
            top: p.top,
            position: 'absolute',
            width: p.size,
            height: p.size,
            filter: 'drop-shadow(0 0 4px rgba(255,255,255,0.15))'
          }}
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4L12 0Z"
            fill={p.color}
          />
        </motion.svg>
      ))}
    </div>
  );
}

export default function App() {
  const [activeView, setActiveView] = useState<string>('home');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('darkMode') === 'true';
  });

  const [user, setUser] = useState<any | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [registeredTickets, setRegisteredTickets] = useState<Ticket[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          setUserProfile(userDocSnap.data() as UserProfile);
        } else {
          const fallbackProfile: UserProfile = {
            uid: firebaseUser.uid,
            memberId: 'BGI-' + Math.floor(10000 + Math.random() * 90000),
            fullName: firebaseUser.displayName || 'BGI Member',
            email: firebaseUser.email || '',
            phone: '01700000000',
            studentId: '23-00000-1',
            batch: '23',
            department: 'IT Node',
            bloodGroup: 'O+',
            address: 'Dhaka, Bangladesh',
            emergencyContact: '01700000000',
            photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
            role: 'Member',
            membershipStatus: 'Active',
            joinDate: new Date().toISOString(),
            membershipExpiry: new Date(new Date().setFullYear(new Date().getFullYear() + 2)).toISOString(),
            profileCompletion: 80
          };
          await setDoc(userDocRef, fallbackProfile);
          setUserProfile(fallbackProfile);
        }
      } else {
        setUserProfile(null);
        setRegisteredTickets([]);
        setComplaints([]);
        setNotifications([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const regQuery = query(collection(db, 'registrations'), where('userId', '==', user.uid));
    const unsubscribeReg = onSnapshot(regQuery, (snapshot) => {
      const tickets: Ticket[] = [];
      snapshot.forEach((doc) => {
        tickets.push({ id: doc.id, ...doc.data() } as Ticket);
      });
      setRegisteredTickets(tickets);
    });

    const compQuery = query(collection(db, 'complaints'), where('userId', '==', user.uid));
    const unsubscribeComp = onSnapshot(compQuery, (snapshot) => {
      const list: Complaint[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as Complaint);
      });
      setComplaints(list);
    });

    const notQuery = query(collection(db, 'notifications'), where('userId', '==', user.uid));
    const unsubscribeNotif = onSnapshot(notQuery, (snapshot) => {
      const list: AppNotification[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as AppNotification);
      });
      setNotifications(list);
    });

    return () => {
      unsubscribeReg();
      unsubscribeComp();
      unsubscribeNotif();
    };
  }, [user]);

  const handleNavigate = (view: string) => {
    if (view === 'join' || view === 'auth-join') {
      window.open('https://forms.gle/u5mGxcKSQNAtu7cm9', '_blank');
      return;
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const handleResetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const handleLogout = async () => {
    await signOut(auth);
    handleNavigate('home');
  };

  const handleRegisterEvent = async (event: any) => {
    if (!user) return;
    const ticketId = 'TKT-' + Math.floor(100000 + Math.random() * 900000);
    const seatNumber = 'S-' + Math.floor(1 + Math.random() * 80);

    const newTicket = {
      userId: user.uid,
      eventId: event.id,
      eventTitle: event.title,
      eventDate: event.date,
      eventVenue: event.venue,
      ticketId,
      qrCode: 'BGI-ENCRYPTED-AUTHENTICATED-SECTOKEN',
      status: 'Active',
      paymentStatus: 'Free',
      seatNumber,
      timestamp: new Date().toISOString()
    };

    await addDoc(collection(db, 'registrations'), newTicket);
    await addDoc(collection(db, 'notifications'), {
      userId: user.uid,
      title: 'Event Ticket Generated',
      message: `Successfully booked Seat ${seatNumber} for "${event.title}". Download your pass details inside the Event Portal.`,
      read: false,
      timestamp: new Date().toISOString()
    });
  };

  const handleSubmitComplaint = async (complaintData: any) => {
    if (!user) return;
    await addDoc(collection(db, 'complaints'), {
      userId: user.uid,
      ...complaintData
    });
    await addDoc(collection(db, 'notifications'), {
      userId: user.uid,
      title: 'Complaint Docket Filed',
      message: `Your dispute ticket titled "${complaintData.subject}" is logged.`,
      read: false,
      timestamp: new Date().toISOString()
    });
  };

  const handleMarkNotificationRead = async (id: string) => {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  };

  const handleUpdateProfile = async (profileData: Partial<UserProfile>) => {
    if (!user) return;
    await updateDoc(doc(db, 'users', user.uid), { ...profileData, profileCompletion: 100 });
    setUserProfile(prev => prev ? { ...prev, ...profileData, profileCompletion: 100 } : null);
  };

  const handleChangePassword = async (pass: string) => {
    if (auth.currentUser) {
      await updatePassword(auth.currentUser, pass);
    }
  };

  // সাব-ভিউ লোড হওয়ার সময় দেখানোর জন্য লাইটওয়েট শিমার
  const ViewFallback = () => (
    <div className="flex items-center justify-center min-h-[40vh]">
      <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] transition-colors duration-300 flex flex-col justify-between relative overflow-hidden z-0">
      
      <GlobalSparkleBackground />

      <div className="absolute top-[-10%] left-[10%] w-[400px] h-[400px] bg-indigo-500/10 dark:bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-[-10%] right-[10%] w-[500px] h-[500px] bg-blue-600/5 dark:bg-blue-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>

      <Navbar 
        activeView={activeView}
        onNavigate={handleNavigate}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        user={user}
        userProfile={userProfile}
        onLogout={handleLogout}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
      />

      <main className="flex-grow pt-16 relative z-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
            <span className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></span>
            <span className="text-xs font-mono tracking-widest text-indigo-500 uppercase">Synchronizing with BGI Cluster</span>
          </div>
        ) : (
          <Suspense fallback={<ViewFallback />}>
            {activeView === 'home' && <Hero onNavigate={handleNavigate} />}

            {activeView.startsWith('about-') && (
              <AboutView initialSubView={activeView.split('-')[1] || 'know'} onNavigate={handleNavigate} />
            )}

            {activeView === 'leadership' && <LeadershipView />}

            {(activeView === 'departments' || activeView.startsWith('dept-')) && (
              <DepartmentView initialDeptId={activeView.startsWith('dept-') ? activeView.split('-')[1] : undefined} />
            )}

            {activeView === 'activities' && <ActivitiesView />}

            {(activeView === 'events' || activeView === 'tickets') && (
              <EventPortal user={user} userProfile={userProfile} onNavigate={handleNavigate} registeredTickets={registeredTickets} onRegisterEvent={handleRegisterEvent} />
            )}

            {activeView === 'gallery' && <GalleryView />}

            {activeView === 'contact' && <ContactView />}

            {activeView === 'complaint' && (
              <ComplaintView user={user} userProfile={userProfile} onNavigate={handleNavigate} complaints={complaints} onSubmitComplaint={handleSubmitComplaint} />
            )}

            {activeView === 'dashboard' && user && (
              <DashboardView user={user} userProfile={userProfile} notifications={notifications} onMarkNotificationRead={handleMarkNotificationRead} onUpdateProfile={handleUpdateProfile} onChangePassword={handleChangePassword} />
            )}

            {activeView === 'auth-login' && (
              <AuthView onLogin={handleLogin} onNavigate={handleNavigate} onResetPassword={handleResetPassword} />
            )}
          </Suspense>
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}