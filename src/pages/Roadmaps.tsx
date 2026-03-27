import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Map, RefreshCw, AlertCircle, X, BookOpen, Video, Globe, GraduationCap, ChevronRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RoadmapFlow from '@/components/RoadmapFlow';
import { Node, Edge } from '@xyflow/react';

// roadmap.sh paths mapped to each topic
const roadmapOptions = [
  { id: 'frontend',          label: '🌐 Frontend',           slug: 'frontend' },
  { id: 'backend',           label: '⚙️ Backend',            slug: 'backend' },
  { id: 'fullstack',         label: '🔗 Full Stack',         slug: 'full-stack' },
  { id: 'devops',            label: '🚀 DevOps',             slug: 'devops' },
  { id: 'react',             label: '⚛️ React',              slug: 'react' },
  { id: 'nodejs',            label: '🟢 Node.js',            slug: 'nodejs' },
  { id: 'python',            label: '🐍 Python',             slug: 'python' },
  { id: 'java',              label: '☕ Java',               slug: 'java' },
  { id: 'typescript',        label: '🔷 TypeScript',         slug: 'typescript' },
  { id: 'golang',            label: '🐹 Go',                 slug: 'golang' },
  { id: 'rust',              label: '🦀 Rust',               slug: 'rust' },
  { id: 'android',           label: '🤖 Android',            slug: 'android' },
  { id: 'ios',               label: '🍎 iOS',                slug: 'ios' },
  { id: 'flutter',           label: '💙 Flutter',            slug: 'flutter' },
  { id: 'react-native',      label: '📱 React Native',       slug: 'react-native' },
  { id: 'docker',            label: '🐳 Docker',             slug: 'docker' },
  { id: 'kubernetes',        label: '☸️ Kubernetes',         slug: 'kubernetes' },
  { id: 'aws',               label: '☁️ AWS',                slug: 'aws' },
  { id: 'postgresql',        label: '🗄️ PostgreSQL',         slug: 'postgresql' },
  { id: 'mongodb',           label: '🍃 MongoDB',            slug: 'mongodb' },
  { id: 'cyber-security',    label: '🔒 Cybersecurity',      slug: 'cyber-security' },
  { id: 'data-analyst',      label: '📊 Data Analyst',       slug: 'data-analyst' },
  { id: 'ai-data-scientist', label: '🤖 AI / Data Scientist',slug: 'ai-data-scientist' },
  { id: 'mlops',             label: '🧠 MLOps',              slug: 'mlops' },
  { id: 'ux-design',         label: '🎨 UX Design',          slug: 'ux-design' },
  { id: 'product-manager',   label: '📋 Product Manager',    slug: 'product-manager' },
  { id: 'blockchain',        label: '⛓️ Blockchain',         slug: 'blockchain' },
  { id: 'graphql',           label: '🔺 GraphQL',            slug: 'graphql' },
  { id: 'system-design',     label: '🏗️ System Design',      slug: 'system-design' },
  { id: 'git-github',        label: '🐙 Git & GitHub',       slug: 'git-github' },
];

// Group labels for the filter bar
const groups = [
  { label: 'Web',    ids: ['frontend','backend','fullstack','react','nodejs','typescript','graphql'] },
  { label: 'Mobile', ids: ['android','ios','flutter','react-native'] },
  { label: 'DevOps', ids: ['devops','docker','kubernetes','aws'] },
  { label: 'Data',   ids: ['data-analyst','ai-data-scientist','mlops','postgresql','mongodb'] },
  { label: 'Lang',   ids: ['python','java','golang','rust'] },
  { label: 'Other',  ids: ['cyber-security','ux-design','product-manager','blockchain','system-design','git-github'] },
];

interface TopicContent {
  description: string;
  resources: Array<{ title: string; url: string; type: string }>;
  paidResources?: Array<{ title: string; url: string }>;
}

const Roadmaps = () => {
  const [selected, setSelected] = useState(roadmapOptions[0]);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [treeMapping, setTreeMapping] = useState<any[]>([]);
  
  // Topic Sidebar State
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [topicContent, setTopicContent] = useState<TopicContent | null>(null);
  const [contentLoading, setContentLoading] = useState(false);

  // Fetch Roadmap and Tree Mapping
  useEffect(() => {
    const fetchRoadmap = async () => {
      setLoading(true);
      setError(null);
      setSelectedNode(null); // Reset detail view on roadmap change
      try {
        // Fetch Graph Data
        const graphResponse = await fetch(`/api-roadmap/${selected.slug}.json`);
        if (!graphResponse.ok) throw new Error('Failed to fetch roadmap data');
        const graphData = await graphResponse.json();
        setNodes(graphData.nodes || []);
        setEdges(graphData.edges || []);

        // Fetch Tree Mapping for topic URLs
        const mappingResponse = await fetch(`/api-roadmap/api/v1-roadmap-tree-mapping/${selected.slug}`);
        if (mappingResponse.ok) {
          const mappingData = await mappingResponse.json();
          setTreeMapping(mappingData || []);
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setError('Could not load technical details. Please check your connection or visit roadmap.sh directly.');
      } finally {
        setLoading(false);
      }
    };
    fetchRoadmap();
  }, [selected]);

  // Handle Node Click to fetch details
  const handleNodeClick = useCallback(async (_: React.MouseEvent, node: Node) => {
    // Only fetch for topic or subtopic nodes
    if (!['topic', 'subtopic'].includes(node.type as string)) return;

    setSelectedNode(node);
    setContentLoading(true);
    setTopicContent(null);

    try {
      // Find the mapping for this nodeId
      const mapping = treeMapping.find((m: any) => m.nodeId === node.id);
      if (!mapping) throw new Error('No content mapping found');

      // Construct URL: slug/topic-slug@nodeId.json
      // The mapping.text is usually "Parent > Topic" or just "Topic"
      const topicText = mapping.text.split(' > ').pop();
      const topicSlug = topicText.toLowerCase().replace(/[^a-z0-0]/g, '-').replace(/-+/g, '-');
      
      const contentUrl = `/api-roadmap/${selected.slug}/${topicSlug}@${node.id}.json`;
      const response = await fetch(contentUrl);
      
      if (!response.ok) {
        // Try fallback if slug generation failed (sometimes they use custom slugs)
        throw new Error('Content not found');
      }
      
      const content = await response.json();
      setTopicContent(content);
    } catch (err) {
      console.warn('Failed to fetch node content:', err);
      // Fallback: Just show the label if no content found
      setTopicContent({
        description: `Explore and learn more about ${node.data.label}. Check official resources for deep dive.`,
        resources: []
      });
    } finally {
      setContentLoading(false);
    }
  }, [selected.slug, treeMapping]);

  const filteredOptions = activeGroup
    ? roadmapOptions.filter((o) => groups.find((g) => g.label === activeGroup)?.ids.includes(o.id))
    : roadmapOptions;

  const handleSelect = (opt: typeof roadmapOptions[0]) => {
    if (opt.id !== selected.id) {
      setSelected(opt);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-8 overflow-hidden">
        {/* Hero */}
        <div className="hero-gradient py-12 mb-8">
          <div className="container mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center justify-center gap-3 mb-3">
                <Map className="w-8 h-8 text-primary-foreground/80" />
                <h1 className="text-3xl md:text-4xl font-display font-bold text-primary-foreground">
                   <span className="gradient-text-accent">Interactive</span> Roadmaps
                </h1>
              </div>
              <p className="text-primary-foreground/70 max-w-xl mx-auto">
                Step-by-step guides for modern developers. Click nodes for curated resources and deep-dive articles.
              </p>
            </motion.div>
          </div>
        </div>

        <div className="container mx-auto px-4">
          {/* Group filter tabs */}
          <div className="flex flex-wrap gap-2 mb-4 justify-center">
            <button
              className={`category-chip ${activeGroup === null ? 'active' : ''}`}
              onClick={() => setActiveGroup(null)}
            >
              All
            </button>
            {groups.map((g) => (
              <button
                key={g.label}
                className={`category-chip ${activeGroup === g.label ? 'active' : ''}`}
                onClick={() => setActiveGroup(g.label === activeGroup ? null : g.label)}
              >
                {g.label}
              </button>
            ))}
          </div>

          {/* Roadmap chips */}
          <div className="flex flex-wrap gap-2 mb-8 justify-center max-w-4xl mx-auto">
            <AnimatePresence mode="popLayout">
              {filteredOptions.map((opt) => (
                <motion.button
                  key={opt.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => handleSelect(opt)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 ${
                    selected.id === opt.id
                      ? 'bg-primary text-primary-foreground border-primary shadow-md scale-105'
                      : 'bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                  }`}
                >
                  {opt.label}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>

          <div className="flex flex-col lg:flex-row gap-6">
            {/* Graph View */}
            <div className={`relative rounded-3xl overflow-hidden border border-border shadow-2xl bg-card transition-all duration-500 ${selectedNode ? 'lg:w-2/3' : 'w-full'}`}
                 style={{ height: '75vh', minHeight: '700px' }}>
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div 
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center bg-card/60 backdrop-blur-sm z-50 rounded-3xl"
                  >
                    <RefreshCw className="w-10 h-10 text-primary animate-spin mb-4" />
                    <p className="text-muted-foreground font-medium">Fetching roadmap data...</p>
                  </motion.div>
                ) : error ? (
                  <motion.div 
                    key="error"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-card z-50 rounded-3xl"
                  >
                    <AlertCircle className="w-16 h-16 text-destructive mb-4" />
                    <h3 className="text-xl font-bold mb-2">Connection Issue</h3>
                    <p className="text-muted-foreground max-w-sm mx-auto mb-6">{error}</p>
                    <button 
                      onClick={() => setSelected({...selected})}
                      className="btn-primary px-8 py-2 rounded-xl font-bold"
                    >
                      Retry
                    </button>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="roadmap"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="w-full h-full"
                  >
                    <RoadmapFlow nodes={nodes} edges={edges} onNodeClick={handleNodeClick} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Sidebar View */}
            <AnimatePresence>
              {selectedNode && (
                <motion.div
                  initial={{ x: 300, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 300, opacity: 0 }}
                  className="lg:w-1/3 bg-card border rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[75vh]"
                >
                  <div className="p-6 border-b bg-muted/30 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-widest text-primary mb-1 block">Topic Details</span>
                      <h3 className="text-xl font-black tracking-tight">{selectedNode.data.label as string}</h3>
                    </div>
                    <button 
                      onClick={() => setSelectedNode(null)}
                      className="p-2 hover:bg-muted rounded-full transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
                    {contentLoading ? (
                      <div className="flex flex-col items-center justify-center h-full opacity-50">
                        <RefreshCw className="w-8 h-8 animate-spin mb-2" />
                        <p className="text-sm font-medium">Loading content...</p>
                      </div>
                    ) : (
                      <div className="space-y-8">
                        {/* Description */}
                        <div>
                          <div className="flex items-center gap-2 mb-4 text-slate-400">
                            <BookOpen className="w-4 h-4" />
                            <span className="text-xs font-bold uppercase tracking-widest">Description</span>
                          </div>
                          <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-wrap">
                            {topicContent?.description || 'Exploring the depths of this topic...'}
                          </p>
                        </div>

                        {/* Free Resources */}
                        {topicContent?.resources && topicContent.resources.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-4 text-emerald-500">
                              <Globe className="w-4 h-4" />
                              <span className="text-xs font-bold uppercase tracking-widest">Recommended Articles</span>
                            </div>
                            <div className="space-y-3">
                              {topicContent.resources.map((res, i) => (
                                <a 
                                  key={i} 
                                  href={res.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="group flex items-center justify-between p-3 rounded-xl border bg-card hover:border-emerald-500/50 hover:bg-emerald-50 transition-all shadow-sm"
                                >
                                  <div className="flex items-center gap-3">
                                    {res.type === 'video' ? <Video className="w-4 h-4 text-red-500" /> : <BookOpen className="w-4 h-4 text-emerald-500" />}
                                    <span className="text-xs font-semibold text-slate-700 truncate max-w-[180px]">{res.title}</span>
                                  </div>
                                  <ChevronRight className="w-3 h-3 text-slate-300 group-hover:translate-x-1 transition-transform" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Paid/Premium Resources */}
                        {topicContent?.paidResources && topicContent.paidResources.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-4 text-amber-500">
                              <GraduationCap className="w-4 h-4" />
                              <span className="text-xs font-bold uppercase tracking-widest">Certifications & Courses</span>
                            </div>
                            <div className="space-y-3">
                              {topicContent.paidResources.map((res, i) => (
                                <a 
                                  key={i} 
                                  href={res.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="group flex items-center justify-between p-4 rounded-xl border-2 border-amber-100 bg-amber-50/30 hover:bg-amber-50 transition-all shadow-sm"
                                >
                                  <div className="flex flex-col">
                                    <span className="text-xs font-bold text-amber-900">{res.title}</span>
                                    <span className="text-[10px] text-amber-600 font-medium mt-0.5">Premium Recommendation</span>
                                  </div>
                                  <ExternalLink className="w-4 h-4 text-amber-400" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
                          <p className="text-[10px] text-primary/60 font-medium italic text-center leading-relaxed">
                            Looking for more? Ask our AI Tutor to create a personalized study plan for this specific topic!
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-8 opacity-40">
            Powered by roadmap.sh community guides. Experience high-performance native rendering with Coursiq.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Roadmaps;
