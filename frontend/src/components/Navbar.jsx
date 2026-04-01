import { Link, useLocation } from "react-router-dom";
import { Brain } from "lucide-react";
const Navbar = () => {
  const location = useLocation();
  const links = [{
    to: "/",
    label: "Home"
  }, {
    to: "/predict",
    label: "Predict"
  }, {
    to: "/about",
    label: "About"
  }];
  return <nav className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-md">
      <div className="container mx-auto flex items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Brain className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold text-foreground">
            Parkinson's Prediction
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {links.map(link => <Link key={link.to} to={link.to} className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${location.pathname === link.to ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"}`}>
              {link.label}
            </Link>)}
        </div>
      </div>
    </nav>;
};
export default Navbar;