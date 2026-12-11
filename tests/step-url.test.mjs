import assert from 'node:assert/strict';
import test from 'node:test';
import { stepPath } from '../src/lib/step-url.ts';

test('cada tela do quiz tem a sua etapa na URL', () => {
  assert.deepEqual(
    Array.from({ length: 14 }, (_, step) => stepPath(step)),
    ['/', '/etapa1', '/etapa2', '/etapa3', '/etapa4', '/etapa5', '/etapa6', '/etapa7',
      '/etapa8', '/etapa9', '/etapa10', '/etapa11', '/etapa11', '/etapa12'],
  );
});
