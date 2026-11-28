import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check, Code2,
  Compass, Heart, Lightbulb, LockKeyhole, Mail, Menu, Moon, Palette, Plus, Search,
  ShieldCheck, Sparkles, Sun, Users, X, Zap,
} from "lucide-react";

const USERS_KEY = "skillbridge_users";
const SESSION_KEY = "skillbridge_session";
const THEME_KEY = "skillbridge_theme";

const sampleProfiles = [
  { id: "maya", name: "Maya Chen", title: "Product designer & curious learner", avatar: "MC", color: "coral", intro: "I turn big ideas into friendly, useful products. Always happy to share what I've learned along the way.", teach: ["UI/UX Design", "Figma", "Design Systems"], learn: ["React", "Photography"], location: "San Francisco" },
  { id: "leo", name: "Leo Martinez", title: "Frontend developer who loves to teach", avatar: "LM", color: "blue", intro: "Building for the web by day, playing guitar by night. Let's make something and learn together.", teach: ["React", "JavaScript", "Web Development"], learn: ["UI/UX Design", "Guitar"], location: "Austin" },
  { id: "amina", name: "Amina Okafor", title: "Storyteller, editor & weekend cook", avatar: "AO", color: "purple", intro: "I help ideas find their voice through video, words, and a little creative experimentation.", teach: ["Video Editing", "Content Writing", "Photography"], learn: ["Marketing", "Spanish"], location: "Brooklyn" },
  { id: "noah", name: "Noah Williams", title: "Musician learning to code", avatar: "NW", color: "mint", intro: "Guitar teacher, home cook, and aspiring app builder. I believe the best lessons go both ways.", teach: ["Guitar", "Music Theory", "Cooking"], learn: ["JavaScript", "Video Editing"], location: "Portland" },
  { id: "sana", name: "Sana Patel", title: "Growth marketer & language enthusiast", avatar: "SP", color: "gold", intro: "I love helping small ideas reach the right people—and learning a new perspective in return.", teach: ["Digital Marketing", "SEO", "Communication"], learn: ["Photography", "Cooking"], location: "Toronto" },
  { id: "ella", name: "Ella Kim", title: "Illustrator exploring new mediums", avatar: "EK", color: "pink", intro: "Illustrator by trade, lifelong beginner by choice. Bring a skill and leave with a friend.", teach: ["Illustration", "Drawing", "Procreate"], learn: ["UI/UX Design", "Marketing"], location: "Seattle" },
];

const categories = [
  { name: "Programming", icon: Code2, skills: ["JavaScript", "React", "Web Development"] },
  { name: "Designing", icon: Palette, skills: ["UI/UX Design", "Figma", "Design Systems"] },
  { name: "Video Editing", icon: Sparkles, skills: ["Video Editing", "Content Writing"] },
  { name: "Photography", icon: Compass, skills: ["Photography"] },
  { name: "Marketing", icon: Zap, skills: ["Digital Marketing", "SEO", "Marketing"] },
  { name: "Communication", icon: Users, skills: ["Communication", "Content Writing"] },
  { name: "Music", icon: Lightbulb, skills: ["Guitar", "Music Theory"] },
  { name: "Languages", icon: BookOpen, skills: ["Spanish"] },
  { name: "Cooking", icon: Heart, skills: ["Cooking"] },
  { name: "Art", icon: Palette, skills: ["Illustration", "Drawing", "Procreate"] },
];

function readUsers() {
  try {
    const stored = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function useLocalState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored === null ? initialValue : JSON.parse(stored);
    } catch {
      return initialValue;
    }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue];
}

function matchScore(current, other) {
  const wanted = new Set((current.learn || []).map((s) => s.toLowerCase()));
  const offering = new Set((current.teach || []).map((s) => s.toLowerCase()));
  const theirsTeach = (other.teach || []).map((s) => s.toLowerCase());
  const theirsLearn = (other.learn || []).map((s) => s.toLowerCase());
  const shared = theirsTeach.filter((s) => wanted.has(s)).length + theirsLearn.filter((s) => offering.has(s)).length;
  const opportunities = wanted.size + offering.size;
  return opportunities ? Math.min(100, Math.round((shared / opportunities) * 100)) : 0;
}

function personFromUser(user) {
  return {
    id: user.email,
    name: user.name,
    title: user.title || "Skill Bridge member",
    avatar: user.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
    color: "blue",
    intro: user.intro || "Here to share what I know and learn something new.",
    teach: user.teach || [],
    learn: user.learn || [],
    location: user.location || "Online",
  };
}

function App() {
  const [session, setSession] = useLocalState(SESSION_KEY, "");
  const [users, setUsers] = useLocalState(USERS_KEY, []);
  const [theme, setTheme] = useLocalState(THEME_KEY, "light");
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const activeUser = users.find((user) => user.email === session) || null;
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) window.setTimeout(() => target.scrollIntoView({ behavior: "smooth" }), 80);
    } else window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function updateUser(updated) {
    setUsers((previous) => previous.map((user) => user.email === updated.email ? updated : user));
  }

  function logout() {
    setSession("");
    setNotice("You've been logged out. See you soon!");
    navigate("/");
  }

  function connect(person) {
    if (!activeUser) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    const connections = activeUser.connections || [];
    if (connections.includes(person.id)) {
      setNotice(`You're already connected with ${person.name.split(" ")[0]}.`);
      return;
    }
    updateUser({ ...activeUser, connections: [...connections, person.id] });
    setNotice(`Connection request sent to ${person.name.split(" ")[0]}!`);
  }

  return (
    <div className="app-shell">
      <Navbar user={activeUser} onLogout={logout} theme={theme} toggleTheme={() => setTheme(theme === "light" ? "dark" : "light")} />
      <Routes>
        <Route path="/" element={<Home onConnect={connect} user={activeUser} />} />
        <Route path="/explore" element={<Explore user={activeUser} onConnect={connect} />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Auth mode="login" users={users} onUsers={setUsers} onSession={setSession} />} />
        <Route path="/signup" element={<Auth mode="signup" users={users} onUsers={setUsers} onSession={setSession} />} />
        <Route path="/dashboard" element={activeUser ? <Dashboard user={activeUser} onUpdate={updateUser} onConnect={connect} /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      {notice && <div className="toast" role="status"><Check size={17} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
    </div>
  );
}

function Navbar({ user, onLogout, theme, toggleTheme }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const homeLink = (id) => location.pathname === "/" ? `#${id}` : `/#${id}`;
  const links = [
    { label: "Home", to: "/" },
    { label: "Explore skills", to: "/explore" },
    { label: "How it works", to: homeLink("how-it-works") },
    { label: "About", to: "/about" },
    { label: "Team", to: homeLink("team") },
    { label: "Contact", to: homeLink("contact") },
  ];
  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" to="/" onClick={() => setOpen(false)}><span className="brand-mark"><span /></span><span>skill<span className="brand-light">bridge</span></span></Link>
        <nav className={`main-nav ${open ? "nav-open" : ""}`}>
          {links.map((link) => <Link key={link.label} to={link.to} onClick={() => setOpen(false)} className={location.pathname === link.to ? "nav-active" : ""}>{link.label}</Link>)}
          <div className="mobile-nav-actions">
            {user ? <><Link className="mobile-link" to="/dashboard" onClick={() => setOpen(false)}>My dashboard</Link><button className="mobile-link" onClick={onLogout}>Log out</button></> : <><Link className="mobile-link" to="/login" onClick={() => setOpen(false)}>Log in</Link><Link className="mobile-signup" to="/signup" onClick={() => setOpen(false)}>Sign up free <ArrowRight size={15} /></Link></>}
          </div>
        </nav>
        <div className="nav-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}>{theme === "light" ? <Moon size={18} /> : <Sun size={18} />}</button>
          {user ? <><Link to="/dashboard" className="nav-dashboard">{user.name.split(" ")[0]}'s dashboard <ArrowUpRight size={15} /></Link><button className="nav-login" onClick={onLogout}>Log out</button></> : <><Link className="nav-login" to="/login">Log in</Link><Link className="button button-sm button-primary" to="/signup">Sign up free <ArrowRight size={15} /></Link></>}
        </div>
        <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>{open ? <X /> : <Menu />}</button>
      </div>
    </header>
  );
}

function Home({ onConnect, user }) {
  return (
    <main>
      <section className="hero-section">
        <div className="hero-glow glow-one" /><div className="hero-glow glow-two" />
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" />THE SKILL EXCHANGE COMMUNITY</div>
            <h1>Your skills can take you <span className="gradient-text">further.</span></h1>
            <p className="hero-description">Trade what you know for what you want to learn. Meet generous people, share your skills, and make progress together.</p>
            <div className="hero-actions"><Link to="/explore" className="button button-primary">Explore skills <ArrowRight size={18} /></Link><Link to={user ? "/dashboard" : "/signup"} className="button button-quiet">Join Skill Bridge <ArrowUpRight size={17} /></Link></div>
            <div className="hero-social"><div className="avatar-stack">{sampleProfiles.slice(0, 4).map((p) => <span key={p.id} className={`avatar avatar-${p.color}`}>{p.avatar}</span>)}</div><span><strong>2,400+</strong> curious minds learning together</span></div>
          </div>
          <div className="hero-art" aria-label="Illustration of people exchanging skills">
            <div className="art-orbit orbit-a" /><div className="art-orbit orbit-b" />
            <div className="skill-note note-one"><span className="note-icon note-blue"><Code2 size={18} /></span><span><strong>React basics</strong><small>Learn something new</small></span><span className="note-spark">↗</span></div>
            <div className="skill-note note-two"><span className="note-icon note-violet"><Palette size={18} /></span><span><strong>Figma & design</strong><small>Share what you know</small></span><span className="note-check"><Check size={14} /></span></div>
            <div className="art-center"><div className="art-ring"><div className="art-people"><Users size={67} strokeWidth={1.35} /></div></div><span className="art-caption">a little knowledge<br />goes a long way</span></div>
            <div className="floating-badge badge-top"><Sparkles size={15} /> 92% match</div><div className="floating-badge badge-bottom"><Heart size={15} fill="currentColor" /> Learn together</div>
          </div>
        </div>
        <div className="hero-bottom"><span>Curiosity is currency here.</span><ArrowDown size={16} /></div>
      </section>

      <section className="stats-strip"><div className="stats-inner"><div><strong>2.4k<span>+</span></strong><small>Curious members</small></div><div><strong>180<span>+</span></strong><small>Skills to explore</small></div><div><strong>38</strong><small>Countries connected</small></div><div className="stats-note"><span className="live-dot" />Growing together, every day</div></div></section>

      <section id="how-it-works" className="section how-section">
        <SectionHeading kicker="SIMPLE BY DESIGN" title={<>A better way to <span className="gradient-text">grow.</span></>} description="No course fees. No complicated setup. Just people helping people get better." />
        <div className="steps-grid">{[
          ["01", "Share your skills", "Tell the community what you can teach—and what you're excited to learn.", "✳"],
          ["02", "Find your match", "We connect you with people whose skills complement yours.", "⌕"],
          ["03", "Make a connection", "Reach out to a skill partner who feels like the right fit.", "↗"],
          ["04", "Learn together", "Swap knowledge, build confidence, and celebrate the progress.", "♡"],
        ].map(([number, title, body, icon]) => <article className="step-card" key={number}><div className="step-top"><span className="step-icon">{icon}</span><span className="step-number">{number}</span></div><h3>{title}</h3><p>{body}</p></article>)}</div>
      </section>

      <section className="section popular-section" id="popular-skills">
        <div className="section-heading-row"><SectionHeading kicker="GOOD THINGS ARE SHARED" title={<>Popular skills, <span className="gradient-text">real people.</span></>} description="Find a new interest or pass on something you know." /><Link className="text-link" to="/explore">Explore all skills <ArrowRight size={16} /></Link></div>
        <div className="popular-grid">{sampleProfiles.slice(0, 4).map((person, i) => <ProfileCard key={person.id} person={person} score={[94, 88, 85, 82][i]} onConnect={onConnect} user={user} compact />)}</div>
      </section>

      <section className="benefits-section"><div className="benefits-inner"><div className="benefits-copy"><div className="eyebrow eyebrow-light"><span className="eyebrow-dot" />A COMMUNITY THAT GIVES BACK</div><h2>More than learning.<br /><span>It’s a two-way street.</span></h2><p>Skill Bridge is built on a simple idea: everyone has something worth sharing, and everyone has something left to learn.</p><Link className="button button-white" to="/about">Get to know us <ArrowRight size={17} /></Link></div><div className="benefit-list">{[
          ["Fair exchange", "Your time and knowledge have real value. Trade skills—not money.", <ShieldCheck />],
          ["People first", "Find a supportive partner, not another impersonal online course.", <Heart />],
          ["Grow at your pace", "Set your own goals and learn in a way that works for you.", <Lightbulb />],
        ].map(([title, body, icon]) => <div className="benefit-item" key={title}><span className="benefit-icon">{icon}</span><div><h3>{title}</h3><p>{body}</p></div></div>)}</div></div></section>

      <section id="team" className="section team-section"><SectionHeading kicker="THE HUMANS BEHIND THE BRIDGE" title={<>Meet the <span className="gradient-text">team.</span></>} description="A small team with a big belief in what we can learn from each other." /><div className="team-grid">{[
        ["Dhani", "CEO", "D", "blue"], ["Yuvika", "CTO", "Y", "purple"], ["Rashi", "CMO", "R", "coral"], ["Arnav", "Content & Research Manager", "A", "mint"], ["Anas", "CPO", "A", "gold"],
      ].map(([name, role, initial, color]) => <article className="team-card" key={name}><div className={`team-avatar avatar-${color}`}>{initial}</div><h3>{name}</h3><p>{role}</p><span className="team-spark">✳</span></article>)}</div></section>

      <section id="contact" className="section contact-section"><div className="contact-card"><div className="contact-intro"><div className="eyebrow"><span className="eyebrow-dot" />LET'S TALK</div><h2>Have a question?<br /><span className="gradient-text">We’re all ears.</span></h2><p>Ideas, feedback, or just want to say hi? We’d love to hear from you.</p><div className="contact-email"><span className="email-icon"><Mail size={18} /></span><span><small>DROP US A NOTE</small><strong>hello@skillbridge.community</strong></span></div></div><ContactForm /></div></section>
      <Callout />
    </main>
  );
}

function SectionHeading({ kicker, title, description, centered = true }) {
  return <div className={`section-heading ${centered ? "centered" : ""}`}><div className="eyebrow"><span className="eyebrow-dot" />{kicker}</div><h2>{title}</h2><p>{description}</p></div>;
}

function ProfileCard({ person, score = 0, onConnect, user, compact = false }) {
  const alreadyConnected = user?.connections?.includes(person.id);
  return <article className={`profile-card ${compact ? "profile-compact" : ""}`}><div className="profile-card-top"><div className={`avatar avatar-${person.color}`}>{person.avatar}</div><div className="match-pill"><span />{compact ? "Community pick" : `${score}% match`}</div></div><div className="profile-name-row"><div><h3>{person.name}</h3><p className="profile-title">{person.title}</p></div><span className="profile-location">{person.location}</span></div><p className="profile-intro">{person.intro}</p><div className="skill-group"><span className="skill-label">CAN TEACH</span><div className="tag-row">{person.teach.slice(0, compact ? 2 : 4).map((skill) => <span className="skill-tag" key={skill}>{skill}</span>)}{person.teach.length > (compact ? 2 : 4) && <span className="skill-tag skill-more">+{person.teach.length - (compact ? 2 : 4)}</span>}</div></div>{!compact && <div className="skill-group"><span className="skill-label">WANTS TO LEARN</span><div className="tag-row">{person.learn.slice(0, 3).map((skill) => <span className="skill-tag skill-tag-soft" key={skill}>{skill}</span>)}</div></div>}<button className={`button ${alreadyConnected ? "button-connected" : "button-outline"} profile-connect`} onClick={() => onConnect(person)}>{alreadyConnected ? <><Check size={16} /> Request sent</> : <>Connect <ArrowUpRight size={16} /></>}</button></article>;
}

function ContactForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!String(data.get("name")).trim() || !String(data.get("email")).trim() || !String(data.get("message")).trim()) {
      setError("Please fill in every field.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email")))) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setSent(true);
    event.currentTarget.reset();
  }
  return <form className="contact-form" onSubmit={submit} noValidate>{sent ? <div className="form-success"><span><Check size={22} /></span><h3>Message sent!</h3><p>Thanks for reaching out. We’ll be in touch soon.</p><button type="button" className="text-link" onClick={() => setSent(false)}>Send another message</button></div> : <><label>Your name<input name="name" placeholder="How should we call you?" /></label><label>Email address<input name="email" type="email" placeholder="you@example.com" /></label><label>Your message<textarea name="message" rows="3" placeholder="Tell us what’s on your mind..." /></label>{error && <p className="form-error">{error}</p>}<button type="submit" className="button button-primary">Send message <ArrowRight size={17} /></button><small className="form-note">This demo form doesn’t send data to a server.</small></>}</form>;
}

function Callout() {
  return <section className="callout-wrap"><div className="callout"><div><div className="eyebrow eyebrow-light"><span className="eyebrow-dot" />YOUR NEXT CHAPTER STARTS HERE</div><h2>Ready to trade skills<br />and <span>grow together?</span></h2></div><Link to="/signup" className="button button-white">Join the community <ArrowRight size={17} /></Link><div className="callout-decoration">✳</div></div></section>;
}

function Explore({ user, onConnect }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All skills");
  const everyone = useMemo(() => [
    ...sampleProfiles,
    ...readUsers().filter((item) => item.email !== user?.email).map(personFromUser),
  ], [user?.email]);
  const comparisonProfile = user || { teach: ["UI/UX Design", "Figma"], learn: ["React", "Photography"] };
  const skillOptions = ["All skills", ...categories.map((item) => item.name)];
  const profiles = useMemo(() => {
    const search = query.trim().toLowerCase();
    const categorySkills = categories.find((item) => item.name === category)?.skills || [];
    return everyone.map((person) => ({ ...person, score: matchScore(comparisonProfile, person) }))
      .filter((person) => person.id !== user?.email)
      .filter((person) => {
      const profileSkills = [...person.teach, ...person.learn];
      const matchesCategory = category === "All skills" || profileSkills.some((skill) => categorySkills.includes(skill));
      const matchesQuery = !search || [person.name, person.title, person.intro, ...profileSkills].join(" ").toLowerCase().includes(search);
      return matchesCategory && matchesQuery;
    })
      .sort((a, b) => b.score - a.score);
  }, [category, query, everyone, comparisonProfile, user?.email]);
  return <main className="page-main explore-page"><div className="page-hero"><div className="eyebrow"><span className="eyebrow-dot" />A WORLD OF THINGS TO LEARN</div><h1>Find your next <span className="gradient-text">thing.</span></h1><p>Explore skills, meet your people, and see where a little curiosity can take you.</p><div className="explore-search"><Search size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “design”, “guitar”, or a name..." aria-label="Search skills or people" />{query && <button aria-label="Clear search" onClick={() => setQuery("")}><X size={17} /></button>}</div></div>
    <div className="explore-layout"><aside className="category-panel"><h3>Browse by category</h3>{skillOptions.map((item, index) => { const Icon = categories[index - 1]?.icon || Compass; return <button key={item} className={`category-button ${category === item ? "category-selected" : ""}`} onClick={() => setCategory(item)}><Icon size={17} />{item}<span>{item === "All skills" ? everyone.length : everyone.filter((p) => [...p.teach, ...p.learn].some((skill) => (categories.find((c) => c.name === item)?.skills || []).includes(skill))).length}</span></button>; })}</aside>
      <div className="explore-results"><div className="results-heading"><div><h2>{category === "All skills" ? "Find your perfect skill partner" : category}</h2><p>{profiles.length} {profiles.length === 1 ? "person" : "people"} ready to exchange skills</p></div><span className="sort-label"><Sparkles size={15} /> {user ? "Sorted by your skill match" : "Example matches"}</span></div>{profiles.length ? <div className="profiles-grid">{profiles.map((person) => <ProfileCard key={person.id} person={person} score={person.score} onConnect={onConnect} user={user} />)}</div> : <div className="empty-state"><span><Search size={23} /></span><h3>No matches yet</h3><p>Try another search or choose a different category.</p><button className="text-link" onClick={() => { setQuery(""); setCategory("All skills"); }}>Clear filters <ArrowRight size={15} /></button></div>}</div></div>
  </main>;
}

function About() {
  return <main className="page-main about-page"><div className="page-hero"><div className="eyebrow"><span className="eyebrow-dot" />A LITTLE ABOUT US</div><h1>Knowledge is better<br /><span className="gradient-text">when it travels.</span></h1><p>We’re building a world where everyone has the chance to teach, learn, and grow—together.</p></div><section className="about-mission"><div className="mission-art"><div className="mission-orbit" /><span className="mission-mark"><Users size={63} /></span><span className="mission-chip chip-a">Give a little ✳</span><span className="mission-chip chip-b">Grow a lot ↗</span></div><div className="mission-copy"><div className="eyebrow"><span className="eyebrow-dot" />OUR MISSION</div><h2>Knowledge should be shared, not kept.</h2><p className="mission-quote">“Create a community where knowledge is shared, skills are exchanged, and everyone gets an opportunity to grow.”</p><p>We believe people are the best teachers. Skill Bridge makes it easy to find someone who knows what you want to learn—and to share what you know in return.</p></div></section><section className="values-section"><SectionHeading kicker="WHAT WE BELIEVE" title={<>The bridge is built on <span className="gradient-text">good things.</span></>} description="A few values keep us grounded as we grow." /><div className="values-grid">{[
    ["Our vision", "A more connected world where learning is a shared adventure, open to everyone.", <Compass />],
    ["Generosity", "We believe every skill is worth sharing, and every learner deserves encouragement.", <Heart />],
    ["Mutual growth", "The best exchanges leave everyone with a new skill, a new friend, or both.", <Sparkles />],
    ["Welcoming by nature", "Beginners, experts, and everyone in between—there’s room for you here.", <Users />],
  ].map(([title, body, icon]) => <article key={title} className="value-card"><span className="value-icon">{icon}</span><h3>{title}</h3><p>{body}</p></article>)}</div></section><Callout /></main>;
}

function Auth({ mode, users, onUsers, onSession }) {
  const isSignup = mode === "signup";
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim().toLowerCase();
    const password = String(form.get("password") || "");
    if (isSignup && name.length < 2) return setError("Please enter your name (at least 2 characters).");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Please enter a valid email address.");
    if (password.length < 6) return setError("Your password must be at least 6 characters.");
    if (isSignup) {
      if (password !== form.get("confirmPassword")) return setError("Those passwords don’t match yet.");
      if (users.some((user) => user.email === email)) return setError("An account with this email already exists. Try logging in.");
      onUsers([...users, { name, email, password, intro: "", teach: [], learn: [], connections: [] }]);
      onSession(email);
      navigate("/dashboard", { replace: true });
      return;
    }
    const user = users.find((item) => item.email === email && item.password === password);
    if (!user) return setError("Email or password doesn’t match. Please try again.");
    onSession(user.email);
    navigate(location.state?.from === "/dashboard" ? "/dashboard" : "/", { replace: true });
  }
  return <main className="auth-page"><div className="auth-decoration auth-decoration-one" /><div className="auth-decoration auth-decoration-two" /><div className="auth-card"><Link className="brand auth-brand" to="/"><span className="brand-mark"><span /></span><span>skill<span className="brand-light">bridge</span></span></Link><div className="auth-heading"><div className="eyebrow"><span className="eyebrow-dot" />{isSignup ? "YOUR NEXT SKILL STARTS HERE" : "WELCOME BACK"}</div><h1>{isSignup ? <>Make room to <span className="gradient-text">grow.</span></> : <>Good to see <span className="gradient-text">you.</span></>}</h1><p>{isSignup ? "Join a community where everyone has something to teach." : "Your next skill exchange is just around the corner."}</p></div><form className="auth-form" onSubmit={submit} noValidate>{isSignup && <label>Your name<input name="name" placeholder="e.g. Alex Morgan" autoComplete="name" /></label>}<label>Email address<input name="email" type="email" placeholder="you@example.com" autoComplete="email" /></label><label>Password<input name="password" type="password" placeholder="At least 6 characters" autoComplete={isSignup ? "new-password" : "current-password"} /></label>{isSignup && <label>Confirm password<input name="confirmPassword" type="password" placeholder="Type your password again" autoComplete="new-password" /></label>}{error && <div className="auth-error" role="alert">{error}</div>}<button className="button button-primary auth-submit" type="submit">{isSignup ? "Create your free account" : "Log in"} <ArrowRight size={17} /></button></form><div className="auth-demo-note"><LockKeyhole size={15} /><span>Demo authentication only. Your info stays in this browser.</span></div><p className="auth-switch">{isSignup ? "Already have an account?" : "New to Skill Bridge?"} <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create an account"}</Link></p></div><div className="auth-side-note"><span className="auth-quote-mark">“</span><p>The best things I’ve learned came from people, not courses.</p><div className="auth-quote-person"><span className="avatar avatar-coral">MC</span><span><strong>Maya Chen</strong><small>Skill Bridge member</small></span></div></div></main>;
}

function Dashboard({ user, onUpdate, onConnect }) {
  const [draftName, setDraftName] = useState(user.name);
  const [draftIntro, setDraftIntro] = useState(user.intro || "");
  const [teach, setTeach] = useState(user.teach || []);
  const [learn, setLearn] = useState(user.learn || []);
  const [newTeach, setNewTeach] = useState("");
  const [newLearn, setNewLearn] = useState("");
  const [saved, setSaved] = useState(false);
  const community = [...sampleProfiles, ...readUsers().filter((item) => item.email !== user.email).map(personFromUser)];
  const suggestions = community.map((person) => ({ person, score: matchScore({ teach, learn }, person) })).filter((result) => result.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  function addSkill(type) {
    const raw = type === "teach" ? newTeach : newLearn;
    const value = raw.trim();
    if (!value) return;
    const list = type === "teach" ? teach : learn;
    if (!list.some((item) => item.toLowerCase() === value.toLowerCase())) {
      if (type === "teach") setTeach([...teach, value]);
      else setLearn([...learn, value]);
    }
    if (type === "teach") setNewTeach("");
    else setNewLearn("");
  }
  function save() {
    const name = draftName.trim();
    if (name.length < 2) return;
    onUpdate({ ...user, name, intro: draftIntro.trim(), teach, learn });
    setDraftName(name);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  }
  return <main className="dashboard-page page-main"><section className="dashboard-welcome"><div><div className="eyebrow"><span className="eyebrow-dot" />YOUR SKILL BRIDGE</div><h1>Hey, {user.name.split(" ")[0]} <span className="wave">✳</span></h1><p>Your next great skill exchange starts with a little curiosity.</p></div><button className="button button-primary" onClick={save}>{saved ? <><Check size={17} /> Saved!</> : <>Save changes <ArrowRight size={17} /></>}</button></section>
    <div className="dashboard-layout"><div className="dashboard-main"><section className="dashboard-panel profile-edit-panel"><div className="panel-title"><span className="panel-icon"><Users size={19} /></span><div><h2>Your profile</h2><p>Help people get to know you.</p></div></div><div className="profile-edit-fields"><label>Your name<input value={draftName} onChange={(e) => setDraftName(e.target.value)} /></label><label>A little about you<textarea rows="3" placeholder="What are you curious about? What do you love sharing?" value={draftIntro} onChange={(e) => setDraftIntro(e.target.value)} /></label></div></section>
      <section className="dashboard-panel"><div className="panel-title"><span className="panel-icon panel-icon-blue"><Lightbulb size={19} /></span><div><h2>Skills I can teach</h2><p>What would you love to pass along?</p></div></div><SkillEditor skills={teach} setSkills={setTeach} value={newTeach} setValue={setNewTeach} onAdd={() => addSkill("teach")} placeholder="e.g. Graphic design" tone="blue" /></section>
      <section className="dashboard-panel"><div className="panel-title"><span className="panel-icon panel-icon-purple"><Sparkles size={19} /></span><div><h2>Skills I want to learn</h2><p>What are you excited to explore?</p></div></div><SkillEditor skills={learn} setSkills={setLearn} value={newLearn} setValue={setNewLearn} onAdd={() => addSkill("learn")} placeholder="e.g. Public speaking" tone="purple" /></section>
      <div className="save-mobile"><button className="button button-primary" onClick={save}>{saved ? "Saved!" : "Save changes"} <ArrowRight size={16} /></button></div></div>
      <aside className="dashboard-sidebar"><div className="sidebar-heading"><div><div className="eyebrow"><span className="eyebrow-dot" />MADE FOR YOU</div><h2>Potential partners</h2></div><span className="sidebar-count">{suggestions.length}</span></div>{suggestions.length ? suggestions.map(({ person, score }) => <div className="suggestion-row" key={person.id}><span className={`avatar avatar-${person.color}`}>{person.avatar}</span><div className="suggestion-info"><strong>{person.name}</strong><small>{score}% skill match</small><span>{person.teach.slice(0, 2).join(" · ") || "Ready to exchange"}</span></div><button className="suggestion-connect" aria-label={`Connect with ${person.name}`} onClick={() => onConnect(person)}><ArrowUpRight size={16} /></button></div>) : <div className="suggestions-empty"><Sparkles size={20} /><p>Add skills you can teach and want to learn to find your people.</p></div>}<Link className="sidebar-link" to="/explore">Explore the community <ArrowRight size={15} /></Link><div className="tip-card"><span><Lightbulb size={17} /></span><p><strong>A little tip</strong> The more skills you add, the better your matches get.</p></div></aside></div>
  </main>;
}

function SkillEditor({ skills, setSkills, value, setValue, onAdd, placeholder, tone }) {
  return <><div className="dashboard-tags">{skills.length ? skills.map((skill) => <span className={`dashboard-skill ${tone}`} key={skill}>{skill}<button onClick={() => setSkills(skills.filter((item) => item !== skill))} aria-label={`Remove ${skill}`}><X size={14} /></button></span>) : <span className="empty-skills">Your skills will show up here.</span>}</div><form className="add-skill-form" onSubmit={(event) => { event.preventDefault(); onAdd(); }}><input value={value} onChange={(event) => setValue(event.target.value)} placeholder={placeholder} /><button type="submit" aria-label="Add skill"><Plus size={18} /> Add skill</button></form></>;
}

function NotFound() {
  return <main className="not-found"><span className="not-found-icon"><Compass size={28} /></span><h1>Looks like you took a detour.</h1><p>The page you’re looking for isn’t on this bridge.</p><Link className="button button-primary" to="/">Back to home <ArrowRight size={17} /></Link></main>;
}

function Footer() {
  return <footer className="site-footer"><div className="footer-main"><div className="footer-about"><Link className="brand" to="/"><span className="brand-mark"><span /></span><span>skill<span className="brand-light">bridge</span></span></Link><p>Connect Skills. Share Knowledge.<br />Grow Together.</p></div><div className="footer-links"><div><span>EXPLORE</span><Link to="/explore">Find a skill</Link><Link to="/#how-it-works">How it works</Link><Link to="/about">About us</Link></div><div><span>COMMUNITY</span><Link to="/signup">Join Skill Bridge</Link><Link to="/#team">Meet the team</Link><Link to="/#contact">Get in touch</Link></div></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Skill Bridge. Made for curious minds.</span><span><span className="footer-heart">♡</span> A community built on sharing</span></div></footer>;
}

export default App;
