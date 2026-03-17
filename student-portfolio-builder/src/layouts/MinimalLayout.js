import { motion } from 'framer-motion';

function TextProse({ text }) {
  const blocks = String(text || '')
    .split(/\n{2,}/g)
    .map((b) => b.trim())
    .filter(Boolean);
  if (blocks.length === 0) return null;
  return (
    <div className="pDesc prose">
      {blocks.map((b, i) => (
        <p key={i}>{b}</p>
      ))}
    </div>
  );
}

export function MinimalLayout({ portfolio }) {
  return (
    <div className="portfolio minimal">
      <div className="portfolioContainer">
        <motion.div
          className="portfolioHeader"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <h1 className="pName">{portfolio.name || 'Student'}</h1>
          <div className="pHeadline">{portfolio.headline || ''}</div>
        </motion.div>

        <div className="pSectionTitle">Projects</div>
        <div className="pList">
          {portfolio.projects.map((p) => (
            <motion.article
              key={p.id}
              className="pCard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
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
            </motion.article>
          ))}
        </div>
      </div>
    </div>
  );
}

