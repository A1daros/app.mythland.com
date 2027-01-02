import clsx from 'clsx'
import { InstagramIcon, MailIcon, TikTokIcon } from '@/shared/ui/icons'
import styles from './SocialLinks.module.scss'

// Placeholder social links until real accounts exist.
const socialLinks = [
  { href: 'https://instagram.com/', label: 'Instagram', Icon: InstagramIcon },
  { href: 'https://tiktok.com/', label: 'TikTok', Icon: TikTokIcon },
  { href: 'mailto:hello@example.com', label: 'Написати на пошту', Icon: MailIcon },
] as const

export const SocialLinks = ({ className }: { className?: string }) => (
  <ul className={clsx(styles.list, className)} aria-label="Ми в соцмережах">
    {socialLinks.map(({ href, label, Icon }) => (
      <li key={label}>
        <a href={href} className={styles.link} aria-label={label}>
          <Icon />
        </a>
      </li>
    ))}
  </ul>
)
