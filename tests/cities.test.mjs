import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { filterCities, findCity } from '../src/lib/cities.ts';

const folder = new URL('../public/cidades/', import.meta.url);
const load = uf => JSON.parse(readFileSync(new URL(`${uf}.json`, folder), 'utf8'));

test('todos os estados do formulário têm a sua lista de cidades', () => {
  const form = readFileSync(new URL('../src/components/quiz/screens/FinalFormScreen.tsx', import.meta.url), 'utf8');
  const states = form.match(/const STATES = \[(.+?)\]/)[1].match(/[A-Z]{2}/g);
  assert.equal(states.length, 27);
  assert.deepEqual(readdirSync(folder).sort(), states.map(uf => `${uf}.json`).sort());
  for (const uf of states) assert.ok(load(uf).length > 0, uf);
  assert.ok(load('PI').includes('Teresina'));
  assert.ok(!load('SP').includes('Teresina'));
});

test('a busca ignora acentos e mostra primeiro o que começa igual', () => {
  const cities = ['Nova São Paulo', 'São Paulo', 'Santos'];
  assert.deepEqual(filterCities(cities, 'sao'), ['São Paulo', 'Nova São Paulo']);
  assert.deepEqual(filterCities(cities, ''), cities);
  assert.equal(findCity(cities, ' sao paulo '), 'São Paulo');
  assert.equal(findCity(cities, 'sao'), undefined);
  assert.equal(findCity(cities, ''), undefined);
});
