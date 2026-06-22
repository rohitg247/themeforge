import { useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
// VC_WEBEX_LAYOUT_CYCLE removed — layout selection moved to Mode button → VCLayoutModal
import { useDigitalJoin } from '../../hooks/useJoin';
import { DIGITAL_JOINS } from '../../crestron/joins';
import { useCall } from '../../context/CallContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import DPad from '../../components/ui/DPadV2';
import Dialer from '../../components/ui/DialerV3';

const pulse = (setFn) => { setFn(true); setTimeout(() => setFn(false), 100); };

const BasicControls = () => {
  const { outgoingCall, incomingVCCall, formatTime } = useCall();
  const [micMuted, setMicMuted] = useState(false);

  const [, , setCodec1]      = useDigitalJoin(DIGITAL_JOINS.VC_CODEC_1);
  const [, , setCodec2]      = useDigitalJoin(DIGITAL_JOINS.VC_CODEC_2);
  const [, , setDpadUp]      = useDigitalJoin(DIGITAL_JOINS.VC_DPAD_UP);
  const [, , setDpadDown]    = useDigitalJoin(DIGITAL_JOINS.VC_DPAD_DOWN);
  const [, , setDpadLeft]    = useDigitalJoin(DIGITAL_JOINS.VC_DPAD_LEFT);
  const [, , setDpadRight]   = useDigitalJoin(DIGITAL_JOINS.VC_DPAD_RIGHT);
  const [, , setDpadSelect]  = useDigitalJoin(DIGITAL_JOINS.VC_DPAD_SELECT);
  const [, , setMicMuteJoin] = useDigitalJoin(DIGITAL_JOINS.VC_WEBEX_MIC_MUTE);
  const [, , setMenu]        = useDigitalJoin(DIGITAL_JOINS.VC_MENU);
  const [, , setPrivacy]     = useDigitalJoin(DIGITAL_JOINS.VC_PRIVACY);

  const dpadJoins = { up: setDpadUp, down: setDpadDown, left: setDpadLeft, right: setDpadRight };

  const handleMicMute = () => {
    setMicMuted((m) => !m);
    pulse(setMicMuteJoin);
  };

  return (
    <div className="flex h-full w-full gap-4 p-6 touchPanel:p-8 overflow-hidden">
      {/* Left — Controls (40%) */}
      <Card className="basis-[40%] max-w-[40%] min-w-0 flex flex-col overflow-hidden p-4 touchPanel:p-6">
        <span className="text-sm touchPanel:text-base font-bold text-heading flex-shrink-0 mb-3">
          Controls
        </span>

        <div className="flex-1 flex flex-col min-h-0">
          {/* Row 1 */}
          <div className="grid grid-cols-2 gap-2 flex-shrink-0">
            <Button
              variant="secondary"
              size="md"
              onClick={() => pulse(setCodec1)}
              className="py-3 touchPanel:py-4 text-sm touchPanel:text-base font-semibold"
            >
              Codec 1
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => pulse(setCodec2)}
              className="py-3 touchPanel:py-4 text-sm touchPanel:text-base font-semibold"
            >
              Codec 2
            </Button>
          </div>

          {/* DPad */}
          <div className="flex-1 flex items-center justify-center min-h-0 py-3 touchPanel:py-4">
            <DPad
              onDirectionPress={(dir) => pulse(dpadJoins[dir])}
              onCenterPress={() => pulse(setDpadSelect)}
            />
          </div>

          {/* Mic / Menu / Privacy — 1 column, 3 rows */}
          <div className="grid grid-cols-1 gap-2 flex-shrink-0">
            <Button
              variant={micMuted ? 'danger' : 'secondary'}
              size="md"
              onClick={handleMicMute}
              className="py-3 touchPanel:py-4 flex items-center justify-center gap-2 text-sm touchPanel:text-base font-semibold"
            >
              {micMuted ? <MicOff size={18} /> : <Mic size={18} />}
              <span>Mic</span>
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => pulse(setMenu)}
              className="py-3 touchPanel:py-4 text-sm touchPanel:text-base font-semibold"
            >
              Menu
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => pulse(setPrivacy)}
              className="py-3 touchPanel:py-4 text-sm touchPanel:text-base font-semibold"
            >
              Privacy
            </Button>
          </div>

          {(outgoingCall.isActive || incomingVCCall.isActive) && (
            <div className="flex flex-col items-center gap-1 flex-shrink-0 pt-4">
              <span
                className="text-xs font-medium"
                style={{ color: 'var(--color-text-light)' }}
              >
                {incomingVCCall.isActive ? 'Incoming Call Active' : 'Video Call Active'}
              </span>
              <span
                className="text-2xl touchPanel:text-3xl font-bold"
                style={{ color: 'var(--color-success)' }}
              >
                {formatTime(incomingVCCall.isActive ? incomingVCCall.duration : outgoingCall.duration)}
              </span>
            </div>
          )}
        </div>
      </Card>

      {/* Right — Dialer (60%) */}
      <Card className="basis-[60%] max-w-[60%] min-w-0 flex flex-col overflow-hidden p-4 touchPanel:p-6">
        <Dialer />
      </Card>
    </div>
  );
};

export default BasicControls;