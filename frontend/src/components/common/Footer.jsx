import React from 'react';
import { Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-top py-4 mt-auto">
      <div className="container text-center">
        <p className="text-muted small mb-1">
          © {new Date().getFullYear()} College Events & Student Connect Platform. All rights reserved.
        </p>
        <p className="text-secondary small mb-0" style={{ fontSize: '0.78rem' }}>
          Designed for college announcements, events, workshops, hackathons, and student collaboration.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
