
"use client";

import React, { useState, useEffect } from 'react';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";
import { IngestionPortal } from "@/components/aura-search/ingestion-portal";
import { QueryInterface } from "@/components/aura-search/query-interface";
import { DocumentList } from "@/components/aura-search/document-list";
import { KnowledgeGraph } from "@/components/aura-search/knowledge-graph";
import { Search, Database, LayoutDashboard, Settings, Info, Zap, Github, Terminal, Share2, Network } from "lucide-react";
import { IngestedDocument } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function AuraSearchDashboard() {
  const [activeView, setActiveView] = useState<'search' | 'ingestion' | 'index' | 'graph'>('search');
  const [documents, setDocuments] = useState<IngestedDocument[]>([]);

  // Simulation: Initial documents
  useEffect(() => {
    const initialDocs: IngestedDocument[] = [
      {
        id: '8f2a-4b9c-9e1d',
        title: 'Production Architecture Spec',
        content: 'This document specifies the production architecture for a semantic search system built on dense-vector retrieval. It covers the full pipeline from embedding generation through retrieval, contextual augmentation, and integration with local LLM inference.',
        status: 'indexed',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        tags: ['architecture', 'rag']
      },
      {
        id: '2d3e-1f2a-5b4c',
        title: 'Vectorize Deployment Guide',
        content: 'Vectorize is a globally distributed vector database that enables building semantic search applications. It uses the HNSW algorithm for efficient approximate nearest neighbor searches.',
        status: 'indexed',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        tags: ['deployment', 'vectorize']
      },
      {
        id: '5e6f-7g8h-9i0j',
        title: 'LLM Context Window Optimization',
        content: 'Techniques for optimizing context window usage in large language models. Focuses on document chunking, overlap strategies, and semantic ranker integration.',
        status: 'indexed',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        tags: ['rag', 'optimization']
      },
      {
        id: '1a2b-3c4d-5e6f',
        title: 'Q3 Product Roadmap',
        content: 'Planned features for the next quarter include multimodal search support, real-time index updates, and enhanced citation accuracy.',
        status: 'indexed',
        createdAt: new Date(Date.now() - 86400000 * 0.5).toISOString(),
        tags: ['roadmap', 'product']
      }
    ];
    setDocuments(initialDocs);
  }, []);

  const handleIngest = (title: string, content: string) => {
    const newDoc: IngestedDocument = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      content,
      status: 'pending',
      createdAt: new Date().toISOString(),
      tags: ['user-upload']
    };
    
    setDocuments(prev => [newDoc, ...prev]);

    // Simulate the pipeline stages
    setTimeout(() => {
      setDocuments(prev => prev.map(d => d.id === newDoc.id ? { ...d, status: 'embedding' } : d));
    }, 1500);

    setTimeout(() => {
      setDocuments(prev => prev.map(d => d.id === newDoc.id ? { ...d, status: 'indexed' } : d));
    }, 4000);
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-background overflow-hidden">
        {/* Sidebar Component */}
        <Sidebar className="border-r border-border/50">
          <SidebarHeader className="p-6 border-b border-border/30">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                <Zap className="h-5 w-5 text-primary-foreground" />
              </div>
              <h1 className="text-xl font-headline font-bold text-foreground tracking-tight">
                Aura<span className="text-accent">Search</span>
              </h1>
            </div>
            <div className="mt-4 px-2 py-1 bg-muted/30 rounded border border-border/30 flex items-center justify-between">
              <span className="text-[10px] font-code text-muted-foreground uppercase">v1.0.4-prod</span>
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
            </div>
          </SidebarHeader>

          <SidebarContent className="p-4">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {[
                    { id: 'search', label: 'Semantic Query', icon: Search },
                    { id: 'ingestion', label: 'Ingestion Portal', icon: LayoutDashboard },
                    { id: 'index', label: 'Knowledge Index', icon: Database },
                    { id: 'graph', label: 'Knowledge Graph', icon: Network },
                  ].map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton 
                        isActive={activeView === item.id}
                        onClick={() => setActiveView(item.id as any)}
                        className={cn(
                          "transition-all duration-200 py-6",
                          activeView === item.id ? "text-accent bg-accent/5" : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <item.icon className={cn("h-5 w-5 mr-3", activeView === item.id && "text-accent")} />
                        <span className="font-body font-medium">{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <div className="mt-auto pt-8 border-t border-border/30">
              <SidebarMenu>
                {[
                  { label: 'System Logs', icon: Terminal },
                  { label: 'Cloud Status', icon: Info },
                  { label: 'Settings', icon: Settings },
                ].map((item) => (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton className="text-muted-foreground/60 hover:text-foreground py-5">
                      <item.icon className="h-4 w-4 mr-3" />
                      <span className="text-xs font-body">{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </div>
          </SidebarContent>

          <div className="p-4 mt-auto">
            <div className="rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 p-4">
              <p className="text-[10px] font-code text-primary uppercase mb-1">Local Context</p>
              <p className="text-xs text-foreground/80 font-body mb-3 leading-relaxed">Phi-3 Mini 4k initialized and ready for inference.</p>
              <div className="h-1 w-full bg-border rounded-full overflow-hidden">
                <div className="h-full bg-accent w-2/3" />
              </div>
            </div>
          </div>
        </Sidebar>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0 bg-background relative">
          <header className="h-16 border-b border-border/50 px-8 flex items-center justify-between bg-background/50 backdrop-blur-md z-10 sticky top-0">
            <div className="flex items-center gap-4">
              <h2 className="font-headline font-semibold text-foreground flex items-center gap-2">
                {activeView === 'search' && <Search className="h-4 w-4 text-accent" />}
                {activeView === 'ingestion' && <LayoutDashboard className="h-4 w-4 text-primary" />}
                {activeView === 'index' && <Database className="h-4 w-4 text-primary" />}
                {activeView === 'graph' && <Network className="h-4 w-4 text-accent" />}
                <span className="capitalize">{activeView.replace('-', ' ')}</span>
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full border border-border/30 bg-muted/20">
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-code text-muted-foreground">VECTOR_STORE: ONLINE</span>
              </div>
              <button className="p-2 text-muted-foreground hover:text-primary transition-colors">
                <Github className="h-5 w-5" />
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            <div className="max-w-5xl mx-auto w-full">
              {activeView === 'search' && <QueryInterface documents={documents} />}
              {activeView === 'ingestion' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2">
                    <IngestionPortal onIngest={handleIngest} />
                  </div>
                  <div className="lg:col-span-1">
                    <DocumentList documents={documents} />
                  </div>
                </div>
              )}
              {activeView === 'index' && <DocumentList documents={documents} />}
              {activeView === 'graph' && <KnowledgeGraph documents={documents} />}
            </div>
          </div>

          <footer className="h-10 border-t border-border/30 px-8 flex items-center justify-between bg-card/20 backdrop-blur-sm text-[10px] font-code text-muted-foreground/40">
            <div>© 2026 AURASEARCH PRODUCTION SYSTEM</div>
            <div className="flex gap-4">
              <span>LATENCY: 42MS</span>
              <span>TOKEN_USE: 12.4K</span>
              <span>REGION: US-EAST-1</span>
            </div>
          </footer>
        </main>
      </div>
    </SidebarProvider>
  );
}
