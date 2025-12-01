import { useEffect } from 'react';
import { AvatarDisplay } from './AvatarDisplay';
import type { AvatarConfig } from '../../types/avatar';

interface SaveSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AvatarConfig;
}

export function SaveSuccessModal({ isOpen, onClose, config }: SaveSuccessModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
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
          <AvatarDisplay config={config} size={160} />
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
