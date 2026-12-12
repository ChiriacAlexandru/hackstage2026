import { PortraitParticles } from '../objects/PortraitParticles';
import { AudioWaveform } from '../objects/AudioWaveform';
import { exp, seg, win } from '../experience/state';
import { P } from '../config/scenes';
import { winner } from '../experience/registry';

export function DigitalTwin() {
  return (
    <>
      <PortraitParticles />
      {/* subtle voice waveform beneath the portrait while voice permission is confirmed */}
      <AudioWaveform
        maxBars={36}
        getPose={() => {
          const p = exp.progress;
          const amp = win(p, [0.57, 0.595], [0.655, 0.675]) * 0.55 * seg(p, [0.56, 0.58]);
          return { x: winner.pos.x, y: winner.pos.y - 2.3 * winner.scale, z: winner.pos.z + 0.1, width: 2.6, amp: p > P.consent[0] ? amp : 0 };
        }}
      />
    </>
  );
}
