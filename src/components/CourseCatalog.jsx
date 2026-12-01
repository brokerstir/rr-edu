import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchUserEnrollments } from '../services/dbService';
import EnrollmentModal from './EnrollmentModal';

const COURSES = [
  {
    id: 'ib_math_aa_sl',
    title: 'IB Mathematics AA SL',
    category: 'Mathematics',
    description: 'Analysis and Approaches Standard Level. Complete question bank covering Analysis, Calculus, and Functions.',
    questionCount: 346,
    status: 'available', // 'available' | 'locked'
    badge: 'Open'
  },
  {
    id: 'ib_math_ai_sl',
    title: 'IB Mathematics AI SL',
    category: 'Mathematics',
    description: 'Applications and Interpretation Standard Level with heavy focus on Modeling and Statistics.',
    questionCount: 160,
    status: 'available',
    badge: 'Open'
  },
  {
    id: 'ib_math_aa_hl',
    title: 'IB Mathematics AA HL',
    category: 'Mathematics',
    description: 'Higher Level extension including Proof, Complex Numbers, Vector Spaces, and Differential Equations.',
    questionCount: 240,
    status: 'locked',
    badge: 'Coming Soon'
  },
  {
    id: 'ib_math_ai_hl',
    title: 'IB Mathematics AI HL',
    category: 'Mathematics',
    description: 'Applications and Interpretation Higher Level with advanced modeling, matrices, graph theory, and statistics.',
    questionCount: 220,
    status: 'locked',
    badge: 'Coming Soon'
  }
];

export default function CourseCatalog({ onSelectCourse, onBackToLanding, onLaunchIqTest, user: userProp }) {
  const { user: authUser } = useAuth();
  const user = userProp !== undefined ? userProp : authUser;

  const [enrolledCourseIds, setEnrolledCourseIds] = useState(new Set());
  const [enrollingCourse, setEnrollingCourse] = useState(null);

  // Fetch logged-in user's enrolled courses on mount / when auth user changes
  useEffect(() => {
    let isMounted = true;

    async function loadEnrollments() {
      if (!user) {
        if (isMounted) {
          setEnrolledCourseIds(new Set());
        }
        return;
      }

      try {
        const enrollments = await fetchUserEnrollments(user);
        if (isMounted) {
          const ids = new Set(enrollments.map(e => e.courseId));
          setEnrolledCourseIds(ids);
        }
      } catch (err) {
        console.error('Error fetching enrollments for catalog:', err);
      }
    }

    loadEnrollments();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const handleCourseAction = (course) => {
    if (enrolledCourseIds.has(course.id)) {
      // User HAS already started the course: resume directly
      onSelectCourse(course);
    } else {
      // User has NOT started the course: open EnrollmentModal
      setEnrollingCourse(course);
    }
  };

  const handleEnrollSuccess = (course) => {
    setEnrolledCourseIds(prev => new Set([...prev, course.id]));
    setEnrollingCourse(null);
    onSelectCourse(course);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      
      {/* Top Header */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-5">
        <button
          onClick={onBackToLanding}
          className="text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          ← Back to Overview
        </button>
        <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
          Course Catalog
        </span>
      </div>

      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-3xl font-extrabold text-white">Select a Course</h1>
        <p className="text-slate-400 text-sm">
          Choose a subject below to launch practice sessions and track your progress.
        </p>
      </div>

      {/* Adaptive IQ Benchmark Entry Card */}
      {onLaunchIqTest && (
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 rounded-2xl p-6 sm:p-7 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                NEW · Cognitive Assessment
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-full">
                CAT-IRT Engine
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                ~15 Mins
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Adaptive IQ Benchmark
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Measure your latent trait aptitude (&theta;) across Matrix & Spatial Reasoning, Quantitative Deduction, and Working Memory. Powered by real-time Item Response Theory with zero ceiling effect.
            </p>
          </div>
          <button
            onClick={onLaunchIqTest}
            className="whitespace-nowrap px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-indigo-600/25 transition-all hover:scale-102 flex items-center gap-2"
          >
            <span>Launch IQ Benchmark</span>
            <span>→</span>
          </button>
        </div>
      )}

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
        {COURSES.map(c => {
          const isUnlocked = c.status === 'available';
          const isEnrolled = enrolledCourseIds.has(c.id);

          return (
            <div
              key={c.id}
              className={`bg-slate-900 border rounded-2xl p-6 flex flex-col justify-between transition-all ${
                isUnlocked ? 'border-slate-800 hover:border-indigo-500/50 shadow-xl' : 'border-slate-800/60 opacity-60'
              }`}
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md">
                    {c.category}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    isEnrolled
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : isUnlocked 
                        ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' 
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {isEnrolled ? '✓ Enrolled' : c.badge}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-white">{c.title}</h2>
                <p className="text-xs text-slate-400 leading-relaxed">{c.description}</p>
              </div>

              <div className="pt-6 border-t border-slate-800/80 mt-6 flex items-center justify-between">
                
                {isUnlocked ? (
                  isEnrolled ? (
                    <button
                      onClick={() => handleCourseAction(c)}
                      className="py-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                    >
                      Resume Course →
                    </button>
                  ) : (
                    <button
                      onClick={() => handleCourseAction(c)}
                      className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                    >
                      Start Course →
                    </button>
                  )
                ) : (
                  <span className="text-xs font-semibold text-slate-500">
                    🔒 Locked
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Enrollment Modal */}
      {enrollingCourse && (
        <EnrollmentModal
          course={enrollingCourse}
          isOpen={Boolean(enrollingCourse)}
          onClose={() => setEnrollingCourse(null)}
          onEnrollSuccess={handleEnrollSuccess}
        />
      )}

    </div>
  );
}