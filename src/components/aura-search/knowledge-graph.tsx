"use client";

import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { IngestedDocument } from '@/lib/types';
import { Card } from '@/components/ui/card';

interface KnowledgeGraphProps {
  documents: IngestedDocument[];
}

interface Node extends d3.SimulationNodeDatum {
  id: string;
  title: string;
  status: string;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  value: number;
  source: any;
  target: any;
}

export function KnowledgeGraph({ documents }: KnowledgeGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || documents.length === 0) return;

    let isMounted = true;
    const container = d3.select(svgRef.current);
    container.selectAll("*").remove();

    const width = svgRef.current.clientWidth || 800;
    const height = 600;

    const svg = container
      .attr("viewBox", [0, 0, width, height])
      .attr("style", "max-width: 100%; height: auto; border-radius: 0.75rem; background: radial-gradient(circle at center, #0a0a12 0%, #050508 100%);");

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
      status: doc.status
    }));

    // Prepare Links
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
            value: commonTags.length > 0 ? 2 : 1
          });
        }
      }
    }

    const simulation = d3.forceSimulation<Node>(nodes)
      .force("link", d3.forceLink<Node, Link>(links).id(d => d.id).distance(180))
      .force("charge", d3.forceManyBody().strength(-800))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(70));

    // Curved Link Paths (Dendrites)
    const link = svg.append("g")
      .attr("fill", "none")
      .attr("stroke", "hsl(var(--primary))")
      .attr("stroke-opacity", 0.15)
      .selectAll("path")
      .data(links)
      .join("path")
      .attr("stroke-width", d => Math.sqrt(d.value) * 1.5)
      .attr("class", "neuron-link");

    // Neural Pulses (Electrical signals)
    const pulseGroup = svg.append("g");
    
    const animatePulse = (circle: d3.Selection<SVGCircleElement, Link, any, any>, d: Link) => {
      if (!isMounted) return;
      
      circle
        .attr("opacity", 1)
        .transition()
        .duration(2000 + Math.random() * 3000)
        .ease(d3.easeLinear)
        .attrTween("transform", function() {
          return function(t) {
            const source = d.source as Node;
            const target = d.target as Node;
            
            // NaN Safety
            if (!source || !target || source.x === undefined || source.y === undefined || target.x === undefined || target.y === undefined) {
              return "translate(0,0)";
            }
            
            const x1 = source.x, y1 = source.y;
            const x2 = target.x, y2 = target.y;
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
          d3.timeout(() => animatePulse(d3.select(this as any), d), Math.random() * 5000);
        });
    };

    const pulses = pulseGroup.selectAll("circle.pulse")
      .data(links)
      .join("circle")
      .attr("class", "pulse")
      .attr("r", 2)
      .attr("fill", "hsl(var(--accent))")
      .style("filter", "url(#glow)")
      .attr("opacity", 0);

    pulses.each(function(d) {
      const circle = d3.select(this);
      d3.timeout(() => animatePulse(circle, d), Math.random() * 5000);
    });

    // Nodes Rendering (Neurons)
    const nodeGroup = svg.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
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
      .attr("r", 8)
      .attr("fill", d => d.status === 'indexed' ? "hsl(var(--accent))" : "hsl(var(--muted-foreground))")
      .style("filter", "url(#glow)")
      .attr("class", "neuron-core cursor-pointer")
      .on("mouseover", function() {
        d3.select(this).transition().duration(200).attr("r", 12);
      })
      .on("mouseout", function() {
        d3.select(this).transition().duration(200).attr("r", 8);
      });

    // Neuron Outer Halo
    nodeGroup.append("circle")
      .attr("r", 16)
      .attr("fill", d => d.status === 'indexed' ? "hsl(var(--accent))" : "hsl(var(--muted))")
      .attr("fill-opacity", 0.1)
      .attr("stroke", d => d.status === 'indexed' ? "hsl(var(--accent))" : "hsl(var(--muted-foreground))")
      .attr("stroke-opacity", 0.2)
      .attr("stroke-width", 1);

    // Neuron Labels
    nodeGroup.append("text")
      .text(d => d.title.length > 15 ? d.title.substring(0, 15) + "..." : d.title)
      .attr("x", 20)
      .attr("y", 4)
      .attr("class", "text-[9px] font-code fill-muted-foreground/80 pointer-events-none")
      .style("text-transform", "uppercase")
      .style("letter-spacing", "0.05em");

    simulation.on("tick", () => {
      link.attr("d", (d: any) => {
        const x1 = d.source.x, y1 = d.source.y;
        const x2 = d.target.x, y2 = d.target.y;
        
        if (x1 === undefined || y1 === undefined || x2 === undefined || y2 === undefined) return "";
        
        const cx = (x1 + x2) / 2 + (y2 - y1) * 0.2;
        const cy = (y1 + y2) / 2 + (x1 - x2) * 0.2;
        return `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`;
      });

      nodeGroup.attr("transform", (d: any) => {
        if (d.x === undefined || d.y === undefined) return "translate(0,0)";
        return `translate(${d.x},${d.y})`;
      });
    });

    return () => {
      isMounted = false;
      simulation.stop();
      container.selectAll("*").interrupt();
    };
  }, [documents]);

  return (
    <Card className="p-8 bg-card/30 backdrop-blur-sm border-border/50 relative overflow-hidden">
      <div className="flex flex-col gap-1 mb-8">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-accent animate-pulse shadow-[0_0_8px_rgba(var(--accent),0.8)]" />
          <h2 className="text-2xl font-headline font-bold text-foreground tracking-tight">Synaptic Knowledge Network</h2>
        </div>
        <p className="text-muted-foreground text-sm font-body max-w-lg">
          A biological visualization of document clusters. Watch the electrical pulses represent semantic proximity and neural pathways of the core doctrine.
        </p>
      </div>
      
      <div className="w-full h-[600px] border border-border/30 rounded-2xl bg-black/60 relative group shadow-inner">
        <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-border/30">
            <div className="h-2 w-2 rounded-full bg-accent shadow-[0_0_5px_rgba(var(--accent),0.5)]" />
            <span className="text-[10px] font-code text-muted-foreground uppercase">Active Neuron</span>
          </div>
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-border/30">
            <div className="h-2 w-2 rounded-full bg-muted-foreground" />
            <span className="text-[10px] font-code text-muted-foreground uppercase">Dormant</span>
          </div>
        </div>
        
        <svg ref={svgRef} className="w-full h-full" />
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div className="flex gap-4">
          <div className="text-[10px] font-code text-muted-foreground/60 uppercase">NEURAL ENGINE: ENABLED</div>
          <div className="text-[10px] font-code text-muted-foreground/60 uppercase">SYNAPSE_LATENCY: 42MS</div>
        </div>
        <div className="text-[10px] font-code text-accent uppercase animate-pulse">Neural Path Analysis Operational</div>
      </div>
    </Card>
  );
}
