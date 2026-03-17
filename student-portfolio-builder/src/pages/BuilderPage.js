import { nanoid } from 'nanoid';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { TopNav } from '../components/TopNav';
import { ProjectEditor } from '../components/ProjectEditor';
import { clearPortfolio } from '../lib/portfolioStore';
import { usePortfolio } from '../hooks/usePortfolio';
import { fileToDataUrl } from '../lib/fileToDataUrl';
import { useAuth } from '../auth/AuthContext';

function emptyProject() {
  return {
    id: nanoid(),
    title: '',
    descriptionText: 'Write your project description here…',
    thumbDataUrl: '',
    liveUrl: '',
    repoUrl: '',
    tags: '',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

function normalizeUrl(value) {
  const v = (value || '').trim();
  if (!v) return '';
  if (v.startsWith('http://') || v.startsWith('https://')) return v;
  return `https://${v}`;
}

export function BuilderPage() {
  const { logout } = useAuth();
  const { portfolio, setPortfolio, saveToCloud, publish } = usePortfolio();
  const [selectedId, setSelectedId] = useState(() => portfolio.projects?.[0]?.id || null);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudMsg, setCloudMsg] = useState('');
  const [publishedUrl, setPublishedUrl] = useState('');

  const selectedProject = useMemo(
    () => portfolio.projects.find((p) => p.id === selectedId) || null,
    [portfolio.projects, selectedId]
  );

  function upsertProject(nextProject) {
    setPortfolio((prev) => {
      const existingIdx = prev.projects.findIndex((p) => p.id === nextProject.id);
      const updated = { ...nextProject, updatedAt: Date.now() };
      const projects =
        existingIdx >= 0
          ? prev.projects.map((p, idx) => (idx === existingIdx ? updated : p))
          : [updated, ...prev.projects];
      return { ...prev, projects };
    });
  }

  function deleteProject(id) {
    setPortfolio((prev) => {
      const projects = prev.projects.filter((p) => p.id !== id);
      if (selectedId === id) setSelectedId(projects[0]?.id || null);
      return { ...prev, projects };
    });
  }

  function createNew() {
    const p = emptyProject();
    setPortfolio((prev) => ({ ...prev, projects: [p, ...prev.projects] }));
    setSelectedId(p.id);
  }

  return (
    <div className="appShell">
      <TopNav
        rightSlot={
          <div className="inlineRow">
            <button
              className="btn btnGhost"
              type="button"
              onClick={async () => {
                setCloudMsg('');
                setCloudBusy(true);
                try {
                  await saveToCloud();
                  setCloudMsg('Saved to cloud');
                } catch (e) {
                  setCloudMsg(e?.message || 'Save failed');
                } finally {
                  setCloudBusy(false);
                }
              }}
              disabled={cloudBusy}
            >
              {cloudBusy ? 'Saving…' : 'Save'}
            </button>
            <button
              className="btn btnPrimary"
              type="button"
              onClick={async () => {
                setCloudMsg('');
                setPublishedUrl('');
                setCloudBusy(true);
                try {
                  const data = await publish();
                  const url = `${window.location.origin}${data.publicPath}`;
                  setCloudMsg('Published');
                  setPublishedUrl(url);
                } catch (e) {
                  setCloudMsg(e?.message || 'Publish failed');
                } finally {
                  setCloudBusy(false);
                }
              }}
              disabled={cloudBusy}
            >
              Publish
            </button>
            <Link className="btn btnGhost" to="/themes">
              Change theme
            </Link>
            <Link className="btn btnPrimary" to="/portfolio">
              View Portfolio
            </Link>
            <button className="btn btnGhost" type="button" onClick={logout}>
              Logout
            </button>
          </div>
        }
      />

      <main className="container">
        <motion.section
          className="hero"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div>
            <h1>Build your portfolio in minutes</h1>
            <p className="muted">
              Your draft autosaves locally and can be saved/published to the cloud.
            </p>
            {cloudMsg ? (
              <div className="muted small" style={{ marginTop: 6 }}>
                {cloudMsg}
                {publishedUrl ? (
                  <>
                    {' — '}
                    <a href={publishedUrl} target="_blank" rel="noreferrer">
                      Open link
                    </a>
                  </>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className="heroActions">
            <button className="btn btnPrimary" onClick={createNew} type="button">
              + Add Project
            </button>
            <button
              className="btn btnGhost"
              type="button"
              onClick={() => {
                if (!window.confirm('Clear all saved portfolio data from this browser?')) return;
                clearPortfolio();
                window.location.reload();
              }}
            >
              Reset
            </button>
          </div>
        </motion.section>

        <section className="grid2">
          <motion.aside
            className="card sidebar"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="cardHeader">
              <h2 className="cardTitle">Projects</h2>
              <span className="badge">{portfolio.projects.length}</span>
            </div>

            {portfolio.projects.length === 0 ? (
              <div className="emptyState">
                <div className="emptyTitle">No projects yet</div>
                <div className="muted">Click “Add Project” to get started.</div>
              </div>
            ) : (
              <div className="projectList">
                {portfolio.projects.map((p) => (
                  <button
                    key={p.id}
                    className={p.id === selectedId ? 'projectRow active' : 'projectRow'}
                    onClick={() => setSelectedId(p.id)}
                    type="button"
                  >
                    <div className="projectRowMain">
                      <div className="projectRowTitle">{p.title || 'Untitled project'}</div>
                      <div className="projectRowMeta muted">
                        {p.tags ? p.tags : 'No tags'}
                      </div>
                    </div>
                    <div className="projectRowActions">
                      <span
                        className="iconBtn danger"
                        role="button"
                        tabIndex={0}
                        title="Delete"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!window.confirm('Delete this project?')) return;
                          deleteProject(p.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.stopPropagation();
                            if (!window.confirm('Delete this project?')) return;
                            deleteProject(p.id);
                          }
                        }}
                      >
                        ×
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </motion.aside>

          <motion.section
            className="card"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="cardHeader">
              <h2 className="cardTitle">Details</h2>
              <div className="muted small">Autosaves to localStorage</div>
            </div>

            <div className="formGrid">
              <label className="field">
                <span className="label">Your name</span>
                <input
                  className="input"
                  value={portfolio.name}
                  onChange={(e) => setPortfolio((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Alex Kumar"
                />
              </label>

              <label className="field">
                <span className="label">Headline</span>
                <input
                  className="input"
                  value={portfolio.headline}
                  onChange={(e) =>
                    setPortfolio((prev) => ({ ...prev, headline: e.target.value }))
                  }
                  placeholder="e.g., MERN stack developer"
                />
              </label>
            </div>

            <div className="formGrid">
              <label className="field">
                <span className="label">GitHub</span>
                <input
                  className="input"
                  value={portfolio.socials?.github || ''}
                  onChange={(e) =>
                    setPortfolio((prev) => ({
                      ...prev,
                      socials: { ...(prev.socials || {}), github: normalizeUrl(e.target.value) },
                    }))
                  }
                  placeholder="https://github.com/username"
                />
              </label>
              <label className="field">
                <span className="label">LinkedIn</span>
                <input
                  className="input"
                  value={portfolio.socials?.linkedin || ''}
                  onChange={(e) =>
                    setPortfolio((prev) => ({
                      ...prev,
                      socials: { ...(prev.socials || {}), linkedin: normalizeUrl(e.target.value) },
                    }))
                  }
                  placeholder="https://linkedin.com/in/username"
                />
              </label>
            </div>

            <div className="formGrid">
              <label className="field">
                <span className="label">Email</span>
                <input
                  className="input"
                  value={portfolio.contact?.email || ''}
                  onChange={(e) =>
                    setPortfolio((prev) => ({
                      ...prev,
                      contact: { ...(prev.contact || {}), email: e.target.value },
                    }))
                  }
                  placeholder="you@example.com"
                />
              </label>
              <label className="field">
                <span className="label">Phone</span>
                <input
                  className="input"
                  value={portfolio.contact?.phone || ''}
                  onChange={(e) =>
                    setPortfolio((prev) => ({
                      ...prev,
                      contact: { ...(prev.contact || {}), phone: e.target.value },
                    }))
                  }
                  placeholder="+91 …"
                />
              </label>
            </div>

            <div className="formGrid">
              <div className="field">
                <span className="label">Profile image</span>
                <div className="uploadRow">
                  <input
                    className="input"
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const dataUrl = await fileToDataUrl(file);
                      setPortfolio((prev) => ({ ...prev, profileImageDataUrl: dataUrl }));
                      e.target.value = '';
                    }}
                  />
                  {portfolio.profileImageDataUrl ? (
                    <img className="thumbPreview" src={portfolio.profileImageDataUrl} alt="Profile" />
                  ) : (
                    <div className="thumbPreviewPlaceholder">No image</div>
                  )}
                </div>
              </div>
              <div className="field">
                <span className="label">Skills (comma separated)</span>
                <input
                  className="input"
                  value={portfolio.skillsCsv || ''}
                  onChange={(e) => setPortfolio((prev) => ({ ...prev, skillsCsv: e.target.value }))}
                  placeholder="React, Node.js, MongoDB…"
                />
              </div>
            </div>

            <div className="field padX">
              <span className="label">About (rich text)</span>
              <ProjectEditor
                value={portfolio.aboutText || ''}
                onChange={(text) => setPortfolio((prev) => ({ ...prev, aboutText: text }))}
                height={200}
                placeholder="Write a short intro about yourself…"
              />
            </div>

            <div className="divider" />

            {!selectedProject ? (
              <div className="emptyState">
                <div className="emptyTitle">Select a project</div>
                <div className="muted">Choose one from the left or create a new project.</div>
              </div>
            ) : (
              <div className="formStack">
                <label className="field">
                  <span className="label">Project title</span>
                  <input
                    className="input"
                    value={selectedProject.title}
                    onChange={(e) => upsertProject({ ...selectedProject, title: e.target.value })}
                    placeholder="e.g., Student Attendance Tracker"
                  />
                </label>

                <div className="field">
                  <span className="label">Project thumbnail</span>
                  <div className="uploadRow">
                    <input
                      className="input"
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const dataUrl = await fileToDataUrl(file);
                        upsertProject({ ...selectedProject, thumbDataUrl: dataUrl });
                        e.target.value = '';
                      }}
                    />
                    {selectedProject.thumbDataUrl ? (
                      <img className="thumbPreview" src={selectedProject.thumbDataUrl} alt="Project" />
                    ) : (
                      <div className="thumbPreviewPlaceholder">No image</div>
                    )}
                  </div>
                </div>

                <div className="row2">
                  <label className="field">
                    <span className="label">Live link</span>
                    <input
                      className="input"
                      value={selectedProject.liveUrl}
                      onChange={(e) =>
                        upsertProject({ ...selectedProject, liveUrl: normalizeUrl(e.target.value) })
                      }
                      placeholder="https://…"
                    />
                  </label>
                  <label className="field">
                    <span className="label">Repo link</span>
                    <input
                      className="input"
                      value={selectedProject.repoUrl}
                      onChange={(e) =>
                        upsertProject({ ...selectedProject, repoUrl: normalizeUrl(e.target.value) })
                      }
                      placeholder="https://…"
                    />
                  </label>
                </div>

                <label className="field">
                  <span className="label">Tags (comma separated)</span>
                  <input
                    className="input"
                    value={selectedProject.tags}
                    onChange={(e) => upsertProject({ ...selectedProject, tags: e.target.value })}
                    placeholder="React, Node, MongoDB"
                  />
                </label>

                <div className="field">
                  <span className="label">Description (rich text)</span>
                  <ProjectEditor
                    value={selectedProject.descriptionText}
                    onChange={(text) => upsertProject({ ...selectedProject, descriptionText: text })}
                    height={220}
                    placeholder="What did you build? Tech used? Key features?"
                  />
                </div>

                <div className="inlineRow end">
                  <Link className="btn btnPrimary" to="/portfolio">
                    Preview
                  </Link>
                </div>
              </div>
            )}
          </motion.section>
        </section>
      </main>
    </div>
  );
}

