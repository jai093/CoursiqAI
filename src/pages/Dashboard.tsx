import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useLearning } from '@/contexts/LearningContext';
import { useNavigate } from 'react-router-dom';
import { BarChart3, BookOpen, Map, TrendingUp, Target, Clock, Sparkles, ArrowRight, Flame, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { mockCourses } from '@/data/courses';
import { toast } from 'sonner';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.4 } }),
};

const COLORS = ['hsl(230, 80%, 56%)', 'hsl(170, 60%, 45%)', 'hsl(36, 95%, 55%)', 'hsl(0, 72%, 51%)', 'hsl(260, 70%, 60%)', 'hsl(200, 70%, 50%)'];

const Dashboard = () => {
  const { user } = useAuth();
  const { enrolledCourses, interests, activityLogs } = useLearning();
  const navigate = useNavigate();

  // Calculate dynamic stats
  const inProgress = enrolledCourses.filter(c => c.status === 'in_progress');
  const completed = enrolledCourses.filter(c => c.status === 'completed');
  const totalHours = enrolledCourses.reduce((sum, c) => sum + (c.hoursSpent || 0), 0);
  const avgCompletion = enrolledCourses.length > 0 
    ? Math.round(enrolledCourses.reduce((sum, c) => sum + c.progress, 0) / enrolledCourses.length) 
    : 0;

  // AI Recommendation Logic based on Interest Profile + Provider Priority
  const recommended = useMemo(() => {
    // Get top interest categories
    const topInterestCategories = [...interests]
      .sort((a, b) => b.value - a.value)
      .map(i => i.category);
    
    // Filter courses that are NOT already enrolled
    const enrolledIds = new Set(enrolledCourses.map(c => c.id));
    
    return [...mockCourses]
      .filter(c => !enrolledIds.has(c.id))
      .sort((a, b) => {
        // Priority 1: dsedify Free
        const aIsDsedifyFree = a.provider === 'dsedify' && a.is_free;
        const bIsDsedifyFree = b.provider === 'dsedify' && b.is_free;
        if (aIsDsedifyFree && !bIsDsedifyFree) return -1;
        if (!aIsDsedifyFree && bIsDsedifyFree) return 1;

        // Priority 2: Other Free
        if (a.is_free && !b.is_free) return -1;
        if (!a.is_free && b.is_free) return 1;

        // Priority 3: Interest Category Match
        const aInterestScore = topInterestCategories.indexOf(a.category);
        const bInterestScore = topInterestCategories.indexOf(b.category);
        
        if (aInterestScore !== -1 && bInterestScore !== -1) return aInterestScore - bInterestScore;
        if (aInterestScore !== -1) return -1;
        if (bInterestScore !== -1) return 1;

        return 0;
      })
      .slice(0, 6);
  }, [interests, enrolledCourses]);

  const topInterestCategory = interests.length > 0 ? [...interests].sort((a, b) => b.value - a.value)[0].category : null;

  const trendingInDomain = useMemo(() => {
    if (!topInterestCategory) return [];
    const enrolledIds = new Set(enrolledCourses.map(c => c.id));
    return [...mockCourses]
      .filter(c => c.category === topInterestCategory && !enrolledIds.has(c.id))
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);
  }, [topInterestCategory, enrolledCourses]);

  const peopleLikeYou = useMemo(() => {
    const topInterestCategories = [...interests].sort((a, b) => b.value - a.value).map(i => i.category).slice(0, 3);
    const enrolledIds = new Set(enrolledCourses.map(c => c.id));
    // Pick highly rated courses from top 3 categories, slightly randomized
    return [...mockCourses]
      .filter(c => topInterestCategories.includes(c.category) && !enrolledIds.has(c.id) && c.rating >= 4.5)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
  }, [interests, enrolledCourses]);

  // AI Recommendation Notification System
  const [hasNotified, setHasNotified] = useState(false);
  useEffect(() => {
    if (recommended.length > 0 && !hasNotified) {
      const topPick = recommended[0];
      toast('💡 New Course Recommendation', {
        description: `Based on your interest in ${topPick.category}, we recommend: ${topPick.title}`,
        duration: 8000,
        action: {
          label: 'View Course',
          onClick: () => {
             // If they just want to directly access the course URL from notification (as requested: "recommend new courses with link to official course page")
             window.open(topPick.officialUrl || topPick.url || '#', '_blank');
          },
        },
      });
      setHasNotified(true);
    }
  }, [recommended, hasNotified]);

  const stats = [
    { icon: BookOpen, label: 'Courses Available', value: `${mockCourses.length}+`, color: 'text-primary' },
    { icon: Target, label: 'In Progress', value: inProgress.length.toString(), color: 'text-secondary' },
    { icon: Clock, label: 'Hours This Week', value: (totalHours / 4).toFixed(1), color: 'text-accent' }, // Simulated weekly avg
    { icon: TrendingUp, label: 'Completion Rate', value: `${avgCompletion}%`, color: 'text-primary' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-8">
        <div className="container mx-auto px-4">
          {/* Welcome */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0} className="mb-8">
            <h1 className="text-2xl md:text-3xl font-display font-bold">
              Welcome back, <span className="gradient-text">{user?.user_metadata?.full_name || 'Learner'}</span>
            </h1>
            <p className="text-muted-foreground">Here's your learning intelligence dashboard</p>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((s, i) => (
              <motion.div key={s.label} initial="hidden" animate="visible" variants={fadeUp} custom={i + 1} className="stat-card">
                <s.icon className={`w-5 h-5 ${s.color} mb-2`} />
                <div className="text-2xl font-display font-bold">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Interest Profile - replacing weekly activity with interest bar chart */}
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={5} className="card-elevated p-6">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5 text-primary" />
                <h2 className="font-display font-semibold">Interest Strength Plot</h2>
              </div>
              <p className="text-xs text-muted-foreground mb-4">Detailed breakdown of your focus areas</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={interests} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={80} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {interests.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Global Distribution */}
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={6} className="card-elevated p-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-accent" />
                <h2 className="font-display font-semibold">Learning Distribution</h2>
              </div>
              <div className="flex items-center gap-6">
                <ResponsiveContainer width="50%" height={200}>
                  <PieChart>
                    <Pie data={interests} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={80} paddingAngle={3}>
                      {interests.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {interests.slice(0, 4).map((d, i) => (
                    <div key={d.name} className="flex items-center gap-2 text-sm">
                      <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i] }} />
                      <span className="text-muted-foreground">{d.name}</span>
                      <span className="font-semibold">{d.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* AI Recommendations */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={7} className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--gradient-primary)' }}>
                  <Sparkles className="w-4 h-4 text-primary-foreground" />
                </div>
                <h2 className="font-display font-semibold text-lg">AI Recommended For You</h2>
              </div>
              <button className="text-sm text-primary font-medium flex items-center gap-1 hover:underline" onClick={() => navigate('/explore?recommendations=true')}>
                View All <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommended.map((course, i) => (
                <motion.div key={course.id} initial="hidden" animate="visible" variants={fadeUp} custom={i + 8}
                  className="card-elevated p-4 hover:shadow-glow transition-all cursor-pointer group"
                  onClick={() => navigate(`/course-content?id=${course.id}`)}
                >
                  <div className="relative h-32 shrink-0 mb-3 overflow-hidden rounded-lg bg-muted">
                    <img 
                      src={course.image_url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop'} 
                      alt={course.title} 
                      className="w-full h-full object-cover transition-transform group-hover:scale-110"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop';
                      }}
                    />
                  </div>
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{course.provider}</span>
                    <span className="text-xs text-muted-foreground">{course.difficulty}</span>
                  </div>
                  <h3 className="font-display font-semibold text-sm mb-1 group-hover:text-primary transition-colors line-clamp-2">{course.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-1 mb-2">{course.description}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>⭐ {course.rating}</span>
                    <span className={course.is_free ? 'text-secondary font-semibold' : ''}>{course.price}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Trending & Community Insights */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={9} className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Flame className="w-4 h-4 text-secondary" />
              </div>
              <h2 className="font-display font-semibold text-2xl">Trending + Community Insights</h2>
            </div>
            
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Trending in domain */}
              <div>
                <h3 className="flex items-center gap-2 text-lg font-medium mb-4">
                   <TrendingUp className="w-4 h-4 text-primary" />
                   Trending in your domain
                </h3>
                <div className="space-y-3">
                  {trendingInDomain.map((course, i) => (
                    <div key={course.id} className="flex gap-4 p-3 rounded-xl border border-border hover:border-primary/50 transition-colors bg-card cursor-pointer group" onClick={() => navigate(`/course-content?id=${course.id}`)}>
                      <img 
                        src={course.image_url || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=600&auto=format&fit=crop'} 
                        alt={course.title} 
                        className="w-20 h-20 object-cover rounded-lg bg-muted"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=600&auto=format&fit=crop';
                        }} 
                      />
                      <div className="flex-1 min-w-0">
                         <div className="text-xs text-primary mb-1">{course.provider}</div>
                         <h4 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">{course.title}</h4>
                         <p className="text-xs text-muted-foreground truncate mb-1">{course.description}</p>
                         <div className="text-xs font-medium text-secondary">⭐ {course.rating}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* People like you */}
              <div>
                <h3 className="flex items-center gap-2 text-lg font-medium mb-4">
                   <Users className="w-4 h-4 text-accent" />
                   People like you are learning...
                </h3>
                <div className="space-y-3">
                  {peopleLikeYou.map((course, i) => (
                    <div key={course.id} className="flex gap-4 p-3 rounded-xl border border-border hover:border-accent/50 transition-colors bg-card cursor-pointer group" onClick={() => navigate(`/course-content?id=${course.id}`)}>
                      <img 
                        src={course.image_url || 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?q=80&w=600&auto=format&fit=crop'} 
                        alt={course.title} 
                        className="w-20 h-20 object-cover rounded-lg bg-muted"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?q=80&w=600&auto=format&fit=crop';
                        }}
                      />
                      <div className="flex-1 min-w-0">
                         <div className="text-xs text-accent mb-1">{course.provider}</div>
                         <h4 className="font-semibold text-sm truncate group-hover:text-accent transition-colors">{course.title}</h4>
                         <p className="text-xs text-muted-foreground truncate mb-1">{course.description}</p>
                         <div className="text-xs font-medium text-secondary">⭐ {course.rating}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Quick links */}
          <div className="grid sm:grid-cols-2 gap-4">
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={14}
              className="card-elevated p-6 cursor-pointer hover:shadow-glow transition-all group"
              onClick={() => navigate('/roadmaps')}
            >
              <Map className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-display font-semibold mb-1">Learning Roadmaps</h3>
              <p className="text-sm text-muted-foreground">Follow structured paths to master new skills</p>
              <div className="text-primary text-sm font-medium mt-3 flex items-center gap-1 group-hover:gap-2 transition-all">
                Explore Roadmaps <ArrowRight className="w-4 h-4" />
              </div>
            </motion.div>
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={15}
              className="card-elevated p-6 cursor-pointer hover:shadow-glow transition-all group"
              onClick={() => navigate('/progress')}
            >
              <Target className="w-8 h-8 text-secondary mb-3" />
              <h3 className="font-display font-semibold mb-1">Track Progress</h3>
              <p className="text-sm text-muted-foreground">Monitor your learning journey and milestones</p>
              <div className="text-secondary text-sm font-medium mt-3 flex items-center gap-1 group-hover:gap-2 transition-all">
                View Progress <ArrowRight className="w-4 h-4" />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;
