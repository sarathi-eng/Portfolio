import { education, experience, founder, person, repoEngine, silas, skills, stats, summary, vidilearn } from "@/content";

/** Every fact in the film as plain text, shown only when WebGL is missing; otherwise for screen readers and crawlers only. */
export function TextVersion({ srOnly = false }: { srOnly?: boolean }) {
  return (
    <main className={srOnly ? "text-version sr-only" : "text-version"}>
      <header>
        <p className="tv-kicker">{person.role}</p>
        <h1>{person.name}</h1>
        <p className="tv-lead">{person.focus}</p>
        <p className="tv-meta">{person.location} · {person.availability}</p>
      </header>

      <section>
        <h2>Summary</h2>
        <p>{summary.statement}</p>
        <p>{summary.focus}</p>
        <ul className="tv-stats">
          {stats.map((s) => (
            <li key={s.label}><strong>{s.value.toLocaleString("en-US")}{s.suffix}</strong> {s.label}: {s.note}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Featured projects</h2>
        <article>
          <h3>{vidilearn.name}: {vidilearn.tagline}</h3>
          <p className="tv-meta">{vidilearn.stack.join(" · ")} · {vidilearn.npm}</p>
          <p>{vidilearn.pitch} Sources: {vidilearn.sources.join(", ")}.</p>
          <p>Hybrid retrieval: FTS5 BM25 and sqlite-vec dense search fused via Reciprocal Rank Fusion (RRF), then a batched cross-encoder reranker (ms-marco-MiniLM-L-6-v2).</p>
          <p>Benchmarks on a {vidilearn.hardware}: {vidilearn.bench.map((b) => `${b.value.toLocaleString("en-US")}${b.suffix} ${b.label}`).join(", ")}.</p>
          <ul>{vidilearn.hardening.map((h) => <li key={h}>{h}</li>)}</ul>
        </article>
        <article>
          <h3>{repoEngine.name}: {repoEngine.tagline}</h3>
          <p className="tv-meta">{repoEngine.stack.join(" · ")} · {repoEngine.count}+ repos</p>
          <p>{repoEngine.pitch}</p>
          <p>Closed-loop self-healing Git conflict resolution with the Jules API: {repoEngine.steps.join(" → ")}.</p>
          <p>{repoEngine.cron.time}: {repoEngine.cron.text}.</p>
        </article>
        <article>
          <h3>{silas.name}: {silas.tagline}</h3>
          <p className="tv-meta">{silas.stack.join(" · ")} · {silas.repo}</p>
          <p>{silas.pitch}</p>
        </article>
      </section>

      <section>
        <h2>Technical skills</h2>
        {skills.map((g) => (
          <p key={g.group}><strong>{g.group}:</strong> {g.items.join(", ")}</p>
        ))}
      </section>

      <section>
        <h2>Experience</h2>
        <h3>{founder.title}, {founder.org}</h3>
        <p className="tv-meta">{founder.period}</p>
        <ul>{founder.points.map((p) => <li key={p}>{p}</li>)}</ul>
        <h3>{experience.title}</h3>
        <p className="tv-meta">{experience.org} · {experience.period} · {experience.place}</p>
        <ul>{experience.points.map((p) => <li key={p}>{p}</li>)}</ul>
      </section>

      <section>
        <h2>Education &amp; certifications</h2>
        <h3>{education.school}</h3>
        <p className="tv-meta">{education.degree} · {education.period} · {education.place}</p>
        <p>{education.cert} ({education.certMeta})</p>
      </section>

      <footer>
        <h2>Contact</h2>
        <p><a href={`mailto:${person.email}`} tabIndex={srOnly ? -1 : undefined}>{person.email}</a></p>
        <ul className="tv-links">
          {person.links.map((l) => <li key={l.label}><a href={l.href} target="_blank" rel="noreferrer" tabIndex={srOnly ? -1 : undefined}>{l.label}: {l.handle}</a></li>)}
        </ul>
      </footer>
    </main>
  );
}
