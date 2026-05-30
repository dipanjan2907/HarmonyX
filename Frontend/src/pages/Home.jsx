import { Link } from "react-router-dom";
import { useEffect, useRef } from "react";

const Home = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationId;
    let particles = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.hue = Math.random() > 0.5 ? 235 : 40;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, 80%, 70%, ${this.opacity})`;
        ctx.fill();
      }
    }

    for (let i = 0; i < 80; i++) {
      particles.push(new Particle());
    }

    const drawLines = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(99, 102, 241, ${0.06 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.update();
        p.draw();
      });
      drawLines();
      animationId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="home-page">
      <canvas ref={canvasRef} className="home-canvas"></canvas>

      <div className="home-orb home-orb-1"></div>
      <div className="home-orb home-orb-2"></div>
      <div className="home-orb home-orb-3"></div>

      <nav className="home-nav">
        <div className="home-nav-inner">
          <div className="home-nav-logo">
            <div className="home-nav-logo-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 18V5l12-2v13"
                  stroke="url(#hLogoG)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="6" cy="18" r="3" fill="url(#hLogoG)" />
                <circle cx="18" cy="16" r="3" fill="url(#hLogoG)" />
                <defs>
                  <linearGradient id="hLogoG" x1="0" y1="0" x2="24" y2="24">
                    <stop stopColor="#6366f1" />
                    <stop offset="1" stopColor="#f59e0b" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span className="home-nav-brand">HarmonyX</span>
          </div>
          <div className="home-nav-links">
            <Link to="/login" className="home-nav-link">Sign In</Link>
            <Link to="/register" className="home-nav-link home-nav-link--cta">Get Started</Link>
          </div>
        </div>
      </nav>

      <main className="home-hero">
        <div className="home-hero-content">
          <div className="home-badge">
            <span className="home-badge-dot"></span>
            Now Streaming
          </div>

          <h1 className="home-title">
            <span className="home-title-line">Feel the</span>
            <span className="home-title-gradient">Harmony</span>
          </h1>

          <p className="home-subtitle">
            Discover, create, and share music that moves you.
            A next-generation platform built for artists and listeners who
            demand more.
          </p>

          <div className="home-cta-group">
            <Link to="/register" className="home-btn-primary" id="home-get-started-btn">
              <span>Get Started Free</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
            <Link to="/login" className="home-btn-secondary" id="home-login-btn">
              Sign In
            </Link>
          </div>

          <div className="home-stats">
            <div className="home-stat">
              <span className="home-stat-number">10K+</span>
              <span className="home-stat-label">Tracks</span>
            </div>
            <div className="home-stat-divider"></div>
            <div className="home-stat">
              <span className="home-stat-number">2K+</span>
              <span className="home-stat-label">Artists</span>
            </div>
            <div className="home-stat-divider"></div>
            <div className="home-stat">
              <span className="home-stat-number">50K+</span>
              <span className="home-stat-label">Listeners</span>
            </div>
          </div>
        </div>

        <div className="home-hero-visual">
          <div className="home-vinyl-wrapper">
            <div className="home-vinyl">
              <div className="home-vinyl-ring home-vinyl-ring-1"></div>
              <div className="home-vinyl-ring home-vinyl-ring-2"></div>
              <div className="home-vinyl-ring home-vinyl-ring-3"></div>
              <div className="home-vinyl-ring home-vinyl-ring-4"></div>
              <div className="home-vinyl-center">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M9 18V5l12-2v13"
                    stroke="rgba(255,255,255,0.7)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="6" cy="18" r="3" fill="rgba(255,255,255,0.7)" />
                  <circle cx="18" cy="16" r="3" fill="rgba(255,255,255,0.7)" />
                </svg>
              </div>
            </div>
            <div className="home-vinyl-glow"></div>
          </div>

          <div className="home-eq-bars">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="home-eq-bar"
                style={{
                  animationDelay: `${i * 0.1}s`,
                  height: `${20 + Math.random() * 60}%`,
                }}
              ></div>
            ))}
          </div>
        </div>
      </main>

      <div className="home-features">
        <div className="home-feature">
          <div className="home-feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
          </div>
          <h3 className="home-feature-title">Crystal Sound</h3>
          <p className="home-feature-desc">High-fidelity streaming</p>
        </div>
        <div className="home-feature">
          <div className="home-feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <h3 className="home-feature-title">Curated Albums</h3>
          <p className="home-feature-desc">Organized collections</p>
        </div>
        <div className="home-feature">
          <div className="home-feature-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </div>
          <h3 className="home-feature-title">Artist First</h3>
          <p className="home-feature-desc">Built for creators</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
