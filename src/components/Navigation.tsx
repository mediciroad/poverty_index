import { Link, useLocation } from "react-router-dom";
import { Map, BarChart2 } from "lucide-react";

const Navigation = () => {
  const location = useLocation();
  
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-border h-12 flex items-center px-4">
      <div className="flex space-x-4">
        <Link 
          to="/" 
          className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors ${
            location.pathname === "/" 
              ? "bg-accent text-accent-foreground" 
              : "hover:bg-accent/10"
          }`}
        >
          <Map className="w-4 h-4" />
          <span>Map</span>
        </Link>
        <Link 
          to="/explore" 
          className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-colors ${
            location.pathname === "/explore" 
              ? "bg-accent text-accent-foreground" 
              : "hover:bg-accent/10"
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          <span>Data Explorer</span>
        </Link>
      </div>
    </nav>
  );
};

export default Navigation;