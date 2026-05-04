import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { AnimatedLink } from "@/components/site/AnimatedLink";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Oops! Page not found</p>
        <AnimatedLink to="/" className="text-primary underline transition-colors duration-200 hover:text-primary/90">
          Return to Home
        </AnimatedLink>
      </div>
    </div>
  );
};

export default NotFound;
