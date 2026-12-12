import { useId, type CSSProperties } from 'react';
import './StudioMotion.css';

export type StudioMotionKind =
  | 'envelope'
  | 'pending'
  | 'document'
  | 'QUEUED'
  | 'PREPARING'
  | 'VOICE'
  | 'IMAGE'
  | 'VIDEO'
  | 'FINALIZING'
  | 'COMPLETE'
  | 'FAILED';

const waveform = [12, 24, 40, 23, 49, 69, 37, 76, 52, 32, 63, 42, 24, 35, 18];
const documentLines = ['M145 99h44', 'M145 111h60', 'M145 123h50', 'M145 135h55'];
const motionOrder = (order: number) => ({ '--studio-motion-order': order }) as CSSProperties;

export function StudioMotion({ kind }: { kind: StudioMotionKind }) {
  const clip = useId();

  return (
    <svg
      className="studio-motion"
      data-kind={kind}
      viewBox="0 0 360 220"
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <path
        className="studio-motion__frame"
        d="M37 68V44a7 7 0 0 1 7-7h27m218 0h27a7 7 0 0 1 7 7v24m0 84v24a7 7 0 0 1-7 7h-27m-218 0H44a7 7 0 0 1-7-7v-24"
      />
      {kind === 'envelope' && (
        <g>
          <path
            className="studio-motion__trail"
            pathLength="1"
            d="M64 133c41 16 84 6 116-17 19-14 40-28 79-32"
          />
          <g className="studio-motion__receipt">
            <circle className="studio-motion__surface" cx="265" cy="82" r="20" />
            <path className="studio-motion__bright" d="m257 82 5 5 10-10" />
          </g>
          <g className="studio-motion__envelope">
            <rect className="studio-motion__surface" x="106" y="84" width="93" height="62" rx="8" />
            <path className="studio-motion__inside" d="M110 88l43 41 42-41" />
            <g className="studio-motion__letter">
              <rect className="studio-motion__paper" x="123" y="66" width="60" height="53" rx="5" />
              <path className="studio-motion__ink" d="M135 82h36m-36 8h26" />
            </g>
            <path
              className="studio-motion__surface"
              d="m108 91 45 34 44-34v46a9 9 0 0 1-9 9h-71a9 9 0 0 1-9-9Z"
            />
            <path className="studio-motion__flap" d="M107 86h90l-40 38a6 6 0 0 1-8 0Z" />
            <circle className="studio-motion__seal" cx="153" cy="124" r="6" />
          </g>
        </g>
      )}
      {kind === 'pending' && (
        <g>
          <circle className="studio-motion__orbit" cx="180" cy="110" r="71" />
          <g className="studio-motion__hourglass">
            <path
              className="studio-motion__surface"
              d="M156 68h48v10c0 12-6 19-17 28a5 5 0 0 0 0 8c11 9 17 16 17 28v10h-48v-10c0-12 6-19 17-28a5 5 0 0 0 0-8c-11-9-17-16-17-28Z"
            />
            <path
              className="studio-motion__sand studio-motion__sand--upper"
              d="M162 85h36c-3 8-11 13-18 20-7-7-15-12-18-20Z"
            />
            <path
              className="studio-motion__sand studio-motion__sand--lower"
              d="M162 145h36c-2-9-12-11-18-19-6 8-16 10-18 19Z"
            />
            <path className="studio-motion__grain" d="M180 110v17" />
            <path className="studio-motion__bright" d="M151 68h58m-58 84h58" />
          </g>
        </g>
      )}
      {kind === 'document' && (
        <g>
          <rect
            className="studio-motion__ghost"
            x="141"
            y="58"
            width="93"
            height="112"
            rx="12"
            transform="rotate(8 187 114)"
          />
          <path
            className="studio-motion__surface"
            d="M139 53h55l25 24v75a10 10 0 0 1-10 10h-70a10 10 0 0 1-10-10V63a10 10 0 0 1 10-10Z"
          />
          <path className="studio-motion__outline" d="M194 53v19a5 5 0 0 0 5 5h20m-74 5h24" />
          {documentLines.map((path, index) => (
            <path
              key={path}
              className="studio-motion__writing"
              pathLength="1"
              d={path}
              style={motionOrder(index)}
            />
          ))}
          <path className="studio-motion__bright" d="M233 134v22m-11-11h22" />
        </g>
      )}
      {kind === 'QUEUED' && (
        <g>
          <path className="studio-motion__outline" d="M128 110h104" />
          {[128, 180, 232].map((x, index) => (
            <g key={x}>
              <circle className="studio-motion__surface" cx={x} cy="110" r="12" />
              <circle
                className="studio-motion__queue-node"
                cx={x}
                cy="110"
                r="5"
                style={motionOrder(index)}
              />
            </g>
          ))}
        </g>
      )}
      {kind === 'PREPARING' && (
        <g>
          <circle className="studio-motion__orbit" cx="180" cy="110" r="66" />
          <circle className="studio-motion__surface" cx="180" cy="110" r="46" />
          <path className="studio-motion__outline" d="M180 69v8m0 66v8m-41-41h8m66 0h8" />
          <path className="studio-motion__needle" d="m195 94-9 22-21 10 9-22Z" />
          <circle className="studio-motion__seal" cx="180" cy="110" r="4" />
        </g>
      )}
      {kind === 'VOICE' && (
        <g>
          <rect className="studio-motion__surface" x="75" y="60" width="210" height="100" rx="23" />
          <path className="studio-motion__orbit" d="M90 110h180" />
          {waveform.map((height, index) => (
            <rect
              key={index}
              className="studio-motion__wave"
              x={103 + 10.7 * index}
              y={110 - height / 2}
              width="4"
              height={height}
              rx="2"
              style={motionOrder(index)}
            />
          ))}
        </g>
      )}
      {kind === 'IMAGE' && (
        <g>
          <defs>
            <clipPath id={clip}>
              <rect className="studio-motion__reveal" x="108" y="68" width="144" height="84" />
            </clipPath>
          </defs>
          <rect
            className="studio-motion__ghost"
            x="95"
            y="54"
            width="170"
            height="112"
            rx="12"
            transform="rotate(-5 180 110)"
          />
          <rect className="studio-motion__surface" x="98" y="58" width="164" height="104" rx="11" />
          <g clipPath={`url(#${clip})`}>
            <rect className="studio-motion__image" x="108" y="68" width="144" height="84" rx="6" />
            <circle className="studio-motion__sand" cx="209" cy="93" r="11" />
            <path
              className="studio-motion__image-hills"
              d="m108 139 35-33a9 9 0 0 1 12 0l19 18 14-9a9 9 0 0 1 10 0l54 31v6H108Z"
            />
          </g>
          <path className="studio-motion__bright" d="M244 57v18m-9-9h18" />
        </g>
      )}
      {kind === 'VIDEO' && (
        <g>
          {[96, 155, 214].map((x, index) => (
            <g key={x} className="studio-motion__film" style={motionOrder(index)}>
              <rect className="studio-motion__surface" x={x} y="78" width="51" height="64" rx="6" />
              <path
                className="studio-motion__outline"
                d={`M${x + 8} 86h6m7 0h6m7 0h6M${x + 8} 134h6m7 0h6m7 0h6`}
              />
              <rect
                className="studio-motion__image"
                x={x + 7}
                y="94"
                width="37"
                height="32"
                rx="3"
              />
              <path
                className="studio-motion__image-hills"
                d={`m${x + 7} 120 12-11 10 8 7-4 8 6v7H${x + 7}Z`}
              />
            </g>
          ))}
        </g>
      )}
      {kind === 'FINALIZING' && (
        <g>
          <path
            className="studio-motion__outline"
            d="M130 94V81a16 16 0 0 1 16-16h13m42 0h13a16 16 0 0 1 16 16v13m0 32v13a16 16 0 0 1-16 16h-13m-42 0h-13a16 16 0 0 1-16-16v-13"
          />
          <path
            className="studio-motion__spark"
            d="M180 77c5 20 13 28 33 33-20 5-28 13-33 33-5-20-13-28-33-33 20-5 28-13 33-33Z"
          />
          <path className="studio-motion__bright" d="M216 97v12m-6-6h12m-72 27v14m-7-7h14" />
        </g>
      )}
      {kind === 'COMPLETE' && (
        <g className="studio-motion__player">
          <rect className="studio-motion__surface" x="105" y="66" width="150" height="88" rx="12" />
          <circle className="studio-motion__orbit" cx="180" cy="110" r="22" />
          <path className="studio-motion__sand" d="M174 99v22l17-11Z" />
        </g>
      )}
      {kind === 'FAILED' && (
        <g>
          <path
            className="studio-motion__surface"
            d="M174 75a7 7 0 0 1 12 0l32 57a8 8 0 0 1-7 12h-62a8 8 0 0 1-7-12Z"
          />
          <path className="studio-motion__bright" d="M180 100v15m0 10v1" />
        </g>
      )}
    </svg>
  );
}
