import { Play, Power } from 'lucide-react';
import Button from './Button';

const HERO_CONFIG = {
  on: {
    iconColor:  'var(--color-success)',
    glowBg:     'color-mix(in srgb, var(--color-success) 14%, transparent)',
    glowShadow: '0 0 32px color-mix(in srgb, var(--color-success) 22%, transparent)',
  },
  off: {
    iconColor:  'var(--color-danger-500)',
    glowBg:     'color-mix(in srgb, var(--color-danger-500) 14%, transparent)',
    glowShadow: '0 0 32px color-mix(in srgb, var(--color-danger-500) 18%, transparent)',
  },
  idle: {
    iconColor:  'var(--color-text-light)',
    glowBg:     'color-mix(in srgb, var(--color-text-light) 10%, transparent)',
    glowShadow: 'none',
  },
};

const SIZE = {
  md: {
    wrapper: 'gap-3 touchPanel:gap-4',
    heroPad: 'py-1 touchPanel:py-2',
    glowPad: 'p-4 touchPanel:p-5',
    icon:    'w-9 h-9 touchPanel:w-12 touchPanel:h-12',
    btn:     'py-3 touchPanel:py-4 text-sm touchPanel:text-base',
    btnIcon: 'w-4 h-4 touchPanel:w-5 touchPanel:h-5',
  },
  lg: {
    wrapper: 'gap-5 touchPanel:gap-7',
    heroPad: 'py-3 touchPanel:py-5',
    glowPad: 'p-8 touchPanel:p-12',
    icon:    'w-20 h-20 touchPanel:w-28 touchPanel:h-28',
    btn:     'py-4 touchPanel:py-5 text-base touchPanel:text-lg',
    btnIcon: 'w-5 h-5 touchPanel:w-6 touchPanel:h-6',
  },
};

const DisplayHeroControl = ({
  powerState,
  onPowerOn,
  onPowerOff,
  IconOn,
  IconOff,
  labelOn  = 'Display On',
  labelOff = 'Display Off',
  size     = 'md',
}) => {
  const cfg      = HERO_CONFIG[powerState ?? 'idle'];
  const s        = SIZE[size] ?? SIZE.md;
  const HeroIcon = powerState === 'off' ? IconOff : IconOn;

  return (
    <div className={`flex flex-col items-center w-full ${s.wrapper}`}>

      {/* State-driven hero icon with breathing glow */}
      <div className={`flex justify-center ${s.heroPad}`}>
        <div
          key={powerState}
          className={`${s.glowPad} rounded-full transition-all duration-500 content-hero-breath`}
          style={{ backgroundColor: cfg.glowBg, boxShadow: cfg.glowShadow }}
        >
          <HeroIcon
            className={`${s.icon} transition-all duration-500`}
            style={{ color: cfg.iconColor }}
          />
        </div>
      </div>

      {/* ON button */}
      <Button
        variant={powerState === 'on' ? 'success' : 'secondary'}
        size="md"
        onClick={onPowerOn}
        className={`w-full flex items-center justify-center gap-2 font-semibold ${s.btn}`}
      >
        <Play className={s.btnIcon} />
        <span>On</span>
      </Button>

      {/* OFF button */}
      <Button
        variant={powerState === 'off' ? 'danger' : 'secondary'}
        size="md"
        onClick={onPowerOff}
        className={`w-full flex items-center justify-center gap-2 font-semibold ${s.btn}`}
      >
        <Power className={s.btnIcon} />
        <span>Off</span>
      </Button>

      {/* Status indicator */}
      <div className="w-full">
        <div
          className="text-xs touchPanel:text-sm text-center mb-1.5"
          style={{ color: 'var(--color-text-light)' }}
        >
          {powerState === 'on' ? labelOn : powerState === 'off' ? labelOff : 'No Status'}
        </div>
        <div className="flex justify-center w-full">
          <div
            className="w-1/2 rounded-full h-1.5 touchPanel:h-2"
            style={{ backgroundColor: 'var(--color-border)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: powerState ? '100%' : '0%',
                backgroundColor: powerState === 'on'
                  ? 'var(--color-success)'
                  : powerState === 'off'
                    ? 'var(--color-danger-500)'
                    : 'var(--color-text-light)',
              }}
            />
          </div>
        </div>
      </div>

    </div>
  );
};

export default DisplayHeroControl;
