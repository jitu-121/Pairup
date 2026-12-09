import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, X, Lock, Save } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { fadeUp } from "../lib/motion";
import {
  CornerTicks,
  EditorialButton,
  GhostNumber,
  Hairline,
  SectionTag,
} from "../components/EditorialPrimitives";
import DeveloperCard from "../components/DeveloperCard";

const AVATAR_PRESETS = [
  "https://api.dicebear.com/9.x/notionists/svg?seed=Aarav&backgroundColor=141414",
  "https://api.dicebear.com/9.x/notionists/svg?seed=Ananya&backgroundColor=141414",
  "https://api.dicebear.com/9.x/notionists/svg?seed=Kabir&backgroundColor=141414",
  "https://api.dicebear.com/9.x/notionists/svg?seed=Meera&backgroundColor=141414",
  "https://api.dicebear.com/9.x/bottts-neutral/svg?seed=PairUp01&backgroundColor=141414",
  "https://api.dicebear.com/9.x/bottts-neutral/svg?seed=PairUp02&backgroundColor=141414",
];

export default function ProfilePage() {
  const { user, setUser, justSignedUp, setJustSignedUp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [headline, setHeadline] = useState(user?.headline || "");
  const [age, setAge] = useState(user?.age ?? "");
  const [gender, setGender] = useState(user?.gender || "");
  const [photoUrl, setPhotoUrl] = useState(user?.photoUrl || "");
  const [githubUrl, setGithubUrl] = useState(user?.githubUrl || "");
  const [portfolioUrl, setPortfolioUrl] = useState(user?.portfolioUrl || "");
  const [about, setAbout] = useState(user?.about || "");
  const [skills, setSkills] = useState(
    Array.isArray(user?.skills) ? user.skills : []
  );
  const [skillInput, setSkillInput] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Password section
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const previewUser = {
    ...user,
    firstName,
    lastName,
    headline,
    age: age ? Number(age) : undefined,
    gender: gender || undefined,
    photoUrl,
    githubUrl,
    portfolioUrl,
    about,
    skills,
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
    }
    setSkillInput("");
  };

  const removeSkill = (target) => {
    setSkills((prev) => prev.filter((s) => s !== target));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const payload = {
        firstName,
        lastName,
        headline,
        photoUrl,
        githubUrl,
        portfolioUrl,
        about,
        skills,
      };
      if (age !== "" && age !== null && age !== undefined) {
        payload.age = Number(age);
      }
      if (gender) {
        payload.gender = gender;
      }

      const res = await api.editProfile(payload);
      const updated = res?.data || payload;
      setUser((prev) => ({ ...prev, ...updated }));
      if (justSignedUp) {
        setJustSignedUp(false);
        showToast("Profile ready — welcome to the feed");
        navigate("/");
      } else {
        showToast("Profile updated");
      }
    } catch (err) {
      showToast(err.message || "Could not update profile", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }
    setSavingPassword(true);
    try {
      await api.changePassword({ oldPassword, newPassword });
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("Password updated");
    } catch (err) {
      showToast(err.message || "Could not update password", "error");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-10 pt-8 md:pt-12">
      <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
        <GhostNumber
          value="04"
          className="text-[96px] md:text-[140px] absolute -top-6 right-0 opacity-30 hidden sm:block"
        />
        <div>
          <SectionTag
            index="04"
            label={
              justSignedUp
                ? "STEP 02 // COMPLETE YOUR PROFILE"
                : "IDENTITY & CREDENTIALS"
            }
          />
          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="font-display text-5xl md:text-6xl font-black tracking-[-0.03em] mt-3"
          >
            {justSignedUp ? "CREATE PROFILE" : "YOUR PROFILE"}
          </motion.h1>
        </div>
        <span className="micro-label">{user?.emailId}</span>
      </div>

      <Hairline accent />

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Edit Form + Password */}
        <div className="lg:col-span-7 space-y-10">
          <form
            onSubmit={handleProfileSave}
            className="relative editorial-panel p-6 sm:p-8 space-y-6"
          >
            <CornerTicks />
            <SectionTag label="EDIT DETAILS" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="micro-label block mb-2">First Name</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={50}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-transparent border-b border-[rgba(255,255,255,0.14)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                />
              </div>
              <div>
                <label className="micro-label block mb-2">Last Name</label>
                <input
                  type="text"
                  minLength={3}
                  maxLength={50}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-transparent border-b border-[rgba(255,255,255,0.14)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                />
              </div>
            </div>

            <div>
              <label className="micro-label block mb-2">
                Headline (Role / Experience)
              </label>
              <input
                type="text"
                maxLength={100}
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Full-Stack Engineer · Next.js & Go"
                className="w-full bg-transparent border-b border-[rgba(255,255,255,0.14)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="micro-label block mb-2">Age (18+)</label>
                <input
                  type="number"
                  min={18}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="24"
                  className="w-full bg-transparent border-b border-[rgba(255,255,255,0.14)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                />
              </div>
              <div>
                <label className="micro-label block mb-2">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-[#0a0a0a] border-b border-[rgba(255,255,255,0.14)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="others">Others</option>
                </select>
              </div>
            </div>

            {/* Photo URL + 1-Click Avatar Presets */}
            <div className="space-y-3">
              <label className="micro-label block">Photo URL</label>
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-transparent border-b border-[rgba(255,255,255,0.14)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
              />
              <div>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[rgba(234,228,213,0.45)] block mb-2">
                  Or pick a free instant avatar:
                </span>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_PRESETS.map((preset, idx) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPhotoUrl(preset)}
                      className={`w-10 h-10 border overflow-hidden cursor-pointer transition-colors ${
                        photoUrl === preset
                          ? "border-[#E8400C]"
                          : "border-[rgba(255,255,255,0.14)] hover:border-[#E8400C]/60"
                      }`}
                      title={`Preset Avatar ${idx + 1}`}
                    >
                      <img
                        src={preset}
                        alt={`Preset ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Proof-of-Work Links */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="micro-label block mb-2">GitHub URL</label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full bg-transparent border-b border-[rgba(255,255,255,0.14)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                />
              </div>
              <div>
                <label className="micro-label block mb-2">Portfolio URL</label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://your-site.dev"
                  className="w-full bg-transparent border-b border-[rgba(255,255,255,0.14)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                />
              </div>
            </div>

            <div>
              <label className="micro-label block mb-2">About</label>
              <textarea
                rows={3}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="What are you building right now?"
                className="w-full bg-transparent border border-[rgba(255,255,255,0.12)] focus:border-[#E8400C] outline-none p-3 text-sm text-[#EAE4D5] resize-none"
              />
            </div>

            {/* Skills Tag Input */}
            <div>
              <label className="micro-label block mb-2">Skills</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === ",") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  placeholder="Type a skill and press Enter"
                  className="flex-1 bg-transparent border-b border-[rgba(255,255,255,0.14)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                />
                <EditorialButton
                  type="button"
                  variant="ghost"
                  onClick={addSkill}
                  className="px-4 py-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </EditorialButton>
              </div>
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {skills.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.03)]"
                    >
                      {s}
                      <button
                        type="button"
                        onClick={() => removeSkill(s)}
                        className="text-[rgba(234,228,213,0.45)] hover:text-[#E8400C] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2">
              <EditorialButton
                type="submit"
                variant="primary"
                disabled={savingProfile}
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingProfile ? "SAVING..." : "SAVE PROFILE"}</span>
              </EditorialButton>
            </div>
          </form>

          {/* Security / Password */}
          <form
            onSubmit={handlePasswordSave}
            className="relative editorial-panel p-6 sm:p-8 space-y-5"
          >
            <CornerTicks />
            <SectionTag label="SECURITY // CHANGE PASSWORD" />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="micro-label block mb-2">Old Password</label>
                <input
                  type="password"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full bg-transparent border-b border-[rgba(255,255,255,0.14)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                />
              </div>
              <div>
                <label className="micro-label block mb-2">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-transparent border-b border-[rgba(255,255,255,0.14)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                />
              </div>
              <div>
                <label className="micro-label block mb-2">Confirm</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-transparent border-b border-[rgba(255,255,255,0.14)] focus:border-[#E8400C] outline-none py-2 text-sm text-[#EAE4D5]"
                />
              </div>
            </div>

            <EditorialButton
              type="submit"
              variant="ghost"
              disabled={savingPassword}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{savingPassword ? "UPDATING..." : "UPDATE PASSWORD"}</span>
            </EditorialButton>
          </form>
        </div>

        {/* Right: Live Card Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <SectionTag label="LIVE CARD PREVIEW" />
          <DeveloperCard user={previewUser} indexLabel="PREVIEW" />
        </div>
      </div>
    </div>
  );
}
