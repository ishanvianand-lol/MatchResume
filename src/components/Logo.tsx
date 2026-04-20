import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export const Logo = ({ className = "" }: { className?: string }) => (
  <Link to="/" className={`flex items-center gap-2 group ${className}`}>
    <div className="relative">
      <div className="absolute inset-0 bg-primary/40 blur-md rounded-full group-hover:bg-primary/60 transition-colors" />
      <div className="relative w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center">
        <Sparkles className="w-4 h-4 text-primary-foreground" strokeWidth={2.5} />
      </div>
    </div>
    <span className="text-lg font-semibold tracking-tight">
      Resume<span className="text-primary">AI</span>
    </span>
  </Link>
);
