import type { ReactNode } from 'react'
import styles from './Notice.module.scss'

type NoticeProps = {
  text: string
  /** An optional action, such as a text button. */
  children?: ReactNode
}

export const Notice = ({ text, children }: NoticeProps) => (
  <div className={styles.notice}>
    <p className={styles.text}>{text}</p>
    {children}
  </div>
)
