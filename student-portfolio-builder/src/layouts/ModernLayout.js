import { motion } from 'framer-motion';

function TextProse({ text }) {
  const blocks = String(text || '')
    .split(/\n{2,}/g)
    .map((b) => b.trim())
    .filter(Boolean);
  if (blocks.length === 0) return null;
  return (
    <div className="prose">
      {blocks.map((b, i) => (
        <p key={i}>{b}</p>
      ))}
    </div>
  );
}

export function ModernLayout({ portfolio }) {
  const skills = (portfolio.skillsCsv || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const skillsLeft = skills.filter((_, i) => i % 2 === 0);
  const skillsRight = skills.filter((_, i) => i % 2 === 1);

  return (
    <div className="portfolio modern">
      <div className="portfolioBg" />
      <div className="portfolioContainer">
        <div className="pdfNav">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#projects">Projects</a>
          <a href="#contact">Contact</a>
          <div className="socialPills">
            {portfolio.socials?.github ? (
              <a href={portfolio.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                GH
              </a>
            ) : null}
            {portfolio.socials?.linkedin ? (
              <a
                href={portfolio.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                in
              </a>
            ) : null}
          </div>
        </div>

        <section id="home" className="pdfHero">
          <motion.div
            className="pdfIntro"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <h2>
              Hi, I'm <span className="accent">{portfolio.name || 'Student'}</span>
            </h2>
            <h3>I'm a {portfolio.headline || 'Developer'}</h3>
            <p className="lead">
              This portfolio is generated instantly from your Builder data — edit projects, add skills, and
              update your About section anytime.
            </p>
            <div className="inlineRow">
              <a className="btn btnPrimary" href="#projects">
                View My Projects
              </a>
            </div>
          </motion.div>

          <motion.div
            className="pdfHeroCard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
          >
            {portfolio.profileImageDataUrl ? (
              <img className="pdfHeroImg" src={portfolio.profileImageDataUrl} alt={portfolio.name || ''} />
            ) : (
              <div className="pdfHeroImg" />
            )}
          </motion.div>
        </section>

        <section id="about" className="pdfSection">
          <div className="pdfTitle">About</div>
          <div className="aboutGrid">
            <div className="sidePhoto">
              {portfolio.profileImageDataUrl ? (
                <img src={portfolio.profileImageDataUrl} alt="Profile" />
              ) : (
                <div style={{ height: 240 }} />
              )}
            </div>

            <TextProse text={portfolio.aboutText || ''} />

            <div className="skillsCard">
              <div className="pdfTitle" style={{ margin: 0, textAlign: 'left' }}>
                My Skills
              </div>
              <div className="skillsCols">
                <div className="skillCol">
                  {skillsLeft.map((s) => (
                    <div className="skillItem" key={`l:${s}`}>
                      ✦ {s}
                    </div>
                  ))}
                </div>
                <div className="skillCol">
                  {skillsRight.map((s) => (
                    <div className="skillItem" key={`r:${s}`}>
                      ✦ {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="projects" className="pdfSection">
          <div className="pdfTitle">Projects</div>
          <div className="projectsRow">
            {portfolio.projects.map((p, idx) => (
              <motion.article
                key={p.id}
                className="projectCard"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: Math.min(idx * 0.05, 0.2) }}
              >
                {p.thumbDataUrl ? (
                  <img className="projectThumb" src={p.thumbDataUrl} alt={p.title || ''} />
                ) : (
                  <div className="projectThumb" />
                )}
                <div className="projectBody">
                  <div className="pCardTop">
                    <div className="pTitle">{p.title || 'Untitled project'}</div>
                    <div className="pLinks">
                      {p.liveUrl ? (
                        <a className="pLink" href={p.liveUrl} target="_blank" rel="noreferrer">
                          Live
                        </a>
                      ) : null}
                      {p.repoUrl ? (
                        <a className="pLink" href={p.repoUrl} target="_blank" rel="noreferrer">
                          Repo
                        </a>
                      ) : null}
                    </div>
                  </div>
                  {p.tags ? <div className="pTags muted">{p.tags}</div> : null}
                  <TextProse text={p.descriptionText || ''} />
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        <section id="contact" className="pdfSection">
          <div className="pdfTitle">Hire Me</div>
          <div className="hireCard">
            <div className="muted">
              I am available for freelance work. Feel free to contact me via email or phone for collaboration.
            </div>
            <div className="muted small" style={{ marginTop: 8 }}>
              {portfolio.contact?.email ? <div>Email: {portfolio.contact.email}</div> : null}
              {portfolio.contact?.phone ? <div>Phone: {portfolio.contact.phone}</div> : null}
            </div>

            <div className="contactGrid" style={{ marginTop: 12 }}>
              <form
                className="contactForm"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = new FormData(e.currentTarget);
                  const name = String(form.get('name') || '');
                  const email = String(form.get('email') || '');
                  const message = String(form.get('message') || '');
                  const to = portfolio.contact?.email || '';
                  const subject = encodeURIComponent(`Portfolio contact from ${name || 'Someone'}`);
                  const body = encodeURIComponent(`From: ${name}\nEmail: ${email}\n\n${message}`);
                  if (!to) return;
                  window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
                }}
              >
                <input className="input" name="name" placeholder="Your Name" />
                <input className="input" name="email" placeholder="Your Email" />
                <textarea className="input" name="message" placeholder="Your Message" rows={4} />
                <button className="btn btnPrimary" type="submit" disabled={!portfolio.contact?.email}>
                  Submit
                </button>
                {!portfolio.contact?.email ? (
                  <div className="muted small">Add your email in Builder to enable submit.</div>
                ) : null}
              </form>

              <div className="sidePhoto">
                {portfolio.profileImageDataUrl ? (
                  <img src={portfolio.profileImageDataUrl} alt="Profile" />
                ) : (
                  <div style={{ height: 260 }} />
                )}
              </div>
            </div>

            <div className="footerLinks">
              {portfolio.socials?.linkedin ? (
                <a href={portfolio.socials.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              ) : null}
              {portfolio.socials?.github ? (
                <a href={portfolio.socials.github} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              ) : null}
              {portfolio.contact?.email ? <span>{portfolio.contact.email}</span> : null}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

