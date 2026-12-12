const features = [
  {
    title: 'Context din produs si campanie',
    text: 'Scenariile folosesc descrierea produsului, brief-ul si instructiunile brandului.',
  },
  {
    title: 'Editare si istoric',
    text: 'Salvezi modificarile scenariului si poti reveni la versiunile anterioare.',
  },
  {
    title: 'Acordul creatorului',
    text: 'Utilizarea identitatii creatorului necesita consimtamant si aprobarea scenariului.',
  },
];
export function AiFeatureCards() {
  return (
    <div className="mt-8 grid gap-5 md:grid-cols-3">
      {features.map((feature) => (
        <article key={feature.title} className="rounded-card bg-surface p-6 text-on-light">
          <h3 className="text-h3">{feature.title}</h3>
          <p className="mt-3">{feature.text}</p>
        </article>
      ))}
    </div>
  );
}
