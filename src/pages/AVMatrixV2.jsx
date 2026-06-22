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
import { safeSessionStorage } from '../utils/safeStorage';


// --- Configuration Data - 9 Inputs ---
const INPUT_SOURCES = [
  "Operator 1", "Operator 2", "Operator 3", "Operator 4", "Operator 5",
  "Operator 6", "Operator 7", "Operator 8/Air Media"
];


// --- Layout Configuration Mapping ---
const LAYOUT_OUTPUT_MAP = {
  'full': {
    count: 1,
    outputs: ["Video Wall (Full)"],
    displayMapping: [[0, 1, 2, 3, 4, 5, 6, 7]]
  },
  'individual': {
    count: 8,
    outputs: [
      "Display 1", "Display 2", "Display 3", "Display 4",
      "Display 5", "Display 6", "Display 7", "Display 8"
    ],
    displayMapping: [[0], [1], [2], [3], [4], [5], [6], [7]]
  },
  '2x2': {
    count: 2,
    outputs: ["Left Side (2×2)", "Right Side (2×2)"],
    displayMapping: [[0, 1, 4, 5], [2, 3, 6, 7]]  // ✅ FIXED
  },
  '2x2_left_4_right': {
    count: 5,
    outputs: [
      "Left Display 1", "Left Display 2", "Left Display 3", "Left Display 4",
      "Right Group (2×2)"
    ],
    displayMapping: [[0], [1], [4], [5], [2, 3, 6, 7]]  // ✅ FIXED
  },
  '4_left_2x2_right': {
    count: 5,
    outputs: [
      "Left Group (2×2)",
      "Right Display 1", "Right Display 2", "Right Display 3", "Right Display 4"
    ],
    displayMapping: [[0, 1, 4, 5], [2], [3], [6], [7]]  // ✅ FIXED
  },
  '2_left_2x2_mid_2_right': {
    count: 5,
    outputs: [
      "Left Display 1", "Left Display 2",
      "Middle Group (2×2)",
      "Right Display 1", "Right Display 2"
    ],
    displayMapping: [[0], [4], [1, 2, 5, 6], [3], [7]]  // ✅ FIXED
  }
};
// const LAYOUT_OUTPUT_MAP = {
//   'full': {
//     count: 1,
//     outputs: ["Video Wall (Full)"],
//     displayMapping: [[0, 1, 2, 3, 4, 5, 6, 7]]
//   },
//   'individual': {
//     count: 8,
//     outputs: [
//       "Display 1", "Display 2", "Display 3", "Display 4",
//       "Display 5", "Display 6", "Display 7", "Display 8"
//     ],
//     displayMapping: [[0], [1], [2], [3], [4], [5], [6], [7]]
//   },
//   '2x2': {
//     count: 2,
//     outputs: ["Left Side (2×2)", "Right Side (2×2)"],
//     displayMapping: [[0, 1, 4, 5], [2, 3, 6, 7]]  // ✅ FIXED
//   },
//   '2x2_left_4_right': {
//     count: 5,
//     outputs: [
//       "Left Group (2×2)",
//       "Right Display 1", "Right Display 2", "Right Display 3", "Right Display 4"
//     ],
//     displayMapping: [[0, 1, 4, 5], [2], [3], [6], [7]]  // ✅ FIXED
//   },
//   '4_left_2x2_right': {
//     count: 5,
//     outputs: [
//       "Left Display 1", "Left Display 2", "Left Display 3", "Left Display 4",
//       "Right Group (2×2)"
//     ],
//     displayMapping: [[0], [1], [4], [5], [2, 3, 6, 7]]  // ✅ FIXED
//   },
//   '2_left_2x2_mid_2_right': {
//     count: 5,
//     outputs: [
//       "Left Display 1", "Left Display 2",
//       "Middle Group (2×2)",
//       "Right Display 1", "Right Display 2"
//     ],
//     displayMapping: [[0], [4], [1, 2, 5, 6], [3], [7]]  // ✅ FIXED
//   }
// };

// const LAYOUT_OUTPUT_MAP = {
//   'full': {
//     count: 1,
//     outputs: ["Video Wall (Full)"],
//     displayMapping: [[0, 1, 2, 3, 4, 5, 6, 7]]
//   },
//   'individual': {
//     count: 8,
//     outputs: [
//       "Display 1", "Display 2", "Display 3", "Display 4",
//       "Display 5", "Display 6", "Display 7", "Display 8"
//     ],
//     displayMapping: [[0], [1], [2], [3], [4], [5], [6], [7]]
//   },
//   '2x2': {
//     count: 2,
//     outputs: ["Left Side (2×2)", "Right Side (2×2)"],
//     displayMapping: [[0, 1, 2, 3], [4, 5, 6, 7]]
//   },
//   '2x2_left_4_right': {
//     count: 5,
//     outputs: [
//       "Left Group (2×2)",
//       "Right Display 1", "Right Display 2", "Right Display 3", "Right Display 4"
//     ],
//     displayMapping: [[0, 1, 2, 3], [4], [5], [6], [7]]
//   },
//   '4_left_2x2_right': {
//     count: 5,
//     outputs: [
//       "Left Display 1", "Left Display 2", "Left Display 3", "Left Display 4",
//       "Right Group (2×2)"
//     ],
//     displayMapping: [[0], [1], [2], [3], [4, 5, 6, 7]]
//   },
//   '2_left_2x2_mid_2_right': {
//     count: 5,
//     outputs: [
//       "Left Display 1", "Left Display 2",
//       "Middle Group (2×2)",
//       "Right Display 1", "Right Display 2"
//     ],
//     displayMapping: [[0], [1], [2, 3, 4, 5], [6], [7]]
//   }
// };


const CUSTOM_COLORS = {
  dragPrimary: "blue-600",
  pinPrimary: "green-600",
};


// --- Smart Routing Migration Function ---
function migrateRouting(oldRoutingMap, oldLayout, newLayout, oldOutputs, newOutputs) {
  console.log('🔄 Migrating routing from', oldLayout, 'to', newLayout);
  console.log('📥 Old routing:', oldRoutingMap);

  const newRoutingMap = {};
  const oldLayoutConfig = LAYOUT_OUTPUT_MAP[oldLayout];
  const newLayoutConfig = LAYOUT_OUTPUT_MAP[newLayout];

  if (!oldLayoutConfig || !newLayoutConfig) {
    console.warn('⚠️ Invalid layout config, returning empty routing');
    return {};
  }

  // Build reverse map: display index → input index
  const displayToInput = new Array(8).fill(undefined);

  Object.entries(oldRoutingMap).forEach(([outputIdx, inputIdx]) => {
    const outputIndex = parseInt(outputIdx, 10);
    const displays = oldLayoutConfig.displayMapping[outputIndex] || [];
    displays.forEach(displayIdx => {
      displayToInput[displayIdx] = inputIdx;
    });
  });

  console.log('🗺️ Display to Input mapping:', displayToInput);

  // Map to new outputs
  newLayoutConfig.displayMapping.forEach((displays, newOutputIdx) => {
    const assignedInput = displays.map(d => displayToInput[d]).find(input => input !== undefined);

    if (assignedInput !== undefined) {
      newRoutingMap[newOutputIdx] = assignedInput;
    }
  });

  console.log('📤 New routing:', newRoutingMap);
  return newRoutingMap;
}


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
        px-4 py-4 md:px-5 md:py-5 touchPanel:px-6 touchPanel:py-6 
        rounded-xl shadow-md border-2 cursor-grab 
        text-sm md:text-base touchPanel:text-xl 
        select-none transition-all duration-200 ease-in-out relative
        flex flex-col items-center justify-center gap-2 touchPanel:gap-3
        ${isPinned 
          ? 'bg-green-600 text-white border-green-400 font-bold shadow-lg shadow-green-900/50' 
          : isDragging 
          ? 'bg-primary text-white border-primary font-semibold shadow-lg' 
          : 'bg-white text-heading border-primary-200 hover:bg-gray-50 hover:shadow-lg'
        }
        ${isDragging ? 'opacity-40' : 'opacity-100'}
      `}
      title={
        isPinned
          ? 'Click to deselect (Unpin)'
          : 'Click to select (Pin) for multicast routing'
      }
    >
      <Monitor 
        size={24} 
        className={`touchPanel:w-8 touchPanel:h-8 ${
          isPinned || isDragging ? 'text-white' : 'text-primary'
        }`} 
      />
      <span className="break-words text-center font-semibold">{label}</span>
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
        touchPanel:max-w-[590px]
        ${
          isOver
            ? 'bg-blue-600/10 shadow-md shadow-blue-600/30 border-blue-600'
            : isPinned
            ? 'cursor-pointer hover:bg-gray-100 border-gray-200'
            : 'hover:bg-gray-100 border-gray-300'
        }
      `}
      title={
        isPinned
          ? 'Click to toggle route for pinned source.'
          : 'Drag a source here.'
      }
    >
      <div className="font-semibold text-heading min-w-[150px] text-sm md:text-base touchPanel:text-xl">
        {output}
      </div>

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
  const [currentLayout, setCurrentLayout] = useState(() => {
    const savedLayout = safeSessionStorage.getItem('videoWallLayout');
    return savedLayout || 'individual';
  });

  const [outputDestinations, setOutputDestinations] = useState(() => {
    const layoutConfig = LAYOUT_OUTPUT_MAP[currentLayout];
    return layoutConfig ? layoutConfig.outputs : LAYOUT_OUTPUT_MAP.individual.outputs;
  });

  const [routingMap, setRoutingMap] = useState(() => {
    try {
      const saved = safeSessionStorage.getItem('avmatrix_routing_map');
      const savedLayout = safeSessionStorage.getItem('avmatrix_layout');

      if (!saved) return {};

      const parsed = JSON.parse(saved);

      if (typeof parsed !== 'object' || Array.isArray(parsed)) {
        console.warn('⚠️ Invalid routing map structure in storage, using default');
        safeSessionStorage.removeItem('avmatrix_routing_map');
        return {};
      }

      const layoutConfig = LAYOUT_OUTPUT_MAP[currentLayout];
      const expectedOutputCount = layoutConfig ? layoutConfig.count : 8;

      const isValid = Object.entries(parsed).every(([key, value]) => {
        const outputIdx = parseInt(key, 10);
        const inputIdx = value;
        return (
          !isNaN(outputIdx) &&
          outputIdx >= 0 && outputIdx < expectedOutputCount &&
          typeof inputIdx === 'number' &&
          inputIdx >= 0 && inputIdx < INPUT_SOURCES.length
        );
      });

      if (!isValid) {
        console.warn('⚠️ Invalid routing map data in storage, using default');
        safeSessionStorage.removeItem('avmatrix_routing_map');
        return {};
      }

      if (savedLayout && savedLayout !== currentLayout) {
        console.log('🔄 Layout changed from', savedLayout, 'to', currentLayout, '- migrating routing');
        const oldOutputs = LAYOUT_OUTPUT_MAP[savedLayout]?.outputs || [];
        return migrateRouting(parsed, savedLayout, currentLayout, oldOutputs, outputDestinations);
      }

      console.log('✅ Restored routing map from session storage:', parsed);
      return parsed;
    } catch (error) {
      console.error('❌ Failed to restore routing map from session storage:', error);
      safeSessionStorage.removeItem('avmatrix_routing_map');
      return {};
    }
  });

  const [selectedInputIdx, setSelectedInputIdx] = useState(() => {
    try {
      const saved = safeSessionStorage.getItem('avmatrix_selected_input');
      if (saved === null) return null;

      const parsed = parseInt(saved, 10);
      if (isNaN(parsed) || parsed < 0 || parsed >= INPUT_SOURCES.length) {
        console.warn('⚠️ Invalid selected input in storage, using default');
        safeSessionStorage.removeItem('avmatrix_selected_input');
        return null;
      }

      return parsed;
    } catch (error) {
      console.error('❌ Failed to restore selected input from session storage:', error);
      safeSessionStorage.removeItem('avmatrix_selected_input');
      return null;
    }
  });

  const [draggedInputIdx, setDraggedInputIdx] = useState(null);

  const customPrimaryColor = CUSTOM_COLORS.dragPrimary;

  const [, sendRoutingCommand] = useSerialJoin(SERIAL_JOINS.AVMATRIX_ROUTING);

  // Listen for Video Wall layout changes
  useEffect(() => {
    const checkLayoutChange = () => {
      const newLayout = safeSessionStorage.getItem('videoWallLayout');

      if (newLayout && newLayout !== currentLayout) {
        console.log('🎬 Video Wall layout changed:', currentLayout, '→', newLayout);

        const oldOutputs = outputDestinations;
        const newLayoutConfig = LAYOUT_OUTPUT_MAP[newLayout];

        if (newLayoutConfig) {
          const newOutputs = newLayoutConfig.outputs;

          const migratedRouting = migrateRouting(
            routingMap,
            currentLayout,
            newLayout,
            oldOutputs,
            newOutputs
          );

          setRoutingMap(migratedRouting);
          setOutputDestinations(newOutputs);
          setCurrentLayout(newLayout);

          safeSessionStorage.setItem('avmatrix_routing_map', JSON.stringify(migratedRouting));
          safeSessionStorage.setItem('avmatrix_layout', newLayout);
        }
      }
    };

    checkLayoutChange();
    const interval = setInterval(checkLayoutChange, 500);

    return () => clearInterval(interval);
  }, [currentLayout, routingMap, outputDestinations]);

  // Save to sessionStorage when state changes
  useEffect(() => {
    safeSessionStorage.setItem('avmatrix_routing_map', JSON.stringify(routingMap));
    safeSessionStorage.setItem('avmatrix_layout', currentLayout);
    console.log('💾 AV Matrix: Routing map saved to sessionStorage', routingMap);
  }, [routingMap, currentLayout]);

  useEffect(() => {
    if (selectedInputIdx !== null) {
      safeSessionStorage.setItem('avmatrix_selected_input', selectedInputIdx.toString());
      console.log('💾 AV Matrix: Selected input saved to sessionStorage', selectedInputIdx);
    } else {
      safeSessionStorage.removeItem('avmatrix_selected_input');
      console.log('🗑️ AV Matrix: Selected input cleared from sessionStorage');
    }
  }, [selectedInputIdx]);

  // Helper to update last routed input for Audio Page sync
  const updateLastRoutedInput = (inputIdx) => {
    safeSessionStorage.setItem('lastRoutedAVInput', inputIdx.toString());
    safeSessionStorage.setItem('lastRoutedAVInputTimestamp', Date.now().toString());
    safeSessionStorage.setItem('avMatrixControlActive', 'true'); // Flag for sync
    console.log('🔗 AV Matrix → Audio Sync: Last routed input set to', inputIdx);
  };

  // 🆕 Helper to send specific input clear signal to Audio Page
  const sendClearSignalToAudio = (clearedInputIdx) => {
    if (clearedInputIdx !== undefined) {
      safeSessionStorage.setItem('lastRoutedAVInput', `clear:${clearedInputIdx}`);
      safeSessionStorage.setItem('lastRoutedAVInputTimestamp', Date.now().toString());
      safeSessionStorage.setItem('avMatrixControlActive', 'true'); // Flag for sync
      console.log('🗑️ AV Matrix → Audio Sync: Clear signal sent for input', clearedInputIdx);
    }
  };

  // Send routing command as JSON via serial join 
  const sendRouting = (inputIdx, outputIdx) => {
    const layoutConfig = LAYOUT_OUTPUT_MAP[currentLayout];
    const displayMapping = layoutConfig.displayMapping[outputIdx] || [];

    displayMapping.forEach(displayIdx => {
      const routingData = {
        [inputIdx + 1]: displayIdx + 1
      };
      const jsonCommand = JSON.stringify(routingData);
      console.log(`📤 AV Matrix Routing: Input ${inputIdx + 1} → Display ${displayIdx + 1}`, jsonCommand);
      sendRoutingCommand(jsonCommand);
    });

    // Update last routed input for Audio Page synchronization
    updateLastRoutedInput(inputIdx);
  };

  // Send clear command (input: 0) to backend
  const sendClearRouting = (outputIdx) => {
    const layoutConfig = LAYOUT_OUTPUT_MAP[currentLayout];
    const displayMapping = layoutConfig.displayMapping[outputIdx] || [];

    // 🆕 Get the input that was assigned to this output BEFORE clearing
    const clearedInputIdx = routingMap[outputIdx];

    displayMapping.forEach(displayIdx => {
      const routingData = {
        0: displayIdx + 1
      };
      const jsonCommand = JSON.stringify(routingData);
      console.log(`🗑️ AV Matrix Clear: Display ${displayIdx + 1}`, jsonCommand);
      sendRoutingCommand(jsonCommand);
    });

    // 🆕 Send clear signal for the specific input that was removed
    sendClearSignalToAudio(clearedInputIdx);
  };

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

    setRoutingMap((prev) => ({
      ...prev,
      [outputIdx]: inputIdx,
    }));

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
      setRoutingMap((prev) => {
        const copy = { ...prev };
        delete copy[outputIdx];
        return copy;
      });

      sendClearRouting(outputIdx);
    } else {
      setRoutingMap((prev) => ({
        ...prev,
        [outputIdx]: selectedInputIdx
      }));

      sendRouting(selectedInputIdx, outputIdx);
    }
  };

  const clearRoute = (outputIdx) => {
    setRoutingMap((prev) => {
      const copy = { ...prev };
      delete copy[outputIdx];
      return copy;
    });

    sendClearRouting(outputIdx);
  };

  return (
    <div className={`h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-110px)] w-full bg-theme-bg overflow-hidden ${
      sidebarEnabled ? 'mr-32 touchPanel:mr-44' : 'mr-0'
    }`}>
      <div className="h-full w-full p-6 touchPanel:p-8 touchPanel:-mt-5 flex gap-6 touchPanel:gap-8 max-w-full">
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
          modifiers={[restrictToWindowEdges]}
        >

        <div className="flex-[3] bg-white border border-gray-100 rounded-xl shadow-lg px-6 py-6 touchPanel:px-10 touchPanel:py-8 flex flex-col justify-between touchPanel:mb-5 overflow-hidden relative will-change-transform">
          <h2 className="flex items-center justify-center gap-2 text-primary text-2xl touchPanel:text-xl font-bold mb-6">
            <Monitor className="w-6 h-6 touchPanel:w-7 touchPanel:h-7" />
            <span>Input</span>
          </h2>

          <div
            className="grid grid-cols-2 gap-3 touchPanel:gap-4 p-2 touchPanel:p-3 rounded max-h-full overflow-y-auto overflow-x-hidden"
            style={{ flex: 1, touchAction: 'pan-y' }}
          >
            {INPUT_SOURCES.map((input, idx) => (
              <DraggableSourceItem
                key={`input-${idx}`}
                id={`input-${idx}`}
                label={input}
                isDragging={draggedInputIdx === idx}
                isPinned={selectedInputIdx === idx}
                onPinClick={handleInputPin}
              />
            ))}
          </div>
        </div>

        <div className="flex-[2] bg-white border border-gray-100 rounded-xl shadow-lg px-6 py-6 touchPanel:px-10 touchPanel:py-8 flex flex-col justify-between touchPanel:mb-5 relative will-change-transform">
          <h2 className="flex items-center justify-center gap-2 text-primary text-2xl touchPanel:text-xl font-bold mb-6">
            <Grid2X2 className="w-6 h-6 touchPanel:w-7 touchPanel:h-7" />
            <span>Output</span>
            <span className="text-sm font-normal text-gray-500 ml-2">
              ({currentLayout.replace(/_/g, ' ').toUpperCase()})
            </span>
          </h2>

          <div className="flex flex-col gap-3 md:gap-4 touchPanel:gap-5 overflow-y-auto flex-1">
            {outputDestinations.map((output, idx) => {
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

          <DragOverlay 
            dropAnimation={null}
            style={{
              transformOrigin: '0 0',
              position: 'fixed',
            }}
          >
            {draggedInputIdx !== null ? (
              <div
                className="
                  px-4 py-4 md:px-5 md:py-5 touchPanel:px-6 touchPanel:py-6
                  rounded-xl shadow-lg border-2 cursor-grabbing 
                  text-sm md:text-base touchPanel:text-xl
                  select-none transition-all duration-200 ease-in-out relative
                  bg-primary text-white border-primary
                  font-bold shadow-blue-900/50
                  flex flex-col items-center justify-center gap-2 touchPanel:gap-3
                  opacity-90
                "
              >
                <Monitor size={24} className="touchPanel:w-8 touchPanel:h-8 text-white" />
                <span className="break-words text-center font-semibold">
                  {INPUT_SOURCES[draggedInputIdx]}
                </span>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}