
"use client";

import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { IngestedDocument } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, ExternalLink, Zap, BrainCircuit, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KnowledgeGraphProps {
  documents: IngestedDocument[];
}

interface Node extends d3.SimulationNodeDatum {
  id: string;
  title: string;
  status: string;
  tags: string[];
  content: string;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  value: number;
  source: any;
  target: any;
}

export function KnowledgeGraph({ documents }: KnowledgeGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const gRef = useRef<SVGGElement | null>(null);

  const selectedDoc = useMemo(() => 
    documents.find(d => d.id === selectedDocId), 
    [selectedDocId, documents]
  );

  useEffect(() => {
    if (!svgRef.current || documents.length === 0) return;

    let isMounted = true;
    const width = svgRef.current.clientWidth || 800;
    const height = 600;

    const container = d3.select(svgRef.current);
    container.selectAll("*").remove();

    const svg = container
      .attr("viewBox", [0, 0, width, height])
      .attr("style", "max-width: 100%; height: auto; border-radius: 0.75rem; background: radial-gradient(circle at center, #0a0a12 0%, #050508 100%); cursor: grab;");

    // Main group for zoom/pan
    const g = svg.append("g");
    gRef.current = g.node();

    // Setup Zoom
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 4])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });
    
    zoomRef.current = zoom;
    svg.call(zoom as any);

    // Add Glow Filter
    const defs = svg.append("defs");
    const filter = defs.append("filter")
      .attr("id", "glow")
      .attr("x", "-50%")
      .attr("y", "-50%")
      .attr("width", "200%")
      .attr("height", "200%");

    filter.append("feGaussianBlur")
      .attr("stdDeviation", "3.5")
      .attr("result", "blur");
    
    filter.append("feComposite")
      .attr("in", "SourceGraphic")
      .attr("in2", "blur")
      .attr("operator", "over");

    // Prepare Nodes
    const nodes: Node[] = documents.map(doc => ({
      id: doc.id,
      title: doc.title,
      status: doc.status,
      tags: doc.tags,
      content: doc.content
    }));

    // Prepare Links (Synapses)
    const links: Link[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const doc1 = documents[i];
        const doc2 = documents[j];
        const commonTags = doc1.tags.filter(tag => doc2.tags.includes(tag));
        
        if (commonTags.length > 0 || Math.random() > 0.94) {
          links.push({ 
            source: nodes[i].id, 
            target: nodes[j].id,
            value: commonTags.length > 0 ? 3 : 1
          });
        }
      }
    }

    const simulation = d3.forceSimulation<Node>(nodes)
      .force("link", d3.forceLink<Node, Link>(links).id(d => d.id).distance(200))
      .force("charge", d3.forceManyBody().strength(-1000))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(80));

    // Curved Link Paths (Dendrites)
    const link = g.append("g")
      .attr("fill", "none")
      .attr("stroke", "hsl(var(--primary))")
      .attr("stroke-opacity", 0.15)
      .selectAll("path")
      .data(links)
      .join("path")
      .attr("stroke-width", d => Math.sqrt(d.value) * 2)
      .attr("class", "neuron-link transition-opacity duration-500");

    // Neural Pulses
    const pulseGroup = g.append("g");
    const pulses = pulseGroup.selectAll("circle.pulse")
      .data(links)
      .join("circle")
      .attr("class", "pulse")
      .attr("r", 2)
      .attr("fill", "hsl(var(--accent))")
      .style("filter", "url(#glow)")
      .attr("opacity", 0);

    const animatePulse = (circle: d3.Selection<SVGCircleElement, Link, any, any>, d: Link) => {
      if (!isMounted) return;
      
      circle
        .attr("opacity", 1)
        .transition()
        .duration(1500 + Math.random() * 2000)
        .ease(d3.easeLinear)
        .attrTween("transform", function() {
          return function(t) {
            const source = d.source as Node;
            const target = d.target as Node;
            if (!source.x || !target.x) return "translate(0,0)";
            
            const x1 = source.x, y1 = source.y!;
            const x2 = target.x, y2 = target.y!;
            const cx = (x1 + x2) / 2 + (y2 - y1) * 0.2;
            const cy = (y1 + y2) / 2 + (x1 - x2) * 0.2;
            
            const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
            const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
            return `translate(${x},${y})`;
          };
        })
        .on("end", function() {
          if (!isMounted) return;
          d3.select(this).attr("opacity", 0);
          d3.timeout(() => animatePulse(d3.select(this as any), d), Math.random() * 4000);
        });
    };

    pulses.each(function(d) {
      const circle = d3.select(this);
      d3.timeout(() => animatePulse(circle, d), Math.random() * 3000);
    });

    // Nodes Rendering (Neurons)
    const nodeGroup = g.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .attr("class", "neuron-group cursor-pointer")
      .on("click", (event, d) => {
        event.stopPropagation();
        setSelectedDocId(d.id);
        
        // Zoom to node
        const transform = d3.zoomIdentity
          .translate(width / 2, height / 2)
          .scale(1.5)
          .translate(-d.x!, -d.y!);
        
        svg.transition()
          .duration(750)
          .call(zoom.transform as any, transform);
      })
      .call(d3.drag<SVGGElement, Node>()
        .on("start", (event) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          event.subject.fx = event.subject.x;
          event.subject.fy = event.subject.y;
        })
        .on("drag", (event) => {
          event.subject.fx = event.x;
          event.subject.fy = event.y;
        })
        .on("end", (event) => {
          if (!event.active) simulation.alphaTarget(0);
          event.subject.fx = null;
          event.subject.fy = null;
        }) as any);

    // Neuron Core
    nodeGroup.append("circle")
      .attr("r", 10)
      .attr("fill", d => d.status === 'indexed' ? "hsl(var(--accent))" : "hsl(var(--muted-foreground))")
      .style("filter", "url(#glow)")
      .attr("class", "neuron-core");

    // Neuron Outer Halo
    nodeGroup.append("circle")
      .attr("r", 20)
      .attr("fill", d => d.status === 'indexed' ? "hsl(var(--accent))" : "hsl(var(--muted))")
      .attr("fill-opacity", 0.1)
      .attr("stroke", d => d.status === 'indexed' ? "hsl(var(--accent))" : "hsl(var(--muted-foreground))")
      .attr("stroke-opacity", 0.3)
      .attr("stroke-width", 1.5);

    // Neuron Labels
    nodeGroup.append("text")
      .text(d => d.title.length > 18 ? d.title.substring(0, 18) + "..." : d.title)
      .attr("x", 25)
      .attr("y", 5)
      .attr("class", "text-[10px] font-code fill-foreground/70 pointer-events-none select-none")
      .style("text-transform", "uppercase")
      .style("letter-spacing", "0.05em");

    simulation.on("tick", () => {
      link.attr("d", (d: any) => {
        const x1 = d.source.x, y1 = d.source.y;
        const x2 = d.target.x, y2 = d.target.y;
        if (x1 === undefined || y1 === undefined) return "";
        const cx = (x1 + x2) / 2 + (y2 - y1) * 0.2;
        const cy = (y1 + y2) / 2 + (x1 - x2) * 0.2;
        return `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`;
      });

      nodeGroup.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    // Background click to reset
    svg.on("click", () => {
      setSelectedDocId(null);
      svg.transition()
        .duration(750)
        .call(zoom.transform as any, d3.zoomIdentity);
    });

    return () => {
      isMounted = false;
      simulation.stop();
      container.selectAll("*").interrupt();
    };
  }, [documents]);

  // Update styles based on selection
  useEffect(() => {
    if (!gRef.current) return;
    const g = d3.select(gRef.current);

    if (selectedDocId) {
      // Find connected nodes
      const container = d3.select(svgRef.current);
      // This is a bit tricky with D3 + React state, better to handle visuals here
      g.selectAll(".neuron-group")
        .transition().duration(300)
        .style("opacity", (d: any) => d.id === selectedDocId ? 1 : 0.2);
      
      g.selectAll(".neuron-link")
        .transition().duration(300)
        .style("opacity", (d: any) => (d.source.id === selectedDocId || d.target.id === selectedDocId) ? 1 : 0.05)
        .attr("stroke-opacity", (d: any) => (d.source.id === selectedDocId || d.target.id === selectedDocId) ? 0.8 : 0.1);
    } else {
      g.selectAll(".neuron-group").transition().duration(300).style("opacity", 1);
      g.selectAll(".neuron-link").transition().duration(300).style("opacity", 1).attr("stroke-opacity", 0.15);
    }
  }, [selectedDocId]);

  return (
    <div className="relative w-full">
      <Card className="p-8 bg-card/30 backdrop-blur-sm border-border/50 relative overflow-hidden">
        <div className="flex flex-col gap-1 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-accent animate-pulse shadow-[0_0_8px_rgba(var(--accent),0.8)]" />
              <h2 className="text-2xl font-headline font-bold text-foreground tracking-tight">Synaptic Knowledge Network</h2>
            </div>
            {selectedDocId && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setSelectedDocId(null)}
                className="h-8 text-[10px] font-code uppercase tracking-wider bg-accent/10 border-accent/20 text-accent hover:bg-accent/20"
              >
                Reset Synapse Focus
              </Button>
            )}
          </div>
          <p className="text-muted-foreground text-sm font-body max-w-lg mt-2">
            Click any neuron to expand its neural pathways and inspect the underlying intelligence data.
          </p>
        </div>
        
        <div className="w-full h-[600px] border border-border/30 rounded-2xl bg-black/60 relative group shadow-inner overflow-hidden">
          <div className="absolute top-4 right-4 flex flex-col gap-2 z-10 pointer-events-none">
            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-border/30">
              <Activity className="h-3 w-3 text-accent animate-pulse" />
              <span className="text-[10px] font-code text-muted-foreground uppercase">Neural Pulse: Active</span>
            </div>
          </div>
          
          <svg ref={svgRef} className="w-full h-full" />

          {/* Neural Inspector Expansion Panel */}
          {selectedDoc && (
            <div className="absolute inset-y-0 right-0 w-full md:w-96 bg-card/90 backdrop-blur-xl border-l border-accent/20 shadow-2xl animate-in slide-in-from-right duration-500 z-20 flex flex-col">
              <div className="p-6 border-b border-border/50 flex items-center justify-between bg-accent/5">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-accent/20 flex items-center justify-center">
                    <BrainCircuit className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-headline font-bold text-foreground text-sm leading-tight uppercase tracking-tight line-clamp-1">{selectedDoc.title}</h3>
                    <p className="text-[9px] font-code text-accent/60 uppercase mt-0.5">Vector ID: {selectedDoc.id}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedDocId(null)} className="h-8 w-8 hover:bg-accent/10 text-muted-foreground">
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-6">
                <div className="space-y-2">
                  <p className="text-[10px] font-code text-muted-foreground uppercase tracking-widest">Neural Signatures</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedDoc.tags.map(tag => (
                      <Badge key={tag} variant="outline" className="text-[9px] font-code bg-accent/5 border-accent/20 text-accent/80">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-code text-muted-foreground uppercase tracking-widest">Decoded Content</p>
                    <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[9px] font-code">INDEXED_PROD</Badge>
                  </div>
                  <div className="rounded-xl border border-border/50 bg-background/50 p-4 relative">
                    <div className="absolute top-2 right-2">
                      <Zap className="h-3 w-3 text-accent opacity-20" />
                    </div>
                    <p className="text-xs text-foreground/80 font-body leading-relaxed whitespace-pre-wrap line-clamp-[15]">
                      {selectedDoc.content}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4">
                  <div className="bg-muted/30 rounded-lg p-3 border border-border/30">
                    <p className="text-[9px] font-code text-muted-foreground uppercase">Synaptic Date</p>
                    <p className="text-xs font-medium text-foreground mt-1">{new Date(selectedDoc.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="bg-muted/30 rounded-lg p-3 border border-border/30">
                    <p className="text-[9px] font-code text-muted-foreground uppercase">Pipeline State</p>
                    <p className="text-xs font-medium text-accent mt-1 uppercase">{selectedDoc.status}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-border/50 bg-background/50">
                <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90 shadow-lg shadow-accent/20">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open in Document View
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-4">
            <div className="text-[10px] font-code text-muted-foreground/60 uppercase flex items-center gap-1.5">
              <div className="h-1 w-1 rounded-full bg-emerald-500" />
              Neural Engine: Operational
            </div>
            <div className="text-[10px] font-code text-muted-foreground/60 uppercase">Nodes: {documents.length}</div>
          </div>
          <div className="text-[10px] font-code text-accent uppercase animate-pulse flex items-center gap-2">
            <Zap className="h-3 w-3" />
            Neural Path Analysis Operational
          </div>
        </div>
      </Card>
    </div>
  );
}
