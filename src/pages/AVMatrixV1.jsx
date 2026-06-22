import { useState, useEffect } from "react";
import {
  DndContext,
  useDroppable,
  useDraggable,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragOverlay
} from "@dnd-kit/core";
import { restrictToWindowEdges } from "@dnd-kit/modifiers";
import { Monitor, Grid2X2, X } from 'lucide-react';
import { useSerialJoin } from '../hooks/useJoin';
import { SERIAL_JOINS } from '../crestron/joins';
import { safeHybridStorage } from '../utils/safeStorage';


// --- Configuration Data - 9 Inputs × 8 Outputs ---
const INPUT_SOURCES = [
  "Input 1", "Input 2", "Input 3", "Input 4", "Input 5",
  "Input 6", "Input 7", "Input 8", "Input 9"
];

const OUTPUT_DESTINATIONS = [
  "Output 1", "Output 2", "Output 3", "Output 4",
  "Output 5", "Output 6", "Output 7", "Output 8"
];

const CUSTOM_COLORS = {
  dragPrimary: "blue-600",
  pinPrimary: "green-600",
};


// --- Draggable Item Component (Input Source) ---
function DraggableSourceItem({
  id,
  label,
  isDragging,
  isPinned,
  onPinClick,
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging: isItemDragging } =
    useDraggable({ id });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: isItemDragging ? 1000 : 'auto',
        opacity: isItemDragging ? 0 : 1,
      }
    : {
        opacity: isItemDragging ? 0 : 1,
      };

  const backgroundColor = isPinned
    ? CUSTOM_COLORS.pinPrimary
    : isDragging
    ? CUSTOM_COLORS.dragPrimary
    : "gray-100";

  const borderColor = isPinned ? "green-400" : "green-400";
  const textColor = isPinned || isDragging ? "white" : "gray-900";

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={style}
      onClick={(e) => {
        if (!isItemDragging) {
          onPinClick(id);
        }
      }}
      className={`
        px-4 py-3 md:px-5 md:py-4 touchPanel:px-6 touchPanel:py-5 rounded shadow-md border cursor-grab text-sm md:text-base touchPanel:text-xl select-none transition-all duration-200 ease-in-out relative
        bg-${backgroundColor} text-${textColor} border-${borderColor}
        ${!isPinned && 'hover:bg-gray-200'}
        ${isPinned ? 'font-bold shadow-lg shadow-green-900/50' : ''}
        ${isDragging ? 'opacity-40' : 'opacity-100'}
        flex items-center justify-between gap-2
      `}
      title={
        isPinned
          ? 'Click to deselect (Unpin)'
          : 'Click to select (Pin) for multicast routing'
      }
    >
      <span className="break-words flex-1 min-w-0">{label}</span>
    </div>
  );
}


// --- Droppable Output Component ---
function DroppableOutput({
  id,
  output,
  idx,
  routedInputIdx,
  routedInputLabel,
  onClearRoute,
  isPinned,
  onOutputClickRoute,
  pinnedInputIdx
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  const isRoutedToPinned = routedInputIdx === pinnedInputIdx;

  const borderColor = isOver
    ? CUSTOM_COLORS.dragPrimary
    : isPinned
    ? 'gray-200'
    : 'gray-300';

  return (
    <div
      ref={setNodeRef}
      onClick={() => onOutputClickRoute(idx)}
      className={`
        rounded-lg border-2
        p-2 md:p-3 touchPanel:p-5
        min-h-[75px] md:min-h-[90px] touchPanel:min-h-[120px]
        h-auto flex-shrink-0 bg-gray-50 flex flex-col justify-start
        gap-2 md:gap-3 touchPanel:gap-4
        transition-colors duration-200 ease-in-out
        border-${borderColor}
        touchPanel:max-w-[590px]
        ${
          isOver
            ? 'bg-blue-600/10 shadow-md shadow-blue-600/30'
            : isPinned
            ? 'cursor-pointer hover:bg-gray-100'
            : 'hover:bg-gray-100'
        }
      `}
      title={
        isPinned
          ? 'Click to toggle route for pinned source.'
          : 'Drag a source here.'
      }
    >
      {/* Destination Label */}
      <div
        className="font-semibold text-gray-900 min-w-[150px] text-sm md:text-base touchPanel:text-xl"
      >
        {idx + 1}. {output}
      </div>

      {/* Routed Source Display */}
      <div className="flex flex-wrap items-start gap-2 w-full content-start">
        {routedInputIdx !== undefined ? (
          <div
            className={`
              flex flex-wrap items-center gap-1 px-3 py-1 md:px-4 md:py-2 touchPanel:px-4 touchPanel:py-2 rounded font-semibold text-sm md:text-base touchPanel:text-xl select-none w-full
              ${
                isRoutedToPinned
                  ? 'bg-green-600 text-white shadow-md shadow-green-900/50'
                  : 'bg-blue-600 text-white'
              }
            `}
          >
            <span className="break-words flex-1 min-w-0">
              {routedInputLabel}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClearRoute(idx);
              }}
              title={`Remove ${routedInputLabel} from ${output}`}
              className="hover:bg-white/20 rounded-full p-0.5 md:p-0.5 touchPanel:p-1 flex-shrink-0"
              type="button"
            >
              <X
                className="w-3.5 h-3.5 md:w-4 md:h-4 touchPanel:w-5 touchPanel:h-5"
              />
            </button>
          </div>
        ) : (
          <div
            className="text-red-600 italic bg-red-50 border border-red-200 px-3 md:px-4 touchPanel:px-4 rounded font-bold text-sm md:text-base touchPanel:text-xl select-none"
          >
            No Selection
          </div>
        )}
      </div>
    </div>
  );
}


// --- Main AVMatrixPage Component ---
export default function AVMatrixPage({ sidebarEnabled = false }) {
  // Initialize state from hybrid storage with validation (survives app restart)
  const [routingMap, setRoutingMap] = useState(() => {
    try {
      const saved = safeHybridStorage.getItem('avmatrix_routing_map');
      if (!saved) return {};

      const parsed = JSON.parse(saved);

      // Validate structure
      if (typeof parsed !== 'object' || Array.isArray(parsed)) {
        console.warn('⚠️ Invalid routing map structure in storage, using default');
        safeHybridStorage.removeItem('avmatrix_routing_map');
        return {};
      }

      // Validate all keys are numbers and values are valid input indices
      const isValid = Object.entries(parsed).every(([key, value]) => {
        const outputIdx = parseInt(key, 10);
        const inputIdx = value;
        return (
          !isNaN(outputIdx) &&
          outputIdx >= 0 && outputIdx < OUTPUT_DESTINATIONS.length &&
          typeof inputIdx === 'number' &&
          inputIdx >= 0 && inputIdx < INPUT_SOURCES.length
        );
      });

      if (!isValid) {
        console.warn('⚠️ Invalid routing map data in storage, using default');
        safeHybridStorage.removeItem('avmatrix_routing_map');
        return {};
      }

      console.log('✅ Restored routing map from storage:', parsed);
      return parsed;
    } catch (error) {
      console.error('❌ Failed to restore routing map from storage:', error);
      safeHybridStorage.removeItem('avmatrix_routing_map');
      return {};
    }
  });

  const [selectedInputIdx, setSelectedInputIdx] = useState(() => {
    try {
      const saved = safeHybridStorage.getItem('avmatrix_selected_input');
      if (saved === null) return null;

      const parsed = parseInt(saved, 10);
      if (isNaN(parsed) || parsed < 0 || parsed >= INPUT_SOURCES.length) {
        console.warn('⚠️ Invalid selected input in storage, using default');
        safeHybridStorage.removeItem('avmatrix_selected_input');
        return null;
      }

      return parsed;
    } catch (error) {
      console.error('❌ Failed to restore selected input from storage:', error);
      safeHybridStorage.removeItem('avmatrix_selected_input');
      return null;
    }
  });

  const [draggedInputIdx, setDraggedInputIdx] = useState(null);

  const customPrimaryColor = CUSTOM_COLORS.dragPrimary;

  // Serial join for routing — send "input:output", receive same format from backend.
  // Synced join: backend echoes are accepted only while connected (see useJoin model).
  const [lastReceivedRouting, sendRoutingCommand] = useSerialJoin(SERIAL_JOINS.AVMATRIX_ROUTING);

  // Persist to hybrid storage (localStorage-first → survives app close/reopen).
  useEffect(() => {
    safeHybridStorage.setItem('avmatrix_routing_map', JSON.stringify(routingMap));
    console.log('💾 AV Matrix: Routing map saved', routingMap);
  }, [routingMap]);

  useEffect(() => {
    if (selectedInputIdx !== null) {
      safeHybridStorage.setItem('avmatrix_selected_input', selectedInputIdx.toString());
      console.log('💾 AV Matrix: Selected input saved', selectedInputIdx);
    } else {
      safeHybridStorage.removeItem('avmatrix_selected_input');
      console.log('🗑️ AV Matrix: Selected input cleared');
    }
  }, [selectedInputIdx]);

  // Listen for external storage changes (e.g., other views writing the same keys)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'avmatrix_routing_map' && e.newValue) {
        const newRoutingMap = JSON.parse(e.newValue);
        setRoutingMap(newRoutingMap);
        console.log('🔄 AV Matrix: Routing map updated from external source', newRoutingMap);
      }

      if (e.key === 'avmatrix_selected_input') {
        const newSelectedInput = e.newValue !== null ? parseInt(e.newValue, 10) : null;
        setSelectedInputIdx(newSelectedInput);
        console.log('🔄 AV Matrix: Selected input updated from external source', newSelectedInput);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Send routing as "input:output" string (1-based), e.g. "1:2"
  const sendRouting = (inputIdx, outputIdx) => {
    const routingStr = `${inputIdx + 1}:${outputIdx + 1}`;
    console.log(`📤 AV Matrix Routing: Input ${inputIdx + 1} → Output ${outputIdx + 1} — "${routingStr}"`);
    sendRoutingCommand(routingStr);
  };

  // Send clear as "0:output" string (1-based), e.g. "0:3"
  const sendClearRouting = (outputIdx) => {
    const routingStr = `0:${outputIdx + 1}`;
    console.log(`📤 AV Matrix Clear: Output ${outputIdx + 1} cleared — "${routingStr}"`);
    sendRoutingCommand(routingStr);
  };

  // Apply routing received from backend ("input:output" string)
  // Supports clear format "0:output"
  useEffect(() => {
    if (!lastReceivedRouting) return;
    const parts = lastReceivedRouting.split(':');
    if (parts.length === 2) {
      const input = parseInt(parts[0], 10);
      const output = parseInt(parts[1], 10);

      if (isNaN(input) || isNaN(output) || output < 1) return;

      if (input === 0) {
        console.log(`📥 AV Matrix: Backend cleared Output ${output}`);
        setRoutingMap(prev => {
          const copy = { ...prev };
          delete copy[output - 1];
          return copy;
        });
        return;
      }

      if (input >= 1) {
        console.log(`📥 AV Matrix: Backend confirmed Input ${input} → Output ${output}`);
        setRoutingMap(prev => ({ ...prev, [output - 1]: input - 1 }));
      }
    }
  }, [lastReceivedRouting]);

  // Updated sensors with better activation constraints
  const sensors = useSensors(
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 10 },
    }),
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDragStart = (event) => {
    setSelectedInputIdx(null);
    const inputIdx = parseInt(
      event.active.id.toString().replace('input-', ''),
      10
    );
    setDraggedInputIdx(inputIdx);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setDraggedInputIdx(null);

    if (!over || !over.id.toString().startsWith('output-')) {
      return;
    }

    const outputIdx = parseInt(
      over.id.toString().replace('output-', ''),
      10
    );
    const inputIdx = parseInt(
      active.id.toString().replace('input-', ''),
      10
    );

    // Update UI state
    setRoutingMap((prev) => ({
      ...prev,
      [outputIdx]: inputIdx,
    }));

    // Send backend routing command
    sendRouting(inputIdx, outputIdx);
  };

  const handleDragCancel = () => {
    setDraggedInputIdx(null);
  };

  const handleInputPin = (inputId) => {
    const inputIdx = parseInt(inputId.toString().replace('input-', ''), 10);
    setSelectedInputIdx((prev) => (prev === inputIdx ? null : inputIdx));
  };

  const handleOutputClickRoute = (outputIdx) => {
    if (selectedInputIdx === null) return;

    const isCurrentlyRouted = routingMap[outputIdx] === selectedInputIdx;

    if (isCurrentlyRouted) {
      // Clear route
      setRoutingMap((prev) => {
        const copy = { ...prev };
        delete copy[outputIdx];
        return copy;
      });

      // Send backend clear command
      sendClearRouting(outputIdx);
    } else {
      // Set new route
      setRoutingMap((prev) => ({
        ...prev,
        [outputIdx]: selectedInputIdx
      }));

      // Send backend routing command
      sendRouting(selectedInputIdx, outputIdx);
    }
  };

  const clearRoute = (outputIdx) => {
    setRoutingMap((prev) => {
      const copy = { ...prev };
      delete copy[outputIdx];
      return copy;
    });

    // Send backend clear command
    sendClearRouting(outputIdx);
  };

  return (
    <div className="h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-110px)] w-full bg-theme-bg overflow-hidden">
      <div className="h-full w-full p-6 touchPanel:p-8 touchPanel:-mt-5 flex gap-6 touchPanel:gap-8 max-w-full">
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
          modifiers={[restrictToWindowEdges]}
        >
          {/* Left Panel: Input Sources */}
          <div className="flex-[3] bg-white border border-gray-100 rounded-xl shadow-lg px-6 py-6 touchPanel:px-10 touchPanel:py-8 flex flex-col justify-between touchPanel:mb-5 overflow-hidden relative will-change-transform">
            <h2
              className="text-xl md:text-2xl touchPanel:text-2xl font-extrabold mb-6 flex items-center gap-2 text-heading"
            >
              <Monitor
                className={`w-7 h-7 md:w-8 md:h-8 touchPanel:w-8 touchPanel:h-8 text-${customPrimaryColor}`}
              />{' '}
              Input Sources
            </h2>

            <div
              className="grid grid-cols-2 gap-2 touchPanel:gap-4 p-2 touchPanel:p-3 rounded max-h-full overflow-y-auto overflow-x-hidden"
              style={{ flex: 1, touchAction: 'pan-y' }}
            >
              {INPUT_SOURCES.map((input, idx) => (
                <DraggableSourceItem
                  key={`input-${idx}`}
                  id={`input-${idx}`}
                  label={`${idx + 1}. ${input}`}
                  isDragging={draggedInputIdx === idx}
                  isPinned={selectedInputIdx === idx}
                  onPinClick={handleInputPin}
                />
              ))}
            </div>
          </div>

          {/* Right Panel: Output Destinations */}
          <div className="flex-[2] bg-white border border-gray-100 rounded-xl shadow-lg px-6 py-6 touchPanel:px-10 touchPanel:py-8 flex flex-col justify-between touchPanel:mb-5 relative will-change-transform">
            <h2
              className="text-xl md:text-2xl touchPanel:text-2xl font-extrabold mb-6 flex items-center gap-2 text-heading"
            >
              <Grid2X2
                className={`w-7 h-7 md:w-8 md:h-8 touchPanel:w-8 touchPanel:h-8 text-${customPrimaryColor}`}
              />{' '}
              Output Destinations
            </h2>
            <div
              className="flex flex-col gap-3 md:gap-4 touchPanel:gap-5 overflow-y-auto flex-1"
            >
              {OUTPUT_DESTINATIONS.map((output, idx) => {
                const routedInputIdx = routingMap[idx];
                const routedInputLabel =
                  routedInputIdx !== undefined
                    ? INPUT_SOURCES[routedInputIdx]
                    : undefined;

                return (
                  <DroppableOutput
                    key={`output-${idx}`}
                    id={`output-${idx}`}
                    output={output}
                    idx={idx}
                    routedInputIdx={routedInputIdx}
                    routedInputLabel={routedInputLabel}
                    onClearRoute={clearRoute}
                    isPinned={selectedInputIdx !== null}
                    pinnedInputIdx={selectedInputIdx}
                    onOutputClickRoute={handleOutputClickRoute}
                  />
                );
              })}
            </div>
          </div>

          {/* DragOverlay */}
          <DragOverlay
            dropAnimation={null}
            style={{
              transformOrigin: '0 0',
              position: 'fixed',
            }}
          >
            {draggedInputIdx !== null ? (
              <div
                className={`
                  px-4 py-3 md:px-5 md:py-4 touchPanel:px-6 touchPanel:py-5
                  rounded shadow-md border cursor-grabbing text-sm md:text-base touchPanel:text-xl
                  select-none transition-all duration-200 ease-in-out relative
                  bg-${CUSTOM_COLORS.dragPrimary} text-white border-${CUSTOM_COLORS.dragPrimary}
                  font-bold shadow-lg shadow-blue-900/50
                  flex items-center justify-between gap-2
                  opacity-90
                `}
              >
                <span className="break-words flex-1 min-w-0">
                  {draggedInputIdx + 1}. {INPUT_SOURCES[draggedInputIdx]}
                </span>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}