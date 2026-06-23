import { useState, useEffect, useCallback } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import DPad from '../ui/DPadV2';
import { Volume2, VolumeX, Power, Plus, Minus, Tv } from 'lucide-react';

const TataSkyRemoteModal = ({ isOpen, onClose, onTataSkyAction, onChannelPreset }) => {
  const [isTouchPanel, setIsTouchPanel] = useState(() =>
    window.matchMedia('(min-width: 1920px) and (min-height: 1200px)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1920px) and (min-height: 1200px)');
    const handler = (e) => setIsTouchPanel(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const sendAction = useCallback((action) => {
    onTataSkyAction?.(action);
  }, [onTataSkyAction]);

  const sendChannelPresetCb = useCallback((ch) => {
    onChannelPreset?.(ch);
  }, [onChannelPreset]);

  const handleDpadDirection = useCallback((dir) => sendAction(`dpad_${dir}`), [sendAction]);
  const handleDpadCenter    = useCallback(() => sendAction('dpad_ok'), [sendAction]);

  const btnSz = isTouchPanel ? 'lg' : 'md';

  // ── Nav button config (3×3 grid) ─────────────────────────────────────────
  const NAV_KEYS = [
    { label: 'Home',  action: 'home'      },
    { label: 'Back',  action: 'back'      },
    { label: 'Guide', action: 'guide'     },
    { label: 'TV',    action: 'tv'        },
    { label: 'FAV',   action: 'favorites' },
    { label: 'ORG',   action: 'organiser' },
    { label: 'HELP',  action: 'help'      },
    { label: 'INFO',  action: 'info'      },
    { label: 'ACT',   action: 'active'    },
  ];

  // ── Color buttons ─────────────────────────────────────────────────────────
  const COLOR_BTNS = [
    { action: 'color_red',    bg: '#ef4444', border: '#ef4444' },
    { action: 'color_green',  bg: '#22c55e', border: '#22c55e' },
    { action: 'color_yellow', bg: '#eab308', border: '#eab308' },
    { action: 'color_blue',   bg: '#3b82f6', border: '#3b82f6' },
  ];

  const sectionBg = { backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="TataSky Remote"
      maxWidth="max-w-4xl touchPanel:max-w-5xl"
      showCloseButton={true}
    >
      <div
        className="flex gap-4 touchPanel:gap-6 p-4 touchPanel:p-6 overflow-auto"
        style={{ minHeight: isTouchPanel ? 580 : 480 }}
      >

        {/* ── LEFT: Power + Keypad + Presets ───────────────────────────────── */}
        <div className="flex-[2] flex flex-col gap-3 touchPanel:gap-4">

          {/* Power */}
          <Button
            variant="danger"
            size={btnSz}
            onClick={() => sendAction('power')}
            className="w-full flex items-center justify-center gap-2 touchPanel:py-4 touchPanel:text-lg"
          >
            <Power className="w-4 h-4 touchPanel:w-5 touchPanel:h-5" />
            <span>Power</span>
          </Button>

          {/* Numeric keypad 1–9 */}
          <div
            className="rounded-xl border p-3 touchPanel:p-4 flex flex-col gap-2"
            style={sectionBg}
          >
            <p
              className="text-[10px] touchPanel:text-xs font-semibold uppercase tracking-wider text-center mb-1"
              style={{ color: 'var(--color-text-light)' }}
            >
              Channel
            </p>
            <div className="grid grid-cols-3 gap-1.5 touchPanel:gap-2">
              {[1,2,3,4,5,6,7,8,9].map(n => (
                <Button
                  key={n}
                  variant="outline"
                  size={btnSz}
                  onClick={() => sendAction(String(n))}
                  className="text-sm touchPanel:text-base font-semibold px-0 py-2 touchPanel:py-3"
                >
                  {n}
                </Button>
              ))}
              <Button
                variant="secondary"
                size={btnSz}
                onClick={() => sendAction('ch_down')}
                className="text-xs touchPanel:text-sm font-semibold px-0 py-2 touchPanel:py-3"
              >
                CH−
              </Button>
              <Button
                variant="outline"
                size={btnSz}
                onClick={() => sendAction('0')}
                className="text-sm touchPanel:text-base font-semibold px-0 py-2 touchPanel:py-3"
              >
                0
              </Button>
              <Button
                variant="secondary"
                size={btnSz}
                onClick={() => sendAction('ch_up')}
                className="text-xs touchPanel:text-sm font-semibold px-0 py-2 touchPanel:py-3"
              >
                CH+
              </Button>
            </div>
          </div>

          {/* Channel presets Ch 1–6 */}
          <div
            className="rounded-xl border p-3 touchPanel:p-4 flex flex-col gap-2"
            style={sectionBg}
          >
            <p
              className="text-[10px] touchPanel:text-xs font-semibold uppercase tracking-wider text-center mb-1"
              style={{ color: 'var(--color-text-light)' }}
            >
              Presets
            </p>
            <div className="grid grid-cols-3 gap-1.5 touchPanel:gap-2">
              {[1,2,3,4,5,6].map(ch => (
                <Button
                  key={ch}
                  variant="secondary"
                  size={btnSz}
                  onClick={() => sendChannelPresetCb(ch)}
                  className="font-semibold text-xs touchPanel:text-sm py-2 touchPanel:py-3"
                >
                  Ch {ch}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* ── CENTER: DPad + Nav keys + Color buttons ───────────────────────── */}
        <div className="flex-[3] flex flex-col items-center gap-3 touchPanel:gap-4">

          {/* DPad */}
          <div className="flex items-center justify-center">
            <DPad
              onDirectionPress={handleDpadDirection}
              onCenterPress={handleDpadCenter}
              isTouchPanel={isTouchPanel}
            />
          </div>

          {/* Nav keys 3×3 */}
          <div
            className="w-full rounded-xl border p-3 touchPanel:p-4"
            style={sectionBg}
          >
            <div className="grid grid-cols-3 gap-1.5 touchPanel:gap-2">
              {NAV_KEYS.map(({ label, action }) => (
                <Button
                  key={action}
                  variant="secondary"
                  size={btnSz}
                  onClick={() => sendAction(action)}
                  className="font-semibold text-xs touchPanel:text-sm py-2 touchPanel:py-3"
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          {/* Color buttons */}
          <div className="w-full grid grid-cols-4 gap-2 touchPanel:gap-3">
            {COLOR_BTNS.map(({ action, bg, border }) => (
              <button
                key={action}
                onClick={() => sendAction(action)}
                className="rounded-lg py-2.5 touchPanel:py-3.5 font-bold text-white text-base touchPanel:text-lg transition-all duration-150 active:scale-95 select-none touch-manipulation"
                style={{ backgroundColor: bg, border: `2px solid ${border}` }}
                type="button"
                aria-label={action}
              >
                ■
              </button>
            ))}
          </div>
        </div>

        {/* ── RIGHT: Volume + Mute ─────────────────────────────────────────── */}
        <div className="flex-[1] flex flex-col">
          <div
            className="flex-1 rounded-xl border p-3 touchPanel:p-4 flex flex-col items-center gap-3 touchPanel:gap-4"
            style={sectionBg}
          >
            <p
              className="text-[10px] touchPanel:text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--color-text-light)' }}
            >
              Volume
            </p>

            {/* Vol Up */}
            <Button
              variant="outline"
              size={btnSz}
              onClick={() => sendAction('vol_up')}
              className="w-full flex items-center justify-center gap-1.5 touchPanel:py-4 rounded-xl"
              aria-label="Volume up"
            >
              <Plus className="w-4 h-4 touchPanel:w-5 touchPanel:h-5" strokeWidth={2.5} />
              <span className="text-xs touchPanel:text-sm font-semibold">Vol+</span>
            </Button>

            {/* Vol Down */}
            <Button
              variant="outline"
              size={btnSz}
              onClick={() => sendAction('vol_down')}
              className="w-full flex items-center justify-center gap-1.5 touchPanel:py-4 rounded-xl"
              aria-label="Volume down"
            >
              <Minus className="w-4 h-4 touchPanel:w-5 touchPanel:h-5" strokeWidth={2.5} />
              <span className="text-xs touchPanel:text-sm font-semibold">Vol−</span>
            </Button>

            <div className="w-full border-t" style={{ borderColor: 'var(--color-border)' }} />

            {/* Mute */}
            <Button
              variant="secondary"
              size={btnSz}
              onClick={() => sendAction('mute')}
              className="w-full flex items-center justify-center gap-1.5 touchPanel:py-4 rounded-xl"
              aria-label="Mute"
            >
              <VolumeX className="w-4 h-4 touchPanel:w-5 touchPanel:h-5" />
              <span className="text-xs touchPanel:text-sm font-semibold">Mute</span>
            </Button>

            <div className="w-full border-t" style={{ borderColor: 'var(--color-border)' }} />

            {/* TV */}
            <Button
              variant="ghost"
              size={btnSz}
              onClick={() => sendAction('tv')}
              className="w-full flex items-center justify-center gap-1.5 touchPanel:py-3 rounded-xl"
              aria-label="TV"
            >
              <Tv className="w-4 h-4 touchPanel:w-5 touchPanel:h-5" />
              <span className="text-xs touchPanel:text-sm font-semibold">TV</span>
            </Button>
          </div>
        </div>

      </div>
    </Modal>
  );
};

export default TataSkyRemoteModal;
