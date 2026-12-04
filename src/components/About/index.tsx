import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import styles from './About.module.css'

declare const __APP_VERSION__: string

interface AboutProps extends React.HTMLAttributes<HTMLDialogElement> {
  isOpen?: boolean
  onClose?: () => void
}

export default function About({
  className,
  isOpen = false,
  onClose,
  ...props
}: AboutProps) {

  const { t } = useTranslation('common')
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (isOpen) {
      dialogRef.current?.showModal()
    } else {
      dialogRef.current?.close()
    }
  }, [isOpen])

  const handleDialogClick = useCallback((event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      onClose?.()
    }
  }, [onClose])

  const aboutClassName = useMemo(() => {
    return [
      styles['about-dialog'],
      className
    ].join(' ')
  }, [className])

  return (
    <dialog
      ref={dialogRef}
      className={aboutClassName}
      onClick={handleDialogClick}
      {...props}
    >
      <div className={styles['dialog-content']}>
        <div className={styles['about-content']}>
          <h1>{t('title')}<sup> {__APP_VERSION__}</sup></h1>
          <p>
            <Trans t={t} i18nKey="about credits" components={{ 1: <a href="https://github.com/francescomazzella/unit-converter-pwa" /> }} /><br />
            <Trans t={t} i18nKey="about rates" components={{ 1: <a href="https://open.er-api.com" /> }} />
          </p>
          <p>
            <a href={`${import.meta.env.BASE_URL}LICENSE`} target="_blank" rel="noopener">LICENSE (MIT)</a> · <a href={`${import.meta.env.BASE_URL}NOTICE.txt`} target="_blank" rel="noopener">NOTICE</a>
          </p>
        </div>
        <details className={styles['privacy-policy-details']}>
          <summary>{t('privacy')}</summary>
          <p>{t('privacy 1')}</p>
          <p>{t('privacy 2')}</p>
          <ul>
            <li>{t('privacy 3')}</li>
            <li>{t('privacy 4')}</li>
            <li>{t('privacy 5')}</li>
          </ul>
          <p>{t('privacy 6')}</p>
          <p>{t('privacy 7')}</p>
        </details>
        <button className={styles['close-button']} onClick={onClose}>{t('close')}</button>
      </div>
    </dialog>
  )
}
