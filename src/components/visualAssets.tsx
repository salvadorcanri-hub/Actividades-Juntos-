import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { useAppearance } from '../contexts/AppearanceContext';
import { AvatarColorChoice } from '../utils/themeLogic';

export const COVER_IMAGES = {
  ept: '/images/cover-ept.jpg',
  debate: '/images/cover-debate.jpg',
  science: '/images/cover-science.jpg',
  art: '/images/cover-art.jpg',
  robotics: '/images/cover-robotics.jpg',
  library: '/images/cover-library.jpg',
} as const;

export const COVER_PRESETS = [
  {
    id: 'ept',
    label: 'Estudio Creativo y Prototipos',
    url: COVER_IMAGES.ept,
  },
  {
    id: 'debate',
    label: 'Auditorio y Debate Académico',
    url: COVER_IMAGES.debate,
  },
  {
    id: 'science',
    label: 'Laboratorio y Trabajo en Equipo',
    url: COVER_IMAGES.science,
  },
  {
    id: 'art',
    label: 'Taller de Arte y Diseño',
    url: COVER_IMAGES.art,
  },
  {
    id: 'robotics',
    label: 'Robótica y Electrónica',
    url: COVER_IMAGES.robotics,
  },
  {
    id: 'library',
    label: 'Biblioteca e Historia',
    url: COVER_IMAGES.library,
  },
] as const;

export const STUDENT_AVATARS = {
  female: '/images/avatar-female.jpg',
  male: '/images/avatar-male.jpg',
} as const;

const LEGACY_ASSET_MAP: Record<string, string> = {
  '/src/assets/images/cover_ept_project_1794761780666.jpg': COVER_IMAGES.ept,
  '/src/assets/images/cover_debate_project_1794761783124.jpg': COVER_IMAGES.debate,
  '/src/assets/images/cover_science_default_1794761783988.jpg': COVER_IMAGES.science,
  '/src/assets/images/avatar_student_female_1794761784153.jpg': STUDENT_AVATARS.female,
  '/src/assets/images/avatar_student_male_1794761785291.jpg': STUDENT_AVATARS.male,
};

export function normalizeAssetUrl(rawUrl?: string): string {
  if (!rawUrl) return '';
  return LEGACY_ASSET_MAP[rawUrl] || rawUrl;
}

const FEMALE_NAMES = [
  'valeria',
  'lucía',
  'lucia',
  'camila',
  'andrea',
  'ana',
  'elena',
  'sofía',
  'sofia',
  'maría',
  'maria',
  'paula',
  'carla',
];

export function getMemberAvatarUrl(memberName: string): string {
  const lower = memberName.trim().toLowerCase();
  const isFemale = FEMALE_NAMES.some((n) => lower.includes(n));
  return isFemale ? STUDENT_AVATARS.female : STUDENT_AVATARS.male;
}

export function getGroupCoverUrl(
  groupId: string,
  groupName: string,
  customCover?: string
): string {
  if (customCover) return normalizeAssetUrl(customCover);
  const lower = groupName.toLowerCase();
  if (groupId.includes('ept') || lower.includes('ept')) {
    return COVER_IMAGES.ept;
  }
  if (
    groupId.includes('com') ||
    lower.includes('debate') ||
    lower.includes('comunicación')
  ) {
    return COVER_IMAGES.debate;
  }
  if (lower.includes('arte') || lower.includes('diseño') || lower.includes('dibujo')) {
    return COVER_IMAGES.art;
  }
  if (lower.includes('robót') || lower.includes('robot') || lower.includes('código') || lower.includes('progra')) {
    return COVER_IMAGES.robotics;
  }
  if (lower.includes('histor') || lower.includes('literat') || lower.includes('filosof')) {
    return COVER_IMAGES.library;
  }
  return COVER_IMAGES.science;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'AL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
}

const AVATAR_COLOR_MAP: Record<Exclude<AvatarColorChoice, 'auto'>, string> = {
  sky: 'border-sky-500/50 bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200',
  emerald:
    'border-emerald-500/50 bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
  indigo:
    'border-indigo-500/50 bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200',
  amber:
    'border-amber-500/50 bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
  rose: 'border-rose-500/50 bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200',
  teal: 'border-teal-500/50 bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-200',
};

const AUTO_AVATAR_COLORS = [
  AVATAR_COLOR_MAP.sky,
  AVATAR_COLOR_MAP.emerald,
  AVATAR_COLOR_MAP.amber,
  AVATAR_COLOR_MAP.indigo,
  AVATAR_COLOR_MAP.rose,
  AVATAR_COLOR_MAP.teal,
];

interface StudentAvatarProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  isSelf?: boolean;
}

export const StudentAvatar: React.FC<StudentAvatarProps> = ({
  name,
  size = 'sm',
  className = '',
  isSelf = false,
}) => {
  const { prefs } = useAppearance();
  const [imgFailed, setImgFailed] = useState(false);
  const avatarUrl = getMemberAvatarUrl(name);
  const initials = getInitials(name);

  const colorIdx =
    name
      .split('')
      .reduce((acc, char) => acc + char.charCodeAt(0), 0) %
    AUTO_AVATAR_COLORS.length;

  const colorClass =
    isSelf && prefs.avatarColor !== 'auto'
      ? AVATAR_COLOR_MAP[prefs.avatarColor]
      : AUTO_AVATAR_COLORS[colorIdx];

  const sizeClasses = {
    xs: 'w-5 h-5 text-[9px]',
    sm: 'w-6 h-6 text-[10px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-11 h-11 text-sm',
  }[size];

  const showInitials = imgFailed || prefs.avatarStyle === 'initials';

  if (showInitials) {
    return (
      <div
        title={name}
        className={`${sizeClasses} rounded-full border font-display font-bold flex items-center justify-center shrink-0 select-none ${colorClass} ${className}`}
      >
        {initials}
      </div>
    );
  }

  return (
    <div
      title={name}
      className={`${sizeClasses} relative rounded-full border overflow-hidden shrink-0 select-none ${colorClass} ${className}`}
    >
      <img
        src={avatarUrl}
        alt={`Avatar de ${name}`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
};

interface GroupCoverBannerProps {
  src: string;
  alt: string;
  className?: string;
}

export const GroupCoverBanner: React.FC<GroupCoverBannerProps> = ({
  src,
  alt,
  className = '',
}) => {
  const normalizedSrc = normalizeAssetUrl(src);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [normalizedSrc]);

  if (imgFailed) {
    return (
      <div
        className={`bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 dark:from-sky-950 dark:via-[#111827] dark:to-indigo-950 flex items-center justify-center ${className}`}
      >
        <Sparkles className="w-6 h-6 text-[var(--accent-text)] opacity-40" />
      </div>
    );
  }

  return (
    <img
      src={normalizedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};
