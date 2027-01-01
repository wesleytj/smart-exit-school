// Foto do aluno: regras puras (validação, iniciais, casamento do carômetro).
// A foto é fornecida pela escola (carômetro) e serve para identificação
// visual na saída. Não há reconhecimento facial.

export const STUDENT_PHOTO_BUCKET = 'student-photos';
export const STUDENT_PHOTO_MAX_BYTES = 2 * 1024 * 1024;
export const STUDENT_PHOTO_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
};

// Foto do aluno é recurso Premium/Diamond (decisão de Wesley, 2027-01-01).
// No banco, Premium é gravado como "pro" e Diamond como "enterprise"
// (ver schoolService/tenantAccess); Trial cai em Basic. Basic não tem foto.
const STUDENT_PHOTO_PLANS = new Set(['premium', 'diamond', 'pro', 'enterprise']);

export const STUDENT_PHOTO_PLAN_MESSAGE =
  'A foto do aluno é um recurso dos planos Premium e Diamond. Faça upgrade para enviar ou importar fotos do carômetro.';

export function canUseStudentPhoto(plan) {
  return STUDENT_PHOTO_PLANS.has(String(plan ?? '').trim().toLowerCase());
}

export function validateStudentPhotoFile(file) {
  if (!file) return new Error('Selecione uma imagem.');
  if (!STUDENT_PHOTO_TYPES[file.type]) {
    return new Error('Formato não aceito. Envie JPG, PNG ou WebP.');
  }
  if (file.size > STUDENT_PHOTO_MAX_BYTES) {
    return new Error('Foto maior que 2 MB. Reduza a imagem e tente de novo.');
  }
  if (!file.size) return new Error('Arquivo vazio.');
  return null;
}

export function studentPhotoPath(schoolId, studentId, mimeType) {
  const ext = STUDENT_PHOTO_TYPES[mimeType] || 'jpg';
  return `${schoolId}/${studentId}.${ext}`;
}

export function studentInitials(fullName) {
  const parts = String(fullName ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function normalizeKey(value) {
  return String(value ?? '').trim().toLowerCase();
}

// Casa arquivos do carômetro com alunos pelo identificador (matrícula)
// presente no nome do arquivo, ex.: "202600123.jpg" ou "202600123 - Maria.jpg".
export function matchCarometroFiles(files, students) {
  const byIdentifier = new Map();
  for (const student of students || []) {
    const key = normalizeKey(student.studentIdentifier ?? student.student_identifier);
    if (key) byIdentifier.set(key, student);
  }

  const matched = [];
  const unmatched = [];
  const duplicates = [];
  const seenStudents = new Set();

  for (const file of files || []) {
    const base = String(file.name ?? '').replace(/\.[^.]+$/, '');
    const tokens = base.split(/[^a-zA-Z0-9]+/).filter(Boolean).map(normalizeKey);
    const student = tokens.map((t) => byIdentifier.get(t)).find(Boolean)
      || byIdentifier.get(normalizeKey(base));

    if (!student) {
      unmatched.push(file);
    } else if (seenStudents.has(student.id)) {
      duplicates.push({ file, student });
    } else {
      seenStudents.add(student.id);
      matched.push({ file, student });
    }
  }

  return { matched, unmatched, duplicates };
}
