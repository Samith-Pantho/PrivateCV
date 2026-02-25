import React from 'react';
import '../css/Header.css';

const Header = () => (
    <header className="header">
        <div className="header-inner">
            <div className="header-logo">
                {/* Rocket icon matching the reference */}
                <div className="header-icon">
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                        <path d="M10 2C10 2 14 4 14 9c0 2.5-1.5 4.5-3 5.5L10 16l-1-1.5C7.5 13.5 6 11.5 6 9c0-5 4-7 4-7z" fill="white" fillOpacity="0.9" />
                        <circle cx="10" cy="9" r="1.5" fill="#2d3748" />
                        <path d="M8 14.5L7 17l1.5-.5M12 14.5L13 17l-1.5-.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                </div>
                <span>PrivateCV</span>
            </div>
        </div>
    </header>
);

export default Header;
