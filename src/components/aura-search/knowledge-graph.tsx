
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
}

export function KnowledgeGraph({ documents }: KnowledgeGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || documents.length === 0) return;

    // Clear previous graph
    d3.select(svgRef.current).selectAll("*").remove();

    const width = svgRef.current.clientWidth || 800;
    const height = 600;

    const svg = d3.select(svgRef.current)
      .attr("viewBox", [0, 0, width, height])
      .attr("style", "max-width: 100%; height: auto; border-radius: 0.75rem;");

    // Prepare Nodes
    const nodes: Node[] = documents.map(doc => ({
      id: doc.id,
      title: doc.title,
      status: doc.status
    }));

    // Prepare Links (Simulate semantic similarity based on tags and random weight)
    const links: Link[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const doc1 = documents[i];
        const doc2 = documents[j];
        const commonTags = doc1.tags.filter(tag => doc2.tags.includes(tag));
        
        if (commonTags.length > 0 || Math.random() > 0.85) {
          links.push({ 
            source: nodes[i].id, 
            target: nodes[j].id,
            value: commonTags.length > 0 ? 2 : 1
          });
        }
      }
    }

    const simulation = d3.forceSimulation<Node>(nodes)
      .force("link", d3.forceLink<Node, Link>(links).id(d => d.id).distance(120))
      .force("charge", d3.forceManyBody().strength(-400))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(40));

    // Links Rendering
    const link = svg.append("g")
      .attr("stroke", "hsl(var(--primary))")
      .attr("stroke-opacity", 0.2)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", d => Math.sqrt(d.value));

    // Nodes Rendering
    const nodeGroup = svg.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(drag(simulation) as any);

    // Node Circles
    nodeGroup.append("circle")
      .attr("r", 12)
      .attr("fill", d => d.status === 'indexed' ? "hsl(var(--accent))" : "hsl(var(--muted))")
      .attr("stroke", "hsl(var(--background))")
      .attr("stroke-width", 2)
      .attr("class", "transition-all duration-300 hover:r-16 cursor-pointer")
      .style("filter", "drop-shadow(0 0 8px rgba(var(--accent), 0.4))");

    // Node Labels
    nodeGroup.append("text")
      .text(d => d.title.split(' ')[0])
      .attr("x", 16)
      .attr("y", 4)
      .attr("class", "text-[10px] font-code fill-muted-foreground pointer-events-none")
      .style("text-transform", "uppercase");

    // Tooltip simulation with browser default title
    nodeGroup.append("title")
      .text(d => `${d.title}\nStatus: ${d.status}`);

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      nodeGroup
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    function drag(simulation: d3.Simulation<Node, undefined>) {
      function dragstarted(event: d3.D3DragEvent<SVGGElement, Node, Node>) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
      }

      function dragged(event: d3.D3DragEvent<SVGGElement, Node, Node>) {
        event.subject.fx = event.x;
        event.subject.fy = event.y;
      }

      function dragended(event: d3.D3DragEvent<SVGGElement, Node, Node>) {
        if (!event.active) simulation.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;
      }

      return d3.drag<SVGGElement, Node>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended);
    }

    return () => simulation.stop();
  }, [documents]);

  return (
    <Card className="p-8 bg-card/30 backdrop-blur-sm border-border/50 relative overflow-hidden">
      <div className="flex flex-col gap-1 mb-8">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
          <h2 className="text-2xl font-headline font-bold text-foreground tracking-tight">Semantic Knowledge Graph</h2>
        </div>
        <p className="text-muted-foreground text-sm font-body max-w-lg">
          Interactive force-directed visualization of your document clusters. Drag nodes to explore connections and shared semantic tags.
        </p>
      </div>
      
      <div className="w-full h-[600px] border border-border/30 rounded-2xl bg-black/40 relative group">
        <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
          <div className="flex items-center gap-2 bg-muted/30 backdrop-blur-md px-3 py-1.5 rounded-full border border-border/30">
            <div className="h-2 w-2 rounded-full bg-accent" />
            <span className="text-[10px] font-code text-muted-foreground uppercase">Indexed</span>
          </div>
          <div className="flex items-center gap-2 bg-muted/30 backdrop-blur-md px-3 py-1.5 rounded-full border border-border/30">
            <div className="h-2 w-2 rounded-full bg-muted" />
            <span className="text-[10px] font-code text-muted-foreground uppercase">Pending</span>
          </div>
        </div>
        
        <svg ref={svgRef} className="w-full h-full" />
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div className="flex gap-4">
          <div className="text-[10px] font-code text-muted-foreground/60 uppercase">ALGORITHM: FORCE-DIRECTED SIM</div>
          <div className="text-[10px] font-code text-muted-foreground/60 uppercase">RETRIEVAL: DENSE-VECTOR</div>
        </div>
        <div className="text-[10px] font-code text-accent uppercase">READY FOR INFERENCE</div>
      </div>
    </Card>
  );
}
