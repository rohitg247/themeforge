import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import Button from './Button';

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'max-w-lg',
  showCloseButton = true,
  fullHeight = false,
  height,
  autoWidth = false,
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
    >
      <div className="absolute inset-0 bg-black bg-opacity-50 transition-opacity duration-200" onClick={onClose} />

      <div
        className={`
          relative bg-white rounded-xl shadow-2xl
          ${autoWidth ? 'w-auto' : `w-full ${maxWidth}`}
          flex flex-col
          animate-slide-up
        `}
        style={height ? { height } : fullHeight ? { height: '90vh' } : undefined}
      >
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 flex-shrink-0">
            {title && (
              <div id="modal-title" className="text-lg sm:text-xl font-bold text-heading pr-4 flex items-center gap-2">
                {title}
              </div>
            )}

            {showCloseButton && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full flex-shrink-0"
                aria-label="Close modal"
              >
                <X size={20} />
              </Button>
            )}
          </div>
        )}

        <div className="p-4 sm:p-6 overflow-auto flex-1">{children}</div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
