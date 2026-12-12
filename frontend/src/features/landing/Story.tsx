import { Check, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Actions } from './Navigation';
import { imageUrl } from './catalog';

const consent = ['Collaboration accepted', 'Image permission granted', 'Voice permission granted'];
function Kicker({ children }: { children: string }) {
  return (
    <div className="cu-kicker">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 0C13 9 15 11 24 12C15 13 13 15 12 24C11 15 9 13 0 12C9 11 11 9 12 0Z" />
      </svg>
      {children}
    </div>
  );
}

export function Story({ active, studio }: { active: number; studio: boolean }) {
  return (
    <main id="cu-main" tabIndex={-1}>
      <section data-scene="0" inert={active !== 0}>
        <Kicker>AI Creator Marketplace</Kicker>
        <h1>
          Human influence.
          <br />
          <em>Amplified by AI.</em>
        </h1>
        <p>
          Discover creators, secure permission and turn your products into AI-powered campaigns.
        </p>
        <Actions />
      </section>
      <section data-scene="1" inert={active !== 1}>
        <Kicker>Discovery · Example profiles</Kicker>
        <h2>
          Many voices.
          <br />
          <em>Find your fit.</em>
        </h2>
        <p>Explore creators by style, audience and the stories they tell.</p>
        <Link to="/explore" className="cu-text-link">
          Explore creators <ArrowUpRight size={18} />
        </Link>
      </section>
      <section data-scene="2" inert={active !== 2}>
        <Kicker>AI matching · Illustrative demo</Kicker>
        <h2>
          Find the face <em>that fits your brand.</em>
        </h2>
        <p>AI compares audience, content, engagement and creative style with your brief.</p>
        <span className="sr-only">Maya Ellis is the strongest example match at 98 percent.</span>
      </section>
      <section data-scene="3" inert={active !== 3}>
        <Kicker>Creator consent · Demo</Kicker>
        <h2>
          Their identity.
          <br />
          <em>Their control.</em>
        </h2>
        <p>
          Creators decide how their image and voice are used and earn from each licensed
          collaboration.
        </p>
        <ul className="cu-consent">
          {consent.map((item) => (
            <li key={item}>
              <Check aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </section>
      <section data-scene="4" inert={active !== 4}>
        <Kicker>AI studio</Kicker>
        <h2>
          From an idea
          <br />
          <em>to an entire campaign.</em>
        </h2>
        <blockquote className="cu-script">“Some moments deserve a better soundtrack.”</blockquote>
        <div className="cu-wave" aria-label="Voice preview illustration">
          {Array.from({ length: 59 }, (_, i) => (
            <i
              key={i}
              style={{
                height:
                  Math.abs(Math.sin(i * 0.18) * Math.cos(i * 31.72) * Math.sin(i * 0.9)) * 39 + 3,
                animationDelay: i * -0.17 + 's',
              }}
            />
          ))}
        </div>
      </section>
      <section data-scene="5" inert={active !== 5}>
        <Kicker>AI campaign · Example</Kicker>
        <h2>
          One last look.
          <br />
          <em>Then it’s yours.</em>
        </h2>
        <p>
          Creators can request changes or decline an ad. Brands receive the finished campaign only
          after approval.
        </p>
      </section>
      <section data-scene="6" inert={active !== 6} id="cu-end" tabIndex={-1}>
        <h2>
          One product.
          <br />
          <em>Infinite possibilities.</em>
        </h2>
        <Actions final />
      </section>
      {studio && (
        <div className="cu-details" aria-hidden="true">
          {['detail', 'smile', 'side', 'front'].map((file) => (
            <img key={file} src={imageUrl(file)} alt="" />
          ))}
        </div>
      )}
    </main>
  );
}
