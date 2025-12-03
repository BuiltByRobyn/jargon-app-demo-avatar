import { useEffect, useState, useRef } from 'react';
import { AvatarDisplay } from './AvatarDisplay';
import type { AvatarConfig } from '../../types/avatar';

interface SaveSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AvatarConfig;
}

export function SaveSuccessModal({ isOpen, onClose, config }: SaveSuccessModalProps) {
  const [avatarStatus, setAvatarStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const timeoutRef = useRef<NodeJS.Timeout>();
  const checkIntervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';

      // Reset status when modal opens
      setAvatarStatus('loading');

      // Check if avatar has rendered (look for avatar-layer elements)
      let checksPerformed = 0;
      checkIntervalRef.current = setInterval(() => {
        const modalPreview = document.querySelector('.save-success-modal__preview');
        const avatarLayers = modalPreview?.querySelectorAll('.avatar-layer');

        checksPerformed++;

        // If avatar layers exist and have content, mark as success
        if (avatarLayers && avatarLayers.length > 0) {
          setAvatarStatus('success');
          if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
        }

        // Stop checking after 10 attempts (2 seconds)
        if (checksPerformed >= 10) {
          if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
        }
      }, 200);

      // Timeout fallback: if avatar hasn't loaded after 2 seconds, show fallback
      timeoutRef.current = setTimeout(() => {
        if (avatarStatus === 'loading') {
          setAvatarStatus('error');
        }
      }, 2000);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="save-success-modal" onClick={handleBackdropClick}>
      <div className="save-success-modal__card">
        <button
          type="button"
          className="save-success-modal__close"
          onClick={onClose}
          aria-label="Close modal"
        >
          ×
        </button>

        <h2 className="save-success-modal__title">Your Rocky</h2>

        <div className="save-success-modal__preview">
          {avatarStatus === 'error' ? (
            <img
              src="/saveScreenRocky.svg"
              alt="Rocky Avatar"
              style={{ width: '160px', height: 'auto' }}
            />
          ) : (
            <div style={{
              opacity: avatarStatus === 'success' ? 1 : 0,
              transition: 'opacity 0.2s ease-in'
            }}>
              <AvatarDisplay config={config} size={160} />
            </div>
          )}
        </div>

        <div className="save-success-modal__message">
          <p>
            Remember to tag{' '}
            <a
              href="https://www.instagram.com/jargon.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="save-success-modal__link"
            >
              @jargon.app
            </a>
            {' '}on your Instagram story to be featured!
          </p>
          <p className="save-success-modal__message--emphasis">
            And especially don't forget...
          </p>
          <p className="save-success-modal__message--bold">VOTE TEAM JARGON</p>
        </div>

        {/* <button
          type="button"
          className="save-success-modal__button"
          onClick={onClose}
        >
          Done
        </button> */}
      </div>
    </div>
  );
}
