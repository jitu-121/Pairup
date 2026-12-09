import { useState } from "react";
import { Github, Globe } from "lucide-react";
import { CornerTicks } from "./EditorialPrimitives";

const FALLBACK_AVATAR =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQjDWJp3jj9qzU2I-VHHBazKCizlOQKFofCT2NxVA_smXMdFuh1Nea6XQQ&s";

export default function DeveloperCard({ user, indexLabel }) {
  const [expanded, setExpanded] = useState(false);

  if (!user) return null;

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  const skills = Array.isArray(user.skills) ? user.skills : [];

  return (
    <article className="relative border border-[rgba(255,255,255,0.11)] bg-[#0c0c0c] select-none">
      <CornerTicks accent />

      {/* Photo Stage */}
      <div className="relative aspect-[4/4.1] w-full bg-[#141414] overflow-hidden border-b border-[rgba(255,255,255,0.08)]">
        <img
          src={user.photoUrl || FALLBACK_AVATAR}
          alt={fullName}
          draggable={false}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_AVATAR;
          }}
          className="w-full h-full object-cover contrast-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/30 to-transparent" />

        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
          {indexLabel ? (
            <div className="px-2.5 py-1 bg-[#0a0a0a]/90 border border-[rgba(232,64,12,0.35)] flex items-center gap-2">
              <span className="h-1.5 w-1.5 bg-[#E8400C]" />
              <span className="micro-label text-[#EAE4D5]">{indexLabel}</span>
            </div>
          ) : (
            <span />
          )}

          {typeof user.matchScore === "number" ? (
            <div className="px-2.5 py-1 bg-[#E8400C] text-[#0a0a0a] text-[10px] font-medium uppercase tracking-[0.18em]">
              {user.matchScore}% MATCH
            </div>
          ) : user.sharedSkillsCount > 0 ? (
            <div className="px-2.5 py-1 bg-[#E8400C] text-[#0a0a0a] text-[10px] font-medium uppercase tracking-[0.18em]">
              {user.sharedSkillsCount} SHARED{" "}
              {user.sharedSkillsCount === 1 ? "SKILL" : "SKILLS"}
            </div>
          ) : null}
        </div>

        <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
          <div className="border-l-2 border-[#E8400C] pl-3.5">
            <h2 className="font-display text-4xl sm:text-5xl font-black tracking-[-0.03em] leading-[0.88] text-[#EAE4D5]">
              {fullName || "DEVELOPER"}
            </h2>
            {user.headline && (
              <p className="text-xs text-[#EAE4D5]/80 mt-1.5 tracking-wide">
                {user.headline}
              </p>
            )}
            <div className="flex items-center gap-3 mt-1.5">
              {user.age && (
                <span className="micro-label text-[#E8400C]">
                  AGE {user.age}
                </span>
              )}
              {user.age && user.gender && (
                <span className="h-2.5 w-[1px] bg-[rgba(255,255,255,0.2)]" />
              )}
              {user.gender && (
                <span className="micro-label text-[#EAE4D5]/75">
                  {user.gender}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bio, Links & Skills */}
      <div className="p-5 sm:p-6 space-y-5 bg-[rgba(255,255,255,0.02)]">
        <div>
          <p
            className={`text-sm text-[rgba(234,228,213,0.72)] font-light leading-[1.75] ${
              expanded ? "" : "line-clamp-3"
            }`}
          >
            {user.about || "Building in silence. No bio added yet."}
          </p>
          {user.about && user.about.length > 130 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="mt-1.5 text-[10px] uppercase tracking-[0.22em] text-[#E8400C] hover:underline cursor-pointer"
            >
              {expanded ? "Show Less" : "Read More"}
            </button>
          )}
        </div>

        {(user.githubUrl || user.portfolioUrl) && (
          <div className="flex flex-wrap gap-3 pt-1">
            {user.githubUrl && (
              <a
                href={user.githubUrl}
                target="_blank"
                rel="noreferrer"
                onPointerDown={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] border border-[rgba(255,255,255,0.14)] hover:border-[#E8400C] hover:text-[#E8400C] transition-colors"
              >
                <Github className="w-3 h-3" />
                GitHub
              </a>
            )}
            {user.portfolioUrl && (
              <a
                href={user.portfolioUrl}
                target="_blank"
                rel="noreferrer"
                onPointerDown={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] border border-[rgba(255,255,255,0.14)] hover:border-[#E8400C] hover:text-[#E8400C] transition-colors"
              >
                <Globe className="w-3 h-3" />
                Portfolio
              </a>
            )}
          </div>
        )}

        <div className="border-t border-[rgba(255,255,255,0.07)] pt-4">
          <span className="micro-label block mb-2.5">STACK & SKILLS</span>
          {skills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skill, idx) => (
                <span
                  key={`${skill}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.025)] text-[#EAE4D5]"
                >
                  <span className="h-1 w-1 bg-[#E8400C]" />
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[rgba(234,228,213,0.35)] uppercase tracking-[0.16em]">
              No skills listed
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
