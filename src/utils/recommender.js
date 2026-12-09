const SKILL_CATEGORIES = {
  frontend: [
    "react", "next.js", "nextjs", "vue", "angular", "svelte", "typescript",
    "javascript", "tailwind css", "tailwind", "html", "css", "redux"
  ],
  backend: [
    "node.js", "nodejs", "express", "python", "fastapi", "django", "go",
    "golang", "rust", "java", "spring boot", "mongodb", "postgresql",
    "redis", "graphql", "prisma", "trpc", "kafka", "c++"
  ],
  devops: [
    "docker", "kubernetes", "aws", "terraform", "linux", "ci/cd", "git", "nginx"
  ],
  mobile: [
    "flutter", "react native", "swift", "kotlin", "android", "ios"
  ],
};

const COMPLEMENTARY_MAP = {
  frontend: ["backend", "devops"],
  backend: ["frontend", "devops", "mobile"],
  devops: ["backend", "frontend"],
  mobile: ["backend", "devops"],
};

function getSkillCategory(skill) {
  const s = skill.toLowerCase().trim();
  for (const [cat, list] of Object.entries(SKILL_CATEGORIES)) {
    if (list.includes(s)) return cat;
  }
  return null;
}

function buildSwipeSkillWeights(pastRequests) {
  const weights = new Map();
  for (const req of pastRequests) {
    const targetSkills = req.toUserId?.skills || [];
    const delta =
      req.status === "interested" || req.status === "accepted" ? 1 : -0.5;
    for (const raw of targetSkills) {
      const key = raw.toLowerCase().trim();
      if (!key) continue;
      const next = (weights.get(key) || 0) + delta;
      weights.set(key, Math.max(-3, Math.min(5, next)));
    }
  }
  return weights;
}

function scoreCandidate(candidate, loggedInUser, swipeWeights, mode = "similar") {
  const mySkills = (loggedInUser.skills || []).map((s) => s.toLowerCase().trim());
  const mySkillSet = new Set(mySkills);
  const myCategories = new Set(
    mySkills.map(getSkillCategory).filter(Boolean)
  );

  const candSkills = (candidate.skills || []).map((s) => s.toLowerCase().trim());
  const sharedCount = candSkills.filter((s) => mySkillSet.has(s)).length;

  // 1. Skill Fit (0 - 50 pts)
  let skillScore = 0;
  let matchReason = "Active developer profile";

  if (mode === "complementary") {
    const wantedCats = new Set();
    for (const cat of myCategories) {
      (COMPLEMENTARY_MAP[cat] || []).forEach((c) => wantedCats.add(c));
    }
    const compMatches = candSkills.filter((s) => {
      const cat = getSkillCategory(s);
      return cat && wantedCats.has(cat) && !mySkillSet.has(s);
    }).length;

    if (wantedCats.size > 0) {
      skillScore = Math.min(50, compMatches * 14 + sharedCount * 5);
      if (compMatches > 0) {
        matchReason = `${compMatches} complementary stack skills`;
      }
    } else {
      skillScore = Math.min(50, candSkills.length * 6);
    }
  } else {
    // Similar mode: exact overlap + same-ecosystem overlap
    let relatedCount = 0;
    for (const s of candSkills) {
      if (!mySkillSet.has(s)) {
        const cat = getSkillCategory(s);
        if (cat && myCategories.has(cat)) relatedCount++;
      }
    }
    if (mySkillSet.size > 0) {
      skillScore = Math.min(50, sharedCount * 16 + relatedCount * 7);
      if (sharedCount > 0) {
        matchReason = `${sharedCount} shared ${sharedCount === 1 ? "skill" : "skills"}`;
      } else if (relatedCount > 0) {
        matchReason = "Same tech ecosystem";
      }
    } else {
      skillScore = Math.min(35, candSkills.length * 6);
    }
  }

  // 2. Behavioral Swipe History Fit (0 - 20 pts)
  let behaviorRaw = 0;
  for (const s of candSkills) {
    behaviorRaw += swipeWeights.get(s) || 0;
  }
  const behaviorScore = Math.max(0, Math.min(20, 8 + behaviorRaw * 2.5));

  // 3. Profile Quality & Proof-of-Work (0 - 15 pts)
  let qualityScore = 0;
  if (candSkills.length >= 3) qualityScore += 4;
  if (candidate.about && candidate.about.length > 25 && candidate.about !== "This is a photo") {
    qualityScore += 4;
  }
  if (candidate.headline) qualityScore += 3;
  if (candidate.githubUrl) qualityScore += 2;
  if (candidate.portfolioUrl) qualityScore += 2;

  // 4. Recency & Age Proximity (0 - 15 pts)
  let contextScore = 6;
  if (loggedInUser.age && candidate.age) {
    const diff = Math.abs(loggedInUser.age - candidate.age);
    if (diff <= 3) contextScore += 5;
    else if (diff <= 6) contextScore += 3;
    else contextScore += 1;
  }
  if (candidate.updatedAt) {
    const daysSince =
      (Date.now() - new Date(candidate.updatedAt).getTime()) / 86400000;
    if (daysSince <= 7) contextScore += 4;
    else if (daysSince <= 30) contextScore += 2;
  }

  const total = Math.round(
    Math.max(35, Math.min(99, skillScore + behaviorScore + qualityScore + contextScore))
  );

  return {
    ...candidate,
    matchScore: total,
    sharedSkillsCount: sharedCount,
    matchReason,
  };
}

function rankCandidates(candidates, loggedInUser, pastRequests, mode = "similar") {
  const swipeWeights = buildSwipeSkillWeights(pastRequests);
  return candidates
    .map((c) => scoreCandidate(c, loggedInUser, swipeWeights, mode))
    .sort((a, b) => b.matchScore - a.matchScore);
}

module.exports = { rankCandidates };
