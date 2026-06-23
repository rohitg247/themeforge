// src/pages/AVMatrixV3.jsx — BeFree, Cafeteria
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
import { restrictToWindowEdges } from '@dnd-kit/modifiers';
import { snapCenterToCursor } from '@dnd-kit/modifiers';
import {
  Monitor,
  Laptop,
  Wifi,
  Tv,
  X,
  Zap,
  Grid2X2,
  ArrowRight,
} from 'lucide-react';
import Toggle from '../components/ui/Toggle';
import TataSkyRemoteModal from '../components/modals/TataSkyRemoteModal';
import { useSerialJoin, useDigitalJoin } from '../hooks/useJoin';
import { SERIAL_JOINS, DIGITAL_JOINS } from '../crestron/joins';
import { safeSessionStorage } from '../utils/safeStorage';

const INPUT_SOURCES = ['HDMI', 'USB-C', 'Air Media', 'Set-Top Box'];

const INPUT_ICONS = {
  HDMI: Monitor,
  'USB-C': Laptop,
  'Air Media': Wifi,
  'Set-Top Box': Tv,
};

const INDIVIDUAL_OUTPUTS = [
  'Video Wall',
  'LG Display 1',
  'LG Display 2',
  'LG Display 3',
  'LG Display 4',
];

const EVENT_OUTPUTS = ['All Display'];

const OUTPUT_ID_MAP = {
  'Video Wall': 1,
  'LG Display 1': 2,
  'LG Display 2': 3,
  'LG Display 3': 4,
  'LG Display 4': 5,
  'All Display': 6,
};

function DraggableSourceItem({
  id,
  label,
  icon: Icon,
  isPinned,
  isDragging,
  onPinClick,
  isRemote,
  onRemoteClick,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging: isActiveDrag,
  } = useDraggable({ id });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => !isActiveDrag && onPinClick(id)}
      className="relative flex flex-col rounded-2xl border-2 p-4 select-none transition-all duration-200"
      style={{
        minHeight: '124px',
        background: isPinned
          ? 'linear-gradient(135deg, var(--color-primary-700), var(--color-primary-500))'
          : 'linear-gradient(180deg, var(--color-bg-secondary), color-mix(in srgb, var(--color-bg) 55%, white))',
        borderColor: isPinned ? 'var(--color-primary)' : 'var(--color-border)',
        color: isPinned ? '#ffffff' : 'var(--color-heading)',
        opacity: isDragging ? 0.3 : 1,
        boxShadow: isPinned
          ? '0 8px 22px color-mix(in srgb, var(--color-primary) 28%, transparent)'
          : '0 6px 18px color-mix(in srgb, var(--color-shadow) 10%, transparent)',
        cursor: isActiveDrag ? 'grabbing' : 'grab',
        touchAction: 'none',
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div
          className="rounded-xl p-2.5 flex-shrink-0"
          style={{
            backgroundColor: isPinned
              ? 'rgba(255,255,255,0.14)'
              : 'color-mix(in srgb, var(--color-primary) 8%, var(--color-bg))',
            border: `1px solid ${isPinned ? 'rgba(255,255,255,0.18)' : 'color-mix(in srgb, var(--color-primary) 10%, var(--color-border))'}`,
          }}
        >
          <Icon className="w-6 h-6 flex-shrink-0" />
        </div>

        {isRemote && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onRemoteClick();
            }}
            className="flex items-center gap-2 rounded-xl px-4 py-3 font-semibold transition-all duration-200 active:scale-95 flex-shrink-0 touch-manipulation"
            style={{
              backgroundColor: isPinned ? 'rgba(255,255,255,0.22)' : 'var(--color-primary)',
              color: '#ffffff',
              border: `1.5px solid ${isPinned ? 'rgba(255,255,255,0.38)' : 'var(--color-primary)'}`,
              minWidth: '118px',
              minHeight: '56px',
              boxShadow: isPinned
                ? '0 4px 14px rgba(0,0,0,0.18)'
                : '0 4px 14px color-mix(in srgb, var(--color-primary) 32%, transparent)',
            }}
            aria-label="Open TataSky Remote"
            title="Open TataSky Remote"
          >
            <Tv className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-semibold whitespace-nowrap">Remote</span>
          </button>
        )}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center gap-1.5 pt-2">
        <span className="text-sm font-semibold leading-tight">{label}</span>
        <div
          className="text-[11px] px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: isPinned
              ? 'rgba(255,255,255,0.16)'
              : 'color-mix(in srgb, var(--color-primary) 7%, var(--color-bg))',
            color: isPinned ? '#ffffff' : 'var(--color-text-light)',
            border: `1px solid ${isPinned ? 'rgba(255,255,255,0.18)' : 'transparent'}`,
          }}
        >
          {isPinned ? 'Selected' : 'Tap or drag'}
        </div>
      </div>
    </div>
  );
}

function DroppableOutput({
  id,
  name,
  routedInputIdx,
  onClearRoute,
  isPinActive,
  onOutputClickRoute,
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const routedLabel = routedInputIdx !== undefined ? INPUT_SOURCES[routedInputIdx] : null;

  return (
    <div
      ref={setNodeRef}
      onClick={() => onOutputClickRoute(name)}
      className="rounded-2xl border-2 p-4 flex flex-col gap-2.5 transition-all duration-200 select-none"
      style={{
        minHeight: '106px',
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
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-sm" style={{ color: 'var(--color-heading)' }}>
          {name}
        </span>
        <span
          className="text-[11px] px-2 py-1 rounded-full"
          style={{
            backgroundColor: isOver
              ? 'color-mix(in srgb, var(--color-primary) 14%, white)'
              : 'var(--color-bg)',
            color: isOver ? 'var(--color-primary)' : 'var(--color-text-light)',
            border: `1px solid ${isOver
              ? 'color-mix(in srgb, var(--color-primary) 18%, transparent)'
              : 'var(--color-border)'}`,
          }}
        >
          {isOver ? 'Drop here' : isPinActive ? 'Tap to route' : 'Ready'}
        </span>
      </div>

      {routedLabel ? (
        <div
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl"
          style={{
            background: 'linear-gradient(135deg, var(--color-primary-700), var(--color-primary-500))',
            color: '#ffffff',
          }}
        >
          <ArrowRight className="w-4 h-4 flex-shrink-0 opacity-90" />
          <span className="text-sm font-semibold flex-1 truncate">{routedLabel}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClearRoute(name);
            }}
            className="flex-shrink-0 rounded-full p-0.5 hover:bg-white/20 transition-colors"
            aria-label={`Clear route for ${name}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          className="text-xs px-3 py-2 rounded-xl"
          style={{
            color: 'var(--color-text-light)',
            backgroundColor: 'var(--color-bg)',
            border: '1px solid var(--color-border)',
          }}
        >
          No source assigned
        </div>
      )}
    </div>
  );
}

const AVMatrixV3 = () => {
  const [selectedInputIdx, setSelectedInputIdx] = useState(() => {
    const s = safeSessionStorage.getItem('cafeteria_avmatrix_selected');
    return s !== null ? parseInt(s, 10) : null;
  });

  const [routingMap, setRoutingMap] = useState(() => {
    const s = safeSessionStorage.getItem('cafeteria_avmatrix_routing');
    return s ? JSON.parse(s) : {};
  });

  const [eventModeOn, setEventModeOn] = useState(() =>
    safeSessionStorage.getItem('cafeteriaEventMode') === 'true'
  );

  const [draggedInputIdx, setDraggedInputIdx] = useState(null);
  const [showRemote, setShowRemote] = useState(false);
  const isUserActionRef = useRef(false);

  const [, sendRoutingCommand] = useSerialJoin(SERIAL_JOINS.VIDEO_ROUTING);
  const [, sendTataSkyAction] = useSerialJoin(SERIAL_JOINS.TATASKY_REMOTE);
  const [, sendTataSkyPreset] = useSerialJoin(SERIAL_JOINS.TATASKY_CHANNEL_PRESET);
  const [, , sendEventMode] = useDigitalJoin(DIGITAL_JOINS.EVENT_MODE);
  const [, , sendDisplay1On] = useDigitalJoin(DIGITAL_JOINS.ROOM_DISPLAY_1_ON);
  const [, , sendDisplay2On] = useDigitalJoin(DIGITAL_JOINS.ROOM_DISPLAY_2_ON);
  const [, , sendDisplay3On] = useDigitalJoin(DIGITAL_JOINS.ROOM_DISPLAY_3_ON);
  const [, , sendDisplay4On] = useDigitalJoin(DIGITAL_JOINS.ROOM_DISPLAY_4_ON);
  const [, , sendVideoWallOn] = useDigitalJoin(DIGITAL_JOINS.VIDEO_WALL_ON);
  const [, , sendDisplay1Off] = useDigitalJoin(DIGITAL_JOINS.ROOM_DISPLAY_1_OFF);
  const [, , sendDisplay2Off] = useDigitalJoin(DIGITAL_JOINS.ROOM_DISPLAY_2_OFF);
  const [, , sendDisplay3Off] = useDigitalJoin(DIGITAL_JOINS.ROOM_DISPLAY_3_OFF);
  const [, , sendDisplay4Off] = useDigitalJoin(DIGITAL_JOINS.ROOM_DISPLAY_4_OFF);
  const [, , sendVideoWallOff] = useDigitalJoin(DIGITAL_JOINS.VIDEO_WALL_OFF);

  const pulse = useCallback((fn) => {
    fn(true);
    setTimeout(() => fn(false), 120);
  }, []);

  useEffect(() => {
    safeSessionStorage.setItem('cafeteria_avmatrix_routing', JSON.stringify(routingMap));
  }, [routingMap]);

  useEffect(() => {
    if (selectedInputIdx !== null) {
      safeSessionStorage.setItem('cafeteria_avmatrix_selected', String(selectedInputIdx));
    } else {
      safeSessionStorage.removeItem('cafeteria_avmatrix_selected');
    }
  }, [selectedInputIdx]);

  const clearOutputsByName = useCallback((outputNames) => {
    setRoutingMap((prev) => {
      const next = { ...prev };
      outputNames.forEach((name) => {
        if (name in next) {
          const outputId = OUTPUT_ID_MAP[name];
          if (outputId) sendRoutingCommand(`0:${outputId}`);
          delete next[name];
        }
      });
      return next;
    });
  }, [sendRoutingCommand]);

  const toggleEventMode = useCallback((newValue) => {
    setEventModeOn(newValue);
    safeSessionStorage.setItem('cafeteriaEventMode', String(newValue));
    window.dispatchEvent(new CustomEvent('cafeteria_event_mode_change', { detail: newValue }));

    if (newValue) {
      pulse(sendEventMode);
      [
        sendVideoWallOn,
        sendDisplay1On,
        sendDisplay2On,
        sendDisplay3On,
        sendDisplay4On,
      ].forEach((fn) => pulse(fn));

      clearOutputsByName(INDIVIDUAL_OUTPUTS);
    } else {
      [
        sendVideoWallOff,
        sendDisplay1Off,
        sendDisplay2Off,
        sendDisplay3Off,
        sendDisplay4Off,
      ].forEach((fn) => pulse(fn));

      clearOutputsByName(EVENT_OUTPUTS);
    }
  }, [
    pulse,
    sendEventMode,
    sendVideoWallOn,
    sendDisplay1On,
    sendDisplay2On,
    sendDisplay3On,
    sendDisplay4On,
    sendVideoWallOff,
    sendDisplay1Off,
    sendDisplay2Off,
    sendDisplay3Off,
    sendDisplay4Off,
    clearOutputsByName,
  ]);

  const sendRouting = useCallback((inputIdx, outputName) => {
    const outputId = OUTPUT_ID_MAP[outputName];
    if (!outputId) return;
    sendRoutingCommand(`${inputIdx + 1}:${outputId}`);
  }, [sendRoutingCommand]);

  const clearRoute = useCallback((outputName) => {
    isUserActionRef.current = true;
    setRoutingMap((prev) => {
      const next = { ...prev };
      delete next[outputName];
      return next;
    });
    const outputId = OUTPUT_ID_MAP[outputName];
    if (outputId) sendRoutingCommand(`0:${outputId}`);
  }, [sendRoutingCommand]);

  const sensors = useSensors(
    useSensor(TouchSensor, {
      activationConstraint: { delay: 220, tolerance: 14 },
    }),
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const handleDragStart = (event) => {
    setSelectedInputIdx(null);
    setDraggedInputIdx(parseInt(event.active.id.toString().replace('input-', ''), 10));
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setDraggedInputIdx(null);
    if (!over || !over.id.toString().startsWith('output-')) return;

    const outputName = over.id.toString().replace('output-', '');
    const inputIdx = parseInt(active.id.toString().replace('input-', ''), 10);

    isUserActionRef.current = true;
    setRoutingMap((prev) => ({ ...prev, [outputName]: inputIdx }));
    sendRouting(inputIdx, outputName);
  };

  const handleDragCancel = () => setDraggedInputIdx(null);

  const handleInputPin = (inputId) => {
    const idx = parseInt(inputId.toString().replace('input-', ''), 10);
    setSelectedInputIdx((prev) => (prev === idx ? null : idx));
  };

  const handleOutputClickRoute = useCallback((outputName) => {
    if (selectedInputIdx === null) return;

    const isRouted = routingMap[outputName] === selectedInputIdx;
    isUserActionRef.current = true;

    if (isRouted) {
      setRoutingMap((prev) => {
        const next = { ...prev };
        delete next[outputName];
        return next;
      });
      const outputId = OUTPUT_ID_MAP[outputName];
      if (outputId) sendRoutingCommand(`0:${outputId}`);
    } else {
      setRoutingMap((prev) => ({ ...prev, [outputName]: selectedInputIdx }));
      sendRouting(selectedInputIdx, outputName);
    }
  }, [selectedInputIdx, routingMap, sendRouting, sendRoutingCommand]);

  const activeOutputNames = eventModeOn ? EVENT_OUTPUTS : INDIVIDUAL_OUTPUTS;
  const activeRoutes = activeOutputNames.filter((name) => routingMap[name] !== undefined);

  return (
    <div
      className="h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-88px)] w-full flex overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <div className="flex-1 flex gap-4 p-6 touchPanel:p-8 overflow-hidden">
        <DndContext
          sensors={sensors}
          collisionDetection={pointerWithin}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
          modifiers={[restrictToWindowEdges]}
        >
          <div
            className="flex-[3.05] flex flex-col gap-3 rounded-2xl border shadow-lg p-4 overflow-hidden"
            style={{
              backgroundColor: 'var(--color-bg-secondary)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div
              className="flex items-center gap-2 pb-2.5 border-b flex-shrink-0"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <Monitor className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
              <h2 className="text-base font-semibold" style={{ color: 'var(--color-heading)' }}>
                Input Sources
              </h2>
            </div>

            <div
              className="rounded-xl px-3 py-2 flex-shrink-0 flex items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
              }}
            >
              <span className="text-xs font-medium" style={{ color: 'var(--color-text-light)' }}>
                Active routes
              </span>
              <span className="text-xs font-semibold" style={{ color: 'var(--color-heading)' }}>
                {activeRoutes.length}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 flex-1 min-h-0 overflow-auto content-start auto-rows-fr">
              {INPUT_SOURCES.map((source, idx) => (
                <DraggableSourceItem
                  key={`input-${idx}`}
                  id={`input-${idx}`}
                  label={source}
                  icon={INPUT_ICONS[source]}
                  isPinned={selectedInputIdx === idx}
                  isDragging={draggedInputIdx === idx}
                  onPinClick={handleInputPin}
                  isRemote={source === 'Set-Top Box'}
                  onRemoteClick={() => setShowRemote(true)}
                />
              ))}
            </div>
          </div>

          <div className="flex-[2.15] flex flex-col gap-3">
            <div
              className="rounded-2xl border shadow-lg p-4 flex flex-col gap-3 h-full overflow-hidden"
              style={{
                backgroundColor: 'var(--color-bg-secondary)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div
                className={`rounded-xl border-2 p-3 flex-shrink-0 ${eventModeOn ? 'tracking-bar-on' : 'tracking-bar-off'}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Zap className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold" style={{ color: 'var(--color-heading)' }}>
                        Event Mode
                      </p>
                      <p className="text-xs truncate" style={{ color: 'var(--color-text-light)' }}>
                        {eventModeOn ? 'All Display routing only' : '5 individual outputs available'}
                      </p>
                    </div>
                  </div>
                  <Toggle checked={eventModeOn} onChange={toggleEventMode} size="md" />
                </div>
              </div>

              <div
                className="flex items-center gap-2 pb-2 border-b flex-shrink-0"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <Grid2X2 className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--color-primary)' }} />
                <h2 className="text-base font-semibold" style={{ color: 'var(--color-heading)' }}>
                  Outputs
                </h2>
              </div>

              <div className="flex flex-col gap-3 flex-1 min-h-0 overflow-auto pr-1">
                {activeOutputNames.map((outputName) => (
                  <DroppableOutput
                    key={outputName}
                    id={`output-${outputName}`}
                    name={outputName}
                    routedInputIdx={routingMap[outputName]}
                    onClearRoute={clearRoute}
                    isPinActive={selectedInputIdx !== null}
                    onOutputClickRoute={handleOutputClickRoute}
                  />
                ))}
              </div>

              {/* <div
                className="rounded-xl p-3 flex-shrink-0"
                style={{
                  backgroundColor: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <p className="text-xs font-semibold mb-2" style={{ color: 'var(--color-heading)' }}>
                  Route Summary
                </p>
                <div className="flex flex-col gap-2 max-h-36 overflow-auto">
                  {activeRoutes.length > 0 ? (
                    activeRoutes.map((outputName) => (
                      <div
                        key={outputName}
                        className="flex items-center justify-between gap-2 text-xs"
                        style={{ color: 'var(--color-text-light)' }}
                      >
                        <span>{outputName}</span>
                        <span style={{ color: 'var(--color-heading)', fontWeight: 600 }}>
                          {INPUT_SOURCES[routingMap[outputName]]}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs italic" style={{ color: 'var(--color-text-light)' }}>
                      No active routes
                    </p>
                  )}
                </div>
              </div> */}
            </div>
          </div>

          <DragOverlay dropAnimation={null} modifiers={[snapCenterToCursor]}>
            {draggedInputIdx !== null ? (
              <div
                className="rounded-2xl border-2 px-4 py-3 flex items-center gap-2.5 shadow-xl select-none opacity-95 pointer-events-none"
                style={{
                  background: 'linear-gradient(135deg, var(--color-primary-700), var(--color-primary-500))',
                  borderColor: 'var(--color-primary)',
                  color: '#ffffff',
                  touchAction: 'none',
                }}
              >
                {(() => {
                  const Icon = INPUT_ICONS[INPUT_SOURCES[draggedInputIdx]];
                  return <Icon className="w-5 h-5 flex-shrink-0" />;
                })()}
                <span className="text-sm font-semibold">
                  {INPUT_SOURCES[draggedInputIdx]}
                </span>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      <TataSkyRemoteModal
        isOpen={showRemote}
        onClose={() => setShowRemote(false)}
        onTataSkyAction={sendTataSkyAction}
        onChannelPreset={(ch) => sendTataSkyPreset(String(ch))}
      />
    </div>
  );
};

export default AVMatrixV3;
