import React, { useState, useEffect, useRef } from 'react';
import { useSiteData, GalleryPhoto, SponsorItem, DEFAULT_SPONSORS, DEFAULT_REGISTRATION_URL, resolveRegistrationUrl } from '@/app/providers/SiteDataProvider';
import { TEAM_MEMBERS, TeamMember } from '@/features/team';
import { normalizeImageUrl } from '@/utils/cn';
import { Users, Camera, X } from 'lucide-react';
import {
  Lock,
  Clock,
  Image as ImageIcon,
  Images,
  Upload,
  Award,
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  Smartphone,
  Play,
  Square,
  QrCode,
  ExternalLink,
  Copy,
  Check,
  Radio,
  RotateCcw,
  Pencil,
  Layers,
  Tag
} from 'lucide-react';

interface AdminPortalProps {
  onBackToSite: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ onBackToSite }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [activeTab, setActiveTab] = useState<'countdown' | 'about' | 'gallery' | 'sponsors' | 'team'>('countdown');

  // Team member form state
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [updatingPhotoMemberId, setUpdatingPhotoMemberId] = useState<string | null>(null);
  const [teamName, setTeamName] = useState('');
  const [teamRole, setTeamRole] = useState('');
  const [teamDepartment, setTeamDepartment] = useState('Dept. of AI & DS');
  const [teamOrderInput, setTeamOrderInput] = useState<string>('');
  const [teamOrderDrafts, setTeamOrderDrafts] = useState<Record<string, string>>({});
  const [teamPhotoFile, setTeamPhotoFile] = useState<File | null>(null);
  const [teamPhotoUrl, setTeamPhotoUrl] = useState('');
  const [teamLinkedin, setTeamLinkedin] = useState('');
  const [teamGithub, setTeamGithub] = useState('');
  const [teamEmail, setTeamEmail] = useState('');
  const [isUploadingTeam, setIsUploadingTeam] = useState(false);
  const teamPhotoInputRef = useRef<HTMLInputElement | null>(null);

  // New photo form state for 3D gallery
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [isUploadingGalleryMulti, setIsUploadingGalleryMulti] = useState(false);
  const galleryMultiInputRef = useRef<HTMLInputElement | null>(null);

  // Multiple photos state for About slideshow (no titles needed)
  const [aboutFiles, setAboutFiles] = useState<File[]>([]);
  const [isUploadingAbout, setIsUploadingAbout] = useState(false);
  const aboutFileInputRef = useRef<HTMLInputElement | null>(null);

  // Edit single slide state for About slideshow
  const [editingAboutIndex, setEditingAboutIndex] = useState<number | null>(null);
  const [editAboutUrl, setEditAboutUrl] = useState('');
  const [editAboutFile, setEditAboutFile] = useState<File | null>(null);
  const [editAboutPreviewUrl, setEditAboutPreviewUrl] = useState('');
  const [editAboutPosition, setEditAboutPosition] = useState('');
  const [isSavingAboutEdit, setIsSavingAboutEdit] = useState(false);
  const editAboutFileInputRef = useRef<HTMLInputElement | null>(null);

  // Success toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const {
    siteData,
    updateCountdown,
    startCountdown,
    stopCountdown,
    rearmCountdown,
    addGalleryPhoto,
    uploadPhotoFile,
    uploadMultipleGalleryPhotos,
    removeGalleryPhoto,
    reorderGalleryPhotos,
    updateGalleryInterval,
    uploadMultipleAboutPhotos,
    updateAboutPhoto,
    reorderAboutPhotos,
    removeAboutPhoto,
    updateAboutInterval,
    updateSponsors,
    addSponsorItem,
    updateSponsorItem,
    removeSponsorItem,
    reorderSponsorItems,
    uploadSponsorLogoFile,
    resetSponsorsToDefault,
    addTeamMember,
    updateTeamMember,
    removeTeamMember,
    reorderTeamMembers,
    uploadTeamPhotoFile,
    resetTeamToDefault,
    restoreVideoDefaults,
  } = useSiteData();

  const toDateTimeLocalValue = (dateStr?: string): string => {
    if (!dateStr) return '';
    // Keep naive local YYYY-MM-DDTHH:mm strings verbatim; convert timezone-aware ISO strings to local clock
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(dateStr)) {
      return dateStr.slice(0, 16);
    }
    const parsed = new Date(dateStr);
    if (isNaN(parsed.getTime())) return '';
    return new Date(parsed.getTime() - parsed.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  };

  // Admin date & time controller state
  const [adminTargetInput, setAdminTargetInput] = useState(() =>
    toDateTimeLocalValue(siteData.countdown.targetDate)
  );

  useEffect(() => {
    const formatted = toDateTimeLocalValue(siteData.countdown.targetDate);
    if (formatted) {
      setAdminTargetInput(formatted);
    }
  }, [siteData.countdown.targetDate]);

  const handleSetTargetDate = (dateStr: string) => {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(dateStr)) return;
    const d = new Date(dateStr);
    if (isNaN(d.getTime()) || d.getFullYear() < 2024 || d.getFullYear() > 2100) return;
    const localFormatted = toDateTimeLocalValue(dateStr);
    setAdminTargetInput(localFormatted);
    updateCountdown({ targetDate: localFormatted, isLive: true, isRunning: true, hasStarted: true });
    showToast('✅ Target Date & Countdown automatically updated on live website!');
  };

  const handlePresetDays = (daysAhead: number, hours = 9, minutes = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    d.setHours(hours, minutes, 0, 0);
    const isoLocal = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    setAdminTargetInput(isoLocal);
    updateCountdown({ targetDate: isoLocal, isLive: true, isRunning: true, hasStarted: true });
    showToast(`✅ Set to ${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} — Live on website!`);
  };

  // Sponsor management form state
  const [editingSponsorId, setEditingSponsorId] = useState<string | null>(null);
  const [sponsorTitle, setSponsorTitle] = useState('');
  const [sponsorArtist, setSponsorArtist] = useState('');
  const [sponsorYear, setSponsorYear] = useState('');
  const [sponsorTag, setSponsorTag] = useState('');
  const [sponsorFrame, setSponsorFrame] = useState<'black' | 'oak' | 'white'>('black');
  const [sponsorImage, setSponsorImage] = useState('');
  const [sponsorDetailsText, setSponsorDetailsText] = useState('');
  const [sponsorLogoFile, setSponsorLogoFile] = useState<File | null>(null);
  const [isUploadingSponsor, setIsUploadingSponsor] = useState(false);
  const [confirmDeleteSponsorId, setConfirmDeleteSponsorId] = useState<string | null>(null);
  const sponsorFileInputRef = useRef<HTMLInputElement | null>(null);
  const sponsorFormRef = useRef<HTMLDivElement | null>(null);

  const resetSponsorForm = () => {
    setEditingSponsorId(null);
    setSponsorTitle('');
    setSponsorArtist('');
    setSponsorYear('');
    setSponsorTag('');
    setSponsorFrame('black');
    setSponsorImage('');
    setSponsorDetailsText('');
    setSponsorLogoFile(null);
    if (sponsorFileInputRef.current) sponsorFileInputRef.current.value = '';
  };

  const startEditingSponsor = (sp: SponsorItem) => {
    setEditingSponsorId(sp.id);
    setSponsorTitle(sp.title);
    setSponsorArtist(sp.artist || '');
    setSponsorYear(sp.year || '');
    setSponsorTag(sp.tag || '');
    setSponsorFrame(sp.frame || 'black');
    setSponsorImage(sp.image);
    setSponsorDetailsText((sp.details || []).join('\n'));
    setSponsorLogoFile(null);
    if (sponsorFileInputRef.current) sponsorFileInputRef.current.value = '';
    sponsorFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveSponsor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sponsorTitle.trim()) {
      alert('Please provide a Sponsor / Partner Name.');
      return;
    }

    if (!sponsorLogoFile && !sponsorImage.trim()) {
      alert('Please upload a logo file or provide an image URL.');
      return;
    }

    setIsUploadingSponsor(true);
    try {
      let finalImageUrl = sponsorImage.trim();

      if (sponsorLogoFile) {
        finalImageUrl = await uploadSponsorLogoFile(sponsorLogoFile);
      }

      const details = sponsorDetailsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      if (editingSponsorId) {
        updateSponsorItem(editingSponsorId, {
          title: sponsorTitle.trim(),
          artist: sponsorArtist.trim() || undefined,
          year: sponsorYear.trim() || undefined,
          tag: sponsorTag.trim() || undefined,
          frame: sponsorFrame,
          image: finalImageUrl,
          details: details.length > 0 ? details : undefined,
        });
        showToast(`Updated "${sponsorTitle}" in 3D Picture Rail!`);
      } else {
        await addSponsorItem({
          title: sponsorTitle.trim(),
          artist: sponsorArtist.trim() || undefined,
          year: sponsorYear.trim() || undefined,
          tag: sponsorTag.trim() || undefined,
          frame: sponsorFrame,
          image: finalImageUrl,
          details: details.length > 0 ? details : undefined,
          aspect: 0.8,
          mat: true,
          drop: 0,
        });
        showToast(`Added "${sponsorTitle}" to 3D Picture Rail!`);
      }

      resetSponsorForm();
    } catch (err) {
      console.error('Failed to save sponsor:', err);
      showToast('Error saving sponsor. Please check the file and try again.');
    } finally {
      setIsUploadingSponsor(false);
    }
  };

  const moveSponsor = (index: number, direction: 'left' | 'right') => {
    const list = Array.isArray(siteData.sponsors.items) && siteData.sponsors.items.length > 0
      ? [...siteData.sponsors.items]
      : [...DEFAULT_SPONSORS];
    const target = direction === 'left' ? index - 1 : index + 1;
    if (target < 0 || target >= list.length) return;
    const [moved] = list.splice(index, 1);
    list.splice(target, 0, moved);
    reorderSponsorItems(list);
    showToast(`Reordered "${moved.title}"!`);
  };

  const ADMIN_PASSKEY = 'admin123';

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === ADMIN_PASSKEY) {
      setIsAuthenticated(true);
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  // Handle local image file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile && !newPhotoUrl.trim()) {
      alert('Please upload an image file or provide an image URL.');
      return;
    }

    const cleanTitle = newPhotoTitle.trim();
    setIsUploading(true);
    try {
      if (selectedFile) {
        await uploadPhotoFile(selectedFile, cleanTitle);
      } else {
        addGalleryPhoto({
          title: cleanTitle,
          url: newPhotoUrl.trim(),
        });
      }

      setNewPhotoTitle('');
      setNewPhotoUrl('');
      setSelectedFile(null);
      showToast('Photo saved to gallery!');
    } catch (err) {
      console.error(err);
      alert('Failed to save photo: ' + String(err));
    } finally {
      setIsUploading(false);
    }
  };

  const handleGalleryMultiFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setGalleryFiles(Array.from(e.target.files));
    }
  };

  const handleUploadMultipleGalleryPhotos = async () => {
    if (galleryFiles.length === 0) {
      alert('Please choose at least one photo first.');
      return;
    }
    setIsUploadingGalleryMulti(true);
    try {
      const count = await uploadMultipleGalleryPhotos(galleryFiles);
      setGalleryFiles([]);
      if (galleryMultiInputRef.current) {
        galleryMultiInputRef.current.value = '';
      }
      showToast(`${count} photo(s) added to 3D Gallery!`);
    } catch (err) {
      console.error(err);
      alert('Failed to upload photos: ' + String(err));
    } finally {
      setIsUploadingGalleryMulti(false);
    }
  };

  const movePhoto = (idx: number, direction: 'up' | 'down') => {
    const list = [...siteData.gallery];
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;

    const temp = list[idx];
    list[idx] = list[targetIdx];
    list[targetIdx] = temp;

    reorderGalleryPhotos(list);
    showToast('Gallery reordered successfully!');
  };

  // Multiple photos upload for About section slideshow
  const handleAboutFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setAboutFiles(Array.from(e.target.files));
    }
  };

  const handleUploadAboutPhotos = async () => {
    if (aboutFiles.length === 0) {
      alert('Please choose at least one photo first.');
      return;
    }
    setIsUploadingAbout(true);
    try {
      const count = await uploadMultipleAboutPhotos(aboutFiles);
      setAboutFiles([]);
      if (aboutFileInputRef.current) {
        aboutFileInputRef.current.value = '';
      }
      showToast(`${count} photo(s) added to About slideshow & saved permanently!`);
    } catch (err) {
      console.error(err);
      alert('Failed to upload photos: ' + String(err));
    } finally {
      setIsUploadingAbout(false);
    }
  };

  const startEditingAboutSlide = (idx: number, currentUrl: string) => {
    if (editAboutPreviewUrl) URL.revokeObjectURL(editAboutPreviewUrl);
    setEditingAboutIndex(idx);
    setEditAboutUrl(currentUrl);
    setEditAboutFile(null);
    setEditAboutPreviewUrl('');
    setEditAboutPosition(String(idx + 1));
    if (editAboutFileInputRef.current) editAboutFileInputRef.current.value = '';
  };

  const cancelEditingAboutSlide = () => {
    if (editAboutPreviewUrl) URL.revokeObjectURL(editAboutPreviewUrl);
    setEditingAboutIndex(null);
    setEditAboutUrl('');
    setEditAboutFile(null);
    setEditAboutPreviewUrl('');
    setEditAboutPosition('');
    if (editAboutFileInputRef.current) editAboutFileInputRef.current.value = '';
  };

  const handleEditAboutFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (editAboutPreviewUrl) URL.revokeObjectURL(editAboutPreviewUrl);
    setEditAboutFile(file);
    setEditAboutPreviewUrl(URL.createObjectURL(file));
  };

  const handleSaveAboutSlideEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAboutIndex === null) return;

    const total = (siteData.aboutPhotos || []).length;
    const parsedPos = parseInt(editAboutPosition, 10);
    const targetIdx =
      !isNaN(parsedPos) && parsedPos >= 1 && parsedPos <= total ? parsedPos - 1 : editingAboutIndex;

    const fileOrUrl: File | string = editAboutFile || editAboutUrl.trim();
    if (!fileOrUrl) {
      alert('Please select a replacement image or provide an image URL.');
      return;
    }

    setIsSavingAboutEdit(true);
    try {
      await updateAboutPhoto(editingAboutIndex, fileOrUrl, targetIdx);
      showToast(`Slide #${editingAboutIndex + 1} updated!`);
      cancelEditingAboutSlide();
    } catch (err) {
      console.error(err);
      alert('Failed to update slide: ' + String(err));
    } finally {
      setIsSavingAboutEdit(false);
    }
  };

  const moveAboutPhoto = (idx: number, direction: 'prev' | 'next') => {
    const list = [...(siteData.aboutPhotos || [])];
    const targetIdx = direction === 'prev' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[idx];
    list[idx] = list[targetIdx];
    list[targetIdx] = temp;
    reorderAboutPhotos(list);
    showToast(`Moved slide to #${targetIdx + 1}`);
  };

  // Unauthenticated PIN Gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-radial-gradient from-cyan-500/10 via-transparent to-transparent pointer-events-none" />

        <form
          onSubmit={handleLogin}
          className="relative max-w-md w-full bg-[#121212]/95 border border-cyan-500/30 p-8 sm:p-10 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.9)] backdrop-blur-xl text-left"
        >
          <div className="flex items-center gap-3 text-cyan-400 mb-4">
            <Lock className="w-7 h-7" />
            <h2 className="text-xl font-extrabold tracking-wider font-display">
              DATAXSCAPE CONTROL PORTAL
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-white/60 mb-6">
            Confidential management console. Enter the administrative passcode to access countdown, gallery, and sponsor controls.
          </p>

          <div className="relative mb-4">
            <input
              type={showPassword ? 'text' : 'password'}
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                setAuthError(false);
              }}
              placeholder="Enter passcode (default: admin123)"
              className="w-full bg-black/70 border border-white/20 focus:border-cyan-400 rounded-xl px-4 py-3.5 text-white placeholder-white/35 focus:outline-none transition-colors pr-12 text-sm font-mono"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {authError && (
            <div className="flex items-center gap-2 text-red-400 text-xs mb-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>Incorrect passcode. Please try again.</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-black font-bold text-sm tracking-wider uppercase rounded-xl transition-all shadow-[0_0_20px_rgba(255,149,0,0.35)]"
          >
            Authenticate & Unlock
          </button>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={onBackToSite}
              className="text-xs text-white/50 hover:text-cyan-400 transition-colors"
            >
              ← Return to public website
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <div className="min-h-screen bg-[#070707] text-white p-4 sm:p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Toast Alert */}
        {toastMessage && (
          <div className="fixed top-6 right-6 z-50 flex items-center gap-2.5 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl font-semibold text-sm animate-bounce">
            <CheckCircle className="w-5 h-5" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Admin Navigation Bar */}
        <header className="flex flex-wrap items-center justify-between pb-6 border-b border-white/10 gap-4">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold tracking-widest uppercase mb-1">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Administrative Mode Active
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">
              DATAXSCAPE 2K27 ADMIN PORTAL
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onBackToSite}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs sm:text-sm font-semibold rounded-xl flex items-center gap-2 transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Website
            </button>
          </div>
        </header>

        {/* Tab Selection */}
        <nav className="flex gap-2 sm:gap-4 my-6 border-b border-white/10 pb-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab('countdown')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition whitespace-nowrap ${
              activeTab === 'countdown'
                ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-black shadow-lg shadow-cyan-500/25'
                : 'bg-white/5 hover:bg-white/10 text-white/70'
            }`}
          >
            <Clock className="w-4 h-4" /> Countdown Manager
          </button>

          <button
            onClick={() => setActiveTab('about')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition whitespace-nowrap ${
              activeTab === 'about'
                ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-black shadow-lg shadow-cyan-500/25'
                : 'bg-white/5 hover:bg-white/10 text-white/70'
            }`}
          >
            <Images className="w-4 h-4" /> About Slideshow ({(siteData.aboutPhotos || []).length} Photos)
          </button>

          <button
            onClick={() => setActiveTab('gallery')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition whitespace-nowrap ${
              activeTab === 'gallery'
                ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-black shadow-lg shadow-cyan-500/25'
                : 'bg-white/5 hover:bg-white/10 text-white/70'
            }`}
          >
            <ImageIcon className="w-4 h-4" /> 3D Gallery ({siteData.gallery.length} Photos)
          </button>

          <button
            onClick={() => setActiveTab('sponsors')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition whitespace-nowrap ${
              activeTab === 'sponsors'
                ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-black shadow-lg shadow-cyan-500/25'
                : 'bg-white/5 hover:bg-white/10 text-white/70'
            }`}
          >
            <Award className="w-4 h-4" /> 3D Sponsors ({((siteData.sponsors.items && siteData.sponsors.items.length) || DEFAULT_SPONSORS.length)} Cards)
          </button>

          <button
            onClick={() => setActiveTab('team')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition whitespace-nowrap ${
              activeTab === 'team'
                ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-black shadow-lg shadow-cyan-500/25'
                : 'bg-white/5 hover:bg-white/10 text-white/70'
            }`}
          >
            <Users className="w-4 h-4" /> Team ({(siteData.teamMembers && siteData.teamMembers.length) || TEAM_MEMBERS.length} Members)
          </button>
        </nav>

        {/* TAB 1: COUNTDOWN MANAGER */}
        {activeTab === 'countdown' && (() => {
          const isRunning = Boolean(siteData.countdown.isRunning);
          const detectedIp = '192.168.31.81';
          const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
          const remoteHost = isLocal ? detectedIp : (typeof window !== 'undefined' ? window.location.hostname : detectedIp);
          const remotePort = typeof window !== 'undefined' && window.location.port ? `:${window.location.port}` : ':3000';
          const remoteUrl = `${typeof window !== 'undefined' ? window.location.protocol : 'http:'}//${remoteHost}${remotePort}/#remote`;
          const localTabUrl = `/#remote`;

          return (
            <div className="bg-[#121212] border border-white/10 p-6 sm:p-8 rounded-2xl space-y-8">
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-cyan-400 mb-1">Stage Countdown Controller</h3>
                  <p className="text-xs sm:text-sm text-white/60">
                    Real-time synchronization across stage displays and smartphones. Changes broadcast with zero lag.
                  </p>
                </div>

                {/* Live Status Pill */}
                <div className={`px-4 py-2 rounded-xl border flex items-center gap-2.5 font-mono text-xs uppercase font-bold tracking-wider ${
                  isRunning
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                    : 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                }`}>
                  <span className={`w-2.5 h-2.5 rounded-full ${isRunning ? 'bg-emerald-400 animate-ping' : 'bg-cyan-400'}`} />
                  <span>
                    {isRunning
                      ? `COUNTDOWN: RUNNING (${siteData.countdown.staticDays || 0}D ${siteData.countdown.staticHours || 0}H ${siteData.countdown.staticMinutes || 0}M LEFT)`
                      : `PAUSED AT: ${siteData.countdown.staticDays || 0}D ${siteData.countdown.staticHours || 0}H ${siteData.countdown.staticMinutes || 0}M ${siteData.countdown.staticSeconds || 0}S (SAVED)`
                    }
                  </span>
                </div>
              </div>

              {/* MASTER CONTROLS: STOP & START */}
              <div className="bg-black/60 border border-white/10 p-6 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-white">
                      Direct Stage Controls
                    </h4>
                    <p className="text-xs text-white/50">
                      You can stop the countdown immediately from this admin panel. Start can be triggered from your phone or using the button below.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {/* STOP BUTTON - Prominently emphasized */}
                  <button
                    type="button"
                    onClick={async () => {
                      await stopCountdown();
                      showToast('🛑 Stage Countdown STOPPED and frozen on screen!');
                    }}
                    disabled={!isRunning}
                    className={`py-4 px-6 rounded-xl font-extrabold text-sm sm:text-base uppercase tracking-wider flex items-center justify-center gap-3 transition-all ${
                      !isRunning
                        ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/5 opacity-50'
                        : 'bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white shadow-[0_0_30px_rgba(239,68,68,0.4)] active:scale-95 cursor-pointer border border-red-500/50'
                    }`}
                  >
                    <Square className="w-5 h-5 fill-current" />
                    <span>STOP COUNTDOWN</span>
                  </button>

                  {/* START / RESUME BUTTON */}
                  <button
                    type="button"
                    onClick={async () => {
                      await startCountdown();
                      showToast('▶ Launch Animation & Countdown STARTED on /timer & live displays!');
                    }}
                    disabled={isRunning}
                    className={`py-4 px-6 rounded-xl font-extrabold text-sm sm:text-base uppercase tracking-wider flex items-center justify-center gap-3 transition-all ${
                      isRunning
                        ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/5 opacity-50'
                        : 'bg-gradient-to-r from-cyan-400 via-cyan-500 to-cyan-600 text-black shadow-[0_0_30px_rgba(0,210,255,0.5)] active:scale-95 cursor-pointer border border-cyan-300'
                    }`}
                  >
                    <Play className="w-5 h-5 fill-current" />
                    <span>START COUNTDOWN</span>
                  </button>
                </div>

                {/* RE-ARM STAGE & OPEN /TIMER DISPLAY */}
                <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
                  <a
                    href="/timer"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider text-cyan-300 hover:text-cyan-200 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 transition-colors inline-flex items-center gap-2"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Open /timer Stage Display ↗</span>
                  </a>

                  <button
                    type="button"
                    onClick={async () => {
                      if (window.confirm('Re-arm countdown? This pauses the timer and hides it from the public stage until START is pressed again.')) {
                        await rearmCountdown();
                        showToast('🔄 Stage Re-Armed! Countdown is dormant/empty awaiting Start.');
                      }
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider text-white/60 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Re-Arm Stage (Make Empty for Kickoff)</span>
                  </button>
                </div>
              </div>

              {/* SMARTPHONE REMOTE CONTROLLER CARD */}
              <div className="bg-gradient-to-br from-cyan-500/10 via-black/80 to-black/90 border border-cyan-500/30 p-6 sm:p-7 rounded-2xl relative overflow-hidden">
                <div className="flex flex-col md:flex-row items-center gap-6 justify-between">
                  <div className="space-y-3 flex-1">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-[11px] font-mono font-bold tracking-wider uppercase">
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Mobile Wireless Remote</span>
                    </div>

                    <h4 className="text-lg sm:text-xl font-extrabold text-white font-display tracking-wide">
                      Start Countdown From Your Smartphone
                    </h4>

                    <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-xl">
                      Scan the QR code with your mobile phone camera or open the URL below. You can step onto the stage with your phone in hand and tap <strong>START COUNTDOWN</strong> to launch the timer on the main display with zero buttons visible to the audience!
                    </p>

                    {/* URL and Copy Link */}
                    <div className="pt-2 flex flex-wrap items-center gap-2.5">
                      <div className="bg-black/90 border border-white/20 rounded-lg px-3.5 py-2 font-mono text-xs text-cyan-300 select-all max-w-full overflow-hidden text-ellipsis">
                        {remoteUrl}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(remoteUrl);
                          setCopiedLink(true);
                          showToast('Phone remote link copied to clipboard!');
                          setTimeout(() => setCopiedLink(false), 2500);
                        }}
                        className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-mono text-xs flex items-center gap-1.5 transition active:scale-95"
                      >
                        {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                      </button>

                      <a
                        href={localTabUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-md shadow-cyan-500/20"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Remote in Tab</span>
                      </a>
                    </div>

                    <div className="text-[11px] font-mono text-white/50 pt-1">
                      Phone Passcode: <span className="text-cyan-400 font-bold">admin123</span> • Phone & PC should be on the same Wi-Fi
                    </div>
                  </div>

                  {/* QR Code Container */}
                  <div className="flex flex-col items-center flex-shrink-0 bg-black/90 p-3.5 rounded-2xl border border-cyan-500/40 shadow-2xl text-center">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(remoteUrl)}&bgcolor=12-12-12&color=f59e0b&margin=6`}
                      alt="Remote QR Code"
                      className="w-32 h-32 sm:w-36 sm:h-36 rounded-xl object-contain"
                    />
                    <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400/80 mt-2 font-bold">
                      Scan to Open on Phone
                    </span>
                  </div>
                </div>
              </div>

              {/* Countdown Settings Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {/* Target Date Picker */}
                <div className="bg-black/50 p-5 rounded-xl border border-white/10 space-y-3">
                  <label className="block text-xs uppercase tracking-wider text-white/70 font-semibold mb-1 flex items-center justify-between">
                    <span>Target Hackathon Date & Time</span>
                    <span className="text-cyan-400 font-mono text-[11px] font-bold">
                      {siteData.countdown.staticDays || 0} Days • {siteData.countdown.staticHours || 0} Hours Left
                    </span>
                  </label>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="datetime-local"
                      value={adminTargetInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAdminTargetInput(val);
                        handleSetTargetDate(val);
                      }}
                      className="flex-1 bg-black/80 border border-white/20 focus:border-cyan-400 rounded-lg px-4 py-2.5 text-white font-mono text-sm focus:outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => handleSetTargetDate(adminTargetInput || siteData.countdown.targetDate)}
                      className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,210,255,0.35)] active:scale-95 transition cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle className="w-4 h-4 text-black" />
                      <span>Apply to Website</span>
                    </button>
                  </div>

                  {/* Quick Presets */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-white/40 text-[10px] font-mono uppercase tracking-wider">Quick Presets:</span>
                    <button
                      type="button"
                      onClick={() => handlePresetDays(1, 9, 0)}
                      className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/15 text-cyan-300 font-mono text-[11px] border border-white/10 transition cursor-pointer"
                    >
                      +1 Day (Tomorrow)
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePresetDays(7, 9, 0)}
                      className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/15 text-cyan-300 font-mono text-[11px] border border-white/10 transition cursor-pointer"
                    >
                      +7 Days
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePresetDays(30, 9, 0)}
                      className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/15 text-cyan-300 font-mono text-[11px] border border-white/10 transition cursor-pointer"
                    >
                      +30 Days
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const officialDate = '2027-01-21T09:00';
                        setAdminTargetInput(officialDate);
                        handleSetTargetDate(officialDate);
                      }}
                      className="px-2.5 py-1 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 font-mono text-[11px] border border-cyan-500/40 transition cursor-pointer"
                    >
                      Jan 21, 2027 (Official)
                    </button>
                  </div>

                  <div className="pt-2 border-t border-white/10 text-[11px] font-mono text-white/60 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Live Target: <strong className="text-cyan-300">{siteData.countdown.targetDate ? new Date(siteData.countdown.targetDate).toLocaleString() : 'Not Set'}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={onBackToSite}
                      className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 underline underline-offset-2 cursor-pointer font-bold"
                    >
                      <span>Check on Website →</span>
                    </button>
                  </div>
                </div>

                {/* Countdown Mode Toggle */}
                <div className="bg-black/50 p-5 rounded-xl border border-white/10 flex flex-col justify-between">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 font-semibold mb-2">
                      Countdown Mode
                    </label>
                    <p className="text-xs text-white/60 mb-3">
                      {siteData.countdown.isLive
                        ? 'Currently auto-calculating real time to target date.'
                        : 'Currently frozen at custom static numbers.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      updateCountdown({ isLive: !siteData.countdown.isLive });
                      showToast(siteData.countdown.isLive ? 'Switched to Static Mode' : 'Switched to Live Ticking Mode');
                    }}
                    className={`w-full py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition ${
                      siteData.countdown.isLive
                        ? 'bg-emerald-500 text-black hover:bg-emerald-400'
                        : 'bg-cyan-500 text-black hover:bg-cyan-400'
                    }`}
                  >
                    {siteData.countdown.isLive ? 'Live Calculation Active' : 'Static Override Active'}
                  </button>
                </div>
              </div>

              {/* Static Numbers Override */}
              {!siteData.countdown.isLive && (
                <div className="bg-black/50 p-5 rounded-xl border border-cyan-500/30">
                  <label className="block text-xs uppercase tracking-wider text-cyan-400 font-semibold mb-3">
                    Fixed Numbers (Days : Hours : Mins : Secs)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <span className="text-[10px] text-white/50 block mb-1">DAYS</span>
                      <input
                        type="number"
                        value={siteData.countdown.staticDays}
                        onChange={(e) => updateCountdown({ staticDays: parseInt(e.target.value) || 0 })}
                        className="w-full bg-black border border-white/20 rounded p-2 text-center font-mono text-lg font-bold text-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-white/50 block mb-1">HOURS</span>
                      <input
                        type="number"
                        value={siteData.countdown.staticHours}
                        onChange={(e) => updateCountdown({ staticHours: parseInt(e.target.value) || 0 })}
                        className="w-full bg-black border border-white/20 rounded p-2 text-center font-mono text-lg font-bold text-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-white/50 block mb-1">MINUTES</span>
                      <input
                        type="number"
                        value={siteData.countdown.staticMinutes}
                        onChange={(e) => updateCountdown({ staticMinutes: parseInt(e.target.value) || 0 })}
                        className="w-full bg-black border border-white/20 rounded p-2 text-center font-mono text-lg font-bold text-white"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-white/50 block mb-1">SECONDS</span>
                      <input
                        type="number"
                        value={siteData.countdown.staticSeconds}
                        onChange={(e) => updateCountdown({ staticSeconds: parseInt(e.target.value) || 0 })}
                        className="w-full bg-black border border-white/20 rounded p-2 text-center font-mono text-lg font-bold text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Headline Editor */}
              <div className="bg-black/50 p-5 rounded-xl border border-white/10">
                <label className="block text-xs uppercase tracking-wider text-white/70 font-semibold mb-2">
                  Countdown Title Headline
                </label>
                <input
                  type="text"
                  value={siteData.countdown.headline}
                  onChange={(e) => updateCountdown({ headline: e.target.value })}
                  placeholder="COUNTDOWN"
                  className="w-full bg-black/80 border border-white/15 focus:border-cyan-400 rounded-lg px-4 py-2.5 text-white font-mono text-sm focus:outline-none"
                />
              </div>

              {/* Community & Registration Links */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="bg-black/50 p-5 rounded-xl border border-white/10">
                  <label className="block text-xs uppercase tracking-wider text-cyan-400 font-semibold mb-2">
                    Our Community Link (WhatsApp / Discord)
                  </label>
                  <input
                    type="url"
                    value={siteData.countdown.communityUrl || 'https://chat.whatsapp.com/'}
                    onChange={(e) => {
                      updateCountdown({ communityUrl: e.target.value });
                      showToast('Community link updated!');
                    }}
                    placeholder="https://chat.whatsapp.com/..."
                    className="w-full bg-black/80 border border-white/15 focus:border-cyan-400 rounded-lg px-4 py-2.5 text-white font-mono text-sm focus:outline-none"
                  />
                  <span className="text-[11px] text-white/40 mt-1 block">
                    Displays under the countdown timer and in navigation header.
                  </span>
                </div>

                <div className="bg-black/50 p-5 rounded-xl border border-white/10">
                  <label className="block text-xs uppercase tracking-wider text-cyan-400 font-semibold mb-2">
                    Registration Link (Google Forms / Portal)
                  </label>
                  <input
                    type="url"
                    value={resolveRegistrationUrl(siteData.countdown.registrationUrl)}
                    onChange={(e) => {
                      updateCountdown({ registrationUrl: e.target.value });
                      showToast('Registration link updated!');
                    }}
                    placeholder={DEFAULT_REGISTRATION_URL}
                    className="w-full bg-black/80 border border-white/15 focus:border-cyan-400 rounded-lg px-4 py-2.5 text-white font-mono text-sm focus:outline-none"
                  />
                  <span className="text-[11px] text-white/40 mt-1 block">
                    Displays under the countdown timer and in registration CTA.
                  </span>
                </div>
              </div>
            </div>
          );
        })()}

        {/* TAB 2: ABOUT SECTION SLIDESHOW MANAGER */}
        {activeTab === 'about' && (
          <div className="space-y-8">
            {/* Slideshow Transition Timing (Seconds) Configuration */}
            <div className="bg-[#121212] border border-cyan-500/30 p-6 sm:p-8 rounded-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold tracking-widest uppercase mb-1">
                    <Clock className="w-4 h-4" />
                    Slideshow Timing Configuration
                  </div>
                  <h3 className="text-xl font-bold text-cyan-400 mb-1">
                    About Slideshow Transition Speed
                  </h3>
                  <p className="text-xs sm:text-sm text-white/60">
                    Control how many seconds each photo stays on screen before automatically transitioning to the next slide.
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/30 px-4 py-2 rounded-xl">
                  <span className="text-xs text-white/50 uppercase font-mono">Current Speed:</span>
                  <span className="text-base font-extrabold text-cyan-400 font-mono">
                    {siteData.aboutIntervalSeconds ?? 3.5}s
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
                {/* Range Slider */}
                <div className="flex-1 w-full">
                  <div className="flex justify-between text-[11px] font-mono text-white/40 mb-1.5">
                    <span>Fast (1s)</span>
                    <span>Default (3.5s)</span>
                    <span>Relaxed (7s)</span>
                    <span>Slow (15s)</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    step="0.5"
                    value={siteData.aboutIntervalSeconds ?? 3.5}
                    onChange={(e) => {
                      updateAboutInterval(parseFloat(e.target.value));
                    }}
                    className="w-full accent-cyan-500 cursor-pointer h-2 bg-zinc-800 rounded-lg appearance-none"
                  />
                </div>

                {/* Numeric Input */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <input
                    type="number"
                    min="1"
                    max="30"
                    step="0.5"
                    value={siteData.aboutIntervalSeconds ?? 3.5}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val)) updateAboutInterval(val);
                    }}
                    className="w-20 bg-black/80 border border-white/20 focus:border-cyan-400 rounded-lg px-3 py-2 text-center text-sm font-bold font-mono text-cyan-400 focus:outline-none"
                  />
                  <span className="text-xs text-white/60 font-mono">seconds</span>
                </div>
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] uppercase tracking-wider text-white/40 font-mono mr-1">Quick Presets:</span>
                {[1.5, 2.5, 3.5, 5, 8].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      updateAboutInterval(sec);
                      showToast(`About slideshow speed set to ${sec}s!`);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition ${
                      (siteData.aboutIntervalSeconds ?? 3.5) === sec
                        ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/20'
                        : 'bg-white/5 hover:bg-white/10 text-white/70 border border-white/5'
                    }`}
                  >
                    {sec}s {sec === 1.5 ? '(Fast)' : sec === 3.5 ? '(Default)' : sec === 5 ? '(Relaxed)' : sec === 8 ? '(Slow)' : ''}
                  </button>
                ))}
              </div>
            </div>

            {/* Multi-Photo Upload Card */}
            <div className="bg-[#121212] border border-white/10 p-6 sm:p-8 rounded-2xl">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-xl font-bold text-cyan-400 mb-1 flex items-center gap-2">
                    <Images className="w-5 h-5 text-cyan-400" />
                    About Section Slideshow Photos
                  </h3>
                  <p className="text-xs sm:text-sm text-white/60">
                    Add multiple photos without typing names. Selected photos will run continuously like an automated looping slideshow in the About DataXscape 2k27 section.
                  </p>
                </div>
                <div className="text-xs font-mono bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 px-3 py-1.5 rounded-lg">
                  {(siteData.aboutPhotos || []).length} Active Slide(s)
                </div>
              </div>

              {/* Upload Drop Zone / Multi-file Picker */}
              <div className="bg-black/50 border-2 border-dashed border-cyan-500/30 hover:border-cyan-500/60 transition-colors p-6 sm:p-8 rounded-xl text-center">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  ref={aboutFileInputRef}
                  onChange={handleAboutFilesSelect}
                  className="hidden"
                  id="about-multi-upload"
                />
                <label
                  htmlFor="about-multi-upload"
                  className="inline-flex flex-col items-center justify-center cursor-pointer group"
                >
                  <div className="w-14 h-14 rounded-full bg-cyan-500/10 group-hover:bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-3 transition">
                    <Upload className="w-7 h-7" />
                  </div>
                  <span className="text-sm font-bold text-white group-hover:text-cyan-400 transition">
                    Click to Choose Multiple Photos
                  </span>
                  <span className="text-xs text-white/50 mt-1">
                    Select 1 or more images at once (PNG, JPG, WebP) — No names or titles required
                  </span>
                </label>

                {aboutFiles.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-left">
                      <span className="text-xs text-emerald-400 font-semibold block">
                        ✓ {aboutFiles.length} photo(s) selected:
                      </span>
                      <span className="text-[11px] text-white/50 truncate max-w-md block">
                        {aboutFiles.map((f) => f.name).join(', ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setAboutFiles([]);
                          if (aboutFileInputRef.current) aboutFileInputRef.current.value = '';
                        }}
                        className="px-3 py-2 text-xs text-white/60 hover:text-white transition"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={isUploadingAbout}
                        onClick={handleUploadAboutPhotos}
                        className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 disabled:opacity-50 text-black font-bold text-xs sm:text-sm rounded-xl flex items-center gap-2 transition shadow-lg shadow-cyan-500/20 cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        {isUploadingAbout
                          ? 'Uploading & Saving to Disk...'
                          : `Upload ${aboutFiles.length} Photos Now`}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Current Slideshow Photos Grid with Delete Buttons */}
            <div className="bg-[#121212] border border-white/10 p-6 sm:p-8 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">
                  Current Slideshow Queue ({(siteData.aboutPhotos || []).length})
                </h3>
                <span className="text-xs text-white/50 font-mono">
                  Loops continuously every 3.5s on home page
                </span>
              </div>

              {(siteData.aboutPhotos || []).length === 0 ? (
                <div className="text-center py-12 text-white/40 text-sm">
                  No photos in the About slideshow yet. Select photos above to add.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {(siteData.aboutPhotos || []).map((url, idx) => (
                    <div
                      key={idx}
                      className={`relative bg-black/60 border rounded-xl overflow-hidden p-2.5 flex flex-col justify-between group transition ${
                        editingAboutIndex === idx
                          ? 'border-cyan-400 shadow-[0_0_20px_rgba(0,210,255,0.25)]'
                          : 'border-white/10 hover:border-cyan-500/40'
                      }`}
                    >
                      <div className="w-full h-36 rounded-lg overflow-hidden mb-2 bg-neutral-900 border border-white/5 relative">
                        <img
                          src={url}
                          alt={`Slide ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-2 left-2 bg-black/75 backdrop-blur-sm text-cyan-400 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-cyan-500/20">
                          Slide #{idx + 1}
                        </span>
                      </div>

                      <div className="space-y-2 pt-1">
                        <span className="text-[11px] text-white/40 truncate block">
                          {url.split('/').pop() || `Photo ${idx + 1}`}
                        </span>

                        <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-white/10">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveAboutPhoto(idx, 'prev')}
                              disabled={idx === 0}
                              className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30 text-white transition"
                              title="Move Earlier"
                            >
                              <ArrowLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveAboutPhoto(idx, 'next')}
                              disabled={idx === (siteData.aboutPhotos || []).length - 1}
                              className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30 text-white transition"
                              title="Move Later"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEditingAboutSlide(idx, url)}
                              className="p-1.5 rounded bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-500/30 text-cyan-400 transition"
                              title="Edit Slide"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Remove Slide #${idx + 1} from the About slideshow?`)) {
                                  if (editingAboutIndex === idx) cancelEditingAboutSlide();
                                  removeAboutPhoto(idx);
                                  showToast(`Slide #${idx + 1} removed`);
                                }
                              }}
                              className="p-1.5 rounded bg-red-950/60 hover:bg-red-900 border border-red-500/30 text-red-400 transition"
                              title="Remove Photo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Edit About Slide Modal */}
            {editingAboutIndex !== null && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                <form
                  onSubmit={handleSaveAboutSlideEdit}
                  className="w-full max-w-lg bg-[#121212] border border-cyan-500/40 rounded-2xl p-6 space-y-5 shadow-[0_0_40px_rgba(0,0,0,0.9)]"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h4 className="text-lg font-bold text-cyan-400 flex items-center gap-2">
                      <Pencil className="w-4 h-4" />
                      Edit Slide #{editingAboutIndex + 1}
                    </h4>
                    <button
                      type="button"
                      onClick={cancelEditingAboutSlide}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition"
                      title="Close"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Preview */}
                  <div className="w-full h-48 rounded-xl overflow-hidden bg-black/60 border border-white/10 relative">
                    <img
                      src={editAboutPreviewUrl || editAboutUrl}
                      alt={`Slide ${editingAboutIndex + 1} preview`}
                      className="w-full h-full object-cover"
                    />
                    {editAboutFile && (
                      <span className="absolute bottom-2 left-2 bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono px-2.5 py-1 rounded-md">
                        New file: {editAboutFile.name}
                      </span>
                    )}
                  </div>

                  {/* Replace via Upload */}
                  <div>
                    <label className="block text-xs font-semibold text-white/80 mb-1.5">
                      Replace Photo (Upload from Computer)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      ref={editAboutFileInputRef}
                      onChange={handleEditAboutFileSelect}
                      className="w-full text-xs text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-cyan-500 file:text-black hover:file:bg-cyan-400 cursor-pointer"
                    />
                  </div>

                  {/* Or Edit URL */}
                  <div>
                    <label className="block text-xs font-semibold text-white/80 mb-1.5">
                      Or Image URL
                    </label>
                    <input
                      type="text"
                      value={editAboutUrl}
                      onChange={(e) => {
                        setEditAboutUrl(e.target.value);
                        if (editAboutFile) {
                          setEditAboutFile(null);
                          if (editAboutPreviewUrl) URL.revokeObjectURL(editAboutPreviewUrl);
                          setEditAboutPreviewUrl('');
                          if (editAboutFileInputRef.current) editAboutFileInputRef.current.value = '';
                        }
                      }}
                      placeholder="/assets/images/about/... or https://..."
                      className="w-full bg-black/60 border border-white/15 focus:border-cyan-400 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>

                  {/* Slide Position */}
                  <div>
                    <label className="block text-xs font-semibold text-white/80 mb-1.5">
                      Slide Position # (1 to {(siteData.aboutPhotos || []).length})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, (siteData.aboutPhotos || []).length)}
                      value={editAboutPosition}
                      onChange={(e) => setEditAboutPosition(e.target.value)}
                      className="w-28 bg-black/60 border border-white/15 focus:border-cyan-400 rounded-lg px-3.5 py-2 text-sm font-mono font-bold text-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={cancelEditingAboutSlide}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-white/70 hover:text-white bg-white/5 hover:bg-white/10 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingAboutEdit}
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 disabled:opacity-50 text-black flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <CheckCircle className="w-4 h-4" />
                      {isSavingAboutEdit ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: GALLERY PHOTOS MANAGER */}
        {activeTab === 'gallery' && (
          <div className="space-y-8">
            {/* 3D Gallery Auto-Rotation Timing (Seconds) Configuration */}
            <div className="bg-[#121212] border border-cyan-500/30 p-6 sm:p-8 rounded-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold tracking-widest uppercase mb-1">
                    <Clock className="w-4 h-4" />
                    3D Gallery Auto-Slide Timing
                  </div>
                  <h3 className="text-xl font-bold text-cyan-400 mb-1">
                    3D Gallery Auto-Rotation Speed
                  </h3>
                  <p className="text-xs sm:text-sm text-white/60">
                    Control how many seconds each photo stays focused in the 3D coverflow carousel before automatically rotating to the next.
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/30 px-4 py-2 rounded-xl">
                  <span className="text-xs text-white/50 uppercase font-mono">Current Speed:</span>
                  <span className="text-base font-extrabold text-cyan-400 font-mono">
                    {siteData.galleryIntervalSeconds ?? 4}s
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
                {/* Range Slider */}
                <div className="flex-1 w-full">
                  <div className="flex justify-between text-[11px] font-mono text-white/40 mb-1.5">
                    <span>Fast (1s)</span>
                    <span>Default (4s)</span>
                    <span>Relaxed (7s)</span>
                    <span>Slow (15s)</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    step="0.5"
                    value={siteData.galleryIntervalSeconds ?? 4}
                    onChange={(e) => {
                      updateGalleryInterval(parseFloat(e.target.value));
                    }}
                    className="w-full accent-cyan-500 cursor-pointer h-2 bg-zinc-800 rounded-lg appearance-none"
                  />
                </div>

                {/* Numeric Input */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <input
                    type="number"
                    min="1"
                    max="30"
                    step="0.5"
                    value={siteData.galleryIntervalSeconds ?? 4}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val)) updateGalleryInterval(val);
                    }}
                    className="w-20 bg-black/80 border border-white/20 focus:border-cyan-400 rounded-lg px-3 py-2 text-center text-sm font-bold font-mono text-cyan-400 focus:outline-none"
                  />
                  <span className="text-xs text-white/60 font-mono">seconds</span>
                </div>
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] uppercase tracking-wider text-white/40 font-mono mr-1">Quick Presets:</span>
                {[2, 4, 6, 8, 10].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => {
                      updateGalleryInterval(sec);
                      showToast(`3D Gallery speed set to ${sec}s!`);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition ${
                      (siteData.galleryIntervalSeconds ?? 4) === sec
                        ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/20'
                        : 'bg-white/5 hover:bg-white/10 text-white/70 border border-white/5'
                    }`}
                  >
                    {sec}s {sec === 2 ? '(Fast)' : sec === 4 ? '(Default)' : sec === 6 ? '(Relaxed)' : sec === 10 ? '(Slow)' : ''}
                  </button>
                ))}
              </div>
            </div>

            {/* Bulk Multi-Photo Upload (No Titles Required) */}
            <div className="bg-[#121212] border border-cyan-500/25 p-6 sm:p-8 rounded-2xl">
              <div className="mb-5">
                <h3 className="text-xl font-bold text-cyan-400 mb-1">
                  Bulk Upload Photos to 3D Gallery (No Name Required)
                </h3>
                <p className="text-xs sm:text-sm text-white/60">
                  Select multiple images at once from your device — no caption or title needed.
                </p>
              </div>

              <div className="bg-black/50 border-2 border-dashed border-cyan-500/30 hover:border-cyan-500/60 transition-colors p-6 sm:p-8 rounded-xl text-center">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  ref={galleryMultiInputRef}
                  onChange={handleGalleryMultiFilesSelect}
                  className="hidden"
                  id="gallery-multi-upload"
                />
                <label
                  htmlFor="gallery-multi-upload"
                  className="inline-flex flex-col items-center justify-center cursor-pointer group"
                >
                  <div className="w-14 h-14 rounded-full bg-cyan-500/10 group-hover:bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-3 transition">
                    <Upload className="w-7 h-7" />
                  </div>
                  <span className="text-sm font-bold text-white group-hover:text-cyan-400 transition">
                    Click to Choose Multiple Gallery Photos
                  </span>
                  <span className="text-xs text-white/50 mt-1">
                    Select 1 or more images at once (PNG, JPG, WebP) — No names or titles required
                  </span>
                </label>

                {galleryFiles.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-left">
                      <span className="text-xs text-emerald-400 font-semibold block">
                        ✓ {galleryFiles.length} photo(s) selected:
                      </span>
                      <span className="text-[11px] text-white/50 truncate max-w-md block">
                        {galleryFiles.map((f) => f.name).join(', ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setGalleryFiles([]);
                          if (galleryMultiInputRef.current) galleryMultiInputRef.current.value = '';
                        }}
                        className="px-3 py-2 text-xs text-white/60 hover:text-white transition"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={isUploadingGalleryMulti}
                        onClick={handleUploadMultipleGalleryPhotos}
                        className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 disabled:opacity-50 text-black font-bold text-xs sm:text-sm rounded-xl flex items-center gap-2 transition shadow-lg shadow-cyan-500/20 cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        {isUploadingGalleryMulti
                          ? 'Uploading & Saving...'
                          : `Upload ${galleryFiles.length} Photos Now`}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Add Single Photo / URL Form */}
            <div className="bg-[#121212] border border-white/10 p-6 sm:p-8 rounded-2xl">
              <h3 className="text-xl font-bold text-cyan-400 mb-1">Add Photo by URL or With Caption</h3>
              <p className="text-xs sm:text-sm text-white/60 mb-6">
                Optionally add a single photo with a custom caption or paste an image URL.
              </p>

              <form onSubmit={handleAddPhoto} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-white/80 mb-1.5">
                      Photo Title (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Optional caption (leave blank for image only)"
                      value={newPhotoTitle}
                      onChange={(e) => setNewPhotoTitle(e.target.value)}
                      className="w-full bg-black/60 border border-white/15 focus:border-cyan-400 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-white/80 mb-1.5">
                      Option A: Paste Image URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={newPhotoUrl}
                      onChange={(e) => setNewPhotoUrl(e.target.value)}
                      className="w-full bg-black/60 border border-white/15 focus:border-cyan-400 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1.5">
                    Option B: Upload from Computer
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full text-xs text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-cyan-500 file:text-black hover:file:bg-cyan-400 cursor-pointer"
                  />
                  {selectedFile && (
                    <span className="text-xs text-emerald-400 mt-1 block">
                      ✓ Selected file: {selectedFile.name} (will be saved permanently to disk)
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 disabled:opacity-50 text-black font-bold text-xs sm:text-sm rounded-xl flex items-center gap-2 transition"
                >
                  <Plus className="w-4 h-4" /> {isUploading ? 'Saving Photo to Disk...' : 'Add Photo to Carousel'}
                </button>
              </form>
            </div>

            {/* Existing Photos Grid with Reordering & Deletion */}
            <div className="bg-[#121212] border border-white/10 p-6 sm:p-8 rounded-2xl">
              <h3 className="text-xl font-bold text-white mb-4">
                Current Gallery Photos ({siteData.gallery.length})
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {siteData.gallery.map((img: GalleryPhoto, idx: number) => (
                  <div
                    key={img.id}
                    className="relative bg-black/60 border border-white/10 rounded-xl overflow-hidden p-3 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="w-full h-40 rounded-lg overflow-hidden mb-2 bg-neutral-900 border border-white/5">
                        <img
                          src={img.url}
                          alt={img.title || `Gallery slide ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono text-cyan-400 font-bold">
                          Slide #{idx + 1}
                        </span>
                        <span className="text-[11px] text-white/50 truncate max-w-[150px]">
                          {img.title?.trim() || 'No caption'}
                        </span>
                      </div>
                    </div>

                    {/* Action Controls */}
                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => movePhoto(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30 text-white transition"
                          title="Move Left / Earlier"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => movePhoto(idx, 'down')}
                          disabled={idx === siteData.gallery.length - 1}
                          className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30 text-white transition"
                          title="Move Right / Later"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const label = img.title?.trim()
                            ? `"${img.title}"`
                            : `Slide #${idx + 1}`;
                          if (window.confirm(`Delete ${label} from the gallery?`)) {
                            removeGalleryPhoto(img.id);
                            showToast('Photo removed from gallery');
                          }
                        }}
                        className="p-1.5 rounded bg-red-950/60 hover:bg-red-900 border border-red-500/30 text-red-400 transition"
                        title="Delete Photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: 3D PICTURE RAIL SPONSORS MANAGER */}
        {activeTab === 'sponsors' && (() => {
          const currentSponsorList = Array.isArray(siteData.sponsors.items)
            ? siteData.sponsors.items
            : DEFAULT_SPONSORS;

          return (
            <div className="space-y-8">
              {/* 1. SECTION BRANDING & OVERVIEW */}
              <div className="bg-[#121212] border border-cyan-500/30 p-6 sm:p-8 rounded-2xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold tracking-widest uppercase mb-1">
                      <Award className="w-4 h-4" />
                      3D Picture Rail Sponsors & Partners
                    </div>
                    <h3 className="text-xl font-bold text-white mb-1">
                      Sponsors Management & 3D Rail Display
                    </h3>
                    <p className="text-xs sm:text-sm text-white/60">
                      Add, edit, reorder and customize sponsor cards, logo artworks, ribbon tier tags, and flip-card specifications.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Reset all sponsor cards to default 6 official partners?')) {
                        resetSponsorsToDefault();
                        resetSponsorForm();
                        showToast('Reset sponsor cards to official partners!');
                      }
                    }}
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white text-xs font-mono font-bold rounded-xl flex items-center gap-2 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset to Defaults
                  </button>
                </div>

                {/* Global Tagline & HUD settings */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 font-semibold mb-1.5">
                      Section Tagline / Caption
                    </label>
                    <input
                      type="text"
                      value={siteData.sponsors.sponsorTagline}
                      onChange={(e) => updateSponsors({ sponsorTagline: e.target.value })}
                      placeholder="Empowering 24 hours of non-stop intelligence..."
                      className="w-full bg-black/80 border border-white/15 focus:border-cyan-400 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-white/70 font-semibold mb-1.5">
                      HUD Viewfinder Brand Text (Top-Right)
                    </label>
                    <input
                      type="text"
                      value={siteData.sponsors.hudSponsorName}
                      onChange={(e) => updateSponsors({ hudSponsorName: e.target.value })}
                      placeholder="e.g. DATAXSCAPE // 2026"
                      className="w-full bg-black/80 border border-white/15 focus:border-cyan-400 rounded-lg px-4 py-2.5 text-white font-mono text-sm focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* 2. ADD / EDIT SPONSOR CARD FORM */}
              <div ref={sponsorFormRef} className="bg-[#121212] border border-white/10 p-6 sm:p-8 rounded-2xl relative scroll-mt-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-cyan-400 flex items-center gap-2">
                      {editingSponsorId ? (
                        <>
                          <Pencil className="w-5 h-5 text-cyan-400" /> Edit Sponsor Card: {sponsorTitle || 'Unnamed'}
                        </>
                      ) : (
                        <>
                          <Plus className="w-5 h-5 text-cyan-400" /> Add New Sponsor Card
                        </>
                      )}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/60">
                      Configure sponsor title, custom logo image, ribbon badge, and back-of-card specifications.
                    </p>
                  </div>

                  {editingSponsorId && (
                    <button
                      type="button"
                      onClick={resetSponsorForm}
                      className="px-3.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-mono font-bold text-white rounded-lg transition"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveSponsor} className="space-y-5">
                  {/* Row 1: Name & Role/Subtitle */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-white/80 mb-1.5">
                        Sponsor / Partner Name *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Google Cloud, GitHub, Supabase"
                        value={sponsorTitle}
                        onChange={(e) => setSponsorTitle(e.target.value)}
                        className="w-full bg-black/60 border border-white/15 focus:border-cyan-400 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-white/80 mb-1.5">
                        Subtitle / Role Track
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Global AI & Cloud Platform"
                        value={sponsorArtist}
                        onChange={(e) => setSponsorArtist(e.target.value)}
                        className="w-full bg-black/60 border border-white/15 focus:border-cyan-400 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Row 2: Ribbon Badge Tag, Category, Frame Style */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-white/80 mb-1.5">
                        Ribbon Badge (Tag)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. TITLE SPONSOR, DEV PLATFORM"
                        value={sponsorTag}
                        onChange={(e) => setSponsorTag(e.target.value.toUpperCase())}
                        className="w-full bg-black/60 border border-white/15 focus:border-cyan-400 rounded-lg px-4 py-2.5 text-sm text-cyan-400 font-mono font-bold focus:outline-none"
                      />
                      <span className="text-[10px] text-white/40 mt-1 block">Displayed beneath the hanging frame.</span>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-white/80 mb-1.5">
                        Tier / Category Label
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Title Sponsor, Platform Partner"
                        value={sponsorYear}
                        onChange={(e) => setSponsorYear(e.target.value)}
                        className="w-full bg-black/60 border border-white/15 focus:border-cyan-400 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none"
                      />
                      <span className="text-[10px] text-white/40 mt-1 block">Printed on detail subtitle.</span>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-white/80 mb-1.5">
                        Frame Moulding Style
                      </label>
                      <select
                        value={sponsorFrame}
                        onChange={(e) => setSponsorFrame(e.target.value as any)}
                        className="w-full bg-black/60 border border-white/15 focus:border-cyan-400 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none cursor-pointer"
                      >
                        <option value="black">Cyber Obsidian Black (Recommended)</option>
                        <option value="oak">Titanium Oak</option>
                        <option value="white">Steel White</option>
                      </select>
                      <span className="text-[10px] text-white/40 mt-1 block">3D metallic bevel style.</span>
                    </div>
                  </div>

                  {/* Row 3: Logo Upload & Logo URL */}
                  <div className="bg-black/40 border border-white/10 rounded-xl p-4 space-y-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-cyan-400">
                      Sponsor Logo / Card Artwork
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <div>
                        <label className="block text-[11px] font-semibold text-white/70 mb-1.5">
                          Option A: Upload Logo Image / SVG from Computer
                        </label>
                        <input
                          ref={sponsorFileInputRef}
                          type="file"
                          accept="image/*,.svg"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              setSponsorLogoFile(f);
                              setSponsorImage('');
                            }
                          }}
                          className="w-full text-xs text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-cyan-500 file:text-black hover:file:bg-cyan-400 cursor-pointer"
                        />
                        {sponsorLogoFile && (
                          <span className="text-xs text-emerald-400 mt-1 block">
                            ✓ Selected: {sponsorLogoFile.name} (will be saved to /public/assets/assets/images/sponsors/)
                          </span>
                        )}
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-white/70 mb-1.5">
                          Option B: Or Enter Image / SVG URL
                        </label>
                        <input
                          type="text"
                          placeholder="/assets/images/sponsors/sp-google-cloud.svg or https://..."
                          value={sponsorImage}
                          onChange={(e) => {
                            setSponsorImage(e.target.value);
                            if (e.target.value) setSponsorLogoFile(null);
                          }}
                          className="w-full bg-black/60 border border-white/15 focus:border-cyan-400 rounded-lg px-4 py-2 text-xs text-white focus:outline-none font-mono"
                        />
                      </div>
                    </div>

                    {/* Preview Thumbnail if image or file selected */}
                    {(sponsorLogoFile || sponsorImage) && (
                      <div className="flex items-center gap-3 pt-2">
                        <span className="text-[11px] text-white/50">Logo Preview:</span>
                        <div className="w-12 h-12 rounded-lg bg-neutral-900 border border-cyan-500/30 p-1 flex items-center justify-center overflow-hidden">
                          <img
                            src={sponsorLogoFile ? URL.createObjectURL(sponsorLogoFile) : sponsorImage}
                            alt="Logo Preview"
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Row 4: Back of Card Details */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-white/80">
                        Card Content Details (Printed on Back of 3D Card)
                      </label>
                      <span className="text-[11px] font-mono text-cyan-400">One bullet point per line</span>
                    </div>
                    <textarea
                      rows={4}
                      value={sponsorDetailsText}
                      onChange={(e) => setSponsorDetailsText(e.target.value)}
                      placeholder="Role: Title Sponsor & Cloud Infrastructure&#10;Offering: $10,000+ Vertex AI Credits & Cloud Sandbox&#10;Tracks: GenAI, Autonomous Agents & Big Data&#10;Status: Verified Strategic Partner"
                      className="w-full bg-black/60 border border-white/15 focus:border-cyan-400 rounded-lg px-4 py-2.5 text-xs font-mono text-white focus:outline-none resize-none leading-relaxed"
                    />
                    <span className="text-[11px] text-white/40 mt-1 block">
                      When a visitor flips the card in 3D inspection mode, these lines appear as verified specification chips.
                    </span>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={isUploadingSponsor}
                      className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 disabled:opacity-50 text-black font-bold text-xs sm:text-sm rounded-xl flex items-center gap-2 transition shadow-lg shadow-cyan-500/20"
                    >
                      {editingSponsorId ? (
                        <>
                          <Check className="w-4 h-4" /> {isUploadingSponsor ? 'Saving Changes...' : 'Update Sponsor Card'}
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" /> {isUploadingSponsor ? 'Adding Sponsor...' : 'Add Sponsor Card'}
                        </>
                      )}
                    </button>

                    {editingSponsorId && (
                      <button
                        type="button"
                        onClick={resetSponsorForm}
                        className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold rounded-xl transition"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* 3. CURRENT SPONSORS ORDERED GRID */}
              <div className="bg-[#121212] border border-white/10 p-6 sm:p-8 rounded-2xl">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      Current Picture Rail Sponsors ({currentSponsorList.length})
                    </h3>
                    <p className="text-xs sm:text-sm text-white/60">
                      Use arrows to reorder along the hanging picture rail. Click Edit to customize card content.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {currentSponsorList.map((sp: SponsorItem, idx: number) => (
                    <div
                      key={sp.id}
                      className={`relative bg-black/60 border rounded-xl overflow-hidden p-4 flex flex-col justify-between group transition-all duration-200 ${
                        editingSponsorId === sp.id ? 'border-cyan-400 shadow-[0_0_20px_rgba(0,210,255,0.3)]' : 'border-white/10 hover:border-cyan-500/40'
                      }`}
                    >
                      <div>
                        {/* Visual Thumbnail */}
                        <div className="w-full h-36 rounded-lg overflow-hidden mb-3 bg-[#020617] border border-cyan-500/20 p-2 flex items-center justify-center relative">
                          <img
                            src={sp.image}
                            alt={sp.title}
                            className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-[0_4px_10px_rgba(0,210,255,0.4)]"
                          />
                          {sp.tag && (
                            <span className="absolute top-2 right-2 text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-400 text-cyan-300">
                              {sp.tag}
                            </span>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-mono text-cyan-400 font-bold">
                            Position #{idx + 1}
                          </span>
                          <span className="text-[10px] text-white/50 uppercase font-mono">
                            {sp.year || 'Partner'}
                          </span>
                        </div>

                        <h4 className="text-base font-bold text-white font-display truncate">
                          {sp.title}
                        </h4>
                        {sp.artist && (
                          <p className="text-xs text-white/60 font-mono truncate mb-2">
                            {sp.artist}
                          </p>
                        )}

                        {/* Details count preview */}
                        {sp.details && sp.details.length > 0 && (
                          <div className="flex items-center gap-1.5 text-[10px] text-cyan-300 font-mono bg-cyan-500/10 px-2 py-1 rounded mb-2">
                            <Layers className="w-3 h-3" />
                            <span>{sp.details.length} back-card specification points</span>
                          </div>
                        )}
                      </div>

                      {/* Action Controls */}
                      <div className="flex items-center justify-between pt-3 border-t border-white/10 mt-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveSponsor(idx, 'left')}
                            disabled={idx === 0}
                            className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-20 text-white transition"
                            title="Move Left (Earlier on Rail)"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSponsor(idx, 'right')}
                            disabled={idx === currentSponsorList.length - 1}
                            className="p-1.5 rounded bg-white/5 hover:bg-white/15 disabled:opacity-20 text-white transition"
                            title="Move Right (Later on Rail)"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEditingSponsor(sp)}
                            className="px-2.5 py-1.5 rounded bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-bold flex items-center gap-1 transition cursor-pointer"
                            title="Edit Sponsor Card"
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </button>

                          {confirmDeleteSponsorId === sp.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  removeSponsorItem(sp.id);
                                  if (editingSponsorId === sp.id) resetSponsorForm();
                                  setConfirmDeleteSponsorId(null);
                                  showToast(`Removed "${sp.title}" from sponsors!`);
                                }}
                                className="px-2 py-1.5 rounded bg-red-600 hover:bg-red-500 text-white text-[11px] font-mono font-bold transition cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteSponsorId(null)}
                                className="px-2 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white/80 text-[11px] font-mono transition cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSponsorId(sp.id)}
                              className="p-1.5 rounded bg-red-950/60 hover:bg-red-900 border border-red-500/30 text-red-400 transition cursor-pointer"
                              title="Delete Sponsor Card"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

        {/* TAB 5: TEAM MANAGER */}
        {activeTab === 'team' && (() => {
          const activeMembers =
            Array.isArray(siteData.teamMembers) && siteData.teamMembers.length > 0
              ? siteData.teamMembers
              : TEAM_MEMBERS;

          const computeInitials = (name: string) =>
            name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase() || '')
              .join('') || 'TM';

          const resetTeamForm = () => {
            setEditingTeamId(null);
            setTeamName('');
            setTeamRole('');
            setTeamDepartment('Dept. of AI & DS');
            setTeamOrderInput('');
            setTeamPhotoFile(null);
            setTeamPhotoUrl('');
            setTeamLinkedin('');
            setTeamGithub('');
            setTeamEmail('');
            if (teamPhotoInputRef.current) teamPhotoInputRef.current.value = '';
          };

          const startEditingTeamMember = (member: TeamMember, currentIndex: number) => {
            setEditingTeamId(member.id);
            setTeamName(member.name);
            setTeamRole(member.role);
            setTeamDepartment(member.department || 'Dept. of AI & DS');
            setTeamOrderInput(String(currentIndex + 1));
            setTeamPhotoFile(null);
            setTeamPhotoUrl(member.image || '');
            setTeamLinkedin(member.linkedin || '');
            setTeamGithub(member.github || '');
            setTeamEmail(member.email || '');
            if (teamPhotoInputRef.current) teamPhotoInputRef.current.value = '';
            window.scrollTo({ top: 320, behavior: 'smooth' });
          };

          const moveTeamMemberStep = (idx: number, direction: 'up' | 'down') => {
            const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
            if (targetIdx < 0 || targetIdx >= activeMembers.length) return;
            const list = [...activeMembers];
            const temp = list[idx];
            list[idx] = list[targetIdx];
            list[targetIdx] = temp;
            reorderTeamMembers(list);
            setTeamOrderDrafts({});
            showToast(`Moved ${temp.name} to position #${targetIdx + 1}`);
          };

          const moveTeamMemberToPosition = (member: TeamMember, rawValue: string) => {
            const parsed = parseInt(rawValue, 10);
            if (isNaN(parsed)) return;
            const clampedPos = Math.max(1, Math.min(activeMembers.length, parsed));
            updateTeamMember(member.id, { order: clampedPos });
            setTeamOrderDrafts({});
            showToast(`Placed ${member.name} at position #${clampedPos}`);
          };

          const applyAllTeamNumberOrders = () => {
            const withSortKeys = activeMembers.map((m, idx) => {
              const raw = teamOrderDrafts[m.id];
              const parsed = raw !== undefined && raw.trim() !== '' ? Number(raw) : idx + 1;
              return {
                member: m,
                sortVal: Number.isFinite(parsed) ? parsed : idx + 1,
                origIdx: idx,
              };
            });
            withSortKeys.sort((a, b) =>
              a.sortVal !== b.sortVal ? a.sortVal - b.sortVal : a.origIdx - b.origIdx
            );
            reorderTeamMembers(withSortKeys.map((entry) => entry.member));
            setTeamOrderDrafts({});
            showToast('Team member cards sorted by assigned numbers!');
          };

          const handleQuickTeamPhotoChange = async (member: TeamMember, file: File) => {
            setUpdatingPhotoMemberId(member.id);
            try {
              const uploadedUrl = await uploadTeamPhotoFile(file);
              updateTeamMember(member.id, { image: uploadedUrl });
              if (editingTeamId === member.id) {
                setTeamPhotoUrl(uploadedUrl);
                setTeamPhotoFile(null);
                if (teamPhotoInputRef.current) teamPhotoInputRef.current.value = '';
              }
              showToast(`Updated photo for ${member.name}!`);
            } catch (err) {
              console.error('Failed to update member photo:', err);
              showToast('Error updating photo. Please try again.');
            } finally {
              setUpdatingPhotoMemberId(null);
            }
          };

          const handleTeamSubmit = async (e: React.FormEvent) => {
            e.preventDefault();
            if (!teamName.trim() || !teamRole.trim()) return;
            setIsUploadingTeam(true);
            try {
              let finalImage = normalizeImageUrl(teamPhotoUrl);
              if (teamPhotoFile) {
                finalImage = await uploadTeamPhotoFile(teamPhotoFile);
              }
              const parsedOrder = teamOrderInput.trim() ? parseInt(teamOrderInput.trim(), 10) : undefined;
              const validOrder =
                typeof parsedOrder === 'number' && !isNaN(parsedOrder) && parsedOrder >= 1
                  ? parsedOrder
                  : undefined;

              if (editingTeamId) {
                updateTeamMember(editingTeamId, {
                  name: teamName.trim(),
                  role: teamRole.trim(),
                  department: teamDepartment.trim() || 'Dept. of AI & DS',
                  initials: computeInitials(teamName),
                  ...(validOrder !== undefined ? { order: validOrder } : {}),
                  image: finalImage || undefined,
                  linkedin: teamLinkedin.trim() || undefined,
                  github: teamGithub.trim() || undefined,
                  email: teamEmail.trim() || undefined,
                });
                setTeamOrderDrafts({});
                showToast(`Updated ${teamName.trim()} in the Team section!`);
              } else {
                addTeamMember({
                  name: teamName.trim(),
                  role: teamRole.trim(),
                  department: teamDepartment.trim() || 'Dept. of AI & DS',
                  category: 'CORE',
                  initials: computeInitials(teamName),
                  ...(validOrder !== undefined ? { order: validOrder } : {}),
                  ...(finalImage ? { image: finalImage } : {}),
                  ...(teamLinkedin.trim() ? { linkedin: teamLinkedin.trim() } : {}),
                  ...(teamGithub.trim() ? { github: teamGithub.trim() } : {}),
                  ...(teamEmail.trim() ? { email: teamEmail.trim() } : {}),
                });
                setTeamOrderDrafts({});
                showToast(`Added ${teamName.trim()} to the Team section!`);
              }
              resetTeamForm();
            } catch (err) {
              console.error('Failed to save team member:', err);
              showToast('Error saving team member. Please try again.');
            } finally {
              setIsUploadingTeam(false);
            }
          };

          return (
            <div className="space-y-8">
              {/* Add / Edit Team Member Form */}
              <form
                onSubmit={handleTeamSubmit}
                className="bg-[#0b1320] border border-cyan-500/20 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div>
                    <h3 className="text-xl font-bold text-cyan-400 flex items-center gap-2">
                      <Users className="w-5 h-5" />{' '}
                      {editingTeamId ? 'Edit Team Member & Photo' : 'Add Organizing Team Member'}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/60 mt-1">
                      Uploaded photos are stored in Cloudinary and team members are synced to MongoDB Atlas.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {editingTeamId && (
                      <button
                        type="button"
                        onClick={resetTeamForm}
                        className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono text-white/80 flex items-center gap-1.5 transition"
                      >
                        <X className="w-3.5 h-3.5" /> Cancel Edit
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('Reset team members back to defaults?')) {
                          resetTeamToDefault();
                          resetTeamForm();
                          showToast('Team reset to defaults.');
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono text-white/70 flex items-center gap-1.5 transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-white/60 mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="e.g. Hariharan S"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-cyan-400 outline-none text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-white/60 mb-1.5">Role / Designation *</label>
                    <input
                      type="text"
                      required
                      value={teamRole}
                      onChange={(e) => setTeamRole(e.target.value)}
                      placeholder="e.g. Club President & Lead Organizer"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-cyan-400 outline-none text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-white/60 mb-1.5">Department</label>
                    <input
                      type="text"
                      value={teamDepartment}
                      onChange={(e) => setTeamDepartment(e.target.value)}
                      placeholder="Dept. of AI & DS"
                      className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-cyan-400 outline-none text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-white/60 mb-1.5">Upload Photo (Cloudinary)</label>
                    <input
                      ref={teamPhotoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => setTeamPhotoFile(e.target.files?.[0] || null)}
                      className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-white/80 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-cyan-500/20 file:text-cyan-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-white/60 mb-1.5">Or Photo URL (Optional)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        value={teamPhotoUrl}
                        onChange={(e) => setTeamPhotoUrl(e.target.value)}
                        placeholder="https://res.cloudinary.com/..."
                        className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-cyan-400 outline-none text-sm text-white"
                      />
                      {teamPhotoUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setTeamPhotoUrl('');
                            setTeamPhotoFile(null);
                            if (teamPhotoInputRef.current) teamPhotoInputRef.current.value = '';
                          }}
                          className="px-3 py-2.5 rounded-xl bg-red-950/60 hover:bg-red-900 border border-red-500/30 text-red-300 text-xs whitespace-nowrap"
                          title="Clear Photo"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-white/60 mb-1.5">LinkedIn URL (Optional)</label>
                    <input
                      type="url"
                      value={teamLinkedin}
                      onChange={(e) => setTeamLinkedin(e.target.value)}
                      placeholder="https://linkedin.com/in/..."
                      className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-cyan-400 outline-none text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-white/60 mb-1.5">GitHub URL (Optional)</label>
                    <input
                      type="url"
                      value={teamGithub}
                      onChange={(e) => setTeamGithub(e.target.value)}
                      placeholder="https://github.com/..."
                      className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-cyan-400 outline-none text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-white/60 mb-1.5">
                      Card Position # (Optional — 1 to {activeMembers.length + (editingTeamId ? 0 : 1)})
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={activeMembers.length + (editingTeamId ? 0 : 1)}
                      value={teamOrderInput}
                      onChange={(e) => setTeamOrderInput(e.target.value)}
                      placeholder={`Leave blank for #${activeMembers.length + 1}`}
                      className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-cyan-400 outline-none text-sm text-white font-mono"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={isUploadingTeam}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-bold text-sm flex items-center gap-2 hover:brightness-110 transition disabled:opacity-50"
                  >
                    {editingTeamId ? <CheckCircle className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    {isUploadingTeam
                      ? 'Uploading & Saving...'
                      : editingTeamId
                      ? 'Save Changes'
                      : 'Add Team Member'}
                  </button>
                  {editingTeamId && (
                    <button
                      type="button"
                      onClick={resetTeamForm}
                      className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white/80 font-semibold text-sm transition"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              {/* Current Team Members List */}
              <div className="bg-[#0b1320] border border-cyan-500/20 rounded-2xl p-6 sm:p-8 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h4 className="text-lg font-bold text-white flex items-center gap-2">
                      Active Team Members ({activeMembers.length})
                    </h4>
                    <span className="text-xs font-mono text-cyan-300/80 block mt-0.5">
                      Assign a card number (1–{activeMembers.length}) or use ↑/↓ arrows to arrange order on the live site
                    </span>
                  </div>
                  {Object.keys(teamOrderDrafts).length > 0 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setTeamOrderDrafts({})}
                        className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono text-white/70 transition"
                      >
                        Reset Numbers
                      </button>
                      <button
                        type="button"
                        onClick={applyAllTeamNumberOrders}
                        className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-blue-500 text-black text-xs font-mono font-bold hover:brightness-110 transition shadow-lg shadow-cyan-500/20"
                      >
                        Apply Number Order
                      </button>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeMembers.map((member, idx) => {
                    const isUpdatingThisPhoto = updatingPhotoMemberId === member.id;
                    const isEditingThis = editingTeamId === member.id;
                    const draftVal = teamOrderDrafts[member.id] ?? String(idx + 1);
                    return (
                      <div
                        key={member.id}
                        className={`flex flex-col justify-between gap-3 p-4 rounded-xl bg-black/40 border transition ${
                          isEditingThis ? 'border-cyan-400/70 bg-cyan-950/20' : 'border-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs font-mono font-bold flex-shrink-0">
                              #{idx + 1}
                            </span>
                            <label
                              className="relative w-12 h-12 rounded-full bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center overflow-hidden flex-shrink-0 cursor-pointer group"
                              title={`Change photo for ${member.name}`}
                            >
                              {member.image ? (
                                <img
                                  src={normalizeImageUrl(member.image)}
                                  alt={member.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-sm font-bold text-cyan-300 font-mono">{member.initials}</span>
                              )}
                              <span className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                <Camera className="w-4 h-4 text-cyan-300" />
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={isUpdatingThisPhoto}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    handleQuickTeamPhotoChange(member, file);
                                  }
                                  e.currentTarget.value = '';
                                }}
                                className="sr-only"
                              />
                            </label>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-white truncate">{member.name}</div>
                              <div className="text-xs text-cyan-300/80 truncate">{member.role}</div>
                              {isUpdatingThisPhoto && (
                                <div className="text-[10px] font-mono text-cyan-300 uppercase">
                                  Uploading photo...
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Order & Action Controls */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/10">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono text-white/50 uppercase">Order</span>
                            <input
                              type="number"
                              min={1}
                              max={activeMembers.length}
                              value={draftVal}
                              onChange={(e) =>
                                setTeamOrderDrafts((prev) => ({
                                  ...prev,
                                  [member.id]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  moveTeamMemberToPosition(member, draftVal);
                                }
                              }}
                              aria-label={`Order number for ${member.name}`}
                              className="w-14 px-2 py-1 rounded-md bg-black/70 border border-cyan-500/30 focus:border-cyan-400 outline-none text-xs font-mono text-white text-center"
                            />
                            <button
                              type="button"
                              onClick={() => moveTeamMemberToPosition(member, draftVal)}
                              className="px-2 py-1 rounded-md bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-500/30 text-[10px] font-mono font-bold text-cyan-300 transition"
                              title="Place card at this number"
                            >
                              Set
                            </button>
                            <button
                              type="button"
                              onClick={() => moveTeamMemberStep(idx, 'up')}
                              disabled={idx === 0}
                              className="p-1 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30 text-white transition"
                              title="Move Earlier"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveTeamMemberStep(idx, 'down')}
                              disabled={idx === activeMembers.length - 1}
                              className="p-1 rounded bg-white/5 hover:bg-white/15 disabled:opacity-30 text-white transition"
                              title="Move Later"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <label
                              className={`p-1.5 rounded-lg bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-500/30 text-cyan-300 transition cursor-pointer ${
                                isUpdatingThisPhoto ? 'opacity-50 pointer-events-none' : ''
                              }`}
                              title="Upload / Change Photo"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <input
                                type="file"
                                accept="image/*"
                                disabled={isUpdatingThisPhoto}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    handleQuickTeamPhotoChange(member, file);
                                  }
                                  e.currentTarget.value = '';
                                }}
                                className="sr-only"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => startEditingTeamMember(member, idx)}
                              className="p-1.5 rounded-lg bg-sky-950/60 hover:bg-sky-900 border border-sky-500/30 text-sky-300 transition"
                              title="Edit Member Details & Photo"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Remove ${member.name} from the Team section?`)) {
                                  removeTeamMember(member.id);
                                  setTeamOrderDrafts({});
                                  if (editingTeamId === member.id) resetTeamForm();
                                  showToast(`Removed ${member.name} from Team.`);
                                }
                              }}
                              className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900 border border-red-500/30 text-red-400 transition"
                              title="Remove Team Member"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
