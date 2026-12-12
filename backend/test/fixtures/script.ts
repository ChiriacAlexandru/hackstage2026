export function scriptFixture(context: any) {
  const duration = context.campaign.durationSeconds;
  const image =
    'A generic non-identifiable presenter in a bright studio, front-facing medium shot, neutral clothing, product on a table, soft natural lighting, unobstructed face.';
  const video =
    'Static camera. Presenter smiles gently, speaks facing the camera and points towards the product. Keep lips unobstructed.';
  return {
    title: 'Product introduction',
    creativeConcept: 'Clear factual product introduction.',
    summary: 'Simple social advertisement.',
    language: context.campaign.language,
    targetAudience: context.campaign.targetAudience || 'Adults',
    platform: context.campaign.channels.join(', '),
    aspectRatio: context.campaign.aspectRatio,
    durationSeconds: duration,
    tone: 'Conversational',
    visualStyle: 'Realistic UGC',
    hook: 'Descoperă produsul.',
    script: 'Descoperă produsul. Află mai multe.',
    audioScript: 'Descoperă produsul. Află mai multe.',
    voiceDirection: {
      emotion: 'Warm',
      pace: 'Natural',
      energy: 'Medium',
      intonation: 'Conversational',
      instructions: 'Keep delivery clear.',
    },
    imagePrompt: image,
    videoPrompt: video,
    negativePrompt: 'No distorted faces.',
    callToAction: 'Află mai multe.',
    scenes: [
      {
        sceneNumber: 1,
        startSecond: 0,
        endSecond: duration,
        durationSeconds: duration,
        description: 'Presenter introduces the product.',
        dialogue: 'Descoperă produsul. Află mai multe.',
        audioScript: 'Descoperă produsul. Află mai multe.',
        imagePrompt: image,
        videoPrompt: video,
        negativePrompt: 'No distorted faces.',
        facialExpression: 'Natural smile',
        bodyLanguage: 'Relaxed posture',
        cameraMovement: 'Static',
        productPlacement: 'On the table, label facing camera.',
        voiceDirection: 'Warm and conversational',
        onScreenText: 'Află mai multe',
        transition: 'Cut',
      },
    ],
    productionNotes: ['Final video requires creator review.'],
    assumptions: ['No product images supplied.'],
    warnings: [],
  };
}
