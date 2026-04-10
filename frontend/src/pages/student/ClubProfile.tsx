import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import PostFeedCard from "@/components/common/club/PostFeedCard";
import { useClubPosts } from "@/hooks/post/usePosts";
import { PostStatus } from "@/types/post";
import { CreateClubPost } from "@/components/exec/CreateClubPost";
import { ExecutiveCardList } from "@/components/exec/ExecutiveCardList";
import ClubDashboard from "@/components/exec/ClubDashboard";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useRole } from "@/context/RoleContext";
import { useClub } from "@/hooks/club/useClub";
import { useClubMembers } from "@/hooks/club/useClubMembers";
import { useUserMemberships } from "@/hooks/user/useUserMemberships";
import { useFollowClub, useUnfollowClub, useUpdateClubLinks, useUploadClubLogo, useUploadClubBanner } from "@/hooks/club/useClubMutations";
import { Check, Link as LinkIcon, Pencil, Plus, Upload, Users, CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";

function ClubProfile() {
  const { clubId } = useParams<{ clubId: string }>();

  const { data: club, isLoading, isError } = useClub(clubId);
  const { data: memberships } = useUserMemberships();
  const { data: clubMembers = [] } = useClubMembers(clubId);

  const followMutation = useFollowClub(clubId ?? "");
  const unfollowMutation = useUnfollowClub(clubId ?? "");

  const executives = clubMembers
    .filter((m) => m.role === "CLUB_PRESIDENT" || m.role === "CLUB_EXEC")
    .map((m) => ({
      id: m.userId,
      name: `${m.firstName} ${m.lastName}`.trim(),
      email: m.email,
      profileImageUrl: m.avatarUrl ?? undefined,
      role: m.role as "CLUB_PRESIDENT" | "CLUB_EXEC",
      position: m.role === "CLUB_PRESIDENT" ? "President" : "Executive",
    }));

  const regularMembers = clubMembers
    .filter((m) => m.role === "CLUB_MEMBER")
    .map((m) => ({
      id: m.userId,
      name: `${m.firstName} ${m.lastName}`.trim(),
      email: m.email,
      profileImageUrl: m.avatarUrl ?? undefined,
      role: m.role as "CLUB_MEMBER",
      position: "Member",
    }));

  const clubMemberCount = regularMembers.length;

  const [activeTab, setActiveTab] = useState<"Dashboard" | "Events" | "Executives" | "Members">("Executives");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [postStatusFilter, setPostStatusFilter] = useState<PostStatus | undefined>(undefined);

  const { isExecMode } = useRole();

  const isExecOfThisClub = memberships?.clubMemberships.some((m) => m.clubId === clubId && (m.role === "CLUB_EXEC" || m.role === "CLUB_PRESIDENT")) ?? false;

  const currentUserClubRole = memberships?.clubMemberships.find((m) => m.clubId === clubId)?.role ?? undefined;

  const isFollowing = memberships?.clubMemberships.some((m) => m.clubId === clubId && m.role === "CLUB_MEMBER") ?? false;

  const isExecOrPresidentOfThisClub = currentUserClubRole === "CLUB_EXEC" || currentUserClubRole === "CLUB_PRESIDENT";

  const showExecView = isExecMode && isExecOfThisClub;

  useEffect(() => {
    if (showExecView) {
      setActiveTab("Dashboard");
    } else {
      setPostStatusFilter(undefined);
    }
  }, [showExecView]);

  const tabs = showExecView ? (["Dashboard", "Events", "Executives", "Members"] as const) : (["Events", "Executives", "Members"] as const);

  const bannerImage = club?.bannerUrl ?? null;
  const profileImage = club?.logoUrl ?? null;

  const { data: posts = [], isLoading: postsLoading } = useClubPosts(clubId ?? "", {
    status: showExecView ? postStatusFilter : PostStatus.PUBLISHED,
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getDomain = (url: string | null | undefined) => {
    if (!url) return null;
    try {
      const parsed = new URL(url);
      const hostname = parsed.hostname.replace("www.", "");
      const firstSegment = parsed.pathname.split("/").filter(Boolean)[0];
      return firstSegment ? `${hostname}/${firstSegment}` : hostname;
    } catch {
      return url;
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500">Loading club...</div>;
  }

  if (isError || !club) {
    return <div className="p-8 text-center text-red-500">Failed to load club.</div>;
  }

  const clubName = club.name;
  const description = club.description;
  const externalUrl = club.externalUrl;
  const discordUrl = club.discordUrl;
  const instagramUrl = club.instagramUrl;

  return (
    <div className="w-full">
      <div className="w-full aspect-[1500/325] bg-university-accent rounded-t-lg overflow-hidden">
        {bannerImage && (
          <img
            src={bannerImage}
            alt="Club banner"
            className="w-full h-full object-cover object-top"
          />
        )}
      </div>

      {/* Header Card */}
      <div className="bg-white border border-gray-200 rounded-b-lg shadow-md">
        {/* Profile Picture + Club Name + Follow Button Row */}
        <div className="flex items-center -mt-12 sm:-mt-14 md:-mt-16 px-4 sm:px-6 md:px-8">
          {profileImage ? (
            <img
              src={profileImage}
              alt={clubName}
              className="w-24 h-24 md:w-32 md:h-32 shrink-0 rounded-full border-4 border-white object-cover shadow-md"
            />
          ) : (
            <div className="w-24 h-24 md:w-32 md:h-32 shrink-0 rounded-full border-4 border-white bg-university-accent flex items-center justify-center text-white text-2xl md:text-4xl font-semibold shadow-md">{getInitials(clubName)}</div>
          )}

          <div className="flex flex-1 items-center justify-between ml-4 md:ml-6 mt-14 md:mt-18">
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">{clubName}</h1>
            <div className="flex items-center gap-2">
              {showExecView && (
                <button
                  onClick={() => setIsEditModalOpen(true)}
                  className="p-2 rounded-full border-2 border-university-accent text-university-accent hover:bg-university-accent/10 transition-colors"
                  aria-label="Edit club profile"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              )}
              {isExecOrPresidentOfThisClub ? (
                <span
                  className="inline-flex items-center gap-1.5 px-4 md:px-6 py-1.5 md:py-2 rounded-full text-sm font-medium bg-university-accent text-white cursor-default pointer-events-none select-none"
                  aria-label="Executive"
                >
                  Executive
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (isFollowing) {
                      unfollowMutation.mutate();
                    } else {
                      followMutation.mutate();
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 md:px-6 py-1.5 md:py-2 rounded-full text-sm font-medium transition-colors ${isFollowing ? "bg-university-accent text-white hover:bg-university-accent/90" : "border-2 border-university-accent text-university-accent hover:bg-university-accent/10"}`}
                >
                  {isFollowing ? <Check className="w-4 h-4" /> : null}
                  {isFollowing ? "Following" : "Follow"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Club Info Section */}
        <div className="px-4 sm:px-6 md:px-8 pt-4">
          {description && <p className="text-base text-gray-900 leading-relaxed">{description}</p>}

          <div className="mt-7 flex flex-wrap items-center gap-6 md:gap-10 lg:gap-14 text-base text-gray-900">
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 shrink-0" />
              <span>{clubMemberCount} Members</span>
            </div>
            {externalUrl && (
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-university-accent transition-colors"
              >
                <LinkIcon className="w-4 h-4" />
                <span>{getDomain(externalUrl)}</span>
              </a>
            )}
            {discordUrl && (
              <a
                href={discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-university-accent transition-colors"
              >
                <LinkIcon className="w-4 h-4" />
                <span>{getDomain(discordUrl)}</span>
              </a>
            )}
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 hover:text-university-accent transition-colors"
              >
                <LinkIcon className="w-4 h-4" />
                <span>{getDomain(instagramUrl)}</span>
              </a>
            )}
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-2 px-4 sm:px-6 md:px-8 pt-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-2 text-base rounded-t-md transition-colors hover:bg-university-accent/10 whitespace-nowrap shrink-0 ${activeTab === tab ? "text-university-accent border-b-3 border-university-accent" : "text-gray-500"}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "Dashboard" ? (
        <div className="mt-6">
          <ClubDashboard clubId={club.id} />
        </div>
      ) : null}

      {/* Events tab */}
      {activeTab === "Events" ? (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            {showExecView && (
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setPostStatusFilter(undefined)}
                  className={`h-9 rounded-md px-4 text-sm font-medium transition-colors ${postStatusFilter === undefined ? "bg-university-accent text-white" : "border border-university-accent/50 bg-university-accent/10 text-university-accent hover:bg-university-accent/20"}`}
                >
                  All
                </button>
                {([PostStatus.PUBLISHED, PostStatus.DRAFT, PostStatus.SCHEDULED, PostStatus.EXPIRED] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setPostStatusFilter(status)}
                    className={`h-9 rounded-md px-4 text-sm font-medium transition-colors ${postStatusFilter === status ? "bg-university-accent text-white" : "border border-university-accent/50 bg-university-accent/10 text-university-accent hover:bg-university-accent/20"}`}
                  >
                    {status.charAt(0) + status.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            )}
            {showExecView && (
              <Button
                type="button"
                onClick={() => setIsCreatePostOpen(true)}
                className="h-9 rounded-md border border-university-accent/50 bg-university-accent/10 px-4 text-sm text-university-accent hover:bg-university-accent/20"
              >
                <Plus className="mr-1 h-4 w-4" />
                Create Post
              </Button>
            )}
          </div>

          {postsLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-xl bg-gray-200 animate-pulse"
                />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400 gap-3">
              <span className="text-5xl">📭</span>
              <p className="text-sm">No posts yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {posts.map((post) => (
                <PostFeedCard
                  key={post.id}
                  post={post}
                  isExecMember={isExecOfThisClub}
                  clubName={clubName}
                />
              ))}
            </div>
          )}
        </div>
      ) : null}

      {activeTab === "Executives" ? (
        <div className="mt-6">
          <ExecutiveCardList
            executives={executives}
            clubId={clubId}
            currentUserRole={currentUserClubRole}
            selectableMembers={clubMembers
              .filter((m) => m.role === "CLUB_MEMBER")
              .map((m) => ({
                id: m.userId,
                name: `${m.firstName} ${m.lastName}`.trim(),
                email: m.email,
              }))}
            isEditMode={showExecView}
          />
        </div>
      ) : null}

      {activeTab === "Members" ? (
        <div className="mt-6">
          <ExecutiveCardList
            executives={regularMembers}
            isEditMode={false}
            listLayout={true}
            showSearch={showExecView}
          />
        </div>
      ) : null}

      <CreateClubPost
        open={isCreatePostOpen}
        onOpenChange={setIsCreatePostOpen}
        clubId={club.id}
        clubName={clubName}
        clubImageUrl={profileImage ?? undefined}
      />

      <EditClubModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        clubId={club.id}
        clubName={clubName}
        currentDescription={description ?? ""}
        currentDiscordUrl={discordUrl ?? ""}
        currentInstagramUrl={instagramUrl ?? ""}
        currentExternalUrl={externalUrl ?? ""}
        currentLogoUrl={club.logoUrl ?? null}
        currentBannerUrl={club.bannerUrl ?? null}
        getInitials={getInitials}
      />
    </div>
  );
}

interface EditClubModalProps {
  isOpen: boolean;
  onClose: () => void;
  clubId: string;
  clubName: string;
  currentDescription: string;
  currentDiscordUrl: string;
  currentInstagramUrl: string;
  currentExternalUrl: string;
  currentLogoUrl: string | null;
  currentBannerUrl: string | null;
  getInitials: (name: string) => string;
}

function EditClubModal({ isOpen, onClose, clubId, clubName, currentDescription, currentDiscordUrl, currentInstagramUrl, currentExternalUrl, currentLogoUrl, currentBannerUrl, getInitials }: EditClubModalProps) {
  const [editDescription, setEditDescription] = useState(currentDescription);
  const [editDiscordUrl, setEditDiscordUrl] = useState(currentDiscordUrl);
  const [editInstagramUrl, setEditInstagramUrl] = useState(currentInstagramUrl);
  const [editExternalUrl, setEditExternalUrl] = useState(currentExternalUrl);

  // Holds the selected File object (sent to the backend on Save) and a local blob URL
  // used to preview the image in the modal before the upload is committed.
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState<string | null>(null);

  const updateLinks = useUpdateClubLinks(clubId);
  const uploadLogo = useUploadClubLogo();
  const uploadBanner = useUploadClubBanner();
  const profileInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // Revoke blob URLs when the preview URL changes or the component unmounts to
  // avoid leaking object URLs in memory for the lifetime of the page session.
  useEffect(() => {
    return () => {
      if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
      if (bannerPreviewUrl) URL.revokeObjectURL(bannerPreviewUrl);
    };
  }, [logoPreviewUrl, bannerPreviewUrl]);

  // Sync form fields whenever the modal opens so reopening always shows current values.
  useEffect(() => {
    if (isOpen) {
      setEditDescription(currentDescription);
      setEditDiscordUrl(currentDiscordUrl);
      setEditInstagramUrl(currentInstagramUrl);
      setEditExternalUrl(currentExternalUrl);
    }
  }, [isOpen, currentDescription, currentDiscordUrl, currentInstagramUrl, currentExternalUrl]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Revoke the previous blob URL before creating a new one to avoid accumulating
    // unreferenced object URLs if the user picks multiple files in the same session.
    if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    setLogoFile(file);
    setLogoPreviewUrl(URL.createObjectURL(file));
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (bannerPreviewUrl) URL.revokeObjectURL(bannerPreviewUrl);
    setBannerFile(file);
    setBannerPreviewUrl(URL.createObjectURL(file));
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = async () => {
    setIsSubmitting(true);
    const minDelay = new Promise<void>((res) => setTimeout(res, 1000));
    try {
      await Promise.all([
        (async () => {
          if (bannerFile) await uploadBanner.mutateAsync({ clubId, file: bannerFile });
          if (logoFile) await uploadLogo.mutateAsync({ clubId, file: logoFile });
          await updateLinks.mutateAsync({ discordUrl: editDiscordUrl || undefined, instagramUrl: editInstagramUrl || undefined, externalUrl: editExternalUrl || undefined, description: editDescription || undefined });
        })(),
        minDelay,
      ]);
      setShowSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    // Clean up any blob URLs that were created for previews.
    if (logoPreviewUrl) URL.revokeObjectURL(logoPreviewUrl);
    if (bannerPreviewUrl) URL.revokeObjectURL(bannerPreviewUrl);
    setLogoFile(null);
    setLogoPreviewUrl(null);
    setBannerFile(null);
    setBannerPreviewUrl(null);
    setEditDescription(currentDescription);
    setEditDiscordUrl(currentDiscordUrl);
    setEditInstagramUrl(currentInstagramUrl);
    setEditExternalUrl(currentExternalUrl);
    onClose();
  };

  // Show the local blob preview while editing; fall back to the persisted URL from the DB.
  const displayBanner = bannerPreviewUrl ?? currentBannerUrl;
  const displayLogo = logoPreviewUrl ?? currentLogoUrl;

  return (
    <>
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) handleCancel();
        }}
      >
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto rounded-xl border-university-accent bg-card p-6 shadow-sm">
          <DialogHeader>
            <DialogTitle>Edit Club Profile</DialogTitle>
          </DialogHeader>

          <div className="relative space-y-6 pt-2">
            {/* Saving overlay */}
            {isSubmitting && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-xl">
                <Loader2
                  size={44}
                  className="animate-spin text-university-accent"
                />
                <p className="text-sm font-semibold text-university-accent">Saving changes…</p>
              </div>
            )}

            <div className={`space-y-6 transition-opacity duration-200 ${isSubmitting ? "opacity-30 pointer-events-none select-none" : ""}`}>
              <div className="space-y-3">
                <Label className="font-semibold">Banner & Profile Picture</Label>
                <div className="relative mb-8">
                  <div
                    onClick={() => bannerInputRef.current?.click()}
                    className="relative h-24 rounded-lg bg-university-accent cursor-pointer group overflow-hidden"
                  >
                    {displayBanner && (
                      <img
                        src={displayBanner}
                        alt="Banner preview"
                        className="absolute inset-0 w-full h-full object-cover object-center"
                      />
                    )}
                    <div className="relative h-full flex flex-col items-center justify-center gap-1 bg-black/0 group-hover:bg-black/30 transition-colors">
                      <Upload className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">Change Banner</span>
                    </div>
                  </div>
                  <div
                    onClick={() => profileInputRef.current?.click()}
                    className="absolute -bottom-8 left-10 w-20 h-20 rounded-full border-4 border-white cursor-pointer group overflow-hidden"
                  >
                    {displayLogo ? (
                      <img
                        src={displayLogo}
                        alt={clubName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-university-accent flex items-center justify-center text-white text-lg font-semibold">{getInitials(clubName)}</div>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 group-hover:bg-black/30 transition-colors">
                      <Upload className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                </div>

                <div className="flex justify-center gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => bannerInputRef.current?.click()}
                    className="flex-1 gap-2 border-university-accent/40 text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
                  >
                    <Upload className="w-4 h-4" />
                    Upload Banner
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => profileInputRef.current?.click()}
                    className="flex-1 gap-2 border-university-accent/40 text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
                  >
                    <Upload className="w-4 h-4" />
                    Upload Profile Picture
                  </Button>
                </div>
                <p className="text-xs text-gray-400 text-center">Banner: 1500 × 500 px recommended &nbsp;|&nbsp; Profile: 400 × 400 px recommended &nbsp;|&nbsp; Max 5 MB</p>

                <input
                  ref={bannerInputRef}
                  type="file"
                  accept="image/jpeg,image/png"
                  className="hidden"
                  onChange={handleBannerChange}
                />
                <input
                  ref={profileInputRef}
                  type="file"
                  accept="image/jpeg,image/png"
                  className="hidden"
                  onChange={handleLogoChange}
                />
              </div>

              <div className="space-y-2">
                <Label className="font-semibold">Description</Label>
                <Textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Describe your club..."
                  rows={4}
                  className="resize-none"
                />
              </div>

              <div className="space-y-2">
                <Label className="font-semibold">Discord URL</Label>
                <Input
                  value={editDiscordUrl}
                  onChange={(e) => setEditDiscordUrl(e.target.value)}
                  placeholder="https://discord.gg/..."
                  type="url"
                />
              </div>

              <div className="space-y-2">
                <Label className="font-semibold">Instagram URL</Label>
                <Input
                  value={editInstagramUrl}
                  onChange={(e) => setEditInstagramUrl(e.target.value)}
                  placeholder="https://instagram.com/..."
                  type="url"
                />
              </div>

              <div className="space-y-2">
                <Label className="font-semibold">External Link</Label>
                <Input
                  value={editExternalUrl}
                  onChange={(e) => setEditExternalUrl(e.target.value)}
                  placeholder="https://example.com"
                  type="url"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  className="h-9 px-4 text-sm border-university-accent/40 text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleSave}
                  disabled={isSubmitting}
                  className="h-9 px-6 text-sm bg-university-accent text-white hover:bg-university-accent/90 disabled:opacity-60"
                >
                  {isSubmitting ? "Saving..." : "Save"}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={showSuccess}
        onOpenChange={(open) => {
          if (!open) {
            setShowSuccess(false);
            onClose();
          }
        }}
      >
        <DialogContent className="max-w-sm rounded-xl border-university-accent/20 p-6 text-center">
          <div className="flex flex-col items-center gap-3 py-2">
            <CheckCircle2
              size={52}
              className="text-university-accent"
            />
            <DialogTitle className="text-lg font-bold text-foreground">Changes Saved!</DialogTitle>
            <p className="text-sm text-muted-foreground leading-relaxed">Your club profile has been updated successfully.</p>
          </div>
          <Button
            onClick={() => {
              setShowSuccess(false);
              onClose();
            }}
            className="mt-4 w-full h-9 rounded-md bg-university-accent text-sm text-white hover:bg-university-accent/90"
          >
            Got it
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default ClubProfile;
