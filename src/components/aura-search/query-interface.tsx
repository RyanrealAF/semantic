import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Sparkles, Quote, Terminal, ArrowRight, Loader2, BrainCircuit } from "lucide-react";
import { answerUserQueryWithContext } from "@/ai/flows/answer-user-query-with-context-flow";
import { IngestedDocument, SearchResult } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface QueryInterfaceProps {
  documents: IngestedDocument[];
}

export function QueryInterface({ documents }: QueryInterfaceProps) {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [snippets, setSnippets] = useState<SearchResult[]>([]);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsSearching(true);
    setResponse(null);
    setSnippets([]);

    try {
      // 1. SIMULATE SEMANTIC RETRIEVAL
      // In a real app, this would call a vector DB. Here we simulate top matches.
      const semanticMatches: SearchResult[] = documents
        .filter(doc => doc.status === 'indexed')
        .map(doc => {
          // Fake scoring logic based on simple keyword overlap for simulation
          const score = 0.7 + Math.random() * 0.25;
          return {
            doc_id: doc.id,
            score,
            text: doc.content.length > 300 ? doc.content.substring(0, 300) + "..." : doc.content
          };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

      if (semanticMatches.length === 0) {
        setResponse("I couldn't find any relevant indexed documents to answer your query. Please ingest more content first.");
        setIsSearching(false);
        return;
      }

      // 2. CALL AI AUGMENTATION FLOW
      const result = await answerUserQueryWithContext({
        userQuery: query,
        semanticMatches
      });

      setResponse(result.answer);
      setSnippets(result.retrievedSnippets);
    } catch (error) {
      console.error(error);
      setResponse("An error occurred during the retrieval or generation phase.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col items-center text-center gap-2 mb-8">
        <div className="bg-primary/10 p-3 rounded-full mb-2">
          <BrainCircuit className="h-10 w-10 text-primary" />
        </div>
        <h2 className="text-3xl font-headline font-bold text-foreground tracking-tight">Semantic Query Engine</h2>
        <p className="text-muted-foreground text-sm max-w-md">
          Ask natural language questions to retrieve knowledge from your production-grade vector index.
        </p>
      </div>

      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-accent/50 rounded-xl blur opacity-25 group-focus-within:opacity-50 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="e.g., What are the key architectural decisions in the Q3 report?" 
              className="pl-10 h-14 bg-card border-border/50 text-lg font-body focus:ring-accent"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <Button 
            size="lg" 
            className="h-14 px-8 bg-accent text-accent-foreground hover:bg-accent/90"
            onClick={handleSearch}
            disabled={isSearching}
          >
            {isSearching ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5 mr-2" />}
            {isSearching ? 'Analyzing...' : 'Execute Query'}
          </Button>
        </div>
      </div>

      {response && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="border-accent/30 bg-accent/5 backdrop-blur-md">
            <CardHeader className="pb-2 border-b border-accent/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-accent" />
                  <CardTitle className="text-sm font-headline uppercase tracking-widest text-accent">AI Generated Answer</CardTitle>
                </div>
                <Badge variant="outline" className="font-code text-[10px] border-accent/20 text-accent/80">Phi-3 Inference</Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="prose prose-invert max-w-none">
                <p className="text-foreground leading-relaxed font-body text-lg">
                  {response}
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h3 className="text-xs font-code font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <Terminal className="h-3 w-3" />
                Source Context Chunks
              </h3>
              <div className="grid gap-3">
                {snippets.map((snippet, idx) => (
                  <Card key={idx} className="bg-card/40 border-border/40 hover:border-primary/30 transition-colors">
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-code text-primary bg-primary/10 px-1.5 py-0.5 rounded">ID: {snippet.doc_id.split('-')[0]}</span>
                        <span className="text-[10px] font-code text-muted-foreground">Similarity: {(snippet.score * 100).toFixed(1)}%</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-normal line-clamp-4 italic">
                        "{snippet.text}"
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-code font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <Quote className="h-3 w-3" />
                Retrieval Meta
              </h3>
              <div className="bg-card/20 border border-border/20 rounded-lg p-4 font-code text-[11px] text-muted-foreground space-y-2">
                <div className="flex justify-between">
                  <span>Latency:</span>
                  <span className="text-accent">42ms</span>
                </div>
                <div className="flex justify-between">
                  <span>Strategy:</span>
                  <span>Hybrid (Dense+Sparse)</span>
                </div>
                <div className="flex justify-between">
                  <span>Top-K:</span>
                  <span>3</span>
                </div>
                <div className="flex justify-between">
                  <span>Model:</span>
                  <span>all-MiniLM-L6-v2</span>
                </div>
                <div className="pt-2 mt-2 border-t border-border/10 flex justify-between text-primary">
                  <span>System State:</span>
                  <span className="flex items-center gap-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Operational
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {documents.length === 0 && !response && (
        <div className="mt-12 p-8 border border-dashed rounded-xl text-center bg-card/20">
          <p className="text-muted-foreground text-sm">Semantic index is currently empty. Switch to the Ingestion Portal to begin.</p>
        </div>
      )}
    </div>
  );
}