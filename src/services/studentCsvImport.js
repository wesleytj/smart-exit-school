// Importação de alunos por CSV: somente Nome e Turma são lidos.
// Qualquer outra coluna (inclusive uma coluna antiga de data de
// nascimento, em qualquer posição) é ignorada com segurança, para
// planilhas antigas continuarem importando sem coletar dado a mais.
function normalizeHeader(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export function parseStudentCsv(text) {
  const lines = String(text ?? '').split(/\r?\n/).filter((line) => line.trim());
  if (lines.length === 0) {
    return [];
  }

  const splitLine = (line) => line.split(/[;,]/).map((column) => column.trim());
  const firstColumns = splitLine(lines[0]).map(normalizeHeader);
  const nameIndex = firstColumns.findIndex((header) => header === 'nome' || header === 'aluno');
  const gradeIndex = firstColumns.findIndex((header) => header === 'turma' || header === 'serie');
  const hasHeader = nameIndex !== -1;

  const resolvedNameIndex = hasHeader ? nameIndex : 0;
  const resolvedGradeIndex = gradeIndex !== -1 ? gradeIndex : (hasHeader ? -1 : 1);
  const rows = hasHeader ? lines.slice(1) : lines;

  return rows
    .map((line) => {
      const columns = splitLine(line);
      return {
        name: columns[resolvedNameIndex] || '',
        grade: resolvedGradeIndex >= 0 ? (columns[resolvedGradeIndex] || '') : ''
      };
    })
    .filter((row) => row.name);
}
