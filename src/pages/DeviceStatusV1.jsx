import { useState, useEffect, useRef } from 'react';
import { Monitor, CheckCircle, XCircle, RefreshCw, Bug, ChevronDown, ChevronUp } from 'lucide-react';
import { useSerialJoin, useDigitalJoin } from '../hooks/useJoin';
import { SERIAL_JOINS, DIGITAL_JOINS } from '../crestron/joins';

// ─── Mock Data ───────────────────────────────────────────────────────────────
const MOCK_DEVICES = [
  { id: 1,  name: 'Conference Room Display',  ip: '192.168.1.101', status: 'online'  },
  { id: 2,  name: 'Boardroom Projector',       ip: '192.168.1.102', status: 'online'  },
  { id: 3,  name: 'Reception TV',              ip: '192.168.1.103', status: 'offline' },
  { id: 4,  name: 'Lobby Digital Signage',     ip: '192.168.1.104', status: 'online'  },
  { id: 5,  name: 'Training Room Display A',   ip: '192.168.1.105', status: 'online'  },
  { id: 6,  name: 'Training Room Display B',   ip: '192.168.1.106', status: 'offline' },
  { id: 7,  name: 'Executive AV Controller',   ip: '192.168.1.107', status: 'online'  },
  { id: 8,  name: 'Huddle Room Camera',        ip: '192.168.1.108', status: 'online'  },
  { id: 9,  name: 'Main Stage Display',        ip: '192.168.1.109', status: 'offline' },
  { id: 10, name: 'Cafeteria Screen',          ip: '192.168.1.110', status: 'online'  },
];
// ─────────────────────────────────────────────────────────────────────────────

const DeviceStatusPage = ({ sidebarEnabled = false }) => {
  const [devicesJson] = useSerialJoin(SERIAL_JOINS.DEVICE_STATUS_LIST, '');
  const [, , sendRefreshPulse] = useDigitalJoin(DIGITAL_JOINS.DEVICE_STATUS_REFRESH);
  const [devices, setDevices] = useState(MOCK_DEVICES); // ← seeded with mock data
  const [isRefreshing, setIsRefreshing] = useState(false);

  // 🐛 Debug state
  const [debugLogs, setDebugLogs] = useState([]);
  // Change back to true if want to open the panel 
  const [showDebug, setShowDebug] = useState(false);
  const debugEndRef = useRef(null);

  // Chunk buffering refs
  const jsonBufferRef = useRef('');
  const lastChunkRef = useRef('');

  // 🐛 Helper to add debug log
  const addDebugLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setDebugLogs(prev => [...prev.slice(-50), { time: timestamp, message, type }]);
  };

  // 🐛 Auto-scroll debug panel
  useEffect(() => {
    if (showDebug && debugEndRef.current) {
      debugEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [debugLogs, showDebug]);

  // Parse JSON chunks from backend
  useEffect(() => {
    if (!devicesJson || devicesJson.trim() === '') {
      return;
    }

    const chunk = devicesJson.trim();

    // Prevent duplicate chunk processing
    if (chunk === lastChunkRef.current) {
      return;
    }
    lastChunkRef.current = chunk;

    // 🐛 Log raw chunk received
    addDebugLog(`📥 Chunk received: "${chunk.substring(0, 50)}${chunk.length > 50 ? '...' : ''}"`, 'info');

    // Detect start of new JSON array - reset buffer
    if (chunk.startsWith('[{') || chunk.startsWith('[')) {
      jsonBufferRef.current = chunk;
      addDebugLog('🔄 JSON start detected, buffer reset', 'success');
    } else {
      // Append chunk to buffer
      jsonBufferRef.current += chunk;
      addDebugLog(`➕ Chunk appended to buffer (size: ${jsonBufferRef.current.length} chars)`, 'info');
    }

    // Check if JSON is complete
    const isComplete = jsonBufferRef.current.endsWith('}]') || jsonBufferRef.current.endsWith(']');

    if (isComplete) {
      const completeJson = jsonBufferRef.current;
      addDebugLog(`✅ Complete JSON received (${completeJson.length} chars)`, 'success');
      addDebugLog(`📄 Full JSON: ${completeJson}`, 'info');

      try {
        const parsedDevices = JSON.parse(completeJson);

        // Validate parsed data
        if (!Array.isArray(parsedDevices)) {
          throw new Error(`Not an array: ${typeof parsedDevices}`);
        }

        if (parsedDevices.length === 0) {
          throw new Error('Empty array received');
        }

        // Successfully parsed - update state
        setDevices(parsedDevices);
        addDebugLog(`✅ Parsed ${parsedDevices.length} devices successfully`, 'success');
        addDebugLog(`📊 Devices: ${JSON.stringify(parsedDevices)}`, 'info');

        // Clear buffer after successful parse
        jsonBufferRef.current = '';

      } catch (error) {
        addDebugLog(`❌ Parse failed: ${error.message}`, 'error');
        addDebugLog(`🔍 Failed JSON: ${completeJson}`, 'error');
        jsonBufferRef.current = '';
      }
    } else {
      addDebugLog(`⏳ JSON incomplete (${jsonBufferRef.current.length} chars), waiting for more...`, 'warning');
    }
  }, [devicesJson]);

  const sendPulse = (setFunction, joinNumber, name) => {
    addDebugLog(`📤 Sending pulse to ${name} (Join: ${joinNumber})`, 'info');
    setFunction(true);
    setTimeout(() => {
      setFunction(false);
      addDebugLog(`✅ Pulse completed for ${name}`, 'success');
    }, 100);
  };

  const handleRefresh = () => {
    addDebugLog('🔄 Refresh requested - clearing buffer', 'info');
    jsonBufferRef.current = '';
    lastChunkRef.current = '';
    setIsRefreshing(true);
    sendPulse(sendRefreshPulse, DIGITAL_JOINS.DEVICE_STATUS_REFRESH, 'Device Status Refresh');
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  // Auto-refresh on mount
  useEffect(() => {
    addDebugLog('🚀 Page mounted, initializing...', 'info');
    const timer = setTimeout(() => {
      addDebugLog('⏱️ Auto-refresh triggered', 'info');
      handleRefresh();
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const onlineDevices = devices.filter(d => d.status === 'online').length;
  const offlineDevices = devices.filter(d => d.status === 'offline').length;

  // Split devices into 2 columns
  const splitIndex = Math.ceil(devices.length / 2);
  const leftDevices = devices.slice(0, splitIndex);
  const rightDevices = devices.slice(splitIndex);

  const renderDeviceColumn = (deviceList) => (
    <div className="flex-1 space-y-2 touchPanel:space-y-4">
      {deviceList.map((device) => {
        const status = device.status || 'online';
        const ipAddress = device.ip || device.ipAddress || 'N/A';

        return (
          <div
            key={device.id}
            className={`p-4 touchPanel:p-5 rounded-xl border-2 transition-all ${
              status === 'online'
                ? 'bg-green-50 border-green-200 hover:border-green-300'
                : 'bg-red-50 border-red-200 hover:border-red-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 touchPanel:space-x-4 flex-1 min-w-0">
                {status === 'online' ? (
                  <CheckCircle size={20} className="text-green-600 flex-shrink-0 touchPanel:w-7 touchPanel:h-7" />
                ) : (
                  <XCircle size={20} className="text-red-600 flex-shrink-0 touchPanel:w-7 touchPanel:h-7" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm touchPanel:text-lg text-gray-800 truncate">
                    {device.name}
                  </div>
                  <div className="text-xs touchPanel:text-base text-gray-600">
                    IP: {ipAddress}
                  </div>
                </div>
              </div>
              <div
                className={`text-xs touchPanel:text-sm font-bold px-2 py-1 rounded-full flex-shrink-0 ml-2 ${
                  status === 'online' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}
              >
                {status === 'online' ? 'ONLINE' : 'OFFLINE'}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className={`h-[calc(100vh-72px)] touchPanel:h-[calc(100vh-110px)] w-full bg-theme-bg overflow-hidden ${
      sidebarEnabled ? 'mr-32 touchPanel:mr-44' : ''
    }`}>
      <div className="h-full w-full max-w-7xl mx-auto p-6 touchPanel:p-12 flex gap-4">

        {/* Main Content - Device Status */}
        <div className="flex-1 bg-theme-secondary rounded-xl border border-theme-border shadow-lg px-6 py-6 touchPanel:px-10 touchPanel:py-8 flex flex-col overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between mb-4 touchPanel:mb-6">
            <div className="flex items-center space-x-3 touchPanel:space-x-4">
              <Monitor size={28} className="text-primary touchPanel:w-10 touchPanel:h-10" />
              <h2 className="text-2xl touchPanel:text-4xl font-bold text-heading">
                Device Status
              </h2>
            </div>
            <div className="flex gap-2">
              {/*kept hidden for production deployment*/}
              {/* <button
                onClick={() => setShowDebug(!showDebug)}
                className="p-3 touchPanel:p-4 hover:bg-gray-100 rounded-full transition-colors"
                title="Toggle Debug Panel"
              >
                <Bug size={24} className="text-orange-500 touchPanel:w-8 touchPanel:h-8" />
              </button> */}
              <button
                onClick={handleRefresh}
                className={`p-3 touchPanel:p-4 hover:bg-gray-100 rounded-full transition-colors ${
                  isRefreshing ? 'animate-spin' : ''
                }`}
                disabled={isRefreshing}
                aria-label="Refresh device status"
              >
                <RefreshCw size={24} className="text-primary touchPanel:w-8 touchPanel:h-8" />
              </button>
            </div>
          </div>

          {/* Summary */}
          <div className="flex items-center justify-between p-4 touchPanel:p-6 bg-gray-50 rounded-xl mb-4 touchPanel:mb-6">
            <div className="flex items-center space-x-6 touchPanel:space-x-8">
              <div className="flex items-center space-x-2 touchPanel:space-x-3">
                <CheckCircle size={24} className="text-green-600 touchPanel:w-8 touchPanel:h-8" />
                <span className="text-base touchPanel:text-2xl font-medium text-gray-700">
                  Online: <span className="text-green-600 font-bold">{onlineDevices}</span>
                </span>
              </div>
              <div className="flex items-center space-x-2 touchPanel:space-x-3">
                <XCircle size={24} className="text-red-600 touchPanel:w-8 touchPanel:h-8" />
                <span className="text-base touchPanel:text-2xl font-medium text-gray-700">
                  Offline: <span className="text-red-600 font-bold">{offlineDevices}</span>
                </span>
              </div>
            </div>
            <span className="text-sm touchPanel:text-xl text-gray-500">
              Total: {devices.length} devices
            </span>
          </div>

          {/* Device List or Empty State */}
          {devices.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Monitor size={64} className="mx-auto text-gray-300 mb-4" />
                {/* <h3 className="text-xl touchPanel:text-3xl font-bold text-gray-400 mb-2">
                  No devices data yet
                </h3>
                <p className="text-sm touchPanel:text-xl text-gray-400">
                  Check debug panel for backend connection status
                </p> */}
                <h3 className="text-xl touchPanel:text-3xl font-bold text-gray-400 mb-2">
                  No Devices Found
                </h3>
                <p className="text-sm touchPanel:text-xl text-gray-400">
                  Click refresh to load device information
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto mb-3">
              <div className="flex gap-6 touchPanel:gap-8 pr-2">
                {renderDeviceColumn(leftDevices)}
                {renderDeviceColumn(rightDevices)}
              </div>
            </div>
          )}
        </div>

        {/* 🐛 Debug Panel */}
        {showDebug && (
          <div className="w-96 bg-gray-900 rounded-xl border border-gray-700 shadow-lg flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <div className="flex items-center gap-2">
                <Bug size={20} className="text-orange-500" />
                <h3 className="text-white font-bold">Debug Console</h3>
              </div>
              <button
                onClick={() => setDebugLogs([])}
                className="text-xs text-gray-400 hover:text-white px-2 py-1 rounded hover:bg-gray-800"
              >
                Clear
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-xs">
              {debugLogs.length === 0 ? (
                <div className="text-gray-500 text-center py-8">No logs yet...</div>
              ) : (
                debugLogs.map((log, idx) => (
                  <div
                    key={idx}
                    className={`p-2 rounded ${
                      log.type === 'error' ? 'bg-red-900/30 text-red-300' :
                      log.type === 'success' ? 'bg-green-900/30 text-green-300' :
                      log.type === 'warning' ? 'bg-yellow-900/30 text-yellow-300' :
                      'bg-gray-800 text-gray-300'
                    }`}
                  >
                    <div className="text-gray-500 text-[10px] mb-1">{log.time}</div>
                    <div className="break-words">{log.message}</div>
                  </div>
                ))
              )}
              <div ref={debugEndRef} />
            </div>

            <div className="p-3 border-t border-gray-700 bg-gray-800">
              <div className="text-xs text-gray-400 space-y-1">
                <div>Buffer size: {jsonBufferRef.current.length} chars</div>
                <div>Last chunk: {lastChunkRef.current ? 'Received' : 'None'}</div>
                <div>Devices: {devices.length}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeviceStatusPage;