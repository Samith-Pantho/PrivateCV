// Footer.jsx
import React from 'react';
import '../css/Footer.css';

const Footer = () => (
    <footer className="footer">
        <div className="footer-inner">
            <div className="footer-brand">
                <div className="footer-logo">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <rect width="20" height="20" rx="5" fill="#0f172a" />
                        <path d="M5 7.5l5 5 5-5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>PrivateCV</span>
                </div>
                <p className="footer-tagline">
                    Empowering job seekers with precision AI tools to outshine the competition and land the roles they deserve. Crafting the future of career management, one resume at a time.
                </p>
            </div>
        </div>
        <div className="footer-copy">
            © 2024 PrivateCV. All rights reserved. Crafted with precision for high-performing professionals.
        </div>
    </footer>
);

export default Footer;