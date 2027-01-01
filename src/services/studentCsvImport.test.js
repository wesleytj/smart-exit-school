import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseStudentCsv } from './studentCsvImport.js';

describe('parseStudentCsv', () => {
  it('reads name and grade columns', () => {
    assert.deepEqual(parseStudentCsv('Nome;Turma\nMaria Silva;5º Ano A\nJoão Santos;5º Ano B'), [
      { name: 'Maria Silva', grade: '5º Ano A' },
      { name: 'João Santos', grade: '5º Ano B' }
    ]);
  });

  it('ignores an old birth date column after the grade', () => {
    assert.deepEqual(parseStudentCsv('Nome;Turma;Data de Nascimento\nMaria Silva;5º Ano A;2016-03-15'), [
      { name: 'Maria Silva', grade: '5º Ano A' }
    ]);
  });

  it('ignores an old birth date column between name and grade', () => {
    assert.deepEqual(parseStudentCsv('Nome;Data de Nascimento;Turma\nMaria Silva;15/03/2016;5º Ano A'), [
      { name: 'Maria Silva', grade: '5º Ano A' }
    ]);
  });

  it('keeps working without a header row', () => {
    assert.deepEqual(parseStudentCsv('Maria Silva,5º Ano A'), [
      { name: 'Maria Silva', grade: '5º Ano A' }
    ]);
  });

  it('skips blank lines and nameless rows', () => {
    assert.deepEqual(parseStudentCsv('Nome;Turma\n\n;5º Ano A\nMaria Silva;5º Ano A\n'), [
      { name: 'Maria Silva', grade: '5º Ano A' }
    ]);
  });
});
