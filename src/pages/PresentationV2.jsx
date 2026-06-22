import { useState, useEffect, useMemo, useCallback } from 'react';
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
  LayoutGrid,
  Monitor,
  MonitorX,
  Laptop,
  Cast,
  Camera,
  ArrowRight,
} from 'lucide-react';
import { useDigitalJoin, useSerialJoin } from '../hooks/useJoin';
import { DIGITAL_JOINS, SERIAL_JOINS } from '../crestron/joins';
import { safeSessionStorage } from '../utils/safeStorage';
import Button from '../components/ui/Button';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';

const sendPulse = (setFn) => {
  setFn(true);
  setTimeout(() => setFn(false), 100);
};

const INPUT_SOURCES = [
  { key: 'airmedia', label: 'Air Media', icon: Cast },
  { key: 'laptop1', label: 'Podium Laptop', icon: Laptop },
  { key: 'laptop2', label: 'Left Laptop', icon: Laptop },
  { key: 'cam1', label: 'Left Camera', icon: Camera },
  { key: 'cam2', label: 'Center Camera', icon: Camera },
  { key: 'cam3', label: 'Right Camera', icon: Camera },
  { key: 'cam4', label: 'Rear Camera', icon: Camera },
];

const LAYOUTS = [
  {
    key: 'discussion',
    num: 1,
    label: 'Discussion Mode',
    digitalJoin: DIGITAL_JOINS.PRES_LAYOUT_DISCUSSION,
    outputs: ['Left Window', 'Center Window', 'Right Window'],
    zones: [
      { id: 'discussion-left',   label: 'Left Window',   narrow: true, className: 'absolute left-0 w-[28%] top-[25%] bottom-[25%]' },
      { id: 'discussion-center', label: 'Center Window',              className: 'absolute top-0 bottom-0 left-[28%] right-[28%]' },
      { id: 'discussion-right',  label: 'Right Window',  narrow: true, className: 'absolute right-0 w-[28%] top-[25%] bottom-[25%]' },
    ],
    preview: 'discussion',
  },
  {
    key: 'full',
    num: 2,
    label: 'Full Window',
    digitalJoin: DIGITAL_JOINS.PRES_LAYOUT_FULL,
    outputs: ['Full Window'],
    zones: [
      { id: 'full-main', label: 'Full Window', className: 'absolute inset-0' },
    ],
    preview: 'full',
  },
  {
    key: 'center',
    num: 3,
    label: 'Center Window',
    digitalJoin: DIGITAL_JOINS.PRES_LAYOUT_CENTER,
    outputs: ['Center Window'],
    zones: [
      { id: 'center-main', label: 'Center Window', className: 'absolute top-0 bottom-0 left-[15%] right-[15%]' },
    ],
    preview: 'center',
  },
  {
    key: 'dual',
    num: 4,
    label: 'Dual Window',
    digitalJoin: DIGITAL_JOINS.PRES_LAYOUT_DUAL,
    outputs: ['Left Window', 'Right Window'],
    zones: [
      { id: 'dual-left',  label: 'Left Window',  className: 'absolute left-0 top-0 bottom-0 w-1/2 pr-1' },
      { id: 'dual-right', label: 'Right Window', className: 'absolute right-0 top-0 bottom-0 w-1/2 pl-1' },
    ],
    preview: 'dual',
  },
  {
    key: 'three-right',
    num: 5,
    label: '3 Window',
    subtitle: 'Asymmetric Left Grid',
    digitalJoin: DIGITAL_JOINS.PRES_LAYOUT_3_RIGHT,
    outputs: ['Main Left', 'Top Right', 'Bottom Right'],
    zones: [
      { id: 'three-right-main',   label: 'Main Left',                  className: 'absolute left-0 top-0 bottom-0 w-[72%] pr-1' },
      { id: 'three-right-top',    label: 'Top Right',    narrow: true, className: 'absolute right-0 top-0 h-1/2 w-[28%] pb-1' },
      { id: 'three-right-bottom', label: 'Bottom Right', narrow: true, className: 'absolute right-0 bottom-0 h-1/2 w-[28%] pt-1' },
    ],
    preview: 'three-right',
  },
  {
    key: 'three-left',
    num: 6,
    label: '3 Window',
    subtitle: 'Asymmetric Right Grid',
    digitalJoin: DIGITAL_JOINS.PRES_LAYOUT_3_LEFT,
    outputs: ['Top Left', 'Bottom Left', 'Main Right'],
    zones: [
      { id: 'three-left-top',    label: 'Top Left',    narrow: true, className: 'absolute left-0 top-0 h-1/2 w-[28%] pb-1' },
      { id: 'three-left-bottom', label: 'Bottom Left', narrow: true, className: 'absolute left-0 bottom-0 h-1/2 w-[28%] pt-1' },
      { id: 'three-left-main',   label: 'Main Right',               className: 'absolute right-0 top-0 bottom-0 w-[72%] pl-1' },
    ],
    preview: 'three-left',
  },
];


const LayoutMiniPreview = ({ layout, active }) => {
  const tone = active ? 'var(--color-primary)' : 'var(--color-border)';
  const fill = active
    ? 'color-mix(in srgb, var(--color-primary) 16%, var(--color-bg-secondary))'
    : 'var(--color-bg)';
  const cellStyle = { backgroundColor: fill, border: `1.5px solid ${tone}`, borderRadius: 4 };

  const Frame = ({ children }) => (
    <div
      className="h-full max-h-full w-auto max-w-full aspect-video rounded-xl p-1.5 mx-auto"
      style={{
        backgroundColor: active
          ? 'color-mix(in srgb, var(--color-primary) 10%, var(--color-bg-secondary))'
          : 'var(--color-bg-secondary)',
        border: `2px solid ${tone}`,
      }}
    >
      <div className="w-full h-full relative">{children}</div>
    </div>
  );

  if (layout.preview === 'discussion') {
    return (
      <Frame>
        <div className="absolute left-0 w-[28%] top-[25%] bottom-[25%]" style={cellStyle} />
        <div className="absolute top-0 bottom-0 left-[28%] right-[28%]" style={cellStyle} />
        <div className="absolute right-0 w-[28%] top-[25%] bottom-[25%]" style={cellStyle} />
      </Frame>
    );
  }

  if (layout.preview === 'full') {
    return (
      <Frame>
        <div className="absolute inset-0" style={cellStyle} />
      </Frame>
    );
  }

  if (layout.preview === 'center') {
    return (
      <Frame>
        <div className="absolute top-0 bottom-0 left-[15%] right-[15%]" style={cellStyle} />
      </Frame>
    );
  }

  if (layout.preview === 'dual') {
    return (
      <Frame>
        <div className="absolute left-0 top-0 bottom-0 w-1/2 pr-1">
          <div className="w-full h-full" style={cellStyle} />
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-1/2 pl-1">
          <div className="w-full h-full" style={cellStyle} />
        </div>
      </Frame>
    );
  }

  if (layout.preview === 'three-right') {
    return (
      <Frame>
        <div className="absolute left-0 top-0 bottom-0 w-[72%] pr-1">
          <div className="w-full h-full" style={cellStyle} />
        </div>
        <div className="absolute right-0 top-0 h-1/2 w-[28%] pb-1">
          <div className="w-full h-full" style={cellStyle} />
        </div>
        <div className="absolute right-0 bottom-0 h-1/2 w-[28%] pt-1">
          <div className="w-full h-full" style={cellStyle} />
        </div>
      </Frame>
    );
  }

  if (layout.preview === 'three-left') {
    return (
      <Frame>
        <div className="absolute left-0 top-0 h-1/2 w-[28%] pb-1">
          <div className="w-full h-full" style={cellStyle} />
        </div>
        <div className="absolute left-0 bottom-0 h-1/2 w-[28%] pt-1">
          <div className="w-full h-full" style={cellStyle} />
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-[72%] pl-1">
          <div className="w-full h-full" style={cellStyle} />
        </div>
      </Frame>
    );
  }

  return (
    <Frame>
      <div className="w-full h-full" style={cellStyle} />
    </Frame>
  );
};

function DraggableInputCard({ id, label, icon: Icon, isPinned, isDragging, onPinClick }) {
  const { attributes, listeners, setNodeRef, isDragging: isActiveDrag } = useDraggable({ id });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => !isActiveDrag && onPinClick(id)}
      className="flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 select-none transition-all duration-200"
      style={{
        background: isPinned
          ? 'linear-gradient(135deg, var(--color-primary-700), var(--color-primary-500))'
          : 'linear-gradient(180deg, var(--color-bg-secondary), color-mix(in srgb, var(--color-bg) 55%, white))',
        borderColor: isPinned ? 'transparent' : 'var(--color-border)',
        color: isPinned ? '#ffffff' : 'var(--color-heading)',
        opacity: isDragging ? 0.3 : 1,
        boxShadow: isPinned
          ? '0 8px 22px color-mix(in srgb, var(--color-primary) 28%, transparent)'
          : '0 6px 18px color-mix(in srgb, var(--color-shadow) 10%, transparent)',
        cursor: isActiveDrag ? 'grabbing' : 'grab',
        touchAction: 'none',
      }}
    >
      <div
        className="rounded-xl p-2 flex-shrink-0"
        style={{
          backgroundColor: isPinned
            ? 'rgba(255,255,255,0.14)'
            : 'color-mix(in srgb, var(--color-primary) 8%, var(--color-bg))',
          border: `1px solid ${isPinned ? 'rgba(255,255,255,0.18)' : 'color-mix(in srgb, var(--color-primary) 10%, var(--color-border))'}`,
        }}
      >
        <Icon className="w-5 h-5 flex-shrink-0" />
      </div>

      <span className="flex-1 text-sm font-semibold leading-tight truncate">{label}</span>

      <div
        className="text-[11px] px-2 py-1 rounded-full flex-shrink-0"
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
  );
}

function DroppableLayoutZone({
  id,
  label,
  narrow = false,
  routedInputIdx,
  onZoneClickRoute,
  isPinActive,
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const routedInput = routedInputIdx !== undefined ? INPUT_SOURCES[routedInputIdx] : null;

  return (
    <div
      ref={setNodeRef}
      onClick={() => onZoneClickRoute(id)}
      className={`rounded-2xl border-2 p-3 flex flex-col justify-between transition-all duration-200 select-none h-full ${
        isPinActive ? 'cursor-pointer' : 'cursor-default'
      }`}
      style={{
        background: isOver
          ? 'linear-gradient(180deg, color-mix(in srgb, var(--color-primary) 10%, var(--color-bg-secondary)), var(--color-bg-secondary))'
          : 'linear-gradient(180deg, var(--color-bg-secondary), color-mix(in srgb, var(--color-bg) 55%, white))',
        borderColor: isOver ? 'var(--color-primary)' : 'var(--color-border)',
        boxShadow: isOver
          ? '0 0 0 2px color-mix(in srgb, var(--color-primary) 22%, transparent), 0 10px 24px color-mix(in srgb, var(--color-primary) 10%, transparent)'
          : '0 6px 18px color-mix(in srgb, var(--color-shadow) 8%, transparent)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-xs touchPanel:text-sm" style={{ color: 'var(--color-heading)' }}>
          {label}
        </span>
        <span
          className="text-[10px] touchPanel:text-[11px] px-2 py-1 rounded-full"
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

      {routedInput && narrow ? (
        <div className="relative mt-2 flex-1 min-h-0">
          <div
            className="w-full h-full flex items-center justify-center rounded-xl overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, var(--color-primary-700), var(--color-primary-500))',
              color: '#ffffff',
              writingMode: 'vertical-lr',
              transform: 'rotate(180deg)',
            }}
          >
            <span className="text-[10px] font-semibold truncate px-1">{routedInput.label}</span>
          </div>
        </div>
      ) : routedInput ? (
        <div
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl mt-2"
          style={{
            background: 'linear-gradient(135deg, var(--color-primary-700), var(--color-primary-500))',
            color: '#ffffff',
          }}
        >
          <ArrowRight className="w-4 h-4 flex-shrink-0 opacity-90" />
          <span className="text-xs touchPanel:text-sm font-semibold flex-1 truncate">{routedInput.label}</span>
        </div>
      ) : (
        <div
          className="text-xs px-3 py-2 rounded-xl mt-2"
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

const PresentationPage = () => {
  const [selectedLayout, setSelectedLayout] = useState(() => safeSessionStorage.getItem('presentationLayout') || 'discussion');
  const [selectedInputIdx, setSelectedInputIdx] = useState(() => {
    const saved = safeSessionStorage.getItem('presentationSelectedInput');
    return saved !== null ? parseInt(saved, 10) : null;
  });
  const [draggedInputIdx, setDraggedInputIdx] = useState(null);
  const [routingMap, setRoutingMap] = useState(() => {
    const saved = safeSessionStorage.getItem('presentationRoutingMap');
    return saved ? JSON.parse(saved) : {};
  });
  const [confidenceTarget, setConfidenceTarget] = useState(() => {
    const saved = safeSessionStorage.getItem('presentationConfidenceTarget');
    return saved !== null ? parseInt(saved, 10) : null;
  });

  const [, sendRoutingCommand] = useSerialJoin(SERIAL_JOINS.VIDEO_ROUTING);
  const [, sendConfidenceRouting] = useSerialJoin(SERIAL_JOINS.CONFIDENCE_MONITOR_ROUTING);

  const [, , sendDiscussionJoin] = useDigitalJoin(DIGITAL_JOINS.PRES_LAYOUT_DISCUSSION);
  const [, , sendFullJoin]       = useDigitalJoin(DIGITAL_JOINS.PRES_LAYOUT_FULL);
  const [, , sendCenterJoin]     = useDigitalJoin(DIGITAL_JOINS.PRES_LAYOUT_CENTER);
  const [, , sendDualJoin]       = useDigitalJoin(DIGITAL_JOINS.PRES_LAYOUT_DUAL);
  const [, , send3RightJoin]     = useDigitalJoin(DIGITAL_JOINS.PRES_LAYOUT_3_RIGHT);
  const [, , send3LeftJoin]      = useDigitalJoin(DIGITAL_JOINS.PRES_LAYOUT_3_LEFT);

  const activeLayout = useMemo(
    () => LAYOUTS.find((layout) => layout.key === selectedLayout) || LAYOUTS[0],
    [selectedLayout]
  );

  useEffect(() => {
    safeSessionStorage.setItem('presentationLayout', selectedLayout);
  }, [selectedLayout]);

  useEffect(() => {
    safeSessionStorage.setItem('presentationRoutingMap', JSON.stringify(routingMap));
  }, [routingMap]);

  useEffect(() => {
    if (selectedInputIdx !== null) {
      safeSessionStorage.setItem('presentationSelectedInput', String(selectedInputIdx));
    } else {
      safeSessionStorage.removeItem('presentationSelectedInput');
    }
  }, [selectedInputIdx]);

  useEffect(() => {
    if (confidenceTarget !== null) {
      safeSessionStorage.setItem('presentationConfidenceTarget', String(confidenceTarget));
    } else {
      safeSessionStorage.removeItem('presentationConfidenceTarget');
    }
  }, [confidenceTarget]);

  const sensors = useSensors(
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 14 } }),
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const layoutJoinSenders = useMemo(() => ({
    discussion:    sendDiscussionJoin,
    full:          sendFullJoin,
    center:        sendCenterJoin,
    dual:          sendDualJoin,
    'three-right': send3RightJoin,
    'three-left':  send3LeftJoin,
  }), [sendDiscussionJoin, sendFullJoin, sendCenterJoin, sendDualJoin, send3RightJoin, send3LeftJoin]);

  const handleLayoutSelect = useCallback((layoutKey) => {
    setSelectedLayout(layoutKey);
    setRoutingMap({});
    sendPulse(layoutJoinSenders[layoutKey]);
  }, [layoutJoinSenders]);

  const sendRoute = useCallback(
    (inputIdx, zoneId) => {
      const zoneIndex = activeLayout.zones.findIndex((zone) => zone.id === zoneId);
      if (zoneIndex === -1) return;
      sendRoutingCommand(`${inputIdx + 1}:${activeLayout.num}:${zoneIndex + 1}`);
    },
    [activeLayout, sendRoutingCommand]
  );

  const clearRoute = useCallback(
    (zoneId) => {
      setRoutingMap((prev) => {
        const next = { ...prev };
        delete next[zoneId];
        return next;
      });

      const zoneIndex = activeLayout.zones.findIndex((zone) => zone.id === zoneId);
      if (zoneIndex !== -1) {
        sendRoutingCommand(`0:${activeLayout.num}:${zoneIndex + 1}`);
      }
    },
    [activeLayout, sendRoutingCommand]
  );

  const handleDragStart = (event) => {
    setSelectedInputIdx(null);
    setDraggedInputIdx(parseInt(event.active.id.toString().replace('input-', ''), 10));
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setDraggedInputIdx(null);
    if (!over || !over.id.toString().startsWith('output-')) return;

    const zoneId = over.id.toString().replace('output-', '');
    const inputIdx = parseInt(active.id.toString().replace('input-', ''), 10);

    setRoutingMap((prev) => ({ ...prev, [zoneId]: inputIdx }));
    sendRoute(inputIdx, zoneId);
  };

  const handleDragCancel = () => setDraggedInputIdx(null);

  const handleInputPin = (inputId) => {
    const idx = parseInt(inputId.toString().replace('input-', ''), 10);
    setSelectedInputIdx((prev) => (prev === idx ? null : idx));
  };

  const handleZoneClickRoute = (zoneId) => {
    if (selectedInputIdx === null) return;

    const alreadyAssigned = routingMap[zoneId] === selectedInputIdx;
    if (alreadyAssigned) {
      clearRoute(zoneId);
    } else {
      setRoutingMap((prev) => ({ ...prev, [zoneId]: selectedInputIdx }));
      sendRoute(selectedInputIdx, zoneId);
    }
  };

  const handleConfidenceClick = (target) => {
    if (selectedInputIdx === null) return;
    setConfidenceTarget(target);
    sendConfidenceRouting(`${selectedInputIdx + 1}:${target}`);
  };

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
          <div className="flex-shrink-0 flex flex-col min-h-0" style={{ width: '184px' }}>
            <Card
              className="flex-1 flex flex-col min-h-0 overflow-hidden"
              style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
            >
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
                  <LayoutGrid className="w-5 h-5 ipad:w-6 ipad:h-6 room-display-title-icon" />
                  <span>Layouts</span>
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto pt-2">
                {LAYOUTS.map((layout) => {
                  const active = selectedLayout === layout.key;
                  return (
                    <button
                      key={layout.key}
                      type="button"
                      onClick={() => handleLayoutSelect(layout.key)}
                      className="flex-1 min-h-0 flex flex-col justify-center rounded-2xl border-2 p-1.5 text-left transition-all duration-200 relative whitespace-nowrap"
                      style={{
                        backgroundColor: active
                          ? 'color-mix(in srgb, var(--color-primary) 22%, var(--color-bg-secondary))'
                          : 'var(--color-bg)',
                        borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                        boxShadow: active
                          ? '0 0 0 1px var(--color-primary), 0 12px 32px color-mix(in srgb, var(--color-primary) 26%, transparent)'
                          : '0 6px 18px color-mix(in srgb, var(--color-shadow) 8%, transparent)',
                        transform: active ? 'translateY(-2px)' : 'none',
                      }}
                    >
                      {active && (
                        <span
                          className="absolute top-2 right-2 z-10 w-3 h-3 rounded-full ring-2 ring-white shadow"
                          style={{ backgroundColor: 'var(--color-primary)' }}
                        />
                      )}

                      <div className="flex-1 min-h-0 flex items-center justify-center w-full">
                        <LayoutMiniPreview layout={layout} active={active} />
                      </div>

                      <div className="mt-1 flex-shrink-0">
                        <p className="text-xs font-semibold leading-tight" style={{ color: 'var(--color-heading)' }}>
                          {layout.label}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          <div className="flex-1 flex flex-col min-h-0 min-w-0">
            <Card
              className="flex-1 flex flex-col min-h-0 overflow-hidden"
              style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
            >
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
                  <Monitor className="w-5 h-5 ipad:w-6 ipad:h-6 room-display-title-icon" />
                  <span>Inputs</span>
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-1 min-h-0 flex flex-col gap-3">
                <div
                  className="rounded-xl px-3 py-2 flex-shrink-0 flex items-center justify-between gap-3"
                  style={{
                    backgroundColor: 'var(--color-bg)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <span className="text-xs font-medium" style={{ color: 'var(--color-text-light)' }}>
                    Active layout
                  </span>
                  <span className="text-xs font-semibold" style={{ color: 'var(--color-heading)' }}>
                    {activeLayout.label}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 flex-1 min-h-0 overflow-auto auto-rows-fr pr-1">
                  {INPUT_SOURCES.map((source, idx) => (
                    <DraggableInputCard
                      key={`input-${idx}`}
                      id={`input-${idx}`}
                      label={source.label}
                      icon={source.icon}
                      isPinned={selectedInputIdx === idx}
                      isDragging={draggedInputIdx === idx}
                      onPinClick={handleInputPin}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex-[1.4] flex flex-col min-h-0 min-w-0 gap-4 touchPanel:gap-5">
            <Card
              className="flex-shrink-0"
              style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
            >
              <CardContent className="flex items-center gap-3 -py-2 -ml-2">
                <Button
                  variant={confidenceTarget === 1 ? 'gradient' : 'secondary'}
                  onClick={() => handleConfidenceClick(1)}
                  className="flex-1 py-3 text-sm font-semibold whitespace-nowrap"
                >
                  Confidence Monitor 1
                </Button>
                <Button
                  variant={confidenceTarget === 2 ? 'gradient' : 'secondary'}
                  onClick={() => handleConfidenceClick(2)}
                  className="flex-1 py-3 text-sm font-semibold whitespace-nowrap"
                >
                  Confidence Monitor 2
                </Button>
              </CardContent>
            </Card>

            {/* <div
              className="flex-shrink-0 flex items-center gap-3 px-4 py-2 rounded-2xl border"
              style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
            >
              <Button
                variant={confidenceTarget === 1 ? 'gradient' : 'secondary'}
                onClick={() => handleConfidenceClick(1)}
                className="flex-1 py-1.5 text-sm font-semibold whitespace-nowrap"
              >
                Confidence Monitor 1
              </Button>
              <Button
                variant={confidenceTarget === 2 ? 'gradient' : 'secondary'}
                onClick={() => handleConfidenceClick(2)}
                className="flex-1 py-1.5 text-sm font-semibold whitespace-nowrap"
              >
                Confidence Monitor 2
              </Button>
            </div> */}

            <Card
              className="flex-1 flex flex-col min-h-0 overflow-hidden"
              style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
            >
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
                  <LayoutGrid className="w-5 h-5 ipad:w-6 ipad:h-6 room-display-title-icon" />
                  <span>Live Layout</span>
                </CardTitle>
              </CardHeader>

              <CardContent className="flex-1 min-h-0">
                <div
                  className="w-full h-full rounded-2xl p-4 relative overflow-hidden"
                  style={{
                    background: 'linear-gradient(180deg, var(--color-bg), color-mix(in srgb, var(--color-bg-secondary) 60%, white))',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  {activeLayout.zones.map((zone) => (
                    <div key={zone.id} className={zone.className}>
                      <DroppableLayoutZone
                        id={`output-${zone.id}`}
                        label={zone.label}
                        narrow={zone.narrow ?? false}
                        routedInputIdx={routingMap[zone.id]}
                        onZoneClickRoute={() => handleZoneClickRoute(zone.id)}
                        isPinActive={selectedInputIdx !== null}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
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
                  const Icon = INPUT_SOURCES[draggedInputIdx].icon;
                  return <Icon className="w-5 h-5 flex-shrink-0" />;
                })()}
                <span className="text-sm font-semibold">{INPUT_SOURCES[draggedInputIdx].label}</span>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
};

export default PresentationPage;