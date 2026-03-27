import { Link } from 'react-router-dom';
import Logo from './Logo';

const Footer = () => (
  <footer className="bg-foreground/[0.03] border-t border-border py-12">
    <div className="container mx-auto px-4">
      <div className="grid md:grid-cols-4 gap-8">
        <div>
          <div className="mb-3">
            <Logo />
          </div>
          <p className="text-sm text-muted-foreground">AI-powered learning intelligence platform that transforms your learning journey.</p>
        </div>
        <div>
          <h4 className="font-display font-semibold mb-3">Platform</h4>
          <div className="space-y-2 text-sm text-muted-foreground">
            <Link to="/explore" className="block hover:text-foreground transition-colors">Explore Courses</Link>
            <Link to="/roadmaps" className="block hover:text-foreground transition-colors">Roadmaps</Link>
            <Link to="/dashboard" className="block hover:text-foreground transition-colors">Dashboard</Link>
          </div>
        </div>
        <div>
          <h4 className="font-display font-semibold mb-3">Categories</h4>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>Web Development</p>
            <p>Data Science</p>
            <p>Business</p>
            <p>Finance</p>
          </div>
        </div>
        <div>
          <h4 className="font-display font-semibold mb-3">Sources</h4>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>Coursera</p>
            <p>edX</p>
            <p>Udemy</p>
            <p>SWAYAM</p>
          </div>
        </div>
      </div>
      <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Coursiq. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
