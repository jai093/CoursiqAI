import { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, Star, Clock, BookOpen, Sparkles, ArrowLeft } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { courseCategories, mockCourses, providers } from '@/data/courses';
import { useLearning } from '@/contexts/LearningContext';
import ApifyService from '@/services/ApifyService';
import { toast } from 'sonner'; // Assuming sonner or similar is available, otherwise use alert

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.05, duration: 0.4 },
  }),
};

const ExploreCourses = () => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedProvider, setSelectedProvider] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [showFreeOnly, setShowFreeOnly] = useState(false);
  const { interests } = useLearning();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncPlatform, setSyncPlatform] = useState<'google' | 'aws' | 'azure'>('google');

  const isRecommendationsMode = new URLSearchParams(location.search).get('recommendations') === 'true';

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const keyword = search || (selectedCategory !== 'all' ? selectedCategory : 'programming');
      await ApifyService.scrapeFreePlatform(syncPlatform, keyword);
      // Silent sync or toast (already handled by isSyncing state for UI feedback)
    } catch (error: any) {
      console.error(`Sync Error: ${error.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const filtered = useMemo(() => {
    const topInterestCategories = [...interests]
      .sort((a, b) => b.value - a.value)
      .slice(0, 3) // Focus on top 3 categories only
      .map(i => i.category);

    return mockCourses
      .filter((c) => {
        // In recommendations mode, we only show courses that match user interests if no search/filter is applied
        if (isRecommendationsMode && selectedCategory === 'all' && !search) {
           if (!topInterestCategories.includes(c.category)) return false;
        }

        if (search && !c.title.toLowerCase().includes(search.toLowerCase()) && !c.description.toLowerCase().includes(search.toLowerCase()) && !c.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))) return false;
        if (selectedCategory !== 'all' && c.category !== selectedCategory) return false;
        if (selectedProvider !== 'all' && c.provider !== selectedProvider) return false;
        if (selectedDifficulty !== 'all' && c.difficulty !== selectedDifficulty) return false;
        if (showFreeOnly && !c.is_free) return false;
        return true;
      })
      .sort((a, b) => {
        // If in recommendations mode, PRIORITIZE FREE COURSES
        if (isRecommendationsMode) {
          if (a.is_free && !b.is_free) return -1;
          if (!a.is_free && b.is_free) return 1;
        }

        // Standard logic: Interest Category Match
        const aInterestScore = topInterestCategories.indexOf(a.category);
        const bInterestScore = topInterestCategories.indexOf(b.category);
        
        if (aInterestScore !== -1 && bInterestScore !== -1) return aInterestScore - bInterestScore;
        if (aInterestScore !== -1) return -1;
        if (bInterestScore !== -1) return 1;

        // Finally by free vs paid if not in recommendations mode already handled by interest
        if (a.is_free && !b.is_free) return -1;
        if (!a.is_free && b.is_free) return 1;

        return 0;
      });
  }, [search, selectedCategory, selectedProvider, selectedDifficulty, showFreeOnly, interests, isRecommendationsMode]);

  const getDifficultyColor = (d: string) => {
    if (d === 'beginner') return 'bg-secondary/20 text-secondary';
    if (d === 'intermediate') return 'bg-accent/20 text-accent';
    return 'bg-destructive/20 text-destructive';
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-8">
        <div className="hero-gradient py-12 mb-8">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground mb-3">
              {isRecommendationsMode ? 'Recommended ' : 'Explore '}
              <span className="gradient-text-accent">Courses</span>
            </h1>
            <p className="text-primary-foreground/70 mb-6 max-w-lg mx-auto">
              {isRecommendationsMode 
                ? 'AI-selected courses matching your interest profile'
                : 'Discover courses from top platforms — technical, business, finance & more'}
            </p>
            <div className="max-w-xl mx-auto relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search courses, topics, or skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 h-12 bg-card border-border/50 text-foreground"
              />
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4">
          {!isRecommendationsMode && (
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                className={`category-chip ${selectedCategory === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('all')}
              >
                All Categories
              </button>
              {courseCategories.map((cat) => (
                <button
                  key={cat.id}
                  className={`category-chip ${selectedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.icon} {cat.name}
                </button>
              ))}
            </div>
          )}

          {!isRecommendationsMode && (
            <div className="flex flex-wrap gap-3 mb-8 items-center">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Filter className="w-4 h-4" /> Filters:
              </div>
              <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                <SelectTrigger className="w-[150px] h-9">
                  <SelectValue placeholder="Provider" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Providers</SelectItem>
                  {providers.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                <SelectTrigger className="w-[150px] h-9">
                  <SelectValue placeholder="Difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
              <button
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${showFreeOnly ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground hover:bg-primary/10'}`}
                onClick={() => setShowFreeOnly(!showFreeOnly)}
              >
                Free Only
              </button>
                <div className="ml-auto flex items-center gap-3">
                <Select value={syncPlatform} onValueChange={(v: any) => setSyncPlatform(v)}>
                  <SelectTrigger className="w-[120px] h-8 text-xs">
                    <SelectValue placeholder="Platform" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="google">Google</SelectItem>
                    <SelectItem value="aws">AWS</SelectItem>
                    <SelectItem value="azure">Azure</SelectItem>
                  </SelectContent>
                </Select>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-2 h-8" 
                  onClick={handleSync}
                  disabled={isSyncing}
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  {isSyncing ? 'Syncing...' : 'Sync Free Courses'}
                </Button>
              </div>
            </div>
          )}

          {isRecommendationsMode && (
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Sparkles className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-display font-bold">Top Recommendations for You</h2>
                  <p className="text-sm text-muted-foreground">Based on your interest in {interests.slice(0, 3).map(i => i.name).join(', ')}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/explore')}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Explore
              </Button>
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((course, i) => (
              <motion.div
                key={course.id}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                custom={i}
                className="card-elevated overflow-hidden group hover:shadow-glow transition-all duration-300 cursor-pointer"
                onClick={() => navigate(`/course-content?id=${course.id}`)}
              >
                <div className="h-1.5" style={{ background: 'var(--gradient-primary)' }} />
                <div className="relative h-40 shrink-0 overflow-hidden bg-muted">
                  <img 
                    src={course.image_url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop'} 
                    alt={course.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <span className="text-white text-xs font-medium">View Course Details</span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <Badge variant="outline" className="text-xs">{course.provider}</Badge>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getDifficultyColor(course.difficulty)}`}>
                      {course.difficulty}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-base mb-2 group-hover:text-primary transition-colors line-clamp-2">
                    {course.title}
                  </h3>
                  {course.provider === 'SWAYAM' && course.author && (
                    <div className="text-[10px] text-muted-foreground mb-2 flex flex-col">
                      <span><strong>By:</strong> {course.author}</span>
                      <span><strong>Org:</strong> {course.organization}</span>
                    </div>
                  )}
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{course.description}</p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {course.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground">{tag}</span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-accent fill-accent" />
                        {course.rating}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {course.duration}
                      </span>
                    </div>
                    <span className={`font-semibold ${course.is_free ? 'text-secondary' : 'text-foreground'}`}>
                      {course.price}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-display">No courses found</p>
              <p className="text-sm">Try adjusting your filters or search query</p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ExploreCourses;
