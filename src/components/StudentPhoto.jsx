import { useEffect, useState } from "react"
import { studentInitials } from "../services/studentPhoto.js"
import { studentPhotoService } from "../services/studentPhotoService.js"

// Foto do aluno (carômetro da escola) via URL assinada curta do bucket
// privado. Sem foto, mostra as iniciais. `photoUrl` direto é aceito para
// pré-visualização local antes do envio.
export default function StudentPhoto({ name, photoPath, photoUrl, className = "w-12 h-12", textClassName = "text-base" }) {
  const [signed, setSigned] = useState({ path: null, url: null })

  useEffect(() => {
    let active = true
    if (!photoPath || photoUrl) return undefined
    void studentPhotoService.getSignedUrl(photoPath).then((url) => {
      if (active) setSigned({ path: photoPath, url })
    })
    return () => { active = false }
  }, [photoPath, photoUrl])

  const src = photoUrl || (signed.path === photoPath ? signed.url : null)

  return (
    <div className={`${className} rounded-2xl overflow-hidden shrink-0 bg-slate-100 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#333333] flex items-center justify-center`}>
      {src ? (
        <img src={src} alt={`Foto de ${name || "aluno"}`} className="w-full h-full object-cover" />
      ) : (
        <span className={`${textClassName} font-black text-slate-400 dark:text-slate-500`} aria-label={`Sem foto de ${name || "aluno"}`}>
          {studentInitials(name)}
        </span>
      )}
    </div>
  )
}
