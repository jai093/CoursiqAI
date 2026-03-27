import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, Map, BarChart3, BookOpen, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import UnicornScene from "unicornstudio-react";
import { mockCourses } from '@/data/courses';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const },
  }),
};

const Index = () => {
  const navigate = useNavigate();

  const features = [
    { icon: Brain, title: 'AI Recommendations', desc: 'Personalized course suggestions based on your interests and browsing behavior.' },
    { icon: Map, title: 'Learning Roadmaps', desc: 'Structured paths from beginner to expert, inspired by roadmap.sh.' },
    { icon: BarChart3, title: 'Progress Tracking', desc: 'Visual insights into your learning journey with detailed analytics.' },
    { icon: BookOpen, title: 'Multi-Platform Courses', desc: 'Courses from edX, Coursera, Udemy, Codecademy, Simplilearn & SWAYAM.' },
    { icon: TrendingUp, title: 'Interest Profiling', desc: 'NLP-powered topic extraction from your browsing activity.' },
    { icon: Sparkles, title: 'Smart Prioritization', desc: 'Hybrid scoring to surface the most relevant courses for you.' },
  ];

  const steps = [
    { num: '01', title: 'Sign Up & Set Interests', desc: 'Create your account and tell us what you want to learn.' },
    { num: '02', title: 'Get AI Recommendations', desc: 'Our hybrid engine analyzes your behavior to suggest the best courses.' },
    { num: '03', title: 'Follow Your Roadmap', desc: 'Pick a learning path and track your progress step by step.' },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="hero-gradient min-h-[90vh] flex items-center relative overflow-hidden pt-16">
        <div className="absolute inset-x-0 bottom-[-100px] h-[calc(100%+100px)] pointer-events-none overflow-hidden flex items-center justify-center opacity-40 z-0">
          <div className="w-full max-w-[1440px] transform scale-110 translate-y-[-20px]">
            <UnicornScene
              projectId="gq62HLGFwgPXNuIv2zgt"
              width="100%"
              height="900px"
              scale={1}
              dpi={1.5}
              sdkUrl="https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@2.1.5/dist/unicornStudio.umd.js"
            />
          </div>
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}
              className="inline-flex items-center gap-2 glass-card px-4 py-2 rounded-full text-sm text-primary-foreground/80 mb-6"
            >
              <Sparkles className="w-4 h-4 text-accent" />
              AI-Powered Learning Intelligence
            </motion.div>
            <motion.h1 initial="hidden" animate="visible" variants={fadeUp} custom={1}
              className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-primary-foreground mb-6 leading-tight"
            >
              Learn Smarter,{' '}
              <span className="gradient-text-accent">Not Harder</span>
            </motion.h1>
            <motion.p initial="hidden" animate="visible" variants={fadeUp} custom={2}
              className="text-lg md:text-xl text-primary-foreground/70 mb-8 max-w-2xl mx-auto"
            >
              Get personalized course recommendations and structured roadmaps powered by AI.
              Courses from edX, Coursera, Udemy, and more.
            </motion.p>
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={3}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <button className="btn-primary-gradient text-base px-8 py-4 flex items-center gap-2 justify-center" onClick={() => navigate('/signup')}>
                Start Learning <ArrowRight className="w-5 h-5" />
              </button>
              <button
                className="glass-card px-8 py-4 rounded-lg text-primary-foreground/80 font-semibold transition-all hover:bg-primary-foreground/10"
                onClick={() => navigate('/explore')}
              >
                Explore Courses
              </button>
            </motion.div>

            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={4}
              className="flex flex-wrap justify-center gap-6 mt-12 text-sm text-primary-foreground/60"
            >
              {[`${mockCourses.length}+ Courses`, '6 Platforms', '15+ Categories', 'Free & Paid'].map((s) => (
                <div key={s} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary" />
                  {s}
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp} custom={0} className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Three simple steps to personalized learning</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((step, i) => (
              <motion.div key={step.num} initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={fadeUp} custom={i + 1} className="text-center"
              >
                <div className="text-5xl font-display font-bold gradient-text mb-4">{step.num}</div>
                <h3 className="text-xl font-display font-semibold mb-2">{step.title}</h3>
                <p className="text-muted-foreground text-sm">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp} custom={0} className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Powerful <span className="gradient-text">Features</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Everything you need for an intelligent learning experience</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {features.map((f, i) => (
              <motion.div key={f.title} initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={fadeUp} custom={i + 1}
                className="card-elevated p-6 hover:shadow-glow transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
                  style={{ background: 'var(--gradient-primary)' }}
                >
                  <f.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 right-20 w-64 h-64 bg-accent/30 rounded-full blur-[100px]" />
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp} custom={0}
            className="text-3xl md:text-4xl font-display font-bold text-primary-foreground mb-4"
          >
            Ready to Transform Your Learning?
          </motion.h2>
          <motion.p initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp} custom={1}
            className="text-primary-foreground/70 mb-8 max-w-lg mx-auto"
          >
            Join thousands of learners who have accelerated their careers with AI-powered recommendations.
          </motion.p>
          <motion.button initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp} custom={2}
            className="btn-primary-gradient text-base px-8 py-4"
            onClick={() => navigate('/signup')}
          >
            Get Started — It's Free
          </motion.button>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
