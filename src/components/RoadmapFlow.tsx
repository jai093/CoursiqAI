import React, { useMemo, useEffect, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  Node,
  Edge,
  Position,
  Handle,
  NodeProps,
  useReactFlow,
  ReactFlowProvider,
  useViewport,
  getNodesBounds,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ExternalLink } from 'lucide-react';

// Custom Node Types
const TopicNode = ({ data }: NodeProps) => (
  <div className="px-5 py-3 shadow-lg rounded-xl bg-white border-2 border-primary min-w-[200px] text-center hover:scale-105 transition-transform cursor-pointer group">
    <Handle type="target" position={Position.Top} className="w-2.5 h-2.5 !bg-primary" />
    <div className="font-bold text-base tracking-tight text-slate-800">{data?.label as string || ''}</div>
    <div className="text-[10px] text-primary/60 font-medium uppercase mt-1 opacity-0 group-hover:opacity-100 transition-opacity">Click for details</div>
    <Handle type="source" position={Position.Bottom} className="w-2.5 h-2.5 !bg-primary" />
  </div>
);

const SubtopicNode = ({ data }: NodeProps) => (
  <div className="px-4 py-2 shadow-sm rounded-lg bg-slate-50 border border-slate-300 min-w-[150px] text-center hover:bg-slate-100 transition-colors cursor-pointer group">
    <Handle type="target" position={Position.Top} className="w-1.5 h-1.5 !bg-slate-400" />
    <div className="text-sm text-slate-700 font-semibold">{data?.label as string || ''}</div>
    <div className="text-[9px] text-slate-400 font-medium uppercase mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">Learn more</div>
    <Handle type="source" position={Position.Bottom} className="w-1.5 h-1.5 !bg-slate-400" />
  </div>
);

const SectionNode = ({ data }: NodeProps) => {
  const style = (data as any)?.style || {};
  return (
    <div 
      className="p-4 rounded-2xl border-2 border-dashed border-slate-200 pointer-events-none"
      style={{ 
        width: '100%', 
        height: '100%',
        backgroundColor: style.backgroundColor || 'rgba(240, 240, 240, 0.2)'
      }}
    >
      {data?.label && (
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
          {data.label as string}
        </div>
      )}
    </div>
  );
};

const TitleNode = ({ data }: NodeProps) => (
  <div className="p-6 text-center z-[1000]">
    <div className="bg-white/80 backdrop-blur-md px-10 py-6 rounded-3xl border-2 border-primary/20 shadow-2xl inline-block">
      <h1 className="text-4xl font-black text-primary tracking-tight whitespace-nowrap uppercase">
        {data?.label as string || ''}
      </h1>
      <div className="h-1.5 w-24 bg-primary mx-auto mt-4 rounded-full opacity-50" />
    </div>
  </div>
);

const ParagraphNode = ({ data }: NodeProps) => (
  <div className="p-6 max-w-[500px] text-base text-muted-foreground whitespace-pre-wrap leading-relaxed italic text-center mx-auto">
    {data?.label as string || ''}
  </div>
);

const ButtonNode = ({ data }: NodeProps) => (
  <a 
    href={(data as any)?.href} 
    target="_blank" 
    rel="noopener noreferrer"
    className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl shadow-xl hover:brightness-110 active:scale-95 transition-all font-bold text-sm pointer-events-auto"
  >
    {data?.label as string || 'View Details'}
    <ExternalLink size={16} />
  </a>
);

const LegendNode = ({ data }: NodeProps) => {
  const legends = (data as any)?.legends;
  if (!Array.isArray(legends)) return null;

  return (
    <div className="p-5 bg-card/80 backdrop-blur-xl border rounded-2xl shadow-2xl min-w-[240px]">
      <div className="text-xs font-black mb-4 uppercase text-muted-foreground tracking-[0.2em] border-b pb-3">Roadmap Legend</div>
      {legends.map((item: any, i: number) => (
        <div key={i} className="flex items-center gap-4 mb-3 last:mb-0">
          <div className="w-5 h-5 rounded-full shadow-inner border-2 border-white/20" style={{ backgroundColor: item.color }} />
          <span className="text-xs font-semibold leading-tight text-slate-700">{item.label}</span>
        </div>
      ))}
    </div>
  );
};

const LabelNode = ({ data }: NodeProps) => (
  <div className="px-4 py-1.5 text-xs font-black text-slate-400 bg-slate-100/50 rounded-full border border-slate-200 uppercase tracking-[0.15em] mb-4">
    {data?.label as string || ''}
  </div>
);

const LinksGroupNode = ({ data }: NodeProps) => (
  <div className="p-5 border-2 border-slate-100 rounded-3xl bg-white/40 backdrop-blur flex flex-col gap-3">
    <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest border-b pb-2">{data?.label as string || 'Related Roadmaps'}</div>
    {Array.isArray((data as any)?.links) && (data as any).links.map((link: any, i: number) => (
      <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
        {link.label}
        <ExternalLink size={10} />
      </a>
    ))}
  </div>
);

const ConnectNode = ({ data, id }: NodeProps) => {
  const isVertical = id?.toLowerCase().includes('vertical') || (data as any)?.type === 'vertical';
  const style = (data as any)?.style || {};
  
  return (
    <div className="w-full h-full flex items-center justify-center opacity-30">
      <div 
        style={{
          width: isVertical ? (style.strokeWidth || 3) : '100%',
          height: isVertical ? '100%' : (style.strokeWidth || 3),
          backgroundColor: style.stroke || '#cbd5e1',
          borderStyle: style.strokeDasharray ? 'dashed' : 'solid',
          borderWidth: style.strokeDasharray ? '1px' : '0'
        }}
      />
    </div>
  );
};

const RoadmapScrollbars = ({ nodes }: { nodes: Node[] }) => {
  const { x, y, zoom } = useViewport();
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const bounds = getNodesBounds(nodes);
    setDimensions({ 
      width: Math.max(bounds.width * zoom, 100), 
      height: Math.max(bounds.height * zoom, 100) 
    });
  }, [nodes, zoom]);

  // Handle bar positions
  // y is negative when we scroll down
  const vProgress = Math.min(Math.max(-y / dimensions.height, 0), 1);
  const hProgress = Math.min(Math.max(-x / dimensions.width, 0), 1);

  return (
    <>
      {/* Vertical Scrollbar */}
      <div className="absolute right-1 top-4 bottom-4 w-1.5 bg-slate-200/30 rounded-full overflow-hidden pointer-events-none z-[2000]">
        <div 
          className="w-full bg-primary/40 rounded-full transition-all duration-300"
          style={{ 
            height: '20%', 
            transform: `translateY(${vProgress * 400}%)` 
          }}
        />
      </div>
      {/* Horizontal Scrollbar */}
      <div className="absolute bottom-1 left-4 right-4 h-1.5 bg-slate-200/30 rounded-full overflow-hidden pointer-events-none z-[2000]">
        <div 
          className="h-full bg-primary/40 rounded-full transition-all duration-300"
          style={{ 
            width: '20%', 
            transform: `translateX(${hProgress * 400}%)` 
          }}
        />
      </div>
    </>
  );
};

interface RoadmapFlowContentProps {
  nodes: Node[];
  edges: Edge[];
  onNodeClick?: (event: React.MouseEvent, node: Node) => void;
}

const RoadmapFlowContent: React.FC<RoadmapFlowContentProps> = ({ nodes, edges, onNodeClick }) => {
  const { fitView } = useReactFlow();

  const nodeTypes = useMemo(() => ({
    topic: TopicNode,
    subtopic: SubtopicNode,
    section: SectionNode,
    title: TitleNode,
    paragraph: ParagraphNode,
    button: ButtonNode,
    legend: LegendNode,
    label: LabelNode,
    linksgroup: LinksGroupNode,
    vertical: ConnectNode,
    horizontal: ConnectNode,
  }), []);

  useEffect(() => {
    if (nodes.length > 0) {
      const topNodes = nodes.filter(n => n.position && n.position.y < 600);
      if (topNodes.length > 0) {
        fitView({ nodes: topNodes, duration: 1000, padding: 0.3, maxZoom: 0.7 });
      } else {
        fitView({ padding: 0.2, duration: 1000 });
      }
    }
  }, [nodes, fitView]);

  return (
    <>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes as any}
        onNodeClick={onNodeClick}
        minZoom={0.1}
        maxZoom={1}
        panOnScroll={true}
        // Use generic panning for a natural feel, but emphasizing scroll
        panOnScrollMode={('free' as any)} 
        selectionOnDrag={false}
        zoomOnScroll={false}
        zoomOnPinch={true}
        zoomOnDoubleClick={false}
        panOnDrag={true} // Allow free dragging again as requested by "move everywhere" / scrollbar context
        elementsSelectable={true}
        nodesConnectable={false}
        nodesDraggable={false}
        defaultEdgeOptions={{
          style: { strokeWidth: 3, stroke: '#cbd5e1' },
        }}
      >
        <Background color="#cbd5e1" gap={30} size={1} />
        <Controls showZoom={false} showInteractive={false} />
      </ReactFlow>
      <RoadmapScrollbars nodes={nodes} />
    </>
  );
};

interface RoadmapFlowProps {
  nodes: Node[];
  edges: Edge[];
  onNodeClick?: (event: React.MouseEvent, node: Node) => void;
}

const RoadmapFlow: React.FC<RoadmapFlowProps> = (props) => {
  return (
    <div className="w-full h-full bg-slate-50 min-h-[700px] rounded-2xl overflow-hidden border shadow-2xl relative">
      <ReactFlowProvider>
        <RoadmapFlowContent {...props} />
      </ReactFlowProvider>
    </div>
  );
};

export default RoadmapFlow;
