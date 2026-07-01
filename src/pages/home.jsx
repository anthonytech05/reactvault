import { useEffect } from 'react';
import '../css/index1.css';
import PaywaveNavbar from '../components/paywaveNavbar';
import PaywaveFeatures from '../components/Paywavesfeatures';
import PaywaveStep from '../components/PaywaveStep';
import PaywaveTestimonials from '../components/PaywaveTestimonials';
import { featureData, testimonialsData, stepsData } from '../PaywaveData';

function Home() {
  
  useEffect(() => {
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(el => observer.observe(el));
  }, []);

  return (
    <div>
      <PaywaveNavbar />

      <section className="hero">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content">
              <div className="hero-badge">
                <span className="badge">⚡ Trusted by 2M+ users worldwide</span>
              </div>
              <h1 className="hero-title">
                The Smarter Way to<br/>
                <span className="gradient-text">Move Money</span>
              </h1>
              <p className="hero-subtitle">
                Send, receive, and manage payments instantly with bank-level security.
                No hidden fees, no delays — just seamless transactions at your fingertips.
              </p>
              <div className="hero-actions">
                <a href="/signup" className="btn btn-primary">✓ Create Free Account</a>
                <a href="#how-it-works" className="btn btn-outline">▶ See How It Works</a>
              </div>
              <div className="hero-trust">
                <div className="avatars">
                  <span>AK</span><span>MJ</span><span>SL</span><span>+</span>
                </div>
                <span>Join 2 million+ happy customers</span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="payment-card-wrap">
                <div className="payment-card">
                  <div className="card-chip"></div>
                  <div className="card-number">4716 •••• •••• 2891</div>
                  <div className="card-details">
                    <div>
                      <div className="card-label">Card Holder</div>
                      <div className="card-value">Alex Kumar</div>
                    </div>
                    <div>
                      <div className="card-label">Expires</div>
                      <div className="card-value">09/28</div>
                    </div>
                    <div className="card-logo">
                      <span className="c1"></span><span className="c2"></span>
                    </div>
                  </div>
                </div>
                <div className="float-card fc-transfer">
                  <div className="fc-row">
                    <div className="fc-icon bg-green">↑</div>
                    <div>
                      <div className="fc-label">Transfer Sent</div>
                      <div className="fc-amount green">+ $1,250.00</div>
                    </div>
                  </div>
                </div>
                <div className="float-card fc-balance">
                  <div className="fc-row">
                    <div className="fc-icon bg-blue">💰</div>
                    <div>
                      <div className="fc-label">Total Balance</div>
                      <div className="fc-amount">$24,830.50</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item reveal">
              <div className="stat-number">$50B+</div>
              <div className="stat-label">Total Transactions Processed</div>
            </div>
            <div className="stat-item reveal">
              <div className="stat-number">2M+</div>
              <div className="stat-label">Active Users Globally</div>
            </div>
            <div className="stat-item reveal">
              <div className="stat-number">150+</div>
              <div className="stat-label">Countries Supported</div>
            </div>
            <div className="stat-item reveal">
              <div className="stat-number">99.9%</div>
              <div className="stat-label">Uptime Reliability</div>
            </div>
          </div>
        </div>
      </section>

      <section className="features" id="features">
        <div className="container">
          <div className="section-header reveal">
            <div className="section-badge"><span className="badge badge-primary">✨ Features</span></div>
            <h2 className="section-title">Everything you need to manage money</h2>
            <p className="section-subtitle">Powerful tools built for individuals and businesses who demand speed, security, and simplicity.</p>
          </div>
          <div className="features-grid">
            {featureData.map((item) => (
              <PaywaveFeatures 
                key={item.id}
                icon={item.icon}
                iconColor={item.iconColor}
                title={item.title}
                desc={item.desc}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="how-it-works" id="how-it-works">
        <div className="container">
          <div className="section-header reveal">
            <div className="section-badge"><span className="badge badge-primary">🚀 How It Works</span></div>
            <h2 className="section-title">Up and running in minutes</h2>
            <p className="section-subtitle">Getting started with PayWave is quick, easy, and completely free.</p>
          </div>
          <div className="steps-grid">
            {stepsData.map((item) => (
              <PaywaveStep 
                key={item.id}
                num={item.num}
                title={item.title}
                desc={item.desc}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="testimonials" id="testimonials">
        <div className="container">
          <div className="section-header reveal">
            <div className="section-badge"><span className="badge badge-primary">⭐ Reviews</span></div>
            <h2 className="section-title">Loved by millions of users</h2>
            <p className="section-subtitle">Don't take our word for it — hear from real PayWave customers.</p>
          </div>
          <div className="testimonials-grid">
            {testimonialsData.map((item) => (
              <PaywaveTestimonials
                key={item.id}
                stars={item.stars}
                text={item.text}
                initials={item.name.split(' ').map(n => n[0]).join('')}
                name={item.name}
                role={item.role}
                gradient={item.gradient}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="stats" id="pricing" style={{ padding: '80px 0' }}>
        <div className="container">
          <div className="section-header reveal">
            <div className="section-badge"><span className="badge badge-primary">💰 Pricing</span></div>
            <h2 className="section-title">Simple, transparent pricing</h2>
            <p className="section-subtitle">No monthly fees. No hidden charges. Pay only when you transact.</p>
          </div>
          <div className="stats-grid">
            <div className="stat-item reveal">
              <div className="stat-number">0%</div>
              <div className="stat-label">Monthly Subscription Fee</div>
            </div>
            <div className="stat-item reveal">
              <div className="stat-number">0.5%</div>
              <div className="stat-label">Domestic Transfer Fee</div>
            </div>
            <div className="stat-item reveal">
              <div className="stat-number">1.5%</div>
              <div className="stat-label">International Transfer Fee</div>
            </div>
            <div className="stat-item reveal">
              <div className="stat-number">Free</div>
              <div className="stat-label">Virtual Cards (unlimited)</div>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-banner">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to start your journey?</h2>
            <p className="cta-subtitle">Join over 2 million users who trust PayWave with their money every single day.</p>
            <div className="cta-actions">
              <a href="/signup" className="btn btn-white">Create Free Account</a>
              <a href="/login" className="btn btn-outline">Sign In</a>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="nav-logo">
                <div className="logo-icon">P</div>
                <span>PayWave</span>
              </div>
              <p className="footer-desc">The modern payment platform for individuals and businesses. Fast, secure, and built for the world.</p>
            </div>
            <div>
              <h4 className="footer-heading">Product</h4>
              <ul className="footer-links">
                <li><a href="#">Features</a></li>
                <li><a href="#">Pricing</a></li>
                <li><a href="#">Security</a></li>
                <li><a href="#">API Docs</a></li>
              </ul>
            </div>
            <div>
              <h4 className="footer-heading">Company</h4>
              <ul className="footer-links">
                <li><a href="#">About Us</a></li>
                <li><a href="#">Blog</a></li>
                <li><a href="#">Careers</a></li>
                <li><a href="#">Press</a></li>
              </ul>
            </div>
            <div>
              <h4 className="footer-heading">Support</h4>
              <ul className="footer-links">
                <li><a href="#">Help Center</a></li>
                <li><a href="#">Contact Us</a></li>
                <li><a href="#">Privacy Policy</a></li>
                <li><a href="#">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>&copy; 2026 PayWave Inc. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;