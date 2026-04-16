import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="text-center">
        <h1 className="font-display text-6xl font-bold gradient-text mb-4">404</h1>
        <p className="text-muted-foreground mb-6">Page not found</p>
        <Link to="/" className="gradient-btn px-6 py-3 rounded-xl text-sm inline-block">Go Home</Link>
      </div>
    </div>
  );
};

export default NotFound;
