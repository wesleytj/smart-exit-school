import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { getLegalPage, LEGAL_PAGES } from './legalContent.js';

test('legal pages expose public terms and privacy content', () => {
  assert.equal(getLegalPage('termos').path, '/termos');
  assert.equal(getLegalPage('privacidade').path, '/privacidade');
  assert.equal(getLegalPage('inexistente'), null);
  assert.ok(LEGAL_PAGES.termos.sections.length >= 8);
  assert.ok(LEGAL_PAGES.privacidade.sections.length >= 10);
});

test('legal content is honest about pickup verification and placeholders', () => {
  const terms = JSON.stringify(LEGAL_PAGES.termos);
  const privacy = JSON.stringify(LEGAL_PAGES.privacidade);

  assert.match(terms, /não cadastra nem verifica responsáveis/);
  assert.match(privacy, /escola é a controladora/);
  assert.match(privacy, /Não usamos cookies de publicidade/);
  assert.match(privacy, /Não pedimos data de nascimento/);
  assert.match(terms, /nome completo do aluno/);
  assert.match(terms, /\[PREENCHER:/);
  assert.match(privacy, /\[PREENCHER:/);
});

test('app routes and login link to both legal pages', () => {
  const app = readFileSync(new URL('../App.jsx', import.meta.url), 'utf8');
  const login = readFileSync(new URL('./Login.jsx', import.meta.url), 'utf8');

  assert.match(app, /path="\/termos"/);
  assert.match(app, /path="\/privacidade"/);
  assert.match(login, /to="\/termos"/);
  assert.match(login, /to="\/privacidade"/);
});
