import { useEffect } from 'react';
import React from 'react';
import { LinkButton } from './action_button';

function PaywaveNavbar() {
  useEffect(() => {
    const navbar = document.getElementById('paywave-navbar');
    const handleScroll = () => {
      if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    // Bug fix: was id="navbar" but scroll handler looked for id="paywave-navbar"
    <nav className="navbar" id="paywave-navbar">
      <div className="container">
        <div className="nav-inner">
          <a href="/" className="nav-logo">
            <div className="logo-icon">Pw</div>
            <span>PayWave</span>
          </a>
          <ul className="nav-links">
            <li><a href="#features">Features</a></li>
            <li><a href="#how-it-works">How It Works</a></li>
            <li><a href="#pricing">Pricing</a></li>
            <li><a href="#testimonials">Reviews</a></li>
          </ul>
          <div className="nav-actions">
            <LinkButton text='login' className=" btn btn-outline" href='/login' />
            <LinkButton text='signup' className=" btn btn-primary" href='/signup' />
          </div>
        </div>
      </div>
    </nav>
  );
}

export default PaywaveNavbar;
