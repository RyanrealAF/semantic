import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Upload, Plus, FileText, Send, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface IngestionPortalProps {
  onIngest: (title: string, content: string) => void;
}

export function IngestionPortal({ onIngest }: IngestionPortalProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleIngest = () => {
    if (!title || !content) {
      toast({
        title: "Validation Error",
        description: "Please provide both a title and content for ingestion.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    // Simulate pipeline latency
    setTimeout(() => {
      onIngest(title, content);
      setTitle('');
      setContent('');
      setIsProcessing(false);
      toast({
        title: "Ingestion Initiated",
        description: "Document pipeline started: Normalizing -> Embedding -> Indexing.",
      });
    }, 800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-headline font-bold text-foreground">Ingestion Portal</h2>
        <p className="text-muted-foreground text-sm font-body">Feed the semantic pipeline with raw content for vectorization.</p>
      </div>

      <Card className="border-primary/20 bg-card/30 backdrop-blur-sm overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-primary/20 p-2 rounded-md">
              <Upload className="h-4 w-4 text-primary" />
            </div>
            <CardTitle className="text-lg font-headline">New Source Entry</CardTitle>
          </div>
          <CardDescription className="text-xs">
            Enter raw text or upload a document to begin the embedding stage.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Document Title</label>
            <Input 
              placeholder="e.g., Q3 Architecture Report" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-background/50 border-border/50 focus:border-primary/50"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Raw Content</label>
            <Textarea 
              placeholder="Paste document content here..." 
              className="min-h-[200px] bg-background/50 border-border/50 focus:border-primary/50 resize-none font-body leading-relaxed"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter className="bg-muted/30 border-t border-border/30 flex justify-between py-4">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="bg-transparent border-muted hover:bg-muted/50">
              <FileText className="mr-2 h-4 w-4" />
              Upload .md / .txt
            </Button>
          </div>
          <Button 
            onClick={handleIngest} 
            disabled={isProcessing}
            className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20"
          >
            {isProcessing ? (
              <Zap className="mr-2 h-4 w-4 animate-pulse" />
            ) : (
              <Plus className="mr-2 h-4 w-4" />
            )}
            {isProcessing ? 'Processing Pipeline...' : 'Commit to Index'}
          </Button>
        </CardFooter>
      </Card>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Ingestion', status: 'Normalized' },
          { label: 'Embedding', status: 'all-MiniLM-L6' },
          { label: 'Indexing', status: 'Vectorize HNSW' }
        ].map((stage, idx) => (
          <div key={idx} className="bg-card/30 border border-border/30 rounded-lg p-3 text-center">
            <div className="text-[10px] font-code text-muted-foreground uppercase mb-1">{stage.label}</div>
            <div className="text-xs font-medium text-accent">{stage.status}</div>
          </div>
        ))}
      </div>
    </div>
  );
}