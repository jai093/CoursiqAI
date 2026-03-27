import { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLearning } from '@/contexts/LearningContext';
import { BookOpen, Map, CheckCircle, Play, ShoppingCart, ArrowLeft, ArrowRight, HelpCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';
import { roadmapTemplates } from '@/data/courses';

const CourseContent = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { getCourseData, updateProgress, enrolledCourses, enrollCourse } = useLearning();
  
  const courseId = searchParams.get('id');
  const course = useMemo(() => courseId ? getCourseData(courseId) : null, [courseId, getCourseData]);
  
  const [activeStep, setActiveStep] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // Find roadmap for this category
  const roadmap = useMemo(() => {
    if (!course) return null;
    return roadmapTemplates.find(r => r.category === course.category) || roadmapTemplates[0];
  }, [course]);

  if (!course || !roadmap) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Course Not Found</h2>
          <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </div>
      </div>
    );
  }

  const currentStep = roadmap.steps[activeStep];
  const totalSteps = roadmap.steps.length;
  const overallProgress = Math.round(((activeStep) / totalSteps) * 100);

  const handleCompleteStep = () => {
    const newProgress = Math.round(((activeStep + 1) / totalSteps) * 100);
    enrollCourse(course.id);
    updateProgress(course.id, newProgress, 1.5); // Add 1.5 hours per step
    
    if (activeStep < totalSteps - 1) {
      setActiveStep(prev => prev + 1);
      setQuizStarted(false);
      setQuizScore(null);
      setCurrentQuestionIdx(0);
      setSelectedOption(null);
    } else {
      updateProgress(course.id, 100, 0.5);
      navigate('/progress');
    }
  };

  const startQuiz = () => {
    setQuizStarted(true);
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setQuizScore(null);
  };

  const handleOptionSelect = (idx: number) => {
    setSelectedOption(idx);
  };

  const nextQuestion = () => {
    if (currentStep.quiz && currentQuestionIdx < currentStep.quiz.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedOption(null);
    } else {
      // Calculate a mock score based on being "correct" or just passing
      setQuizScore(100); 
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-20 flex flex-col lg:flex-row h-[calc(100vh-80px)] overflow-hidden">
        {/* Sidebar Roadmap */}
        <aside className="w-full lg:w-80 bg-muted/30 border-r border-border overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <h2 className="font-display font-bold text-lg truncate">{course.title}</h2>
            </div>
            
            <div className="mb-6">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Course Progress</span>
                <span className="font-semibold">{overallProgress}%</span>
              </div>
              <Progress value={overallProgress} className="h-1.5" />
            </div>

            <nav className="space-y-2">
              {roadmap.steps.map((step, idx) => (
                <button
                  key={step.id}
                  onClick={() => setActiveStep(idx)}
                  className={`w-full text-left p-3 rounded-lg transition-all flex items-start gap-3 ${
                    activeStep === idx 
                      ? 'bg-primary/10 border-l-4 border-primary' 
                      : 'hover:bg-muted bg-card/50'
                  }`}
                >
                  <div className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                    idx < activeStep ? 'bg-secondary text-secondary-foreground' : 
                    idx === activeStep ? 'bg-primary text-primary-foreground' :
                    'bg-muted-foreground/20 text-muted-foreground'
                  }`}>
                    {idx < activeStep ? <CheckCircle className="w-3 h-3" /> : (idx + 1)}
                  </div>
                  <div>
                    <div className={`text-sm font-semibold ${activeStep === idx ? 'text-primary' : ''}`}>
                      {step.title}
                    </div>
                    <div className="text-[10px] text-muted-foreground truncate w-48">
                      {step.topics.join(', ')}
                    </div>
                  </div>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-card">
          <div className="max-w-4xl mx-auto p-6 md:p-12">
            <motion.div
              key={activeStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="prose prose-slate dark:prose-invert max-w-none"
            >
              <div className="flex items-center gap-2 text-primary font-medium mb-2">
                <BookOpen className="w-4 h-4" />
                Lesson {activeStep + 1}
              </div>
              <h1 className="text-3xl font-display font-bold mb-6">{currentStep.title}</h1>
              
              <div className="bg-muted/50 p-6 rounded-xl border border-border mb-8">
                <h3 className="text-lg font-semibold mb-2">Topic Overview</h3>
                <p className="text-muted-foreground">{currentStep.description}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  {currentStep.topics.map(t => (
                    <span key={t} className="px-2 py-1 bg-background border border-border rounded text-xs">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* The "Article Content" */}
              <div className="space-y-6 text-foreground/90 leading-relaxed">
                {course.is_free ? (
                   <div className="space-y-6">
                     {course.provider === 'SWAYAM' && course.author && (
                       <div className="p-4 bg-secondary/5 border border-secondary/20 rounded-xl text-sm mb-4 inline-block">
                         <p><strong>Author:</strong> {course.author}</p>
                         <p><strong>Conducting Organization:</strong> {course.organization}</p>
                       </div>
                     )}
                     <p className="text-lg">
                       {(currentStep as any).content || `Welcome to this lesson on <strong>${currentStep.title}</strong>. This topic is fundamental to mastering ${course.category.replace('-', ' ')}.`}
                     </p>
                     
                     {! (currentStep as any).content && (
                       <>
                         <h2 className="text-xl font-bold">Key Concepts</h2>
                         <ul className="list-disc pl-6 space-y-2">
                           <li><strong>Core Architecture:</strong> Understanding how {currentStep.topics[0]} integrates with the broader system.</li>
                           <li><strong>Efficiency Patterns:</strong> Implementing {currentStep.topics[1]} for optimal performance.</li>
                           <li><strong>Scalability:</strong> Ensuring that your approach to {currentStep.topics[2]} can handle growth.</li>
                         </ul>
                       </>
                     )}

                     <div className="bg-secondary/5 border-l-4 border-secondary p-4 rounded-r-lg italic">
                       "The secret to mastering {currentStep.title} is consistent practice and understanding the underlying principles rather than just memorizing syntax." – AI Tutor
                     </div>

                     <h2 className="text-xl font-bold">Practical Example</h2>
                     <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-sm">
                       <code>{`// Example Topic: ${currentStep.title}
function demonstrate() {
  console.log("Exploring ${currentStep.topics[0]}...");
  // Step-by-step logic here
}`}</code>
                     </pre>

                     <div className="p-6 bg-muted/20 rounded-xl border border-border">
                        <h4 className="font-bold mb-2">Detailed Step-by-Step Guide</h4>
                        <ol className="list-decimal pl-5 space-y-3 text-sm">
                           <li>Initialize the environment for {currentStep.topics[0]}.</li>
                           <li>Implement the core logic for {currentStep.topics[1]}.</li>
                           <li>Verify the output and optimize for {currentStep.topics[2]}.</li>
                           <li>Document your findings and prepare for the next module.</li>
                        </ol>
                     </div>
                   </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-lg">
                      Welcome to the <strong>{currentStep.title}</strong> module. 
                      In this premium lesson, we dive deep into the professional implementation of {currentStep.topics.join(', ')}.
                    </p>
                    <div className="p-6 bg-accent/5 rounded-xl border border-accent/20 blur-[1px] select-none pointer-events-none">
                       <h4 className="font-bold mb-2">Premium Concept: Architecture 101</h4>
                       <p className="text-xs">
                          [Restricted Content] Professional grade architecture explanation for {currentStep.title}...
                          Advanced patterns and industry best practices...
                       </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Purchase/Info Section */}
              <div className="mt-12 pt-8 border-t border-border">
                {!course.is_free && (
                  <div className="bg-accent/5 border border-accent/20 p-8 rounded-2xl text-center">
                    <ShoppingCart className="w-12 h-12 text-accent mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">Unlock Full Course & Certification</h3>
                    <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                      This is a professional program by <strong>{course.provider}</strong>. 
                      Purchase now to access full video lectures, certification, and hands-on labs.
                    </p>
                    
                    {course.provider === 'SWAYAM' && course.author && (
                      <div className="mb-6 p-4 bg-background rounded-lg text-sm inline-block border border-border text-left">
                        <p><strong>Author:</strong> {course.author}</p>
                        <p><strong>Organization:</strong> {course.organization}</p>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <Button className="bg-accent hover:bg-accent/90" onClick={() => {
                        const targetUrl = course.officialUrl || course.url;
                        if (targetUrl && targetUrl !== '#') {
                          window.open(targetUrl, '_blank');
                        } else {
                          toast.error("Purchase link not available for this mock course yet.");
                        }
                      }}>
                         Buy Course ({course.price})
                      </Button>
                      <Button variant="outline" onClick={() => {
                        const targetUrl = course.officialUrl || course.url;
                        if (targetUrl && targetUrl !== '#') {
                          window.open(targetUrl, '_blank');
                        } else {
                          toast.error("Certificate details not available for this mock course yet.");
                        }
                      }}>
                         View Certificate Details
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Quiz Section */}
              {course.is_free && (
                <div className="mt-12 pt-8 border-t border-border mb-12">
                  {!quizStarted ? (
                    <div className="text-center">
                      <HelpCircle className="w-8 h-8 text-primary mx-auto mb-2" />
                      <h3 className="text-lg font-bold">Quick Knowledge Check</h3>
                      <p className="text-sm text-muted-foreground mb-4">Validate your understanding of {currentStep.title}</p>
                      <Button variant="outline" onClick={startQuiz}>Start Practice Quiz</Button>
                    </div>
                  ) : quizScore === null ? (
                    <div className="bg-muted/30 p-6 rounded-xl">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-xs text-muted-foreground">Question {currentQuestionIdx + 1}</span>
                        <Progress value={((currentQuestionIdx + 1) / ((currentStep as any).quiz?.length || 1)) * 100} className="h-1 w-24" />
                      </div>
                      <h3 className="font-bold mb-4">
                        {(currentStep as any).quiz?.[currentQuestionIdx]?.question || `Which of the following best describes ${currentStep.topics[0]}?`}
                      </h3>
                      <div className="space-y-2">
                        {((currentStep as any).quiz?.[currentQuestionIdx]?.options || ['A critical optimization pattern', 'A deprecated legacy system', 'A styling-only utility', 'A hardware interface']).map((opt: string, i: number) => (
                          <button 
                            key={i} 
                            onClick={() => handleOptionSelect(i)}
                            className={`w-full text-left p-3 rounded-lg border transition-all text-sm ${
                              selectedOption === i ? 'bg-primary/10 border-primary' : 'bg-background border-border hover:border-primary'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      <Button 
                        className="mt-6 w-full" 
                        onClick={nextQuestion}
                        disabled={selectedOption === null}
                      >
                        {currentQuestionIdx < ((currentStep as any).quiz?.length || 1) - 1 ? 'Next Question' : 'Finish Quiz'}
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center bg-secondary/10 p-8 rounded-2xl border border-secondary/20">
                      <TrophyIcon className="w-12 h-12 text-secondary mx-auto mb-2" />
                      <h3 className="text-2xl font-bold text-secondary">Knowledge Verified!</h3>
                      <p className="text-lg font-medium mb-4">You have mastered {currentStep.title}.</p>
                      
                      <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
                        <Button className="bg-secondary hover:bg-secondary/90 px-8" onClick={() => {
                          const targetUrl = course.officialUrl || course.url;
                          if (targetUrl && targetUrl !== '#') {
                            window.open(targetUrl, '_blank');
                          } else {
                            toast.error("Official link not available for this mock course yet.");
                          }
                        }}>
                          Access Official Free Course Link
                        </Button>
                      </div>

                      <Button className="w-full sm:w-auto px-12" onClick={handleCompleteStep}>
                        {activeStep < totalSteps - 1 ? 'Next Lesson' : 'Complete Course'} <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

const TrophyIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
);

export default CourseContent;
