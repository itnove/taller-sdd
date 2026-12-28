import { describe, expect, it } from 'vitest';
import { examplesInSpec, readExamples, runExample } from './examples.ts';

/** Every spec whose examples are run as tests. */
const SPECS = ['racha'];

describe.each(SPECS)('specs/%s.md', (spec) => {
  const examples = readExamples(spec);

  it('tiene los mismos ejemplos que sus pruebas', () => {
    expect(examples.map(({ ejemplo, titulo }) => ({ ejemplo, titulo }))).toEqual(examplesInSpec(spec));
  });

  for (const example of examples) {
    it(`Ejemplo ${example.ejemplo}: ${example.titulo}`, () => runExample(example));
  }
});
