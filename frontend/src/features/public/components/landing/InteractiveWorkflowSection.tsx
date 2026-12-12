const steps = [
  {
    title: 'Configureaza profilul',
    text: 'Creatorii isi publica profilul, iar brandurile isi adauga produsele.',
  },
  {
    title: 'Stabileste colaborarea',
    text: 'Brandul trimite oferta. Creatorul verifica brief-ul si accepta sau refuza.',
  },
  {
    title: 'Livreaza si aproba',
    text: 'Participantii comunica, revizuiesc livrarea si aproba rezultatul.',
  },
];
export function InteractiveWorkflowSection() {
  return (
    <section className="container-page py-16">
      <h2 className="text-h1">Cum functioneaza colaborarea</h2>
      <ol className="mt-8 grid gap-5 md:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="rounded-card border border-line-dark p-6">
            <span className="text-primary">0{index + 1}</span>
            <h3 className="mt-3 text-h3">{step.title}</h3>
            <p className="mt-3 text-ondark-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
