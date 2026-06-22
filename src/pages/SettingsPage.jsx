import { useState, useEffect, useRef } from 'react';
import {
  Monitor, CheckCircle, XCircle, RefreshCw, Bug,
  Server, Code, Cpu, Wifi, Clock, Activity, Terminal, Send,
} from 'lucide-react';
import { useSerialJoinCallback, useDigitalJoin, useSerialJoin, useCrestronConnection } from '../hooks/useJoin';
import { SERIAL_JOINS, DIGITAL_JOINS } from '../crestron/joins';
import { useProcessorConnection } from '../context/ProcessorConnectionContext';
import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';


// ── Mock devices (replaced by live data when processor responds) ──────────────
const MOCK_DEVICES = [
  { id: 1,  name: 'Crestron Processor',    status: 'online',  ip: '192.168.1.100' },
  { id: 2,  name: 'Boardroom Display',     status: 'online',  ip: '192.168.1.101' },
  { id: 3,  name: 'Training Room Display', status: 'online',  ip: '192.168.1.102' },
  { id: 4,  name: 'Repeater Display',      status: 'offline', ip: '192.168.1.103' },
  { id: 5,  name: 'DSP Audio Processor',   status: 'online',  ip: '192.168.1.104' },
  { id: 6,  name: 'AV Switcher',           status: 'online',  ip: '192.168.1.105' },
  { id: 7,  name: 'Wireless Presenter',    status: 'offline', ip: '192.168.1.106' },
  { id: 8,  name: 'Zoom Codec',            status: 'online',  ip: '192.168.1.107' },
  { id: 9,  name: 'Ceiling Microphone 1',  status: 'online',  ip: '192.168.1.108' },
  { id: 10, name: 'Ceiling Microphone 2',  status: 'online',  ip: '192.168.1.109' },
  { id: 11, name: 'Lighting Controller',   status: 'offline', ip: '192.168.1.110' },
  { id: 12, name: 'Matrix Switcher',       status: 'online',  ip: '192.168.1.111' },
];


const programInfo = {
  processor: 'Crestron CP4',
  version:   'v2.1.0',
};


const sendPulseHelper = (setFunc) => {
  setFunc(true);
  setTimeout(() => setFunc(false), 100);
};


// ── Uptime Hook ───────────────────────────────────────────────────────────────
const useUptime = (isConnected) => {
  const [uptime, setUptime]   = useState(null);
  const startTimeRef          = useRef(null);
  const intervalRef           = useRef(null);
  const wasConnectedRef       = useRef(false);

  useEffect(() => {
    if (isConnected && !wasConnectedRef.current) {
      startTimeRef.current    = Date.now();
      wasConnectedRef.current = true;
      intervalRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
        const h = String(Math.floor(elapsed / 3600)).padStart(2, '0');
        const m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0');
        const s = String(elapsed % 60).padStart(2, '0');
        setUptime(`${h}:${m}:${s}`);
      }, 1000);
    }
    if (!isConnected && wasConnectedRef.current) {
      wasConnectedRef.current = false;
      startTimeRef.current    = null;
      setUptime(null);
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isConnected]);

  return uptime;
};


// ── InfoRow ───────────────────────────────────────────────────────────────────
const InfoRow = ({ icon: Icon, label, value, mono = false }) => (
  <div
    className="flex items-start gap-3 ipad:gap-4 py-3 ipad:py-4 xl:py-5 border-b last:border-0"
    style={{ borderColor: 'var(--color-border)' }}
  >
    <Icon
      className="w-4 h-4 ipad:w-5 ipad:h-5 xl:w-6 xl:h-6 mt-0.5 flex-shrink-0"
      style={{ color: 'var(--color-primary)' }}
    />
    <div className="flex-1 min-w-0">
      <p className="text-xs ipad:text-sm font-medium uppercase tracking-wide" style={{ color: 'var(--color-text-light)' }}>
        {label}
      </p>
      <p
        className={`text-sm ipad:text-base mt-0.5 ${mono ? 'font-mono text-xs break-all' : 'font-semibold'}`}
        style={{ color: 'var(--color-text)' }}
      >
        {value}
      </p>
    </div>
  </div>
);


// ── SettingsPage ──────────────────────────────────────────────────────────────
const SettingsPage = () => {
  const [, , sendRefreshPulse] = useDigitalJoin(DIGITAL_JOINS.DEVICE_STATUS_REFRESH, false, { syncMode: 'local' });
  const { isConnected, lastHeartbeatTime, heartbeatLogs, clearHeartbeatLogs } = useProcessorConnection();

  // XPanel CIP link diagnostics — distinguishes "page loaded" from "signals
  // can actually flow" (CIP websocket). 'not_available' = container app/dev.
  const xpanel = useCrestronConnection();

  // Serial debug console — bidirectional string on join 233 (synced: backend
  // pushes accepted only while connected).
  const [serialReceived, sendSerial] = useSerialJoin(SERIAL_JOINS.SETTINGS_SERIAL_CONSOLE);
  const [serialInput, setSerialInput] = useState('');
  const handleSendSerial = () => {
    const text = serialInput.trim();
    if (!text) return;
    sendSerial(text);
    setSerialInput('');
  };

  // AV Matrix routing log (debug tab)
  const [avmatrixLogs, setAvmatrixLogs] = useState([]);
  const addAvMatrixLog = (message, type = 'info') =>
    setAvmatrixLogs(prev => [...prev.slice(-50), { time: new Date().toLocaleTimeString(), message, type }]);

  useSerialJoinCallback(SERIAL_JOINS.AVMATRIX_ROUTING, (raw) => {
    if (!raw) return;
    addAvMatrixLog(`📥 Received: "${raw}"`, 'info');
    const parts = raw.split(':');
    if (parts.length === 2) {
      const input = parseInt(parts[0], 10);
      const output = parseInt(parts[1], 10);
      if (!isNaN(input) && !isNaN(output)) {
        addAvMatrixLog(`✅ Input ${input} → Output ${output}`, 'success');
      } else {
        addAvMatrixLog(`⚠️ Could not parse: "${raw}"`, 'warning');
      }
    } else {
      addAvMatrixLog(`⚠️ Unexpected format: "${raw}"`, 'warning');
    }
  });
  const uptime = useUptime(isConnected);

  const [devices, setDevices]           = useState(MOCK_DEVICES);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ── Chunk buffer refs (timer-debounce approach — robust against split serial chunks) ──
  const chunkBufferRef  = useRef('');
  const lastChunkRef    = useRef('');
  const parseTimerRef   = useRef(null);

  // Debug
  const [showDebug, setShowDebug]   = useState(false);
  const [debugTab, setDebugTab]     = useState('device');
  const [deviceLogs, setDeviceLogs] = useState([]);
  const debugEndRef                 = useRef(null);

  // ── Viewport state (for Viewport debug tab) ────────────────────────────────
  const [viewportInfo, setViewportInfo] = useState({});
  useEffect(() => {
    const update = () =>
      setViewportInfo({
        innerW:       window.innerWidth,
        innerH:       window.innerHeight,
        screenW:      screen.width,
        screenH:      screen.height,
        dpr:          window.devicePixelRatio,
        zoom:         Math.round((window.outerWidth / window.innerWidth) * 100),
        bpTouchPanel: window.matchMedia('(min-width: 1910px) and (min-height: 1190px)').matches,
        bpIpad:       window.matchMedia('(min-width: 1024px) and (max-width: 1365px)').matches,
        bp1280:       window.matchMedia('(min-width: 1280px)').matches,
      });
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);


  const addDeviceLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setDeviceLogs(prev => [...prev.slice(-50), { time: timestamp, message, type }]);
  };


  // ── Chunk parser — timer-debounce (150 ms), always appends, parses on complete ──
  useSerialJoinCallback(SERIAL_JOINS.DEVICE_STATUS_LIST, (chunk) => {
    if (!chunk) return;
    const trimmed = chunk.trim();
    if (!trimmed || trimmed === lastChunkRef.current) return;
    lastChunkRef.current = trimmed;

    addDeviceLog(`📥 Chunk: "${trimmed.substring(0, 50)}${trimmed.length > 50 ? '...' : ''}"`, 'info');
    chunkBufferRef.current += trimmed;

    // Debounce: wait 150 ms after last chunk before attempting parse
    if (parseTimerRef.current) clearTimeout(parseTimerRef.current);
    parseTimerRef.current = setTimeout(() => {
      const sanitized   = chunkBufferRef.current.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
      const jsonToParse = sanitized.startsWith('[') ? sanitized : '[' + sanitized;
      try {
        if (!sanitized.trimEnd().endsWith('}]')) throw new Error('incomplete');
        const parsed = JSON.parse(jsonToParse);
        if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('invalid or empty');
        setDevices([...parsed].sort((a, b) => a.id - b.id));
        chunkBufferRef.current = '';
        lastChunkRef.current   = '';
        addDeviceLog(`✅ Parsed ${parsed.length} devices successfully`, 'success');
      } catch (e) {
        addDeviceLog(`⏳ Incomplete — waiting… (${chunkBufferRef.current.length} chars)`, 'warning');
      }
    }, 150);
  });

  // Cleanup parse timer on unmount
  useEffect(() => () => {
    if (parseTimerRef.current) clearTimeout(parseTimerRef.current);
  }, []);


  const handleRefresh = () => {
    addDeviceLog('🔄 Refresh requested - clearing buffer', 'info');
    chunkBufferRef.current = '';
    lastChunkRef.current   = '';
    if (parseTimerRef.current) clearTimeout(parseTimerRef.current);
    setIsRefreshing(true);
    sendPulseHelper(sendRefreshPulse);
    addDeviceLog(`📤 Pulse sent (Join: ${DIGITAL_JOINS.DEVICE_STATUS_REFRESH})`, 'info');
    setTimeout(() => {
      setIsRefreshing(false);
      addDeviceLog('✅ Pulse completed', 'success');
    }, 1000);
  };


  useEffect(() => {
    addDeviceLog('🚀 Page mounted, initializing...', 'info');
    const t = setTimeout(() => {
      addDeviceLog('⏱️ Auto-refresh triggered', 'info');
      handleRefresh();
    }, 500);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  useEffect(() => {
    if (showDebug && debugEndRef.current) {
      debugEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [deviceLogs, heartbeatLogs, showDebug]);


  const onlineDevices  = devices.filter(d => d.status === 'online').length;
  const offlineDevices = devices.filter(d => d.status === 'offline').length;
  const splitIndex     = Math.ceil(devices.length / 2);
  const leftDevices    = devices.slice(0, splitIndex);
  const rightDevices   = devices.slice(splitIndex);


  // ── Device column ─────────────────────────────────────────────────────────
  const renderDeviceColumn = (deviceList) => (
    <div className="flex-1 space-y-2 touchPanel:space-y-4">
      {deviceList.map((device) => {
        const status    = device.status || 'online';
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
              <div className={`text-xs touchPanel:text-sm font-bold px-2 py-1 rounded-full flex-shrink-0 ml-2 ${
                status === 'online' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {status === 'online' ? 'ONLINE' : 'OFFLINE'}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );


  // ── Debug log list + clear handler ────────────────────────────────────────
  const activeLogList = debugTab === 'device' ? deviceLogs
    : debugTab === 'heartbeat' ? heartbeatLogs
    : avmatrixLogs;

  const handleClearLogs = () => {
    if (debugTab === 'device') setDeviceLogs([]);
    else if (debugTab === 'heartbeat') clearHeartbeatLogs();
    else setAvmatrixLogs([]);
  };


  return (
    <div
      className="h-full w-full flex gap-6 ipad:gap-8 xl:gap-10 p-6 ipad:p-8 xl:p-10 overflow-hidden"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >

      {/* ── LEFT (wider): Device Status ───────────────────────────────────── */}
      <div className="w-3/5 flex flex-col min-h-0">
        <Card
          className="flex flex-col flex-1 min-h-0 overflow-hidden"
          style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
        >
          <CardHeader className="flex-shrink-0">
            {/* Title + icon buttons */}
            <div className="flex items-center justify-between mb-4 touchPanel:mb-6">
              <div className="flex items-center space-x-3 touchPanel:space-x-4">
                <Monitor size={28} className="touchPanel:w-10 touchPanel:h-10" style={{ color: 'var(--color-primary)' }} />
                <h2 className="text-2xl touchPanel:text-4xl font-bold" style={{ color: 'var(--color-heading)' }}>
                  Device Status
                </h2>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowDebug(!showDebug)}
                  className={`p-3 touchPanel:p-4 rounded-full transition-colors ${
                    showDebug ? 'bg-orange-100' : 'hover:bg-gray-100'
                  }`}
                  title="Toggle Debug Panel"
                >
                  <Bug size={24} className="text-orange-500 touchPanel:w-8 touchPanel:h-8" />
                </button>
                <button
                  onClick={handleRefresh}
                  className={`p-3 touchPanel:p-4 hover:bg-gray-100 rounded-full transition-colors ${
                    isRefreshing ? 'animate-spin' : ''
                  }`}
                  disabled={isRefreshing}
                  aria-label="Refresh device status"
                >
                  <RefreshCw size={24} className="touchPanel:w-8 touchPanel:h-8" style={{ color: 'var(--color-primary)' }} />
                </button>
              </div>
            </div>

            {/* Summary bar */}
            <div className="flex items-center justify-between p-4 touchPanel:p-6 bg-gray-50 rounded-xl">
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
          </CardHeader>

          {/* ── KEY FIX: flex-1 min-h-0 on CardContent ensures scroll is constrained to parent ── */}
          <CardContent className="flex-1 min-h-0 overflow-y-auto">
            {devices.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <Monitor size={64} className="mx-auto text-gray-300 mb-4" />
                  <h3 className="text-xl touchPanel:text-3xl font-bold text-gray-400 mb-2">
                    No Devices Found
                  </h3>
                  <p className="text-sm touchPanel:text-xl text-gray-400">
                    Click refresh to load device information
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex gap-6 touchPanel:gap-8 pr-2">
                {renderDeviceColumn(leftDevices)}
                {renderDeviceColumn(rightDevices)}
              </div>
            )}
          </CardContent>
        </Card>
      </div>


      {/* ── RIGHT (narrower): System Info + Processor Connection ─────────── */}
      <div className="w-2/5 flex flex-col min-h-0">
        <Card
          className="flex-1 flex flex-col min-h-0"
          style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}
        >
          <CardHeader className="flex-shrink-0">
            <CardTitle className="flex items-center gap-2" style={{ color: 'var(--color-heading)' }}>
              <Server className="w-5 h-5 ipad:w-6 ipad:h-6 xl:w-7 xl:h-7" style={{ color: 'var(--color-primary)' }} />
              <span>System Information</span>
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-6 ipad:gap-8">

            {/* Static info rows */}
            <div>
              <InfoRow icon={Cpu}  label="Processor" value={programInfo.processor} />
              <InfoRow icon={Code} label="Version"   value={programInfo.version} />
            </div>

            {/* Processor Connection Card */}
            <div
              className="rounded-2xl border-2 p-4 ipad:p-5 xl:p-6 flex flex-col gap-4 ipad:gap-5"
              style={{
                borderColor: isConnected ? 'rgba(34,197,94,0.4)' : 'rgba(239,68,68,0.4)',
                backgroundColor: isConnected ? 'rgba(34,197,94,0.06)' : 'rgba(239,68,68,0.06)',
              }}
            >
              {/* Status header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative flex items-center justify-center w-10 h-10 ipad:w-12 ipad:h-12">
                    {isConnected && (
                      <span
                        className="absolute inline-flex w-full h-full rounded-full opacity-40 animate-ping"
                        style={{ backgroundColor: 'var(--color-success)' }}
                      />
                    )}
                    <span
                      className="relative inline-flex rounded-full w-6 h-6 ipad:w-7 ipad:h-7 items-center justify-center"
                      style={{ backgroundColor: isConnected ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)' }}
                    >
                      <Wifi size={14} style={{ color: isConnected ? 'var(--color-success)' : 'var(--color-danger)' }} />
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--color-text-light)' }}>
                      Processor
                    </p>
                    <p
                      className="text-sm ipad:text-base font-bold"
                      style={{ color: isConnected ? 'var(--color-success)' : 'var(--color-danger)' }}
                    >
                      {isConnected ? 'Connected' : 'Not Connected'}
                    </p>
                  </div>
                </div>
                <Activity
                  size={20}
                  style={{ color: isConnected ? 'var(--color-success)' : 'var(--color-text-light)', opacity: isConnected ? 1 : 0.3 }}
                />
              </div>

              {/* Uptime */}
              <div
                className="flex items-center justify-between px-3 ipad:px-4 py-2 ipad:py-3 rounded-xl"
                style={{ backgroundColor: 'var(--color-bg)' }}
              >
                <div className="flex items-center gap-2">
                  <Clock size={14} style={{ color: 'var(--color-primary)' }} />
                  <span className="text-xs ipad:text-sm font-medium uppercase tracking-wide" style={{ color: 'var(--color-text-light)' }}>
                    Uptime
                  </span>
                </div>
                <span
                  className="text-sm ipad:text-base font-bold font-mono"
                  style={{ color: isConnected && uptime ? 'var(--color-text)' : 'var(--color-text-light)' }}
                >
                  {isConnected && uptime ? uptime : '--:--:--'}
                </span>
              </div>

              {/* Last heartbeat */}
              {lastHeartbeatTime && (
                <div
                  className="flex items-center justify-between px-3 ipad:px-4 py-2 ipad:py-3 rounded-xl"
                  style={{ backgroundColor: 'var(--color-bg)' }}
                >
                  <span className="text-xs ipad:text-sm font-medium uppercase tracking-wide" style={{ color: 'var(--color-text-light)' }}>
                    Last Heartbeat
                  </span>
                  <span className="text-xs ipad:text-sm font-mono" style={{ color: 'var(--color-text)' }}>
                    {lastHeartbeatTime.toLocaleTimeString()}
                  </span>
                </div>
              )}

              {/* XPanel CIP link — page loading ≠ signals flowing; this shows the CIP layer */}
              <div
                className="flex flex-col gap-1 px-3 ipad:px-4 py-2 ipad:py-3 rounded-xl"
                style={{ backgroundColor: 'var(--color-bg)' }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs ipad:text-sm font-medium uppercase tracking-wide" style={{ color: 'var(--color-text-light)' }}>
                    XPanel Link
                  </span>
                  <span
                    className="text-xs ipad:text-sm font-bold"
                    style={{
                      color: xpanel.connectionStatus === 'connected' ? 'var(--color-success)'
                        : xpanel.connectionStatus === 'not_available' ? 'var(--color-text-light)'
                        : 'var(--color-danger)',
                    }}
                  >
                    {xpanel.connectionStatus === 'connected' ? 'CIP Connected'
                      : xpanel.connectionStatus === 'not_available' ? 'N/A (native bridge)'
                      : xpanel.connectionStatus === 'disconnected' ? 'CIP Disconnected'
                      : xpanel.connectionStatus === 'error' ? 'Error'
                      : 'Initializing…'}
                  </span>
                </div>
                {xpanel.lastError && (
                  <p className="text-[10px] ipad:text-xs break-words" style={{ color: 'var(--color-danger)' }}>
                    {xpanel.lastError}
                  </p>
                )}
              </div>
            </div>

            {/* Serial Console — bidirectional string on join 233 */}
            <div
              className="rounded-2xl border-2 p-4 ipad:p-5 xl:p-6 flex flex-col gap-3 ipad:gap-4"
              style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-bg-secondary)' }}
            >
              <div className="flex items-center gap-2">
                <Terminal size={18} style={{ color: 'var(--color-primary)' }} />
                <span className="text-sm ipad:text-base font-bold" style={{ color: 'var(--color-heading)' }}>
                  Serial Console
                </span>
                <span className="ml-auto text-xs font-mono" style={{ color: 'var(--color-text-light)' }}>
                  Join {SERIAL_JOINS.SETTINGS_SERIAL_CONSOLE}
                </span>
              </div>

              {/* Received value */}
              <div>
                <p className="text-xs font-medium uppercase tracking-wide mb-1" style={{ color: 'var(--color-text-light)' }}>
                  Received
                </p>
                <div
                  className="rounded-xl px-3 py-2 min-h-[2.5rem] text-sm font-mono break-all"
                  style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text)' }}
                >
                  {serialReceived
                    ? serialReceived
                    : <span className="italic" style={{ color: 'var(--color-text-light)' }}>No data received yet...</span>}
                </div>
              </div>

              {/* Send row */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={serialInput}
                  onChange={(e) => setSerialInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSendSerial(); }}
                  placeholder="Type to send..."
                  className="flex-1 px-3 py-2 rounded-xl text-sm font-mono border outline-none focus:ring-2"
                  style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                />
                <button
                  onClick={handleSendSerial}
                  disabled={!serialInput.trim()}
                  className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-semibold transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ backgroundColor: 'var(--color-primary)', color: '#fff' }}
                >
                  <Send size={16} />
                  Send
                </button>
              </div>
            </div>

          </CardContent>
        </Card>
      </div>


      {/* ── Debug Panel overlay ───────────────────────────────────────────── */}
      {showDebug && (
        <div className="absolute right-6 top-24 w-80 touchPanel:w-96 h-[calc(100vh-150px)] bg-gray-900 rounded-xl border border-gray-700 shadow-2xl flex flex-col overflow-hidden z-50">

          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-700 flex-shrink-0">
            <div className="flex items-center gap-2">
              <Bug size={20} className="text-orange-500" />
              <h3 className="text-white font-bold">Debug Console</h3>
            </div>
            <div className="flex items-center gap-2">
              {/* Only show Clear on log tabs */}
              {debugTab !== 'viewport' && (
                <button
                  onClick={handleClearLogs}
                  className="text-xs text-gray-400 hover:text-white px-2 py-1 rounded hover:bg-gray-800"
                >
                  Clear
                </button>
              )}
              <button
                onClick={() => setShowDebug(false)}
                className="w-6 h-6 flex items-center justify-center rounded hover:bg-gray-700 text-gray-400 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Tabs — Device List, Heartbeat, Viewport, AV Matrix */}
          <div className="flex border-b border-gray-700 flex-shrink-0">
            {[
              { id: 'device',    label: 'Device List', activeClass: 'text-orange-400 border-orange-400' },
              { id: 'heartbeat', label: 'Heartbeat',   activeClass: 'text-green-400 border-green-400'   },
              { id: 'viewport',  label: 'Viewport',    activeClass: 'text-blue-400 border-blue-400'     },
              { id: 'avmatrix',  label: 'AV Matrix',   activeClass: 'text-purple-400 border-purple-400' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setDebugTab(tab.id)}
                className={`flex-1 py-2 text-xs font-semibold transition-colors ${
                  debugTab === tab.id
                    ? `bg-gray-800 ${tab.activeClass} border-b-2`
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Log / Viewport content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-xs min-h-0">

            {debugTab === 'avmatrix' ? (
              /* ── AV Matrix routing log tab ────────────────────────────── */
              <>
                {avmatrixLogs.length === 0 ? (
                  <div className="text-gray-500 text-center py-8">No routing signals yet...</div>
                ) : (
                  avmatrixLogs.map((log, idx) => (
                    <div
                      key={idx}
                      className={`p-2 rounded ${
                        log.type === 'error'   ? 'bg-red-900/30 text-red-300'       :
                        log.type === 'success' ? 'bg-green-900/30 text-green-300'   :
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
              </>
            ) : debugTab === 'viewport' ? (
              /* ── Viewport tab ─────────────────────────────────────────── */
              <div className="flex flex-col gap-1">
                {[
                  { label: 'innerWidth × innerHeight', value: `${viewportInfo.innerW} × ${viewportInfo.innerH}` },
                  { label: 'screen.width × height',   value: `${viewportInfo.screenW} × ${viewportInfo.screenH}` },
                  { label: 'devicePixelRatio',         value: viewportInfo.dpr },
                  { label: 'Browser Zoom',             value: `${viewportInfo.zoom}%` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between px-2 py-1.5 rounded bg-gray-800">
                    <span className="text-gray-400">{label}</span>
                    <span className="font-semibold text-white">{value}</span>
                  </div>
                ))}

                <div className="border-t border-gray-700 my-2" />
                <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1 px-1">
                  Breakpoints
                </div>

                {[
                  { label: 'touchPanel (≥1910×1190)', active: viewportInfo.bpTouchPanel },
                  { label: 'ipad (1024–1365px)',       active: viewportInfo.bpIpad      },
                  { label: 'xl / min-width 1280px',    active: viewportInfo.bp1280      },
                ].map(({ label, active }) => (
                  <div key={label} className="flex justify-between px-2 py-1.5 rounded bg-gray-800">
                    <span className="text-gray-400">{label}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      active ? 'bg-green-900 text-green-400' : 'bg-red-900/60 text-red-400'
                    }`}>
                      {active ? '✓ ACTIVE' : '✗ INACTIVE'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              /* ── Device List / Heartbeat log tabs ─────────────────────── */
              <>
                {activeLogList.length === 0 ? (
                  <div className="text-gray-500 text-center py-8">No logs yet...</div>
                ) : (
                  activeLogList.map((log, idx) => (
                    <div
                      key={idx}
                      className={`p-2 rounded ${
                        log.type === 'error'   ? 'bg-red-900/30 text-red-300'       :
                        log.type === 'success' ? 'bg-green-900/30 text-green-300'   :
                        log.type === 'warning' ? 'bg-yellow-900/30 text-yellow-300' :
                        log.type === 'connect' ? 'bg-blue-900/30 text-blue-300'     :
                                                  'bg-gray-800 text-gray-300'
                      }`}
                    >
                      <div className="text-gray-500 text-[10px] mb-1">{log.time}</div>
                      <div className="break-words">{log.message}</div>
                    </div>
                  ))
                )}
                <div ref={debugEndRef} />
              </>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-gray-700 bg-gray-800 text-xs text-gray-400 space-y-1 flex-shrink-0">
            {debugTab === 'device' ? (
              <>
                <div>Buffer size: {chunkBufferRef.current.length} chars</div>
                <div>Last chunk: {lastChunkRef.current ? 'Received' : 'None'}</div>
                <div>Devices: {devices.length}</div>
              </>
            ) : debugTab === 'viewport' ? (
              <>
                <div>Window: {viewportInfo.innerW} × {viewportInfo.innerH}</div>
                <div>DPR: {viewportInfo.dpr} &nbsp;|&nbsp; Zoom: {viewportInfo.zoom}%</div>
              </>
            ) : debugTab === 'avmatrix' ? (
              <>
                <div>Routing signals: {avmatrixLogs.length}</div>
              </>
            ) : (
              <>
                <div>Processor: {isConnected ? '✅ Connected' : '❌ Disconnected'}</div>
                <div>Last heartbeat: {lastHeartbeatTime ? lastHeartbeatTime.toLocaleTimeString() : '—'}</div>
                <div>Uptime: {uptime || '—'}</div>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
};


export default SettingsPage;