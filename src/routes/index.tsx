import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Check,
  ShieldCheck,
  Heart,
  Target,
  CalendarDays,
  Leaf,
  MessageCircle,
  SlidersHorizontal,
  Users,
  Compass,
} from "lucide-react";
import { MarketingHeader, Brand, meta } from "@/components/life/shared";
import { modules } from "@/lib/life";
import family from "@/assets/life-family.asset.json";
export const Route = createFileRoute("/")({
  head: () => {
    const h = meta(
      "Make More of Your Life.",
      "Bring your goals, family, wellbeing, finances and work together. Meet LifeNavigator, your personal life organiser by FLEXMON.",
    );
    return {
      ...h,
      meta: [
        ...h.meta,
        { property: "og:image", content: family.url },
        { name: "twitter:image", content: family.url },
      ],
    };
  },
  component: Home,
});
function Home() {
  return (
    <>
      <MarketingHeader />
      <main>
        <section className="hero container">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="tiny-compass">
                <Compass size={13} />
              </span>{" "}
              A LITTLE MORE CLARITY. A LOT MORE LIFE.
            </div>
            <h1>
              Make More
              <br />
              of <span>Your Life.</span>
              <svg viewBox="0 0 330 16" className="headline-underline" aria-hidden="true">
                <path d="M4 11 Q150 -3 324 8" />
              </svg>
            </h1>
            <p className="hero-description">
              Your goals. Your family. Your wellbeing.
              <br className="desktop-break" /> Bring everything that matters together, with a little
              help from your AI Life Assistant.
            </p>
            <div className="hero-buttons">
              <Link to="/auth" search={{ mode: "signup" }} className="button">
                Start Your Journey <ArrowUpRight size={19} />
              </Link>
              <Link to="/assistant" className="button outline">
                <Sparkles size={18} /> Meet Your AI Assistant
              </Link>
            </div>
            <div className="hero-assurances">
              <span>
                <Check size={15} /> Start with what matters to you
              </span>
              <span>
                <Check size={15} /> Grow at your own pace
              </span>
            </div>
            <div className="human-note">
              <div className="little-avatars">
                <span>🌿</span>
                <span>☀️</span>
                <span>💙</span>
              </div>
              <p>
                For individuals. For families.
                <br />
                <strong>For the life you want to live.</strong>
              </p>
            </div>
          </div>
          <div className="hero-visual">
            <div className="photo-decoration" />
            <div className="main-photo">
              <img
                src={family.url}
                alt="A family enjoying a sunlit walk together in a green park"
                fetchPriority="high"
              />
              <div className="photo-caption">
                <span className="caption-dot" /> MORE MOMENTS THAT MATTER
              </div>
            </div>
            <div className="floating-card goal-float">
              <span className="icon-box purple">
                <Target size={23} />
              </span>
              <div>
                <small>SMALL STEPS. REAL PROGRESS.</small>
                <strong>A little closer to your goals</strong>
                <div className="mini-progress">
                  <i />
                </div>
              </div>
              <span className="progress-label">↗</span>
            </div>
            <div className="floating-card assistant-float">
              <span className="icon-box blue">
                <Sparkles size={23} />
              </span>
              <div>
                <strong>A clearer week starts here.</strong>
                <p>Let's make room for what matters.</p>
                <Link to="/assistant">
                  Plan with your AI Assistant <ArrowRight size={13} />
                </Link>
              </div>
            </div>
            <span className="decor-spark">✧</span>
            <span className="decor-leaf">
              <Leaf size={31} />
            </span>
          </div>
        </section>
        <section className="life-strip">
          <div className="container">
            <span>One life. Beautifully connected.</span>
            <div>
              <Heart /> Wellbeing
            </div>
            <div>
              <WalletIcon /> Finances
            </div>
            <div>
              <Users /> Family
            </div>
            <div>
              <BriefcaseIcon /> Work
            </div>
            <div>
              <Target /> Goals
            </div>
            <div>
              <CalendarDays /> Everyday life
            </div>
          </div>
        </section>
        <section className="section container intro" id="life-areas">
          <div className="section-heading">
            <span className="eyebrow">LIFE IS CONNECTED. YOUR TOOLS SHOULD BE, TOO.</span>
            <h2>
              Everything that matters.
              <br />
              <span>One place to move forward.</span>
            </h2>
            <p>
              Less juggling apps. More living life. Choose the areas that matter to you
              <br className="desktop-break" /> and build a little more balance, one step at a time.
            </p>
          </div>
          <div className="category-grid">
            {modules.map((m) => (
              <Link
                className={`category-card ${m.color}`}
                to="/module/$area"
                params={{ area: m.id }}
                key={m.id}
              >
                <span className={`icon-box ${m.color}`}>
                  <m.icon size={24} />
                </span>
                <h3>{m.name}</h3>
                <p>{m.description}</p>
                <span className="category-arrow">
                  <ArrowUpRight size={19} />
                </span>
              </Link>
            ))}
          </div>
        </section>
        <section id="assistant" className="assistant-section">
          <div className="container assistant-section-inner">
            <div className="assistant-preview">
              <div className="preview-top">
                <span className="icon-box blue">
                  <Sparkles />
                </span>
                <div>
                  <strong>Your AI Life Assistant</strong>
                  <small>BIG PICTURE THINKING. SMALL, SIMPLE STEPS.</small>
                </div>
              </div>
              <div className="demo-chat user">
                I want to get fitter and spend more time with my family.
              </div>
              <div className="demo-chat response">
                <Sparkles size={18} />
                <p>Let’s start small. Here are two first steps you could make your own.</p>
              </div>
              <div className="example-plan">
                <span className="icon-box teal">
                  <Heart size={18} />
                </span>
                <div>
                  <strong>Make time to move</strong>
                  <p>A 20-minute walk this week</p>
                </div>
                <Check size={18} />
              </div>
              <div className="example-plan">
                <span className="icon-box orange">
                  <Users size={18} />
                </span>
                <div>
                  <strong>A little more together time</strong>
                  <p>Plan one family activity</p>
                </div>
                <Check size={18} />
              </div>
              <div className="preview-bottom">
                <ShieldCheck size={15} /> Just suggestions. You always decide.
              </div>
            </div>
            <div className="assistant-section-copy">
              <span className="eyebrow">
                <Sparkles size={16} /> YOUR LIFE, WITH A LITTLE GUIDANCE
              </span>
              <h2>
                You bring the intentions.
                <br />
                <span>We help find the next step.</span>
              </h2>
              <p>
                No complicated forms. No pressure to have it all figured out. Tell your AI Life
                Assistant what’s on your mind and explore a simpler way forward.
              </p>
              <ul>
                <li>
                  <Check /> Turn everyday thoughts into achievable plans
                </li>
                <li>
                  <Check /> Find focus across the different parts of your life
                </li>
                <li>
                  <Check /> Review, edit and approve. Always on your terms.
                </li>
              </ul>
              <Link to="/assistant" className="button">
                Meet Your AI Assistant <ArrowUpRight size={18} />
              </Link>
              <small className="honest-note">
                Included with every free account. Nothing is saved until you approve it.
              </small>
            </div>
          </div>
        </section>
        <section className="section container" id="how-it-works">
          <div className="section-heading">
            <span className="eyebrow">A FRESH START, NOT ANOTHER TO-DO</span>
            <h2>Your journey. Three simple steps.</h2>
            <p>You don't need to change everything. Just start somewhere.</p>
          </div>
          <div className="steps-grid">
            {[
              {
                icon: SlidersHorizontal,
                title: "Choose what matters",
                text: "Pick the parts of life you’d like to focus on. Leave the rest for later.",
              },
              {
                icon: MessageCircle,
                title: "Talk it through",
                text: "Share your intentions with your assistant and review your next steps.",
              },
              {
                icon: Leaf,
                title: "Make life happen",
                text: "Bring approved plans into your dashboard and move at your own pace.",
              },
            ].map((s, i) => (
              <div className="step" key={s.title}>
                <span className="step-number">0{i + 1}</span>
                <s.icon size={28} />
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="container together">
          <div className="together-image">
            <img src={family.url} alt="Family sharing a relaxed moment outdoors" loading="lazy" />
          </div>
          <div>
            <span className="eyebrow">FOR YOU. AND YOUR PEOPLE.</span>
            <h2>
              A little more balance.
              <br />A little more together.
            </h2>
            <p>
              Make space for personal ambitions and shared moments. LifeNavigator brings your own
              priorities and your family's everyday life into the same picture.
            </p>
            <div className="benefit-pills">
              <span>
                <Heart size={16} /> Your individual journey
              </span>
              <span>
                <Users size={16} /> Your family, connected
              </span>
            </div>
            <Link to="/auth" search={{ mode: "signup" }} className="text-link">
              Find your starting point <ArrowRight size={17} />
            </Link>
          </div>
        </section>
        <section className="privacy-section container" id="privacy">
          <span className="privacy-icon">
            <ShieldCheck size={31} />
          </span>
          <div>
            <h3>Your life. Your information. Your control.</h3>
            <p>
              Our foundation is private by design. You choose your focus, review every suggestion
              <br className="desktop-break" /> and stay in control of what you share. Your plans are
              visible only to you.
            </p>
          </div>
          <Link to="/module/$area" params={{ area: "settings" }} className="text-link">
            Explore your controls <ArrowUpRight size={17} />
          </Link>
        </section>
        <section className="final-cta">
          <span className="eyebrow">YOUR NEXT CHAPTER STARTS WITH ONE SMALL STEP</span>
          <h2>
            Make room for a life
            <br />
            that feels more like you.
          </h2>
          <Link to="/auth" search={{ mode: "signup" }} className="button">
            Start Your Journey <ArrowUpRight size={19} />
          </Link>
          <p>No pressure. Just possibility.</p>
        </section>
      </main>
      <footer className="container footer">
        <div>
          <Brand />
          <p>Navigate Life. Manage What Matters.</p>
        </div>
        <div className="footer-links">
          <a href="#life-areas">Explore</a>
          <a href="#assistant">AI Life Assistant</a>
          <a href="#privacy">Privacy & control</a>
          <Link to="/pricing">Pricing</Link>
          <Link to="/auth" search={{ mode: "signup" }}>Get started</Link>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} FLEXMON LLC. All rights reserved.</span>
          <span>
            Thoughtfully designed for real life.
          </span>
        </div>
      </footer>
    </>
  );
}
import { Wallet as WalletIcon, BriefcaseBusiness as BriefcaseIcon } from "lucide-react";
