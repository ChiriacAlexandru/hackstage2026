import { useEffect, useState, type CSSProperties } from 'react';
import { Check, Pause, Play } from 'lucide-react';
import {
  creators,
  foreground,
  mobileFrames,
  imageUrl,
  matches,
  orbitPoses,
  posters,
  type Frame,
} from './catalog';

const depths: Frame[] = Array.from({ length: 32 }, (_, i) => [
  creators[(i * 7 + 5) % creators.length],
  0,
  0,
  3,
  0,
  0,
]);
export function Gallery({ mobile, ready }: { mobile: boolean; ready: boolean }) {
  const frames = mobile ? mobileFrames : foreground;
  return (
    <div className="cu-flight" aria-hidden="true">
      {frames
        .concat(ready && !mobile ? depths.slice(0, innerWidth < 1100 ? 12 : 32) : [])
        .map(([name, , , w], i) => (
          <div
            className="cu-frame"
            key={name + i}
            style={
              {
                zIndex: frames.length - i,
                '--float': (w / 14).toFixed(2),
                '--delay': -i * 1.38 + 's',
              } as CSSProperties
            }
          >
            <img
              alt=""
              data-critical={i < 6 ? '' : undefined}
              src={imageUrl(name)}
              fetchPriority={i < 4 ? 'high' : 'low'}
              srcSet={imageUrl(name + '-sm') + ' 210w, ' + imageUrl(name) + ' 500w'}
              sizes={i < 6 ? '40vw' : '12vw'}
              draggable={false}
            />
          </div>
        ))}
    </div>
  );
}

export function ResponsivePhoto({
  file,
  alt = '',
  twin = false,
}: {
  file: string;
  alt?: string;
  twin?: boolean;
}) {
  return (
    <picture>
      <source media="(max-width: 760px)" srcSet={imageUrl(file + '-sm')} />
      <img data-twin={twin ? '' : undefined} src={imageUrl(file)} alt={alt} />
    </picture>
  );
}

export function Orbit({ mobile }: { mobile: boolean }) {
  const ends = orbitPoses(mobile);
  return (
    <>
      <svg className="cu-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {ends.map(([x, y], i) => (
          <g key={i}>
            <path
              pathLength="1"
              d={`M50 ${mobile ? 41 : 40} Q ${(50 + x) / 2 + (i === 2 ? 6 : 0)} ${y + (i === 2 ? 8 : -10)} ${x} ${y}`}
            />
            <path
              pathLength="1"
              d={`M50 ${mobile ? 41 : 40} Q ${(50 + x) / 2 + (i === 2 ? 6 : 0)} ${y + (i === 2 ? 8 : -10)} ${x} ${y}`}
            />
          </g>
        ))}
      </svg>
      <div className="cu-product">
        <ResponsivePhoto file="phones" alt="Rose-pink over-ear headphones" />
      </div>
      {matches.map(({ file, name, role, followers, rate, platform, score }, i) => (
        <figure className="cu-talent" style={{ zIndex: i === 0 ? 2 : 1 }} key={name}>
          {i === 0 ? (
            <ResponsivePhoto
              file="muse"
              twin
              alt="Maya Ellis, the fictional creator in this example"
            />
          ) : (
            <img src={imageUrl(file)} alt="" />
          )}
          <figcaption>
            <strong>{name}</strong>
            <span>
              {role} · {platform}
            </span>
            <span>
              {followers} followers · {rate} engagement
            </span>
          </figcaption>
          <div className="cu-score">
            <b>{score}</b>% match
          </div>
        </figure>
      ))}
    </>
  );
}
export function Ad({ playing, reduced }: { playing: boolean; reduced: boolean }) {
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  useEffect(() => {
    const change = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => document.removeEventListener('visibilitychange', change);
  }, []);
  const running = playing && visible && !reduced && !paused;
  return (
    <div className="cu-ad" data-running={running}>
      <ResponsivePhoto file="ad" alt="Maya wearing the rose-pink headphones in the finished ad" />
      {!reduced &&
        ['close', 'wearing', 'lifestyle', 'product'].map((file) => (
          <img key={file} className="cu-cut" src={imageUrl(file)} alt="" />
        ))}
      <div className="cu-beat" aria-hidden="true">
        {Array.from({ length: 19 }, (_, i) => (
          <i
            key={i}
            style={{ height: Math.abs(Math.sin(i * 12) * 23) + 4, animationDelay: i * -0.12 + 's' }}
          />
        ))}
      </div>
      <div className="cu-slogan">
        Feel the <em>beat.</em>
      </div>
      {!reduced && (
        <button
          aria-label={paused ? 'Play ad' : 'Pause ad'}
          onClick={() => setPaused(!paused)}
          tabIndex={playing ? 0 : -1}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      )}
      <span>
        <Check size={16} /> Creator approved
      </span>
    </div>
  );
}
export function Finale() {
  return (
    <div className="cu-wall" aria-hidden="true">
      {posters.map((name, i) => (
        <img key={name} src={imageUrl(name)} style={{ '--i': i - 3.5 } as CSSProperties} alt="" />
      ))}
    </div>
  );
}

export function useMediaReady() {
  const [loaded, setLoaded] = useState(0);
  useEffect(() => {
    let active = true;
    const complete = () => {
      if (active) setLoaded(1);
    };
    try {
      if (sessionStorage.getItem('universe-seen')) {
        complete();
        return;
      }
    } catch {
      /* Private browsing */
    }
    const timer = window.setTimeout(complete, 2400);
    const tasks = [...document.querySelectorAll<HTMLImageElement>('[data-critical]')].map((img) =>
      img.decode(),
    );
    tasks.push(document.fonts.load('italic 72px "Instrument Serif"').then(() => undefined));
    let count = 0;
    void Promise.allSettled(
      tasks.map((t) =>
        t.finally(() => {
          if (active) {
            const fraction = ++count / tasks.length;
            setLoaded((last) => Math.max(fraction, last));
          }
        }),
      ),
    ).then(() => {
      if (active)
        try {
          sessionStorage.setItem('universe-seen', '1');
        } catch {
          /* Storage disabled */
        }
    });
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);
  return loaded;
}
