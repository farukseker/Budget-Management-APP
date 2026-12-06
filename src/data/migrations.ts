export const transactionMigrationStrategies = {
  1: (oldDocument: Record<string, unknown>) => ({
    ...oldDocument,
    title: typeof oldDocument.title === 'string'
      ? oldDocument.title
      : typeof oldDocument.description === 'string'
        ? oldDocument.description
        : 'Imported transaction',
    description: typeof oldDocument.description === 'string' ? oldDocument.description : '',
    subscriptionId: typeof oldDocument.subscriptionId === 'string' ? oldDocument.subscriptionId : '',
    occurrenceKey: typeof oldDocument.occurrenceKey === 'string' ? oldDocument.occurrenceKey : '',
  }),
};
