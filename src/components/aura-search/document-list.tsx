import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Clock, Database, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { IngestedDocument } from "@/lib/types";
import { cn } from "@/lib/utils";

interface DocumentListProps {
  documents: IngestedDocument[];
}

export function DocumentList({ documents }: DocumentListProps) {
  const getStatusIcon = (status: IngestedDocument['status']) => {
    switch (status) {
      case 'indexed': return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      case 'embedding': return <Loader2 className="h-4 w-4 text-accent animate-spin" />;
      case 'error': return <AlertCircle className="h-4 w-4 text-destructive" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: IngestedDocument['status']) => {
    switch (status) {
      case 'indexed': return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case 'embedding': return "bg-accent/10 text-accent border-accent/20";
      case 'error': return "bg-destructive/10 text-destructive border-destructive/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-headline font-semibold flex items-center gap-2">
          <Database className="h-5 w-5 text-primary" />
          Knowledge Index
        </h2>
        <Badge variant="outline" className="font-code uppercase tracking-wider text-[10px]">
          {documents.length} Units Indexed
        </Badge>
      </div>

      {documents.length === 0 ? (
        <Card className="border-dashed bg-transparent">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-muted p-4 mb-4">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-body">No documents ingested yet.</p>
            <p className="text-sm text-muted-foreground/60 max-w-xs mt-1">
              Upload or paste text in the Ingestion Portal to populate the semantic index.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {documents.map((doc) => (
            <Card key={doc.id} className="bg-card/50 hover:bg-card hover:border-primary/50 transition-all duration-300">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-foreground line-clamp-1">{doc.title}</h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                      <span className="font-code">{doc.id.split('-')[0]}</span>
                      <span>•</span>
                      <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className={cn("capitalize text-[10px] py-0 px-2 flex gap-1.5 items-center", getStatusColor(doc.status))}>
                    {getStatusIcon(doc.status)}
                    {doc.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}