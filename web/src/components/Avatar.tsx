import { mediaUrl } from '../api/client'

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg'

const sizeClasses: Record<AvatarSize, string> = {
  xs: 'w-6 text-[10px]',
  sm: 'w-8 text-xs',
  md: 'w-10 text-sm',
  lg: 'w-20 text-2xl',
}

interface AvatarProps {
  username: string
  avatarUrl: string | null | undefined
  size?: AvatarSize
}

export function Avatar({ username, avatarUrl, size = 'sm' }: AvatarProps) {
  const src = mediaUrl(avatarUrl)
  const initial = (username.trim().slice(0, 1) || '?').toUpperCase()
  const dim = sizeClasses[size]

  if (src) {
    return (
      <div className="avatar shrink-0">
        <div className={`${dim} rounded-full`}>
          <img src={src} alt={username} />
        </div>
      </div>
    )
  }

  return (
    <div className="avatar avatar-placeholder shrink-0">
      <div className={`bg-neutral text-neutral-content ${dim} rounded-full font-semibold`}>
        <span>{initial}</span>
      </div>
    </div>
  )
}
