import { studentRepository } from '../repositories/studentRepository.js';
import {
  STUDENT_PHOTO_BUCKET,
  STUDENT_PHOTO_PLAN_MESSAGE,
  canUseStudentPhoto,
  matchCarometroFiles,
  studentPhotoPath,
  validateStudentPhotoFile
} from './studentPhoto.js';

const SIGNED_URL_TTL_SECONDS = 10 * 60;
const signedUrlCache = new Map();

async function db() {
  const { supabase } = await import('../lib/supabase.js');
  return supabase;
}

export const studentPhotoService = {
  async getSignedUrl(photoPath) {
    if (!photoPath) return null;
    const cached = signedUrlCache.get(photoPath);
    if (cached && cached.expiresAt > Date.now()) return cached.url;

    const supabase = await db();
    const { data, error } = await supabase.storage
      .from(STUDENT_PHOTO_BUCKET)
      .createSignedUrl(photoPath, SIGNED_URL_TTL_SECONDS);
    if (error || !data?.signedUrl) return null;

    signedUrlCache.set(photoPath, {
      url: data.signedUrl,
      expiresAt: Date.now() + (SIGNED_URL_TTL_SECONDS - 60) * 1000
    });
    return data.signedUrl;
  },

  async uploadPhoto(schoolId, student, file, plan) {
    if (!canUseStudentPhoto(plan)) return { data: null, error: new Error(STUDENT_PHOTO_PLAN_MESSAGE) };
    const invalid = validateStudentPhotoFile(file);
    if (invalid) return { data: null, error: invalid };
    if (!schoolId || !student?.id) return { data: null, error: new Error('Aluno inválido.') };

    const supabase = await db();
    const path = studentPhotoPath(schoolId, student.id, file.type);
    const { error: uploadError } = await supabase.storage
      .from(STUDENT_PHOTO_BUCKET)
      .upload(path, file, { upsert: true, contentType: file.type });
    if (uploadError) return { data: null, error: uploadError };

    const previousPath = student.photoPath || null;
    const { data, error } = await studentRepository.update(student.id, schoolId, { photo_path: path });
    if (error) return { data: null, error };

    signedUrlCache.delete(path);
    if (previousPath && previousPath !== path) {
      await supabase.storage.from(STUDENT_PHOTO_BUCKET).remove([previousPath]);
      signedUrlCache.delete(previousPath);
    }
    return { data: { ...data, photoPath: path }, error: null };
  },

  async removePhoto(schoolId, student, plan) {
    if (!canUseStudentPhoto(plan)) return { data: null, error: new Error(STUDENT_PHOTO_PLAN_MESSAGE) };
    if (!schoolId || !student?.id) return { data: null, error: new Error('Aluno inválido.') };
    const supabase = await db();
    if (student.photoPath) {
      const { error } = await supabase.storage
        .from(STUDENT_PHOTO_BUCKET)
        .remove([student.photoPath]);
      if (error) return { data: null, error };
      signedUrlCache.delete(student.photoPath);
    }
    const { data, error } = await studentRepository.update(student.id, schoolId, { photo_path: null });
    return { data, error };
  },

  // Importação em lote do carômetro: casa pela matrícula no nome do arquivo.
  async importCarometro(schoolId, students, files, plan) {
    if (!canUseStudentPhoto(plan)) {
      return { imported: [], unmatched: [], duplicates: [], failed: (files || []).map((file) => ({ file, student: null, error: new Error(STUDENT_PHOTO_PLAN_MESSAGE) })) };
    }
    const { matched, unmatched, duplicates } = matchCarometroFiles(files, students);
    const imported = [];
    const failed = [];

    for (const { file, student } of matched) {
      const result = await this.uploadPhoto(schoolId, student, file, plan);
      if (result.error) failed.push({ file, student, error: result.error });
      else imported.push({ file, student });
    }

    return { imported, unmatched, duplicates, failed };
  }
};
