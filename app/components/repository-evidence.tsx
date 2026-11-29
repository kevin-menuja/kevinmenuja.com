import {GitBranch,Star,GitFork,Archive,Tag,ExternalLink} from "lucide-react";
import {Icon} from "./ui-icon";
import {githubSnapshot,repositoryMetadata} from "../github/catalog";
import {dateLabel,type RepoMetadata} from "../github/model";
import {github,projects,projectRepository} from "../projects";
import {caseStudies} from "../case-studies";

function RepositoryFacts({repo:r}:{repo:RepoMetadata}){
 return <dl className="github-facts"><div><dt><Icon icon={GitBranch} size="xs"/> Last repository push</dt><dd><time dateTime={r.pushedAt}>{dateLabel(r.pushedAt)} UTC</time></dd></div><div><dt><Icon icon={Star} size="xs"/> Stars</dt><dd>{r.stars}</dd></div><div><dt><Icon icon={GitFork} size="xs"/> Forks</dt><dd>{r.forks}</dd></div><div><dt><Icon icon={Archive} size="xs"/> Repository state</dt><dd>{r.archived?"Archived":"Not archived"}</dd></div><div><dt><Icon icon={Tag} size="xs"/> Latest stable release</dt><dd>{r.release?<>{r.release.tag} · <time dateTime={r.release.publishedAt}>{dateLabel(r.release.publishedAt)}</time></>:"None reported"}</dd></div>{r.language&&<div><dt>Primary language (GitHub)</dt><dd>{r.language}</dd></div>}</dl>;
}
function SnapshotNote(){return <p className="github-note">Public GitHub metadata checked <time dateTime={githubSnapshot.checkedAt}>{dateLabel(githubSnapshot.checkedAt)} UTC</time>. Cached snapshot, not live data. Repository pushes can include contributions by other people; activity and releases do not establish deployment, code quality or individual authorship.</p>;}
export function RepositoryEvidence({slug}:{slug:string}){
 const r=repositoryMetadata(slug);
 if(!r)return null;
 return <section className="case-block github-evidence" aria-labelledby="github-evidence-title"><p className="eyebrow">PUBLIC REPOSITORY / CACHED METADATA</p><h2 id="github-evidence-title">GitHub repository activity</h2><SnapshotNote/><RepositoryFacts repo={r}/><a className="button secondary" target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" href={github+"/"+r.name}>Inspect public repository <Icon icon={ExternalLink} size="sm"/></a></section>;
}
export function RepositoryOverview(){
 const entries=projects.filter(p=>projectRepository(p)&&repositoryMetadata(p.slug));
 return <section className="case-block github-evidence" aria-labelledby="github-overview-title"><p className="eyebrow">GITHUB / VERIFIED PUBLIC INVENTORY</p><h2 id="github-overview-title">Repository activity &amp; releases</h2><SnapshotNote/><p><strong>{entries.length} approved public project repositories</strong> in this snapshot. Local, private and unpublished projects retain their separately documented editorial status.</p>
 <details className="github-inventory"><summary>View cached public repository details ({entries.length})</summary><div className="github-inventory-grid">{entries.map(p=><article key={p.slug}><h3><a href={projectRepository(p)} target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note">{p.name} <Icon icon={ExternalLink} size="xs"/></a></h3><p className="github-editorial">Project status: {caseStudies[p.slug].status}</p><RepositoryFacts repo={repositoryMetadata(p.slug)!}/></article>)}</div></details></section>;
}
