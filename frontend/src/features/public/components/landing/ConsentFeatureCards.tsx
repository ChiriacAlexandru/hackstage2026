import { Reveal } from './Reveal';
import { TiltCard } from './TiltCard';
const features = [
  {
    title: 'Restrictiile creatorului',
    text: 'Creatorul stabileste categoriile, brandurile si cuvintele pe care le refuza.',
  },
  {
    title: 'Consimtamant explicit',
    text: 'Acordurile pentru imagine si voce se verifica pentru fiecare colaborare AI.',
  },
  {
    title: 'Aprobarea scenariului',
    text: 'Creatorul aproba versiunea exacta a scenariului. Modificarile ulterioare necesita o noua aprobare.',
  },
];
export function ConsentFeatureCards() {
  return (
    <ul className="grid gap-5">
      {features.map((feature, index) => (
        <li key={feature.title}>
          <Reveal delayMs={index * 80}>
            <TiltCard maxTilt={5}>
              <div className="card-3d-light surface-light rounded-card border border-line-light bg-surface p-6 text-onlight">
                <h3 className="text-h3">{feature.title}</h3>
                <p className="mt-3 text-onlight-muted">{feature.text}</p>
              </div>
            </TiltCard>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
