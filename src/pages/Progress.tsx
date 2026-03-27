import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, BookOpen, Trophy, ArrowRight, Percent } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLearning } from '@/contexts/LearningContext';
import { useNavigate } from 'react-router-dom';
import { mockCourses } from '@/data/courses';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } }),
};

type ProgressStatus = 'all' | 'in_progress' | 'completed' | 'recommended';

const Progress = () => {
  const [tab, setTab] = useState<ProgressStatus>('all');
  const { enrolledCourses, getCourseData, interests } = useLearning();
  const navigate = useNavigate();

  const themes = useMemo(() => [...interests].sort((a, b) => b.value - a.value), [interests]);

  // Combine enrolled courses with mock recommended based on interests
  const allData = useMemo(() => {
    const enrolledIds = new Set(enrolledCourses.map(c => c.id));
    
    const enrolled = enrolledCourses
      .map(c => {
        const course = getCourseData(c.id);
        if (!course) return null;
        return {
          course,
          status: c.status,
          progress: c.progress,
          startedAt: c.startedAt
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    // Simple recommendation for the progress page
    const topCat = themes[0]?.category || 'ai-ml';
    const recommended = mockCourses
      .filter(c => !enrolledIds.has(c.id) && c.category === topCat)
      .slice(0, 4)
      .map(c => ({
        course: c,
        status: 'recommended' as const,
        progress: 0,
        startedAt: ''
      }));

    return [...enrolled, ...recommended];
  }, [enrolledCourses, getCourseData, interests, themes]);

  const filtered = tab === 'all' ? allData : allData.filter((d) => d.status === tab);

  const completedCount = enrolledCourses.filter((d) => d.status === 'completed').length;
  const inProgressCount = enrolledCourses.filter((d) => d.status === 'in_progress').length;
  const avgProgress = enrolledCourses.length > 0
    ? Math.round(enrolledCourses.reduce((sum, d) => sum + d.progress, 0) / enrolledCourses.length)
    : 0;

  const tabs: { key: ProgressStatus; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: allData.length },
    { key: 'in_progress', label: 'In Progress', count: inProgressCount },
    { key: 'completed', label: 'Completed', count: completedCount },
    { key: 'recommended', label: 'Recommended', count: allData.filter(d => d.status === 'recommended').length },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-8">
        <div className="hero-gradient py-12 mb-8">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground mb-3">
              Learning <span className="gradient-text-accent">Progress</span>
            </h1>
            <p className="text-primary-foreground/70 max-w-lg mx-auto">
              Track your learning journey and stay on course
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { icon: BookOpen, label: 'Enrolled Courses', value: enrolledCourses.length, color: 'text-primary' },
              { icon: Clock, label: 'In Progress', value: inProgressCount, color: 'text-accent' },
              { icon: Trophy, label: 'Completed', value: completedCount, color: 'text-secondary' },
              { icon: Percent, label: 'Level Progress', value: `${avgProgress}%`, color: 'text-primary' },
            ].map((s, i) => (
              <motion.div key={s.label} initial="hidden" animate="visible" variants={fadeUp} custom={i} className="stat-card">
                <s.icon className={`w-5 h-5 ${s.color} mb-2`} />
                <div className="text-2xl font-display font-bold">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            {tabs.map((t) => (
              <button
                key={t.key}
                className={`category-chip ${tab === t.key ? 'active' : ''}`}
                onClick={() => setTab(t.key)}
              >
                {t.label} ({t.count})
              </button>
            ))}
          </div>

          {/* Course list */}
          <div className="space-y-4 mb-12">
            {filtered.length > 0 ? filtered.map((item, i) => (
              <motion.div key={item.course.id + item.status} initial="hidden" animate="visible" variants={fadeUp} custom={i}
                className="card-elevated p-5 flex flex-col sm:flex-row sm:items-center gap-4 cursor-pointer hover:shadow-glow transition-all"
                onClick={() => navigate(`/course-content?id=${item.course.id}`)}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{item.course.provider}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      item.status === 'completed' ? 'bg-secondary/20 text-secondary' :
                      item.status === 'in_progress' ? 'bg-accent/20 text-accent' :
                      'bg-primary/10 text-primary'
                    }`}>
                      {item.status === 'in_progress' ? 'In Progress' : item.status === 'completed' ? 'Completed' : 'Recommended'}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-base">{item.course.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-1">{item.course.description}</p>
                </div>
                <div className="flex items-center gap-4 sm:w-48 sm:flex-shrink-0">
                  {item.status !== 'recommended' ? (
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-semibold text-primary">{item.progress}%</span>
                      </div>
                      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${item.progress}%`,
                            background: item.progress === 100 ? 'hsl(170, 60%, 45%)' : 'var(--gradient-primary)',
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <button className="text-sm text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all">
                      Start Course <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                  {item.status === 'completed' && (
                    <CheckCircle2 className="w-6 h-6 text-secondary flex-shrink-0 animate-in zoom-in duration-300" />
                  )}
                </div>
              </motion.div>
            )) : (
              <div className="text-center py-12 bg-muted/20 rounded-2xl border-2 border-dashed border-border">
                <p className="text-muted-foreground">No courses found in this category.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Progress;
