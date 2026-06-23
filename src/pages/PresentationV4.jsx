// src/pages/PresentationV4.jsx — BeFree, 20 Pax Boardroom
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  DndContext,
  useDroppable,
  useDraggable,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragOverlay,
  pointerWithin,
} from '@dnd-kit/core';
import { restrictToWindowEdges, snapCenterToCursor } from '@dnd-kit/modifiers';
import {
  Presentation,
  MonitorPlay,
  Monitor,
  Laptop,
  Cable,
  Cast,
  ArrowRight,
  X,
  Camera,
  ZoomIn,
  ZoomOut,
  Video,
  Grid2X2,
} from 'lucide-react';
import { useDigitalJoin, useAnalogJoin, useSerialJoin } from '../hooks/useJoin';
import { DIGITAL_JOINS, ANALOG_JOINS, SERIAL_JOINS } from '../crestron/joins';
import { safeSessionStorage } from '../utils/safeStorage';
import Button from '../components/ui/Button';
import Toggle from '../components/ui/Toggle';
import DPad from '../components/ui/DPadV3';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';

const sendPulse = (setFn) => {
  setFn(true);
  setTimeout(() => setFn(false), 100);
};

const useMaintainedJoin = (joinNumber) => {
  const [, , setJoin] = useDigitalJoin(joinNumber);
  return {
    press: () => setJoin(true),
    release: () => setJoin(false),
  };
};

const SOURCE_ITEMS = [
  {
    key: 'presentation-usbc1',
    label: 'USB-C 1',
    group: 'Presentation',
    routeId: 1,
    Icon: Laptop,
    selectJoin: DIGITAL_JOINS.BYOD_USBC_START,
  },
  {
    key: 'presentation-usbc2',
    label: 'USB-C 2',
    group: 'Presentation',
    routeId: 2,
    Icon: Laptop,
    selectJoin: DIGITAL_JOINS.BYOD_USBC_START,
  },
  {
    key: 'presentation-hdmi-usba',
    label: 'HDMI + USB-A',
    group: 'Presentation',
    routeId: 3,
    Icon: Cable,
    selectJoin: DIGITAL_JOINS.BYOD_HDMI_START,
  },
  {
    key: 'presentation-airmedia',
    label: 'AirMedia',
    group: 'Presentation',
    routeId: 4,
    Icon: Cast,
    selectJoin: DIGITAL_JOINS.BYOD_AIRMEDIA_START,
  },
  {
    key: 'byod-usbc1',
    label: 'USB-C 1',
    group: 'BYOD',
    routeId: 5,
    Icon: Laptop,
    selectJoin: DIGITAL_JOINS.BYOD_USBC_START,
  },
  {
    key: 'byod-usbc2',
    label: 'USB-C 2',
    group: 'BYOD',
    routeId: 6,
    Icon: Laptop,
    selectJoin: DIGITAL_JOINS.BYOD_USBC_START,
  },
  {
    key: 'byod-hdmi-usba',
    label: 'HDMI + USB-A',
    group: 'BYOD',
    routeId: 7,
    Icon: Cable,
    selectJoin: DIGITAL_JOINS.BYOD_HDMI_START,
  },
  {
    key: 'byod-airmedia',
    label: 'AirMedia',
    group: 'BYOD',
    routeId: 8,
    Icon: Cast,
    selectJoin: DIGITAL_JOINS.BYOD_AIRMEDIA_START,
  },
];

const PRESENTATION_INPUTS = SOURCE_ITEMS.filter((item) => item.group === 'Presentation');
const BYOD_INPUTS = SOURCE_ITEMS.filter((item) => item.group === 'BYOD');

const DISPLAY_OUTPUTS = [
  { name: 'Display 1', id: 1 },
  { name: 'Display 2', id: 2 },
];

const PresetButton = ({ onPress, label }) => {
  const [pressed, setPressed] = useState(false);

  const handlePress = () => {
    setPressed(true);
    onPress();
    setTimeout(() => setPressed(false), 500);
  };

  return (
    <Button
      variant={pressed ? 'primary' : 'secondary'}
      size="md"
      onClick={handlePress}
      className="py-2 touchPanel:py-3 text-sm touchPanel:text-base font-semibold w-full"
    >
      {label}
    </Button>
  );
};

const ZoomButton = ({ onPress, onRelease, icon: Icon, label }) => {
  const [held, setHeld] = useState(false);

  const handleDown = () => {
    setHeld(true);
    onPress();
  };

  const handleUp = () => {
    setHeld(false);
    onRelease();
  };

  return (
    <button
      type="button"
      onPointerDown={handleDown}
      onPointerUp={handleUp}
      onPointerLeave={handleUp}
      className={`
        flex items-center justify-center gap-2
        w-full px-5 py-3 touchPanel:px-7 touchPanel:py-4
        border-2 rounded-xl font-semibold text-sm touchPanel:text-base
        select-none transition-all duration-100 active:scale-95
        ${held
          ? 'bg-primary border-primary text-white shadow-md'
          : 'bg-white border-primary-200 text-primary'
        }
      `}
    >
      <Icon className="w-5 h-5 touchPanel:w-6 touchPanel:h-6" style={{ strokeWidth: 2 }} />
      <span>{label}</span>
    </button>
  );
};

function DraggableSourceItem({ id, source, isPinned, isDragging, onPinClick }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging: isActiveDrag,
  } = useDraggable({ id });

  const Icon = source.Icon;

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => !isActiveDrag && onPinClick(id)}
      className="relative flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 ipad:py-3 select-none transition-all duration-200"
      style={{
        background: isPinned
          ? 'linear-gradient(135deg, var(--color-primary-700), var(--color-primary-500))'
          : 'var(--color-bg)',
        borderColor: isPinned ? 'var(--color-primary)' : 'var(--color-border)',
        color: isPinned ? '#ffffff' : 'var(--color-heading)',
        opacity: isDragging ? 0.3 : 1,
        boxShadow: isPinned
          ? '0 8px 22px color-mix(in srgb, var(--color-primary) 28%, transparent)'
          : '0 4px 12px color-mix(in srgb, var(--color-shadow) 8%, transparent)',
        cursor: isActiveDrag ? 'grabbing' : 'grab',
        touchAction: 'none',
      }}
    >
      <div
        className="rounded-lg p-2 flex-shrink-0"
        style={{
          backgroundColor: isPinned
            ? 'rgba(255,255,255,0.14)'
            : 'color-mix(in srgb, var(--color-primary) 8%, var(--color-bg))',
          border: `1px solid ${isPinned ? 'rgba(255,255,255,0.18)' : 'color-mix(in srgb, var(--color-primary) 10%, var(--color-border))'}`,
        }}
      >
        <Icon className="w-4 h-4 ipad:w-5 ipad:h-5 flex-shrink-0" />
      </div>

      <div className="min-w-0 flex-1">
        <span className="text-sm ipad:text-base font-semibold leading-tight">{source.label}</span>
      </div>
    </div>
  );
}

const InputGroupCard = ({ title, icon: TitleIcon, sources, selectedSourceKey, draggedSourceKey, onPinClick }) => (
  <Card
    className="flex-1 flex flex-col min-h-0 overflow-hidden"
    style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
  >
    <CardHeader className="pb-2 ipad:pb-3 flex-shrink-0">
      <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
        <TitleIcon className="w-5 h-5 ipad:w-6 ipad:h-6 room-display-title-icon" />
        <span>{title}</span>
      </CardTitle>
    </CardHeader>

    <CardContent className="flex-1 min-h-0 flex flex-col gap-2 ipad:gap-2.5 overflow-hidden">
      {sources.map((source) => (
        <DraggableSourceItem
          key={source.key}
          id={`input-${source.key}`}
          source={source}
          isPinned={selectedSourceKey === source.key}
          isDragging={draggedSourceKey === source.key}
          onPinClick={onPinClick}
        />
      ))}
    </CardContent>
  </Card>
);

function DroppableOutput({ display, routedSource, isPinActive, onOutputClickRoute, onClearRoute }) {
  const { setNodeRef, isOver } = useDroppable({ id: `output-${display.name}` });

  return (
    <div
      ref={setNodeRef}
      onClick={() => onOutputClickRoute(display.name)}
      className="flex-1 min-w-0 rounded-2xl border-2 p-3 ipad:p-4 flex flex-col gap-2.5 transition-all duration-200 select-none"
      style={{
        background: isOver
          ? 'linear-gradient(180deg, color-mix(in srgb, var(--color-primary) 10%, var(--color-bg-secondary)), var(--color-bg-secondary))'
          : 'linear-gradient(180deg, var(--color-bg-secondary), color-mix(in srgb, var(--color-bg) 55%, white))',
        borderColor: isOver ? 'var(--color-primary)' : 'var(--color-border)',
        cursor: isPinActive ? 'pointer' : 'default',
        boxShadow: isOver
          ? '0 0 0 2px color-mix(in srgb, var(--color-primary) 22%, transparent), 0 10px 24px color-mix(in srgb, var(--color-primary) 10%, transparent)'
          : '0 6px 18px color-mix(in srgb, var(--color-shadow) 8%, transparent)',
      }}
    >
      <div className="flex items-center justify-between gap-2 flex-shrink-0">
        <span className="font-semibold text-sm block" style={{ color: 'var(--color-heading)' }}>
          {display.name}
        </span>
        <span
          className="text-[11px] px-2 py-1 rounded-full"
          style={{
            backgroundColor: isOver
              ? 'color-mix(in srgb, var(--color-primary) 14%, white)'
              : 'var(--color-bg)',
            color: isOver ? 'var(--color-primary)' : 'var(--color-text-light)',
            border: `1px solid ${isOver ? 'color-mix(in srgb, var(--color-primary) 18%, transparent)' : 'var(--color-border)'}`,
          }}
        >
          {isOver ? 'Drop here' : isPinActive ? 'Tap to route' : 'Ready'}
        </span>
      </div>

      {routedSource ? (
        <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3">
          <div
            className="flex items-center justify-center rounded-2xl flex-shrink-0"
            style={{
              width: 'clamp(44px, 4.8vw, 60px)',
              height: 'clamp(44px, 4.8vw, 60px)',
              background:
                'radial-gradient(circle at 30% 30%, color-mix(in srgb, var(--color-primary) 24%, white), transparent 60%), color-mix(in srgb, var(--color-primary) 12%, transparent)',
              color: 'var(--color-primary)',
              boxShadow:
                '0 0 0 1px color-mix(in srgb, var(--color-primary) 14%, transparent), 0 0 22px color-mix(in srgb, var(--color-primary) 18%, transparent)',
            }}
          >
            <Monitor className="w-6 h-6 ipad:w-7 ipad:h-7" style={{ strokeWidth: 2 }} />
          </div>

          <div
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl w-full"
            style={{
              background: 'linear-gradient(135deg, var(--color-primary-700), var(--color-primary-500))',
              color: '#ffffff',
            }}
          >
            <ArrowRight className="w-4 h-4 flex-shrink-0 opacity-90" />
            <span className="text-sm font-semibold flex-1 truncate">
              {routedSource.group} · {routedSource.label}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClearRoute(display.name);
              }}
              className="flex-shrink-0 rounded-full p-0.5 transition-colors hover:bg-white/20"
              aria-label={`Clear route for ${display.name}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div
          className="flex-1 min-h-0 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed text-center px-3 transition-colors duration-200"
          style={{
            borderColor: isOver ? 'var(--color-primary)' : 'var(--color-border)',
            backgroundColor: isOver
              ? 'color-mix(in srgb, var(--color-primary) 6%, var(--color-bg))'
              : 'var(--color-bg)',
            color: 'var(--color-text-light)',
          }}
        >
          <Cast
            className="w-8 h-8 ipad:w-9 ipad:h-9 opacity-50"
            style={{ strokeWidth: 1.75, color: isOver ? 'var(--color-primary)' : 'currentColor' }}
          />
          <span className="text-xs font-semibold">No source assigned</span>
          <span className="text-[10px] opacity-70">
            {isOver ? 'Release to route' : isPinActive ? 'Tap to route here' : 'Drag or tap a source'}
          </span>
        </div>
      )}
    </div>
  );
}

const DisplaysCard = ({ selectedSourceKey, routingMap, onOutputClickRoute, onClearRoute }) => (
  <Card
    className="flex-1 flex flex-col min-h-0 overflow-hidden"
    style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
  >
    <CardHeader className="pb-2 ipad:pb-3 flex-shrink-0">
      <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
        <Grid2X2 className="w-5 h-5 ipad:w-6 ipad:h-6 room-display-title-icon" />
        <span>Displays</span>
      </CardTitle>
    </CardHeader>

    <CardContent className="flex-1 min-h-0 flex gap-3 overflow-hidden">
      {DISPLAY_OUTPUTS.map((display) => {
        const routedSource = SOURCE_ITEMS.find((item) => item.key === routingMap[display.name]) || null;
        return (
          <DroppableOutput
            key={display.name}
            display={display}
            routedSource={routedSource}
            isPinActive={selectedSourceKey !== null}
            onOutputClickRoute={onOutputClickRoute}
            onClearRoute={onClearRoute}
          />
        );
      })}
    </CardContent>
  </Card>
);

const CameraPanel = ({ label, joins, isDisabled }) => {
  const up = useMaintainedJoin(joins.UP);
  const down = useMaintainedJoin(joins.DOWN);
  const left = useMaintainedJoin(joins.LEFT);
  const right = useMaintainedJoin(joins.RIGHT);
  const zin = useMaintainedJoin(joins.ZOOM_IN);
  const zout = useMaintainedJoin(joins.ZOOM_OUT);

  const [, , sendPreset1] = useDigitalJoin(joins.PRESET_1);
  const [, , sendPreset2] = useDigitalJoin(joins.PRESET_2);
  const [, , sendPreset3] = useDigitalJoin(joins.PRESET_3);
  const [, , sendPreset4] = useDigitalJoin(joins.PRESET_4);
  const presetSenders = [sendPreset1, sendPreset2, sendPreset3, sendPreset4];

  const handleDirectionDown = (dir) => {
    const map = { up: up.press, down: down.press, left: left.press, right: right.press };
    map[dir]?.();
  };

  const handleDirectionUp = (dir) => {
    const map = { up: up.release, down: down.release, left: left.release, right: right.release };
    map[dir]?.();
  };

  const handlePreset = (sender) => {
    sender(true);
    setTimeout(() => sender(false), 100);
  };

  return (
    <Card className="flex-1 flex flex-col items-center min-w-0 min-h-0 relative overflow-hidden">
      {isDisabled && (
        <div className="absolute inset-0 z-30 rounded-xl flex flex-col items-center justify-center gap-1.5 camera-tracking-overlay pointer-events-auto transition-opacity duration-300">
          <Video className="w-18 h-18 touchPanel:w-6 touchPanel:h-6 text-primary opacity-70" style={{ strokeWidth: 2 }} />
          <p className="text-md touchPanel:text-lg font-semibold text-primary/75 text-center leading-snug">
            Auto-Tracking on
          </p>
          <p className="text-[14px] touchPanel:text-xs text-gray-700 text-center px-6 leading-snug">
            Disable tracking for manual control
          </p>
        </div>
      )}

      <CardHeader className="w-full">
        <CardTitle className="flex items-center justify-center gap-2">
          <Camera className="w-5 h-5 touchPanel:w-6 touchPanel:h-6" />
          <span className="text-base touchPanel:text-xl">{label}</span>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col justify-center items-center w-full flex-1 min-h-0">
        <div className={`flex flex-col items-center gap-5 touchPanel:gap-6 w-full min-h-0 ${isDisabled ? 'pointer-events-none' : ''}`}>
          <div className="flex flex-col items-center gap-5 touchPanel:gap-6 w-full">
            <div className="flex items-start justify-center gap-5 touchPanel:gap-8">
              <div className="flex flex-col items-center gap-1">
                <p className="text-xs touchPanel:text-sm font-semibold text-gray-400 uppercase tracking-wide mb-1">
                  Pan / Tilt
                </p>
                <DPad
                  onDirectionDown={handleDirectionDown}
                  onDirectionUp={handleDirectionUp}
                  isTouchPanel={false}
                />
              </div>

              <div className="flex flex-col items-center gap-3 touchPanel:gap-4 w-28 touchPanel:w-36">
                <p className="text-xs touchPanel:text-sm font-semibold text-gray-400 uppercase tracking-wide mb-1">
                  Zoom
                </p>
                <ZoomButton onPress={zin.press} onRelease={zin.release} icon={ZoomIn} label="In" />
                <ZoomButton onPress={zout.press} onRelease={zout.release} icon={ZoomOut} label="Out" />
              </div>
            </div>

            <div className="border-t border-gray-100 w-full flex-shrink-0" />
          </div>

          <div className="w-full">
            <p className="text-xs touchPanel:text-sm font-semibold text-gray-400 uppercase tracking-wide text-center mb-3">
              Presets
            </p>
            <div className="grid grid-cols-2 gap-4 touchPanel:gap-3">
              {presetSenders.map((sender, i) => (
                <PresetButton
                  key={i}
                  label={['Full View', 'Chairman View', 'Front Four', 'Last Four'][i]}
                  onPress={() => handlePreset(sender)}
                />
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const GlobalTrackingCard = ({ isTracking, onToggle }) => {
  const handleToggle = (next) => {
    onToggle(next);
  };

  return (
    <div
      className={`
        w-full rounded-xl border-2 shadow-md px-6 py-3 touchPanel:px-8 touchPanel:py-4
        flex items-center justify-between transition-all duration-500
        ${isTracking ? 'tracking-bar-on' : 'tracking-bar-off'}
      `}
    >
      <div className="flex items-center gap-2 touchPanel:gap-3">
        <Video
          className={`w-6 h-6 touchPanel:w-5 touchPanel:h-5 ${isTracking ? 'text-primary' : 'text-gray-400'}`}
          style={{ strokeWidth: 2 }}
        />
        <span className={`text-sm touchPanel:text-base font-bold uppercase tracking-wide ${isTracking ? 'text-primary' : 'text-gray-400'}`}>
          Auto-Tracking
        </span>
      </div>
      <Toggle checked={isTracking} onChange={handleToggle} size="md" />
    </div>
  );
};

const CAMERA_JOINS = {
  UP: DIGITAL_JOINS.CAM1_UP,
  DOWN: DIGITAL_JOINS.CAM1_DOWN,
  LEFT: DIGITAL_JOINS.CAM1_LEFT,
  RIGHT: DIGITAL_JOINS.CAM1_RIGHT,
  ZOOM_IN: DIGITAL_JOINS.CAM1_ZOOM_IN,
  ZOOM_OUT: DIGITAL_JOINS.CAM1_ZOOM_OUT,
  PRESET_1: DIGITAL_JOINS.CAM1_PRESET_1,
  PRESET_2: DIGITAL_JOINS.CAM1_PRESET_2,
  PRESET_3: DIGITAL_JOINS.CAM1_PRESET_3,
  PRESET_4: DIGITAL_JOINS.CAM1_PRESET_4,
};

const PresentationV4 = () => {
  const [isTracking, setIsTracking] = useState(() =>
    safeSessionStorage.getItem('cameraTracking') === 'true'
  );

  const [selectedSourceKey, setSelectedSourceKey] = useState(() =>
    safeSessionStorage.getItem('presentation_selected_source') || null
  );

  const [routingMap, setRoutingMap] = useState(() => {
    const saved = safeSessionStorage.getItem('presentation_display_routing');
    return saved ? JSON.parse(saved) : {};
  });

  const [draggedSourceKey, setDraggedSourceKey] = useState(null);
  const isUserActionRef = useRef(false);

  const [, sendRoutingCommand] = useSerialJoin(SERIAL_JOINS.PRESENTATION_MATRIX_ROUTING);
  const [, setTracking] = useAnalogJoin(ANALOG_JOINS.CAM_TRACKING, 0);
  const [, , pulseUsbC] = useDigitalJoin(DIGITAL_JOINS.BYOD_USBC_START);
  const [, , pulseHdmi] = useDigitalJoin(DIGITAL_JOINS.BYOD_HDMI_START);
  const [, , pulseAirMedia] = useDigitalJoin(DIGITAL_JOINS.BYOD_AIRMEDIA_START);

  const sourcePulseMap = {
    [DIGITAL_JOINS.BYOD_USBC_START]: pulseUsbC,
    [DIGITAL_JOINS.BYOD_HDMI_START]: pulseHdmi,
    [DIGITAL_JOINS.BYOD_AIRMEDIA_START]: pulseAirMedia,
  };

  useEffect(() => {
    safeSessionStorage.setItem('cameraTracking', String(isTracking));
  }, [isTracking]);

  useEffect(() => {
    if (selectedSourceKey) {
      safeSessionStorage.setItem('presentation_selected_source', selectedSourceKey);
    } else {
      safeSessionStorage.removeItem('presentation_selected_source');
    }
  }, [selectedSourceKey]);

  useEffect(() => {
    safeSessionStorage.setItem('presentation_display_routing', JSON.stringify(routingMap));
  }, [routingMap]);

  const handleTrackingChange = useCallback((next) => {
    setIsTracking(next);
    setTracking(next ? 1 : 0);
  }, [setTracking]);

  // Auto-enable camera tracking whenever a source is assigned to a display.
  const enableTracking = useCallback(() => {
    setIsTracking(true);
    setTracking(1);
  }, [setTracking]);

  // Auto-disable camera tracking once no display has a source assigned.
  const disableTracking = useCallback(() => {
    setIsTracking(false);
    setTracking(0);
  }, [setTracking]);

  const sendRouting = useCallback((sourceKey, outputName) => {
    const source = SOURCE_ITEMS.find((item) => item.key === sourceKey);
    const output = DISPLAY_OUTPUTS.find((item) => item.name === outputName);
    if (!source || !output) return;
    sendRoutingCommand(`${source.routeId}:${output.id}`);
  }, [sendRoutingCommand]);

  const clearRoute = useCallback((outputName) => {
    const output = DISPLAY_OUTPUTS.find((item) => item.name === outputName);
    if (!output) return;

    isUserActionRef.current = true;
    setRoutingMap((prev) => {
      const next = { ...prev };
      delete next[outputName];
      return next;
    });

    sendRoutingCommand(`0:${output.id}`);

    // Once no display has a source assigned, turn camera tracking off.
    const remaining = Object.keys(routingMap).filter(
      (name) => name !== outputName && routingMap[name]
    );
    if (remaining.length === 0) {
      disableTracking();
    }
  }, [sendRoutingCommand, routingMap, disableTracking]);

  const handleSourceSelectionPulse = useCallback((source) => {
    const pulseFn = sourcePulseMap[source.selectJoin];
    if (pulseFn) sendPulse(pulseFn);
  }, [pulseUsbC, pulseHdmi, pulseAirMedia]);

  const handleInputPin = useCallback((inputId) => {
    const sourceKey = inputId.toString().replace('input-', '');
    const source = SOURCE_ITEMS.find((item) => item.key === sourceKey);
    if (!source) return;

    setSelectedSourceKey((prev) => (prev === sourceKey ? null : sourceKey));
    handleSourceSelectionPulse(source);
  }, [handleSourceSelectionPulse]);

  const handleOutputClickRoute = useCallback((outputName) => {
    if (selectedSourceKey === null) return;

    const isRouted = routingMap[outputName] === selectedSourceKey;
    isUserActionRef.current = true;

    if (isRouted) {
      clearRoute(outputName);
      return;
    }

    setRoutingMap((prev) => ({ ...prev, [outputName]: selectedSourceKey }));
    sendRouting(selectedSourceKey, outputName);
    enableTracking();
  }, [selectedSourceKey, routingMap, clearRoute, sendRouting, enableTracking]);

  const sensors = useSensors(
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 14 } }),
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const handleDragStart = (event) => {
    setSelectedSourceKey(null);
    setDraggedSourceKey(event.active.id.toString().replace('input-', ''));
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setDraggedSourceKey(null);

    if (!over || !over.id.toString().startsWith('output-')) return;

    const outputName = over.id.toString().replace('output-', '');
    const sourceKey = active.id.toString().replace('input-', '');

    isUserActionRef.current = true;
    setRoutingMap((prev) => ({ ...prev, [outputName]: sourceKey }));
    sendRouting(sourceKey, outputName);
    enableTracking();
  };

  const handleDragCancel = () => {
    setDraggedSourceKey(null);
  };

  const draggedSource = SOURCE_ITEMS.find((item) => item.key === draggedSourceKey) || null;

  return (
    <div
      className="h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-88px)] w-full flex overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <div className="flex-1 p-6 touchPanel:p-8 flex gap-4 touchPanel:gap-6 overflow-hidden min-w-0">
        <DndContext
          sensors={sensors}
          collisionDetection={pointerWithin}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
          modifiers={[restrictToWindowEdges]}
        >
          <div className="flex flex-col min-h-0 min-w-0 gap-4 touchPanel:gap-5 overflow-hidden" style={{ width: '60%' }}>
            <div className="grid grid-cols-2 gap-4 touchPanel:gap-5 min-h-0 overflow-hidden" style={{ flex: '60 60 0%' }}>
              <InputGroupCard
                title="Presentation"
                icon={Presentation}
                sources={PRESENTATION_INPUTS}
                selectedSourceKey={selectedSourceKey}
                draggedSourceKey={draggedSourceKey}
                onPinClick={handleInputPin}
              />

              <InputGroupCard
                title="BYOD"
                icon={MonitorPlay}
                sources={BYOD_INPUTS}
                selectedSourceKey={selectedSourceKey}
                draggedSourceKey={draggedSourceKey}
                onPinClick={handleInputPin}
              />
            </div>

            <div className="flex flex-col min-h-0 overflow-hidden" style={{ flex: '40 40 0%' }}>
              <DisplaysCard
                selectedSourceKey={selectedSourceKey}
                routingMap={routingMap}
                onOutputClickRoute={handleOutputClickRoute}
                onClearRoute={clearRoute}
              />
            </div>
          </div>

          <div className="flex flex-col min-h-0 min-w-0 gap-4 touchPanel:gap-5 overflow-hidden" style={{ width: '40%' }}>
            <div className="flex-shrink-0">
              <GlobalTrackingCard isTracking={isTracking} onToggle={handleTrackingChange} />
            </div>

            <div className="flex flex-1 min-h-0 min-w-0">
              <CameraPanel label="Camera Controls" joins={CAMERA_JOINS} isDisabled={isTracking} />
            </div>
          </div>

          <DragOverlay dropAnimation={null} modifiers={[snapCenterToCursor]}>
            {draggedSource ? (
              <div
                className="rounded-xl border-2 px-4 py-3 flex items-center gap-2.5 shadow-xl select-none opacity-95 pointer-events-none"
                style={{
                  background: 'linear-gradient(135deg, var(--color-primary-700), var(--color-primary-500))',
                  borderColor: 'var(--color-primary)',
                  color: '#ffffff',
                  touchAction: 'none',
                }}
              >
                <draggedSource.Icon className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-semibold">{draggedSource.label}</span>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
};

export default PresentationV4;
