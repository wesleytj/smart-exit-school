import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  canUseStudentPhoto,
  matchCarometroFiles,
  studentInitials,
  studentPhotoPath,
  validateStudentPhotoFile
} from './studentPhoto.js';

describe('studentPhoto', () => {
  it('valida tipo e tamanho', () => {
    assert.equal(validateStudentPhotoFile({ type: 'image/jpeg', size: 1000 }), null);
    assert.match(validateStudentPhotoFile({ type: 'image/gif', size: 1000 }).message, /JPG/);
    assert.match(validateStudentPhotoFile({ type: 'image/png', size: 3 * 1024 * 1024 }).message, /2 MB/);
    assert.ok(validateStudentPhotoFile(null));
  });

  it('foto só nos planos Premium e Diamond', () => {
    assert.equal(canUseStudentPhoto('Premium'), true);
    assert.equal(canUseStudentPhoto('premium'), true);
    assert.equal(canUseStudentPhoto('DIAMOND'), true);
    assert.equal(canUseStudentPhoto('Diamond'), true);
    // Valores gravados no banco: pro = Premium, enterprise = Diamond.
    assert.equal(canUseStudentPhoto('pro'), true);
    assert.equal(canUseStudentPhoto('enterprise'), true);
    assert.equal(canUseStudentPhoto('Basic'), false);
    assert.equal(canUseStudentPhoto('basic'), false);
    assert.equal(canUseStudentPhoto('Trial'), false);
    assert.equal(canUseStudentPhoto('Trial (Teste 14 dias)'), false);
    assert.equal(canUseStudentPhoto(''), false);
    assert.equal(canUseStudentPhoto(null), false);
    assert.equal(canUseStudentPhoto(undefined), false);
  });

  it('monta caminho por escola e aluno', () => {
    assert.equal(studentPhotoPath('esc1', 'alu1', 'image/png'), 'esc1/alu1.png');
    assert.equal(studentPhotoPath('esc1', 'alu1', 'image/jpeg'), 'esc1/alu1.jpg');
  });

  it('iniciais de reserva', () => {
    assert.equal(studentInitials('Maria Clara Souza'), 'MS');
    assert.equal(studentInitials('Maria'), 'MA');
    assert.equal(studentInitials('  '), '?');
    assert.equal(studentInitials(''), '?');
  });

  it('casa carômetro por matrícula no nome do arquivo', () => {
    const students = [
      { id: '1', studentIdentifier: '2026001' },
      { id: '2', studentIdentifier: '2026002' },
      { id: '3', studentIdentifier: null }
    ];
    const files = [
      { name: '2026001.jpg' },
      { name: '2026002 - Joao Pedro.png' },
      { name: '9999999.jpg' },
      { name: '2026001 (1).jpg' }
    ];
    const result = matchCarometroFiles(files, students);
    assert.deepEqual(result.matched.map((m) => m.student.id), ['1', '2']);
    assert.deepEqual(result.unmatched.map((f) => f.name), ['9999999.jpg']);
    assert.equal(result.duplicates.length, 1);
    assert.equal(result.duplicates[0].student.id, '1');
  });
});
