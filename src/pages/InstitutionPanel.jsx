import { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import {
  Users, Settings, MonitorPlay, LogOut, BookOpen,
  Search, Plus, Trash2, MapPin, CheckCircle, XCircle,
  Bell, Megaphone, Pencil, UploadCloud,
  FileText, Lock, TrendingUp, Palette, Image as ImageIcon,
  Globe, Key, Building, DoorOpen, Calendar, UserCheck,
  AlertCircle, AlertTriangle, Loader2, X
} from "lucide-react"

import LogoAllTech from "../assets/logotipo_alltech_solutions_icon.png"
import { authService } from "../services/authService"
import { schoolService } from "../services/schoolService"
import { gateService } from "../services/gateService"
import AcademicStructureSection from "../components/AcademicStructureSection.jsx"
import SchoolYearsSection from "../components/SchoolYearsSection.jsx"
import TeamManagementSection from "../components/TeamManagementSection.jsx"
import ExitReportsSection from "../components/ExitReportsSection.jsx"
import { studentService } from "../services/studentService.js"
import StudentPhoto from "../components/StudentPhoto.jsx"
import { studentPhotoService } from "../services/studentPhotoService.js"
import { canUseStudentPhoto, validateStudentPhotoFile } from "../services/studentPhoto.js"
import { academicGroupService } from "../services/academicGroupService.js"
import { schoolYearService } from "../services/schoolYearService.js"
import { availableStudents, pickupService } from "../services/pickupService.js"
import {
  defaultFilters,
  hasActiveFilters,
  applyFilters,
  applySort,
  getAvailableGates,
  getAvailableClasses,
  loadFilters,
  saveFilters,
  clearFilters,
  SORT_OPTIONS
} from "../services/pickupCallFilter.js"
import {
  initialCancelDialogState,
  openCancelDialog,
  closeCancelDialog,
  confirmCancelDialog,
  cancelSucceeded,
  cancelFailed,
  dismissCancelFeedback
} from "../services/cancelCallDialog.js"
import { themeService } from "../services/themeService"
import { schoolOpsStore } from "../services/schoolOpsStore"
import { pickOperationalState, toPanelSchool } from "../services/tenantAccess"
import { useTenantSession } from "../hooks/useTenantSession"
import { resolveSidebarBranding } from "../services/institutionBranding"

// ==================================================================
// CONFIGURAÇÕES GLOBAIS E DADOS ESTÁTICOS (Fora do Componente)
// ==================================================================
const DEFAULT_PRIMARY_COLOR = '#f97316';   // Laranja AllTech
const DEFAULT_SECONDARY_COLOR = '#3b82f6'; // Azul AllTech

export default function InstitutionPanel() {
  // ==================================================================
  // SEÇÃO 1: REFS E NAVEGAÇÃO (Hooks de referência)
  // ==================================================================
  const navigate = useNavigate();
  const { status: tenantStatus, school: authorizedSchool, accountEmail } = useTenantSession();
  const loadedSchoolIdRef = useRef(null);
  const logoInputRef = useRef(null);
  const fileInputRef = useRef(null);

  // ==================================================================
  // SEÇÃO 2: ESTADOS GLOBAIS E DE SESSÃO
  // ==================================================================
  const [school, setSchool] = useState(null);
  const canStudentPhoto = canUseStudentPhoto(school?.plan);
  const [activeTab, setActiveTab] = useState("monitor");
  const [isDarkMode, setIsDarkMode] = useState(false);

  // ==================================================================
  // SEÇÃO 3: ESTADOS DAS FUNCIONALIDADES (Telas)
  // ==================================================================

  // --- 3.1 Identidade Visual (Whitelabel) ---
  const [tempPrimaryColor, setTempPrimaryColor] = useState(DEFAULT_PRIMARY_COLOR);
  const [tempSecondaryColor, setTempSecondaryColor] = useState(DEFAULT_SECONDARY_COLOR);

  // --- 3.2 Gestão de Portões ---
  const [gatesList, setGatesList] = useState([]);
  const [gatesLoading, setGatesLoading] = useState(true);
  const [gatesSaving, setGatesSaving] = useState(false);
  const [gatesError, setGatesError] = useState("");
  const [editingGateId, setEditingGateId] = useState(null);
  const [gateFormName, setGateFormName] = useState("");

  // --- 3.3 Gestão de Alunos ---
  const [studentFormName, setStudentFormName] = useState("");
  const [studentFormBirthDate, setStudentFormBirthDate] = useState("");
  const [studentFormIdentifier, setStudentFormIdentifier] = useState("");
  const [studentFormGroupId, setStudentFormGroupId] = useState("");
  const [studentFormYearId, setStudentFormYearId] = useState("");
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [bulkStudentGroupId, setBulkStudentGroupId] = useState("");
  const [persistedStudents, setPersistedStudents] = useState([]);
  const [activeGroups, setActiveGroups] = useState([]);
  const [schoolYearsList, setSchoolYearsList] = useState([]);
  const [activeSchoolYear, setActiveSchoolYear] = useState(null);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsSaving, setStudentsSaving] = useState(false);
  const [studentsError, setStudentsError] = useState("");
  const [studentPhotoFile, setStudentPhotoFile] = useState(null);
  const [studentPhotoPreview, setStudentPhotoPreview] = useState("");
  const [carometroReport, setCarometroReport] = useState("");

  // --- 3.5 Monitor de Saída ---
  const [monitorSearch, setMonitorSearch] = useState("");
  const [activeCalls, setActiveCalls] = useState([]);
  const [selectedGateByStudent, setSelectedGateByStudent] = useState({});
  const [callsError, setCallsError] = useState("");
  const [cancelDialogState, setCancelDialogState] = useState(initialCancelDialogState);
  const cancelBackBtnRef = useRef(null);
  const callsRequestRef = useRef(0);
  const [queueFilters, setQueueFilters] = useState(defaultFilters);
  const queueSearchInputRef = useRef(null);
  const filtersLoadedRef = useRef(false);

  // ==================================================================
  // SEÇÃO 4: EFEITOS DE CICLO DE VIDA (useEffect)
  // Regra do React: Todos os hooks devem ficar antes do primeiro `return`
  // ==================================================================

  // 4.1 Carregamento Inicial (Autenticação e Dados)
  useEffect(() => {
    if (tenantStatus !== "ready" || !authorizedSchool?.id) {
      loadedSchoolIdRef.current = null;
      return;
    }

    if (loadedSchoolIdRef.current === authorizedSchool.id) {
      return;
    }

    let cancelled = false;

    async function loadInitialData() {
      const storedOps = await schoolOpsStore.get(authorizedSchool.id);
      const nextSchool = toPanelSchool(authorizedSchool, storedOps, accountEmail);
      let loadedClasses = nextSchool.classes || [];

      if (loadedClasses.length > 0 && typeof loadedClasses[0] === "string") {
        loadedClasses = loadedClasses.map((className, index) => ({
          id: Date.now() + index,
          name: className,
          defaultExit: nextSchool.exits?.[0] || ""
        }));
      }

      if (cancelled) {
        return;
      }

      const schoolView = { ...nextSchool, classes: loadedClasses };
      loadedSchoolIdRef.current = authorizedSchool.id;
      setSchool(schoolView);
      setTempPrimaryColor(schoolView.primaryColor || DEFAULT_PRIMARY_COLOR);
      setTempSecondaryColor(schoolView.secondaryColor || DEFAULT_SECONDARY_COLOR);
    }

    void loadInitialData();

    return () => {
      cancelled = true;
    };
  }, [accountEmail, authorizedSchool, tenantStatus]);

  useEffect(() => {
    void themeService.getThemePreference().then(setIsDarkMode);
  }, []);

  // 4.3 Carrega portões persistidos da escola autorizada
  useEffect(() => {
    const schoolId = authorizedSchool?.id;

    if (!schoolId || tenantStatus !== "ready") {
      return;
    }

    let cancelled = false;

    void (async () => {
      const { data, error } = await gateService.listForSchool(schoolId);

      if (cancelled) {
        return;
      }

      if (error) {
        console.error(error);
        setGatesList([]);
        setGatesError("Não foi possível carregar os portões.");
      } else {
        setGatesList(data);
        setGatesError("");
      }

      setGatesLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [authorizedSchool?.id, tenantStatus]);

  useEffect(() => {
    const schoolId = authorizedSchool?.id;

    if (!schoolId || tenantStatus !== "ready") {
      return;
    }

    let cancelled = false;

    void (async () => {
      const [studentsResult, groupsResult, yearsResult, activeYearResult] = await Promise.all([
        studentService.listForSchool(schoolId),
        academicGroupService.listForSchool(schoolId),
        schoolYearService.listYears(schoolId),
        schoolYearService.getActiveYear(schoolId)
      ]);

      if (cancelled) {
        return;
      }

      if (studentsResult.error) {
        console.error(studentsResult.error);
        setPersistedStudents([]);
        setStudentsError("Não foi possível carregar os alunos.");
      } else {
        setPersistedStudents(studentsResult.data);
        setStudentsError("");
      }

      if (groupsResult.error) {
        console.error(groupsResult.error);
        setActiveGroups([]);
      } else {
        setActiveGroups((groupsResult.data || []).filter((group) => group.status === "active"));
      }

      if (!yearsResult.error) {
        setSchoolYearsList(yearsResult.data || []);
      }

      if (!activeYearResult.error && activeYearResult.data) {
        setActiveSchoolYear(activeYearResult.data);
        setStudentFormYearId(activeYearResult.data.id);
      }

      setStudentsLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [authorizedSchool?.id, tenantStatus]);

  // 4.5 Aplica o Dark Mode na raiz do HTML (classe 'dark')
  useEffect(() => {
    void themeService.setThemePreference(isDarkMode);
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  // 4.6 Fila ativa em pickup_events. Sincronização via Supabase Realtime com fallback automático.
  useEffect(() => {
    const schoolId = school?.id;
    if (activeTab !== "monitor" || !schoolId) return;

    let stopped = false;
    let requestSeq = 0;

    const unsubscribe = pickupService.subscribeActiveCalls(schoolId, (data) => {
      const currentSeq = ++requestSeq;
      if (stopped || currentSeq !== requestSeq) return;
      setActiveCalls(data);
      setCallsError("");
    });

    return () => {
      stopped = true;
      requestSeq++;
      if (unsubscribe) unsubscribe();
    };
  }, [activeTab, school?.id]);

  // 4.7 Auto-dismiss do feedback de sucesso do cancelamento
  useEffect(() => {
    if (!cancelDialogState.successMessage) {
      return;
    }
    const timer = setTimeout(() => {
      setCancelDialogState((prev) => dismissCancelFeedback(prev));
    }, 4000);
    return () => clearTimeout(timer);
  }, [cancelDialogState.successMessage]);

  // 4.8 Acessibilidade do Modal de Cancelamento (foco inicial no 'Voltar' e tecla Esc)
  useEffect(() => {
    if (!cancelDialogState.dialog) {
      return;
    }

    const timer = setTimeout(() => {
      cancelBackBtnRef.current?.focus();
    }, 50);

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !cancelDialogState.pending) {
        setCancelDialogState((prev) => closeCancelDialog(prev));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [cancelDialogState.dialog, cancelDialogState.pending]);

  // 4.9 Carrega preferências de filtros da fila de chamadas
  useEffect(() => {
    const schoolId = school?.id;
    if (!schoolId) {
      return;
    }
    let cancelled = false;
    void (async () => {
      const saved = loadFilters(schoolId);
      if (!cancelled) {
        setQueueFilters(saved);
        filtersLoadedRef.current = true;
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [school?.id]);

  // 4.10 Persiste alterações nos filtros da fila (debounce de 300ms)
  useEffect(() => {
    const schoolId = school?.id;
    if (!schoolId || !filtersLoadedRef.current) {
      return;
    }
    const timer = setTimeout(() => {
      saveFilters(schoolId, queueFilters);
    }, 300);

    return () => clearTimeout(timer);
  }, [school?.id, queueFilters]);

  // ==================================================================
  // SEÇÃO 5: BARREIRA DE PROTEÇÃO (Early Return)
  // ATENÇÃO: NENHUM hook (useState, useEffect, useRef) pode existir abaixo desta linha!
  // ==================================================================
  if (!school) return null;

  const branding = resolveSidebarBranding(school);
  const activeGates = gatesList.filter((gate) => gate.status === "active");
  const monitorStudents = availableStudents(
    persistedStudents.filter((student) => student.status === "active" && student.assignmentId),
    activeCalls
  );
  const editingStudent = persistedStudents.find((student) => student.id === editingStudentId);
  const studentGroupChoices = [...activeGroups];

  if (editingStudent?.academicGroupId && !studentGroupChoices.some((group) => group.id === editingStudent.academicGroupId)) {
    studentGroupChoices.unshift({
      id: editingStudent.academicGroupId,
      name: editingStudent.grade || "Turma atual"
    });
  }

  const availableGatesForQueue = getAvailableGates(activeCalls);
  const availableClassesForQueue = getAvailableClasses(activeCalls);
  const gateOptions = Array.from(
    new Set([...(queueFilters.gate ? [queueFilters.gate] : []), ...availableGatesForQueue])
  );
  const classOptions = Array.from(
    new Set([...(queueFilters.classGroup ? [queueFilters.classGroup] : []), ...availableClassesForQueue])
  );
  const filteredCalls = applyFilters(activeCalls, queueFilters);
  const processedCalls = applySort(filteredCalls, queueFilters.sortBy);
  const isQueueFiltered = hasActiveFilters(queueFilters);

  function handleClearQueueFilters() {
    if (!school?.id) return;
    const reset = clearFilters(school.id);
    setQueueFilters(reset);
    queueSearchInputRef.current?.focus();
  }

  async function reloadGates() {
    const schoolId = authorizedSchool?.id;

    if (!schoolId) {
      setGatesError("Escola autorizada ausente.");
      return [];
    }

    const { data, error } = await gateService.listForSchool(schoolId);

    if (error) {
      console.error(error);
      setGatesError("Não foi possível atualizar os portões.");
      return null;
    }

    setGatesList(data);
    setGatesError("");
    return data;
  }

  // ==================================================================
  // SEÇÃO 6: FUNÇÕES E REGRAS DE NEGÓCIO (Handlers)
  // ==================================================================

  // --- Funções Globais e do Sistema ---
  async function saveSchoolData(updatedSchool) {
    if (!authorizedSchool?.id || updatedSchool?.id !== authorizedSchool.id) {
      return;
    }

    setSchool(updatedSchool);

    if (
      updatedSchool.primaryColor !== school.primaryColor ||
      updatedSchool.secondaryColor !== school.secondaryColor
    ) {
      setTempPrimaryColor(updatedSchool.primaryColor || DEFAULT_PRIMARY_COLOR);
      setTempSecondaryColor(updatedSchool.secondaryColor || DEFAULT_SECONDARY_COLOR);
    }

    await schoolOpsStore.save(authorizedSchool.id, pickOperationalState(updatedSchool));
    await schoolService.saveSchool({
      ...updatedSchool,
      id: authorizedSchool.id,
      name: authorizedSchool.name,
      email: undefined,
      password: undefined
    });
  }

  async function handleLogout() {
    await authService.logout();
    navigate("/login");
  }


  // --- Funções de Whitelabel (Cores e Logo) ---
  const handleSaveColors = () => {
    const updatedSchool = {
      ...school,
      primaryColor: tempPrimaryColor,
      secondaryColor: tempSecondaryColor
    };

    void saveSchoolData(updatedSchool);
    alert("Cores salvas com sucesso!");
  };

  const handleResetColors = () => {
    setTempPrimaryColor(DEFAULT_PRIMARY_COLOR);
    setTempSecondaryColor(DEFAULT_SECONDARY_COLOR);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => saveSchoolData({ ...school, customLogo: event.target.result });
    reader.readAsDataURL(file);
  };

  const triggerLogoUpload = () => {
    if (logoInputRef.current) logoInputRef.current.click();
  };

  const handleRemoveLogo = (e) => {
    e.stopPropagation();
    saveSchoolData({ ...school, customLogo: null });
  };

  const handleLanguageChange = (e) => saveSchoolData({ ...school, language: e.target.value });

  const handleGenerateApiKey = () => {
    if (window.confirm("Gerar uma nova chave de API invalidará a chave anterior. Deseja continuar?")) {
      const randomKey = "sk_live_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      saveSchoolData({ ...school, apiKey: randomKey });
    }
  };

  // --- Gestão de Portões ---
  const handleSubmitGate = async (e) => {
    e.preventDefault();
    const schoolId = authorizedSchool?.id;
    const name = gateFormName.trim();

    if (!schoolId || !name) {
      setGatesError("Informe o nome do portão.");
      return;
    }

    setGatesSaving(true);
    setGatesError("");

    const result = editingGateId
      ? await gateService.updateGate(schoolId, editingGateId, { name })
      : await gateService.createGate(schoolId, { name, existingGates: gatesList });

    if (result.error || !result.data) {
      console.error(result.error);
      setGatesError(result.error?.message || "Não foi possível salvar o portão.");
      setGatesSaving(false);
      return;
    }

    const reloaded = await reloadGates();
    setGatesSaving(false);

    if (!reloaded) {
      return;
    }

    setEditingGateId(null);
    setGateFormName("");
  };

  const handleEditGateClick = (gate) => {
    setEditingGateId(gate.id);
    setGateFormName(gate.name);
    setGatesError("");
  };

  const handleDeleteGate = async (id) => {
    if (!window.confirm("Tem certeza que deseja excluir este portão?")) {
      return;
    }

    const schoolId = authorizedSchool?.id;

    if (!schoolId) {
      setGatesError("Escola autorizada ausente.");
      return;
    }

    setGatesSaving(true);
    setGatesError("");
    const { error } = await gateService.deleteGate(schoolId, id);
    setGatesSaving(false);

    if (error) {
      console.error(error);
      setGatesError("Não foi possível excluir o portão.");
      return;
    }

    if (editingGateId === id) {
      setEditingGateId(null);
      setGateFormName("");
    }

    await reloadGates();
  };

  // --- Gestão de Alunos ---
  async function reloadPersistedStudents() {
    const schoolId = authorizedSchool.id;
    const [studentsResult, groupsResult, yearsResult, activeYearResult] = await Promise.all([
      studentService.listForSchool(schoolId),
      academicGroupService.listForSchool(schoolId),
      schoolYearService.listYears(schoolId),
      schoolYearService.getActiveYear(schoolId)
    ]);

    if (studentsResult.error) {
      console.error(studentsResult.error);
      setStudentsError("Não foi possível carregar os alunos.");
    } else {
      setPersistedStudents(studentsResult.data);
      setStudentsError("");
    }

    if (groupsResult.error) {
      console.error(groupsResult.error);
      setActiveGroups([]);
    } else {
      setActiveGroups((groupsResult.data || []).filter((group) => group.status === "active"));
    }

    if (!yearsResult.error) {
      setSchoolYearsList(yearsResult.data || []);
    }

    if (!activeYearResult.error && activeYearResult.data) {
      setActiveSchoolYear(activeYearResult.data);
      if (!studentFormYearId) {
        setStudentFormYearId(activeYearResult.data.id);
      }
    }

    setStudentsLoading(false);
  }

  async function handleSubmitStudent(e) {
    e.preventDefault();
    if (!studentFormName.trim() || !studentFormGroupId || !studentFormBirthDate) return;

    setStudentsSaving(true);
    setStudentsError("");
    const current = persistedStudents.find((student) => student.id === editingStudentId);
    const result = editingStudentId
      ? await studentService.updateStudent(authorizedSchool.id, editingStudentId, {
        fullName: studentFormName,
        birthDate: studentFormBirthDate,
        studentIdentifier: studentFormIdentifier,
        academicGroupId: studentFormGroupId,
        currentAcademicGroupId: current?.academicGroupId,
        enrollmentId: current?.enrollmentId,
        assignmentId: current?.assignmentId
      })
      : await studentService.registerStudent(authorizedSchool.id, {
        fullName: studentFormName,
        birthDate: studentFormBirthDate,
        studentIdentifier: studentFormIdentifier,
        academicGroupId: studentFormGroupId,
        schoolYearId: studentFormYearId || activeSchoolYear?.id || null
      });
    setStudentsSaving(false);

    if (result.error) {
      setStudentsError(result.error.message || "Não foi possível salvar o aluno.");
      return;
    }

    if (studentPhotoFile && result.data?.id) {
      const photoResult = await studentPhotoService.uploadPhoto(
        authorizedSchool.id,
        { id: result.data.id, photoPath: current?.photoPath || null },
        studentPhotoFile,
        school?.plan
      );
      if (photoResult.error) {
        setStudentsError(`Aluno salvo, mas a foto não foi enviada: ${photoResult.error.message || "erro desconhecido"}`);
      }
    }

    await reloadPersistedStudents();
    handleCancelStudentEdit();
  }

  async function handleRemoveStudentPhoto(student) {
    setStudentsSaving(true);
    setStudentsError("");
    const result = await studentPhotoService.removePhoto(authorizedSchool.id, student, school?.plan);
    setStudentsSaving(false);
    if (result.error) {
      setStudentsError(result.error.message || "Não foi possível remover a foto.");
      return;
    }
    await reloadPersistedStudents();
  }

  async function handleCarometroImport(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (files.length === 0) return;
    setStudentsSaving(true);
    setStudentsError("");
    setCarometroReport("");
    const report = await studentPhotoService.importCarometro(authorizedSchool.id, persistedStudents, files, school?.plan);
    setStudentsSaving(false);
    const lines = [
      `${report.imported.length} foto(s) importada(s).`,
      report.unmatched.length ? `Sem aluno correspondente: ${report.unmatched.map((f) => f.name).join(", ")}` : "",
      report.duplicates.length ? `Duplicadas ignoradas: ${report.duplicates.map((d) => d.file.name).join(", ")}` : "",
      report.failed.length ? `Falhas: ${report.failed.map((f) => f.file.name).join(", ")}` : ""
    ].filter(Boolean);
    setCarometroReport(lines.join(" "));
    await reloadPersistedStudents();
  }

  function handleEditStudentClick(student) {
    setStudentFormName(student.name);
    setStudentFormBirthDate(student.birthDate ? String(student.birthDate).slice(0, 10) : "");
    setStudentFormIdentifier(student.studentIdentifier || "");
    setStudentFormGroupId(student.academicGroupId || "");
    setStudentFormYearId(student.schoolYearId || activeSchoolYear?.id || "");
    setEditingStudentId(student.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleCancelStudentEdit() {
    setStudentPhotoFile(null);
    setStudentPhotoPreview("");
    setStudentFormName("");
    setStudentFormBirthDate("");
    setStudentFormIdentifier("");
    setStudentFormGroupId("");
    setStudentFormYearId(activeSchoolYear?.id || "");
    setEditingStudentId(null);
  }

  async function handleToggleStudentStatus(student) {
    const nextStatus = student.status === "active" ? "inactive" : "active";
    setStudentsSaving(true);
    setStudentsError("");
    const result = await studentService.setStudentStatus(authorizedSchool.id, student.id, nextStatus);
    setStudentsSaving(false);

    if (result.error) {
      setStudentsError(result.error.message || "Não foi possível atualizar o status do aluno.");
      return;
    }

    await reloadPersistedStudents();
  }

  function handleToggleStudent(id) {
    setSelectedStudents(prev => prev.includes(id) ? prev.filter(sId => sId !== id) : [...prev, id]);
  }

  function handleToggleAllStudents(e) {
    if (e.target.checked) setSelectedStudents(persistedStudents.map(s => s.id));
    else setSelectedStudents([]);
  }

  async function handleApplyBulkStudentChanges() {
    if (!bulkStudentGroupId || selectedStudents.length === 0) return;

    setStudentsSaving(true);
    setStudentsError("");

    for (const id of selectedStudents) {
      const student = persistedStudents.find((item) => item.id === id);
      if (!student || student.academicGroupId === bulkStudentGroupId) continue;

      const result = await studentService.updateStudent(authorizedSchool.id, student.id, {
        fullName: student.fullName,
        studentIdentifier: student.studentIdentifier,
        academicGroupId: bulkStudentGroupId,
        currentAcademicGroupId: student.academicGroupId,
        enrollmentId: student.enrollmentId,
        assignmentId: student.assignmentId
      });

      if (result.error) {
        setStudentsSaving(false);
        setStudentsError(result.error.message || "Não foi possível alterar a turma.");
        await reloadPersistedStudents();
        return;
      }
    }

    setStudentsSaving(false);
    setSelectedStudents([]);
    setBulkStudentGroupId("");
    await reloadPersistedStudents();
  }

  // --- Importação em Lote (CSV) ---
  function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split('\n');
      const newStudents = [];
      const newClasses = [];
      let studentsAddedCount = 0;
      let classesAddedCount = 0;

      const existingClasses = [...school.classes];
      const existingStudents = [...school.studentsList];

      lines.forEach((line, index) => {
        if (!line.trim() || (index === 0 && line.toLowerCase().includes("nome"))) return;

        const columns = line.split(/[;,]/);
        const name = columns[0] ? columns[0].trim() : "";
        const grade = columns[1] ? columns[1].trim() : "";

        let classObj = null;
        if (grade) {
          classObj = existingClasses.find(c => c.name.toLowerCase() === grade.toLowerCase()) || newClasses.find(c => c.name.toLowerCase() === grade.toLowerCase());
          if (!classObj) {
            classObj = { id: Date.now() + Math.random(), name: grade, defaultExit: school.exits[0] || "Portão Principal" };
            newClasses.push(classObj);
            classesAddedCount++;
          }
        }

        if (name) {
          const isDuplicate = existingStudents.some(s => s.name === name) || newStudents.some(s => s.name === name);
          if (!isDuplicate) {
            const defaultExit = classObj ? classObj.defaultExit : (school.exits[0] || "Portão Principal");
            newStudents.push({ id: Date.now() + Math.random(), name: name, grade: grade || "", defaultExit: defaultExit });
            studentsAddedCount++;
          }
        }
      });

      if (newStudents.length > 0 || newClasses.length > 0) {
        const updatedClasses = [...school.classes, ...newClasses];
        const updatedStudentsList = [...school.studentsList, ...newStudents];
        saveSchoolData({ ...school, classes: updatedClasses, studentsList: updatedStudentsList, students: updatedStudentsList.length });
        alert(`✅ Importação concluída com sucesso!\n\n📊 Resumo:\n- ${studentsAddedCount} novos alunos.\n- ${classesAddedCount} novas turmas.`);
      } else {
        alert("Nenhum dado novo encontrado para importar.");
      }

      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsText(file, "windows-1252");
  }

  // --- Monitor de Saída ---
  async function reloadActiveCalls() {
    const requestId = ++callsRequestRef.current;
    const result = await pickupService.getActiveCallsBySchool(school.id);

    if (requestId !== callsRequestRef.current) {
      return;
    }

    if (result.error) {
      console.error(result.error);
      setCallsError("Não foi possível carregar a fila.");
      return;
    }

    setActiveCalls(result.data);
    setCallsError("");
  }

  async function handleCallStudent(student) {
    const gateId = selectedGateByStudent[student.id] || "";
    const gateIsActive = activeGates.some((gate) => gate.id === gateId);

    if (!gateIsActive) {
      setCallsError(activeGates.length === 0
        ? "Cadastre ou ative um portão antes de chamar um aluno."
        : "Selecione um portão antes de chamar o aluno.");
      return;
    }

    if (!student.enrollmentId) {
      setCallsError("Este aluno não tem matrícula válida para chamada.");
      return;
    }

    const result = await pickupService.callStudent({
      schoolId: school.id,
      studentEnrollmentId: student.enrollmentId,
      gateId
    });

    await reloadActiveCalls();

    if (result.error) {
      setCallsError(result.error.message || "Não foi possível chamar o aluno.");
    }
  }

  async function handleCompleteCall(eventId) {
    const result = await pickupService.completeCall(eventId, authorizedSchool?.id);

    await reloadActiveCalls();

    if (result.error) {
      setCallsError(result.error.message || "Não foi possível confirmar a saída.");
    }
  }

  function handleOpenCancelModal(call) {
    setCancelDialogState((prev) => openCancelDialog(prev, call));
  }

  function handleCloseCancelModal() {
    setCancelDialogState((prev) => closeCancelDialog(prev));
  }

  async function handleConfirmCancelCall() {
    const targetCall = cancelDialogState.dialog;
    if (!targetCall || cancelDialogState.pending) {
      return;
    }

    const nextState = confirmCancelDialog(cancelDialogState);
    setCancelDialogState(nextState);

    const result = await pickupService.cancelCall(targetCall.id, authorizedSchool?.id);

    await reloadActiveCalls();

    if (result.error) {
      setCancelDialogState((prev) => cancelFailed(prev, result.error));
    } else {
      setCancelDialogState((prev) => cancelSucceeded(prev, targetCall.name));
    }
  }

  // ==================================================================
  // SEÇÃO 7: ESTILOS CALCULADOS E INJEÇÃO DE CSS
  // ==================================================================
  const customStyles = {
    '--color-primary': (school?.plan === "Premium" || school?.plan === "Diamond") && school?.primaryColor ? school.primaryColor : DEFAULT_PRIMARY_COLOR,
    '--color-secondary': (school?.plan === "Premium" || school?.plan === "Diamond") && school?.secondaryColor ? school.secondaryColor : DEFAULT_SECONDARY_COLOR,
  };

  // ==================================================================
  // SEÇÃO 8: RENDER (JSX)
  // ==================================================================
  return (
    <div style={customStyles} className="min-h-screen flex bg-[#f4f7fb] dark:bg-darkbg transition-colors">
      
      {/* ========================================== */}
      {/* MENU LATERAL (SIDEBAR) */}
      {/* ========================================== */}
      <aside className="w-64 bg-white dark:bg-[#1a1a1a] border-r border-slate-200 dark:border-[#2a2a2a] flex flex-col shadow-sm z-10 transition-colors">
        {/* LOGO E NOME */}
        <div className="p-6 border-b border-slate-100 dark:border-[#2a2a2a] flex items-center gap-3">
          {branding.useCustomLogo ? (
            <img src={school.customLogo} alt={branding.logoAlt} className="max-h-10 w-auto shrink-0 rounded-full" />
          ) : (
            <img src={LogoAllTech} alt={branding.logoAlt} className="w-10 h-10 object-contain shrink-0" />
          )}

          <div className="overflow-hidden">
            <h2 className="font-bold text-slate-900 dark:text-white leading-tight truncate" title={branding.displayName}>
              {branding.displayName}
            </h2>
            <p className="text-xs font-semibold uppercase text-primary">{branding.planBadge}</p>
          </div>
        </div>

        {/* LINKS DO MENU */}
        <nav className="flex-1 p-4 space-y-1">
          {[
            { id: "monitor", icon: MonitorPlay, label: "Monitor de Saída" },
            { id: "students", icon: Users, label: "Gestão de Alunos" },
            { id: "classes", icon: BookOpen, label: "Configuração acadêmica" },
            { id: "school-years", icon: Calendar, label: "Anos Letivos" },
            { id: "gates", icon: DoorOpen, label: "Gestão de Portões" },
            { id: "import", icon: UploadCloud, label: "Importar Dados" },
            { id: "reports", icon: FileText, label: "Histórico e Relatórios" },
            { id: "fleet", icon: MapPin, label: 'Rotas & "Estou Chegando"', locked: school.plan === "Basic" || school.plan === "Premium" },
            { id: "team", icon: UserCheck, label: "Equipe & Usuários" },
            { id: "settings", icon: Settings, label: "Configurações" }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-medium transition ${
                activeTab === item.id 
                ? "bg-primary text-white shadow-md" 
                : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-[#2a2a2a]"
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon size={20} />
                <span>{item.label}</span>
              </div>
              {item.locked && <Lock size={16} className="text-slate-400 dark:text-slate-500" />}
            </button>
          ))}
        </nav>

        {/* LOGOUT */}
        <div className="p-4 border-t border-slate-100 dark:border-[#2a2a2a]">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl font-medium transition">
            <LogOut size={20} /> Sair do Sistema
          </button>
        </div>
      </aside>

      {/* ========================================== */}
      {/* ÁREA PRINCIPAL DE CONTEÚDO */}
      {/* ========================================== */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">

        {/* ------------------------------------------ */}
        {/* ABA: MONITOR DE SAÍDA */}
        {/* ------------------------------------------ */}
        {activeTab === "monitor" && (
          <div className="p-8 flex-1 flex flex-col h-full overflow-hidden">
            <div className="mb-6 flex justify-between items-center">
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Monitor de Saída</h1>
                  {activeSchoolYear && (
                    <span className="text-xs bg-orange-100 text-primary dark:bg-primary/20 px-2.5 py-1 rounded-md font-bold">
                      Ano Letivo {activeSchoolYear.year}
                    </span>
                  )}
                </div>
                <p className="text-slate-500">Controle a liberação dos alunos em tempo real.</p>
              </div>
              <button onClick={() => window.open('/tv', '_blank')} className="bg-primary text-white hover:opacity-90 px-5 py-2.5 rounded-xl font-bold transition flex items-center gap-2 shadow-sm">
                <MonitorPlay size={18} /> Abrir Telão (TV)
              </button>
            </div>

            {callsError && <p className="mb-4 text-sm font-medium text-red-500">{callsError}</p>}
            {!gatesLoading && activeGates.length === 0 && (
              <p className="mb-4 text-sm font-medium text-amber-600">Cadastre ou ative um portão antes de chamar um aluno.</p>
            )}

            {/* Feedback visual do cancelamento (Sucesso ou Erro amigável) */}
            {cancelDialogState.successMessage && (
              <div
                role="status"
                aria-live="polite"
                className="mb-4 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/60 p-3.5 rounded-xl text-sm font-semibold flex items-center justify-between gap-3 animate-in fade-in duration-150"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle size={18} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{cancelDialogState.successMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCancelDialogState((prev) => dismissCancelFeedback(prev))}
                  className="text-emerald-600 dark:text-emerald-400 hover:opacity-80 p-1 cursor-pointer"
                  aria-label="Fechar mensagem de sucesso"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {cancelDialogState.error && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-4 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800/60 p-3.5 rounded-xl text-sm font-semibold flex items-center justify-between gap-3 animate-in fade-in duration-150"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle size={18} className="shrink-0 text-red-600 dark:text-red-400" />
                  <span>{cancelDialogState.error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCancelDialogState((prev) => dismissCancelFeedback(prev))}
                  className="text-red-600 dark:text-red-400 hover:opacity-80 p-1 cursor-pointer"
                  aria-label="Fechar mensagem de erro"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            <div className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input type="text" placeholder="Buscar aluno ou turma..." value={monitorSearch} onChange={(e) => setMonitorSearch(e.target.value)} className="w-full bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#2a2a2a] dark:text-white rounded-xl py-3 pl-12 pr-4 outline-none transition" />
              </div>
            </div>

            <div className="flex gap-6 flex-1 min-h-0">
              {/* Alunos Disponíveis */}
              <div className="flex-1 bg-white dark:bg-[#1a1a1a] rounded-2xl border border-slate-200 dark:border-[#2a2a2a] shadow-sm flex flex-col overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-[#2a2a2a] bg-slate-50 dark:bg-[#1a1a1a] font-semibold text-slate-700 dark:text-slate-300 flex justify-between">
                  <span>Alunos Disponíveis</span>
                  <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-md text-xs">{monitorStudents.length}</span>
                </div>
                <div className="p-4 overflow-y-auto flex-1 space-y-2">
                  {monitorStudents
                    .filter(s => s.name.toLowerCase().includes(monitorSearch.toLowerCase()) || (s.grade || "").toLowerCase().includes(monitorSearch.toLowerCase()))
                    .map(student => (
                      <div key={student.id} className="flex justify-between items-center p-3 hover:bg-slate-50 dark:hover:bg-[#2a2a2a] border border-slate-100 dark:border-[#2a2a2a] rounded-xl transition">
                        <div className="flex items-center gap-3">
                          {canStudentPhoto && <StudentPhoto name={student.name} photoPath={student.photoPath} className="w-12 h-12" />}
                          <div>
                            <p className="font-bold text-slate-800 dark:text-white">{student.name}</p>
                            <p className="text-xs text-slate-500 font-medium">{student.grade}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col items-end">
                            <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">Sair por:</span>
                            <select
                              value={selectedGateByStudent[student.id] || ""}
                              onChange={(e) => setSelectedGateByStudent(prev => ({ ...prev, [student.id]: e.target.value }))}
                              disabled={activeGates.length === 0}
                              className="text-xs bg-slate-100 dark:bg-[#2a2a2a] border border-slate-200 dark:border-[#333333] text-slate-700 dark:text-slate-300 rounded-lg px-2 py-1.5 outline-none cursor-pointer w-32"
                            >
                              <option value="">Selecione</option>
                              {activeGates.map(gate => <option key={gate.id} value={gate.id}>{gate.name}</option>)}
                            </select>
                          </div>
                          <button onClick={() => handleCallStudent(student)} disabled={!activeGates.some((gate) => gate.id === selectedGateByStudent[student.id])} className="bg-primary text-white hover:opacity-90 h-10 px-4 rounded-lg font-bold transition flex items-center gap-2 mt-3 shadow-sm disabled:opacity-50">
                            <Megaphone size={16} /> Chamar
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Fila de Chamada */}
              <div className="w-96 bg-[#020817] dark:bg-black rounded-2xl shadow-xl flex flex-col overflow-hidden border border-slate-800 dark:border-[#2a2a2a]">
                <div className="p-5 border-b border-slate-800 dark:border-[#2a2a2a] flex justify-between items-center">
                  <h3 className="font-bold text-white flex items-center gap-2">
                    <Bell className="text-primary" size={20} /> Fila de Chamada
                  </h3>
                  <span
                    className="bg-primary text-white px-2 py-0.5 rounded-md text-xs font-bold shadow-sm"
                    aria-label={`Total na fila: ${activeCalls.length}`}
                  >
                    {isQueueFiltered ? `${processedCalls.length} / ${activeCalls.length}` : activeCalls.length}
                  </span>
                </div>

                {/* Barra de Controles de Ordenação e Filtros */}
                <div className="p-4 border-b border-slate-800 dark:border-[#2a2a2a] bg-slate-900/60 dark:bg-[#0c0c0c] space-y-3">
                  {/* Busca por nome do aluno */}
                  <div className="relative">
                    <label htmlFor="queue-student-search" className="sr-only">
                      Buscar aluno por nome
                    </label>
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                    <input
                      ref={queueSearchInputRef}
                      id="queue-student-search"
                      type="search"
                      aria-label="Buscar aluno por nome"
                      placeholder="Buscar por nome do aluno..."
                      value={queueFilters.search}
                      onChange={(e) => setQueueFilters((prev) => ({ ...prev, search: e.target.value }))}
                      className="w-full bg-slate-950 dark:bg-black border border-slate-800 dark:border-[#222222] text-white text-xs rounded-xl py-2 pl-9 pr-8 outline-none focus:border-primary transition"
                    />
                    {queueFilters.search && (
                      <button
                        type="button"
                        onClick={() => {
                          setQueueFilters((prev) => ({ ...prev, search: "" }));
                          queueSearchInputRef.current?.focus();
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5"
                        aria-label="Limpar texto de busca"
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>

                  {/* Filtros em linha: Portão e Turma */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="queue-gate-filter" className="block text-[11px] text-slate-400 font-medium mb-1">
                        Portão
                      </label>
                      <select
                        id="queue-gate-filter"
                        aria-label="Filtrar por portão"
                        value={queueFilters.gate}
                        onChange={(e) => setQueueFilters((prev) => ({ ...prev, gate: e.target.value }))}
                        className="w-full bg-slate-950 dark:bg-black border border-slate-800 dark:border-[#222222] text-slate-300 text-xs rounded-lg px-2.5 py-1.5 outline-none focus:border-primary transition truncate"
                      >
                        <option value="">Todos</option>
                        {gateOptions.map((gateName) => (
                          <option key={gateName} value={gateName}>
                            {gateName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="queue-class-filter" className="block text-[11px] text-slate-400 font-medium mb-1">
                        Turma
                      </label>
                      <select
                        id="queue-class-filter"
                        aria-label="Filtrar por turma"
                        value={queueFilters.classGroup}
                        onChange={(e) => setQueueFilters((prev) => ({ ...prev, classGroup: e.target.value }))}
                        className="w-full bg-slate-950 dark:bg-black border border-slate-800 dark:border-[#222222] text-slate-300 text-xs rounded-lg px-2.5 py-1.5 outline-none focus:border-primary transition truncate"
                      >
                        <option value="">Todas</option>
                        {classOptions.map((className) => (
                          <option key={className} value={className}>
                            {className}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Ordenação e Botão Limpar Filtros */}
                  <div>
                    <label htmlFor="queue-sort-by" className="block text-[11px] text-slate-400 font-medium mb-1">
                      Ordenação
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <select
                          id="queue-sort-by"
                          aria-label="Ordenar fila de chamada"
                          value={queueFilters.sortBy}
                          onChange={(e) => setQueueFilters((prev) => ({ ...prev, sortBy: e.target.value }))}
                          className="w-full bg-slate-950 dark:bg-black border border-slate-800 dark:border-[#222222] text-slate-300 text-xs rounded-lg px-2.5 py-1.5 outline-none focus:border-primary transition"
                        >
                          {SORT_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {isQueueFiltered && (
                        <button
                          type="button"
                          onClick={handleClearQueueFilters}
                          className="text-xs text-slate-300 hover:text-white px-2.5 py-1.5 rounded-lg border border-slate-700 hover:border-slate-600 bg-slate-800/80 hover:bg-slate-800 transition flex items-center gap-1 shrink-0 font-medium"
                          title="Limpar todos os filtros"
                          aria-label="Limpar filtros"
                        >
                          <X size={12} /> Limpar
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Contador de resultados em região aria-live polite */}
                  <div
                    aria-live="polite"
                    className="text-[11px] text-slate-400 flex justify-between items-center px-0.5 pt-0.5"
                  >
                    <span>
                      {isQueueFiltered
                        ? `${processedCalls.length} de ${activeCalls.length} ${activeCalls.length === 1 ? "chamada" : "chamadas"}`
                        : `${activeCalls.length} ${activeCalls.length === 1 ? "chamada" : "chamadas"}`}
                    </span>
                    {isQueueFiltered && processedCalls.length === 0 && (
                      <span className="text-amber-400 font-medium">Nenhum resultado</span>
                    )}
                  </div>
                </div>

                <div className="p-4 overflow-y-auto flex-1 space-y-3">
                  {processedCalls.length === 0 ? (
                    <div className="text-center py-8 text-slate-500 text-sm">
                      {isQueueFiltered
                        ? "Nenhuma chamada encontrada com os filtros selecionados."
                        : "Nenhuma chamada ativa no momento."}
                    </div>
                  ) : (
                    processedCalls.map(call => (
                      <div key={call.id} className="bg-slate-800/50 dark:bg-[#1a1a1a] border border-slate-700 dark:border-[#2a2a2a] p-4 rounded-xl animate-pulse">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-bold text-white text-lg leading-tight">{call.name}</p>
                            <p className="text-slate-400 text-sm">{call.grade} • <span className="text-primary">{call.gateName}</span></p>
                          </div>
                          <span className="text-xs text-slate-500 bg-slate-900 dark:bg-black px-2 py-1 rounded-md">{call.time}</span>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => handleCompleteCall(call.id)} className="flex-1 bg-green-500/10 hover:bg-green-500 text-green-400 hover:text-white border border-green-500/20 py-2 rounded-lg font-bold transition flex justify-center items-center gap-2 text-sm">
                            <CheckCircle size={16} /> Confirmar Saída
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenCancelModal(call)}
                            className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 px-3 py-2 rounded-lg font-bold transition flex justify-center items-center gap-1.5 text-sm cursor-pointer"
                            title={`Cancelar chamada de ${call.name}`}
                            aria-label={`Cancelar chamada de ${call.name}`}
                          >
                            <XCircle size={16} /> Cancelar
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Modal de Confirmação de Cancelamento de Chamada */}
            {cancelDialogState.dialog && (
              <div
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                onClick={(e) => {
                  if (e.target === e.currentTarget && !cancelDialogState.pending) {
                    handleCloseCancelModal();
                  }
                }}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="cancel-call-modal-title"
                  aria-describedby="cancel-call-modal-description"
                  className="bg-white dark:bg-[#1a1a1a] rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 dark:border-[#2a2a2a] animate-in fade-in zoom-in-95 duration-150"
                >
                  {/* Cabeçalho */}
                  <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-[#2a2a2a] bg-slate-50 dark:bg-[#222222]">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 flex items-center justify-center shadow-sm">
                        <AlertTriangle size={20} />
                      </div>
                      <div>
                        <h3 id="cancel-call-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
                          Cancelar Chamada
                        </h3>
                        <p className="text-xs text-slate-500">Confirmação de operação</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCloseCancelModal}
                      disabled={cancelDialogState.pending}
                      className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition bg-white dark:bg-slate-800 rounded-full p-1.5 shadow-sm disabled:opacity-60 cursor-pointer"
                      aria-label="Fechar diálogo de confirmação"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Conteúdo */}
                  <div className="p-6 space-y-4">
                    {/* Contexto do Aluno e Portão */}
                    <div className="bg-slate-50 dark:bg-[#222222] border border-slate-200/80 dark:border-[#2f2f2f] rounded-2xl p-4 space-y-1">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Aluno(a)</p>
                      <p className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                        {cancelDialogState.dialog.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {cancelDialogState.dialog.grade ? `${cancelDialogState.dialog.grade} • ` : ""}
                        Portão: <span className="font-semibold text-primary">{cancelDialogState.dialog.gateName || "Não especificado"}</span>
                      </p>
                    </div>

                    {/* Mensagem de alerta claro */}
                    <p id="cancel-call-modal-description" className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Tem certeza de que deseja cancelar esta chamada? O aluno será <strong>removido do telão imediatamente</strong>.
                    </p>

                    {/* Ações */}
                    <div className="flex gap-3 pt-2">
                      <button
                        ref={cancelBackBtnRef}
                        type="button"
                        onClick={handleCloseCancelModal}
                        disabled={cancelDialogState.pending}
                        className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 py-3 rounded-xl font-bold transition text-sm cursor-pointer disabled:opacity-60"
                      >
                        Voltar
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmCancelCall}
                        disabled={cancelDialogState.pending}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold transition text-sm flex items-center justify-center gap-2 shadow-sm shadow-red-600/30 cursor-pointer disabled:opacity-60"
                      >
                        {cancelDialogState.pending ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            <span>Cancelando...</span>
                          </>
                        ) : (
                          <>
                            <XCircle size={16} />
                            <span>Cancelar chamada</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------ */}
        {/* ABA: GESTÃO DE TURMAS */}
        {/* ------------------------------------------ */}
        {activeTab === "classes" && (
          <AcademicStructureSection schoolId={authorizedSchool.id} />
        )}

        {/* ------------------------------------------ */}
        {/* ABA: ANOS LETIVOS */}
        {/* ------------------------------------------ */}
        {activeTab === "school-years" && (
          <SchoolYearsSection
            schoolId={authorizedSchool.id}
            onYearActivated={async (activatedYear) => {
              setActiveSchoolYear(activatedYear);
              await reloadPersistedStudents();
            }}
          />
        )}


        {/* ------------------------------------------ */}
        {/* ABA: GESTÃO DE ALUNOS */}
        {/* ------------------------------------------ */}
        {activeTab === "students" && (
          <div className="p-8 flex-1 overflow-y-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Gestão de Alunos</h1>
              <p className="text-slate-500">Cadastre os alunos e vincule-os às suas respectivas turmas.</p>
            </div>

            <div className={`p-6 rounded-2xl border shadow-sm mb-8 transition-colors ${editingStudentId ? 'border-secondary bg-slate-50 dark:bg-slate-900/50' : 'bg-white border-slate-200 dark:bg-[#1a1a1a] dark:border-[#2a2a2a]'}`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className={`font-bold flex items-center gap-2 ${editingStudentId ? 'text-secondary' : 'text-slate-800 dark:text-white'}`}>
                  {editingStudentId ? <Pencil size={20} className="text-secondary" /> : <Plus size={20} className="text-primary" />}
                  {editingStudentId ? "Editando Aluno" : "Cadastrar Novo Aluno"}
                </h3>
                {editingStudentId && <button onClick={handleCancelStudentEdit} className="text-slate-500 hover:text-red-500 text-sm font-bold bg-white dark:bg-[#2a2a2a] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#333333]">Cancelar</button>}
              </div>

              {studentsError && <p className="mb-4 text-sm font-medium text-red-500">{studentsError}</p>}
              <form onSubmit={handleSubmitStudent} className="flex gap-4 items-end flex-wrap">
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Nome completo</label>
                  <input type="text" required value={studentFormName} onChange={e => setStudentFormName(e.target.value)} className="w-full border border-slate-200 dark:border-[#2a2a2a] rounded-xl p-3 outline-none focus:border-primary bg-white dark:bg-[#1a1a1a] dark:text-white" />
                </div>
                <div className="w-44">
                  <label htmlFor="student-birth-date" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Data de Nascimento</label>
                  <input
                    id="student-birth-date"
                    type="date"
                    name="birth_date"
                    required
                    max={new Date().toISOString().slice(0, 10)}
                    value={studentFormBirthDate}
                    onChange={e => setStudentFormBirthDate(e.target.value)}
                    className="w-full border border-slate-200 dark:border-[#2a2a2a] rounded-xl p-3 outline-none focus:border-primary bg-white dark:bg-[#1a1a1a] dark:text-white"
                  />
                </div>
                <div className="w-36">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Matrícula</label>
                  <input type="text" value={studentFormIdentifier} onChange={e => setStudentFormIdentifier(e.target.value)} placeholder="Opcional" className="w-full border border-slate-200 dark:border-[#2a2a2a] rounded-xl p-3 outline-none focus:border-primary bg-white dark:bg-[#1a1a1a] dark:text-white" />
                </div>
                <div className="w-44">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Ano Letivo</label>
                  <select
                    value={studentFormYearId || activeSchoolYear?.id || ""}
                    onChange={e => setStudentFormYearId(e.target.value)}
                    className="w-full border border-slate-200 dark:border-[#2a2a2a] rounded-xl p-3 outline-none focus:border-primary bg-white dark:bg-[#1a1a1a] dark:text-white"
                  >
                    {schoolYearsList.map(y => (
                      <option key={y.id} value={y.id}>
                        {y.year} {y.is_active ? "(Ativo)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-52">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Turma</label>
                  <select required value={studentFormGroupId} onChange={e => setStudentFormGroupId(e.target.value)} className="w-full border border-slate-200 dark:border-[#2a2a2a] rounded-xl p-3 outline-none focus:border-primary bg-white dark:bg-[#1a1a1a] dark:text-white">
                    <option value="" disabled>Selecione...</option>
                    {studentGroupChoices.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
                  </select>
                </div>
                {canStudentPhoto ? (
                <div className="flex items-end gap-3">
                  <StudentPhoto
                    name={studentFormName || "Aluno"}
                    photoPath={editingStudent?.photoPath}
                    photoUrl={studentPhotoPreview}
                    className="w-14 h-14"
                  />
                  <div>
                    <label htmlFor="student-photo" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Foto do aluno (carômetro)</label>
                    <input
                      id="student-photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        const invalid = file ? validateStudentPhotoFile(file) : null;
                        if (invalid) {
                          setStudentsError(invalid.message);
                          e.target.value = "";
                          return;
                        }
                        setStudentsError("");
                        setStudentPhotoFile(file);
                        setStudentPhotoPreview(file ? URL.createObjectURL(file) : "");
                      }}
                      className="text-sm text-slate-600 dark:text-slate-300"
                    />
                    <p className="text-xs text-slate-400 mt-1">JPG, PNG ou WebP, até 2 MB. Opcional.</p>
                  </div>
                </div>
                ) : (
                <div className="flex items-end">
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">A foto do aluno é um recurso dos planos <strong>Premium</strong> e <strong>Diamond</strong>. No plano Basic, a saída usa nome completo, turma e portão.</p>
                </div>
                )}
                <button type="submit" disabled={studentsSaving || activeGroups.length === 0} className={`font-bold py-3 px-6 rounded-xl transition shadow-lg text-white hover:opacity-90 disabled:opacity-50 ${editingStudentId ? 'bg-secondary' : 'bg-primary'}`}>
                  {editingStudentId ? "Salvar" : "Adicionar"}
                </button>
              </form>
            </div>

            <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-slate-200 dark:border-[#2a2a2a] shadow-sm p-6 mb-8">
              <h3 className="font-bold text-slate-800 dark:text-white mb-1">Importar fotos do carômetro</h3>
              {canStudentPhoto ? (
                <>
                  <p className="text-sm text-slate-500 mb-3">Selecione as fotos dos alunos de uma vez. O sistema casa cada arquivo com o aluno pela matrícula no nome do arquivo, por exemplo <strong>202600123.jpg</strong>. Alunos sem matrícula cadastrada não são casados.</p>
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={studentsSaving} onChange={handleCarometroImport} className="text-sm text-slate-600 dark:text-slate-300" />
                </>
              ) : (
                <p className="text-sm text-slate-500">Recurso dos planos <strong>Premium</strong> e <strong>Diamond</strong>. Faça upgrade para importar o carômetro da escola e exibir a foto do aluno no painel e no telão.</p>
              )}
              {carometroReport && <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">{carometroReport}</p>}
            </div>

            <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-slate-200 dark:border-[#2a2a2a] shadow-sm overflow-hidden mb-8">
              <div className="p-4 border-b border-slate-100 dark:border-[#2a2a2a] bg-slate-50 dark:bg-[#1a1a1a] font-semibold text-slate-700 dark:text-slate-300 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <input type="checkbox" onChange={handleToggleAllStudents} checked={persistedStudents.length > 0 && selectedStudents.length === persistedStudents.length} className="w-4 h-4 cursor-pointer accent-primary" />
                  <span>Alunos Cadastrados</span>
                </div>
                <span className="bg-slate-200 dark:bg-[#2a2a2a] text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-md text-xs">{persistedStudents.length}</span>
              </div>

              {selectedStudents.length > 0 && (
                <div className="p-3 px-4 flex justify-between items-center border-b border-slate-200 dark:border-[#2a2a2a] bg-slate-50 dark:bg-[#2a2a2a]">
                  <span className="font-bold text-sm text-primary">{selectedStudents.length} selecionado(s)</span>
                  <div className="flex gap-2 items-center">
                    <select value={bulkStudentGroupId} onChange={e => setBulkStudentGroupId(e.target.value)} className="text-sm border border-slate-200 dark:border-[#333333] bg-white dark:bg-[#1a1a1a] text-slate-700 dark:text-white rounded-lg px-3 py-2 outline-none">
                      <option value="">Nova turma...</option>
                      {activeGroups.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
                    </select>
                    <button onClick={handleApplyBulkStudentChanges} disabled={!bulkStudentGroupId || studentsSaving} className={`px-4 py-2 rounded-lg text-sm font-bold transition shadow-sm text-white ${!bulkStudentGroupId || studentsSaving ? 'bg-slate-400 dark:bg-slate-600' : 'bg-primary hover:opacity-90'}`}>
                      Aplicar
                    </button>
                  </div>
                </div>
              )}

              <div className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                {studentsLoading && <p className="p-4 text-sm text-slate-500">Carregando alunos...</p>}
                {!studentsLoading && persistedStudents.length === 0 && <p className="p-4 text-sm text-slate-500">Nenhum aluno cadastrado.</p>}
                {persistedStudents.map(student => (
                  <div key={student.id} className={`p-4 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-[#2a2a2a] ${selectedStudents.includes(student.id) ? 'bg-slate-50 dark:bg-[#2a2a2a]' : ''}`}>
                    <div className="flex items-center gap-4">
                      <input type="checkbox" checked={selectedStudents.includes(student.id)} onChange={() => handleToggleStudent(student.id)} className="w-4 h-4 cursor-pointer accent-primary" />
                      {canStudentPhoto && <StudentPhoto name={student.name} photoPath={student.photoPath} className="w-12 h-12" />}
                      <div>
                        <p className="font-bold text-slate-800 dark:text-white">{student.name}</p>
                        <p className="text-sm text-slate-500">{student.grade || "Sem turma"}{student.academicYear ? ` • Ano: ${student.academicYear}` : ""}{student.studentIdentifier ? ` • Matrícula: ${student.studentIdentifier}` : ""} • {student.status === "active" ? "Ativo" : "Inativo"}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {canStudentPhoto && student.photoPath && (
                        <button onClick={() => handleRemoveStudentPhoto(student)} disabled={studentsSaving} className="px-3 py-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#333333] rounded-lg transition">
                          Remover foto
                        </button>
                      )}
                      <button onClick={() => handleEditStudentClick(student)} className="p-2 text-secondary hover:bg-slate-100 dark:hover:bg-[#333333] rounded-lg transition"><Pencil size={20} /></button>
                      <button onClick={() => handleToggleStudentStatus(student)} disabled={studentsSaving} className="px-3 py-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#333333] rounded-lg transition">
                        {student.status === "active" ? "Inativar" : "Ativar"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------ */}
        {/* ABA: GESTÃO DE PORTÕES */}
        {/* ------------------------------------------ */}
        {activeTab === "gates" && (
          <div className="p-8 flex-1 overflow-y-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Gestão de Portões</h1>
              <p className="text-slate-500">Cadastre os locais de saída desta escola.</p>
            </div>

            <div className={`p-6 rounded-2xl border shadow-sm mb-8 transition-colors ${editingGateId ? 'border-secondary bg-slate-50 dark:bg-slate-900/50' : 'bg-white border-slate-200 dark:bg-[#1a1a1a] dark:border-[#2a2a2a]'}`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className={`font-bold flex items-center gap-2 ${editingGateId ? 'text-secondary' : 'text-slate-800 dark:text-white'}`}>
                  {editingGateId ? <Pencil size={20} className="text-secondary" /> : <Plus size={20} className="text-primary" />}
                  {editingGateId ? "Editando Portão" : "Cadastrar Novo Portão"}
                </h3>
                {editingGateId && (
                  <button
                    onClick={() => {
                      setEditingGateId(null);
                      setGateFormName("");
                      setGatesError("");
                    }}
                    className="text-slate-500 hover:text-red-500 text-sm font-bold bg-white dark:bg-[#2a2a2a] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#333333] transition"
                  >
                    Cancelar
                  </button>
                )}
              </div>

              {gatesError && (
                <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-xl text-sm font-semibold border border-red-100">
                  {gatesError}
                </div>
              )}

              <form onSubmit={handleSubmitGate} className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Nome do Portão / Local</label>
                  <input
                    type="text"
                    placeholder="Ex: Portão Principal"
                    required
                    disabled={gatesSaving}
                    value={gateFormName}
                    onChange={e => setGateFormName(e.target.value)}
                    className="w-full border border-slate-200 dark:border-[#2a2a2a] rounded-xl p-3 outline-none focus:border-primary bg-white dark:bg-[#1a1a1a] dark:text-white transition-colors"
                  />
                </div>
                <button type="submit" disabled={gatesSaving} className={`h-[50px] font-bold px-8 rounded-xl transition shadow-lg text-white hover:opacity-90 disabled:opacity-60 ${editingGateId ? 'bg-secondary' : 'bg-primary'}`}>
                  {gatesSaving ? "Salvando..." : editingGateId ? "Salvar" : "Adicionar"}
                </button>
              </form>
            </div>

            <div className="bg-white dark:bg-[#1a1a1a] rounded-2xl border border-slate-200 dark:border-[#2a2a2a] shadow-sm overflow-hidden mb-8">
              <div className="p-4 border-b border-slate-100 dark:border-[#2a2a2a] bg-slate-50 dark:bg-[#1a1a1a] font-semibold text-slate-700 dark:text-slate-300 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <DoorOpen size={18} className="text-slate-400" />
                  <span>Portões Cadastrados</span>
                </div>
                <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-md text-xs">{gatesList.length}</span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-[#2a2a2a]">
                {gatesLoading ? (
                  <div className="p-8 text-center text-slate-500 font-medium">
                    Carregando portões...
                  </div>
                ) : gatesList.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 font-medium">
                    Nenhum portão cadastrado. Adicione o primeiro portão acima.
                  </div>
                ) : (
                  gatesList.map(gate => (
                    <div key={gate.id} className="p-4 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-[#2a2a2a] transition">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-slate-100 dark:bg-slate-800 text-primary">
                          <DoorOpen size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 dark:text-white">{gate.name}</p>
                          <p className="text-sm text-slate-500">
                            {gate.status === "inactive" ? "Inativo" : "Ativo"}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleEditGateClick(gate)} className="p-2 text-secondary hover:bg-slate-100 dark:hover:bg-[#333333] rounded-lg transition"><Pencil size={20} /></button>
                        <button onClick={() => handleDeleteGate(gate.id)} className="p-2 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"><Trash2 size={20} /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------ */}
        {/* ABA: IMPORTAÇÃO MASSIVA */}
        {/* ------------------------------------------ */}
        {activeTab === "import" && (
          <div className="p-8 flex-1 overflow-y-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Importação em Lote</h1>
              <p className="text-slate-500">Cadastre centenas de alunos de uma vez usando uma planilha CSV.</p>
            </div>

            <div className="max-w-2xl bg-white dark:bg-[#1a1a1a] p-8 rounded-2xl border border-slate-200 dark:border-[#2a2a2a] shadow-sm flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 text-primary rounded-full flex items-center justify-center mb-6">
                <FileText size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Importar Arquivo CSV</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-md">
                Salve sua planilha do Excel no formato <strong>CSV (separado por vírgulas)</strong>.
                O arquivo precisa ter duas colunas: <strong>Nome</strong> e <strong>Turma</strong>.
              </p>

              <div className="w-full bg-slate-50 dark:bg-[#1a1a1a] border-2 border-dashed border-slate-300 dark:border-[#333333] rounded-2xl p-8 hover:bg-slate-100 dark:hover:bg-[#2a2a2a] hover:border-primary transition cursor-pointer relative">
                <input
                  type="file"
                  accept=".csv"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  title="Clique para escolher seu arquivo CSV"
                />
                <UploadCloud size={40} className="text-slate-400 mx-auto mb-3" />
                <p className="font-bold text-slate-700 dark:text-slate-300">Clique para selecionar ou arraste o arquivo aqui</p>
                <p className="text-sm text-slate-500 mt-1">Apenas arquivos .csv</p>
              </div>

              <div className="mt-8 text-left w-full bg-slate-100 dark:bg-[#2a2a2a] p-4 rounded-xl text-sm text-slate-600 dark:text-slate-300">
                <p className="font-bold text-slate-800 dark:text-white mb-2">💡 Dica de Ouro:</p>
                <p>Se as turmas que estiverem na planilha já existirem aqui no sistema, os alunos herdarão o portão de saída delas automaticamente!</p>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------ */}
        {/* ABA: HISTÓRICO E RELATÓRIOS DE SAÍDAS */}
        {/* ------------------------------------------ */}
        {activeTab === "reports" && authorizedSchool?.id && (
          <ExitReportsSection schoolId={authorizedSchool.id} schoolPlan={school?.plan} />
        )}

        {/* ------------------------------------------ */}
        {/* ABA: ROTAS E ESTOU CHEGANDO */}
        {/* ------------------------------------------ */}
        {activeTab === "fleet" && (
          <div className="p-8 flex-1 overflow-y-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Rotas & "Estou Chegando"</h1>
              <p className="text-slate-500">Sincronização em tempo real com vans escolares e geolocalização de responsáveis.</p>
            </div>

            {(school.plan === "Basic" || school.plan === "Premium") ? (
              <div className="max-w-2xl bg-white dark:bg-[#1a1a1a] rounded-3xl border border-slate-200 dark:border-[#2a2a2a] shadow-sm p-10 flex flex-col items-center text-center mt-4">
                <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-primary mb-6">
                  <Lock size={32} />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Funcionalidade Exclusiva do Plano Diamond</h2>
                <p className="text-slate-500 dark:text-slate-400 max-w-md mb-8">
                  Eleve o nível da segurança. Com o plano <span className="font-bold text-slate-700 dark:text-slate-300">Diamond</span>, sua escola ganha integração com o app dos pais para organizar a fila da chamada antes mesmo deles chegarem no portão, além da gestão completa de vans parceiras.
                </p>
                <button className="bg-primary text-white hover:opacity-90 font-bold px-8 py-4 rounded-xl flex items-center gap-2 transition shadow-sm">
                  <TrendingUp size={20} /> Dar um Upgrade para o Diamond
                </button>
              </div>
            ) : (
              <div className="bg-white dark:bg-[#1a1a1a] p-6 rounded-2xl border border-slate-200 dark:border-[#2a2a2a] text-slate-600 dark:text-slate-300">
                🚌 Em breve: Painel de monitoramento de aproximação dos pais e cadastro de frotas.
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------ */}
        {/* ABA: EQUIPE & USUÁRIOS */}
        {/* ------------------------------------------ */}
        {activeTab === "team" && authorizedSchool?.id && (
          <TeamManagementSection schoolId={authorizedSchool.id} />
        )}

        {/* ------------------------------------------ */}
        {/* ABA: CONFIGURAÇÕES */}
        {/* ------------------------------------------ */}
        {activeTab === "settings" && (
          <div className="p-8 flex-1 overflow-y-auto">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Configurações do Sistema</h1>
              <p className="text-slate-500">Gerencie as preferências e a identidade visual da sua instituição.</p>
            </div>

            <div className="grid grid-cols-2 gap-8">
              {/* 1. DADOS DA INSTITUIÇÃO */}
              <div className="bg-white dark:bg-[#1a1a1a] p-6 rounded-2xl border border-slate-200 dark:border-[#2a2a2a] shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                  <Building size={20} className="text-primary" />
                  Dados Cadastrais
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-600 dark:text-slate-400 block mb-1">Nome da Escola</label>
                    <input type="text" disabled value={school.name} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-500 dark:text-slate-400" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-slate-600 dark:text-slate-400 block mb-1">E-mail da conta</label>
                    <input type="text" disabled value={school.accountEmail || ""} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-500 dark:text-slate-400" />
                  </div>
                </div>
                <p className="text-xs text-slate-400 mt-3">* Para alterar dados sensíveis, contate o suporte.</p>
              </div>

              {/* 2. PERSONALIZAÇÃO DE MARCA (WHITELABEL) */}
              <div className="relative bg-white dark:bg-[#1a1a1a] rounded-2xl border border-slate-200 dark:border-[#2a2a2a] shadow-sm overflow-hidden flex flex-col">
                {school.plan === "Basic" && (
                  <div className="absolute inset-0 bg-white/60 dark:bg-[#1a1a1a]/80 backdrop-blur-[3px] z-10 flex flex-col items-center justify-center text-center p-6 border border-white/20">
                    <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-primary mb-3 shadow-sm">
                      <Lock size={24} />
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Personalização Exclusiva</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 max-w-sm mb-4">Insira o logotipo da sua escola e mude as cores fazendo um upgrade para o plano Premium.</p>
                    <button className="bg-primary text-white hover:opacity-90 font-semibold px-6 py-2.5 rounded-lg text-sm transition shadow-sm">
                      Fazer Upgrade Agora
                    </button>
                  </div>
                )}

                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                      <Palette size={20} className="text-primary" />
                      Identidade Visual (Whitelabel)
                    </h3>
                    {school.plan !== "Basic" && <span className="bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full uppercase">Premium</span>}
                  </div>

                  <div className="bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#2a2a2a] rounded-xl p-6 shadow-sm flex flex-col md:flex-row gap-8">
                    {/* Bloco do Logotipo */}
                    <div className="flex-1 space-y-4">
                      <label className="text-sm font-semibold text-slate-600 dark:text-slate-400 block">Logotipo da Instituição</label>
                      <input type="file" accept="image/*" ref={logoInputRef} onChange={handleLogoUpload} className="hidden" />
                      <div
                        onClick={triggerLogoUpload}
                        className="relative border-2 border-dashed border-slate-200 dark:border-[#333333] rounded-xl h-36 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 dark:hover:bg-[#2a2a2a] hover:border-primary transition cursor-pointer overflow-hidden group"
                      >
                        {school?.customLogo ? (
                          <div className="relative w-24 h-24 rounded-full border-4 border-white dark:border-[#2a2a2a] shadow-md overflow-hidden">
                            <img src={school.customLogo} alt="Logo da Escola" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                              <button onClick={(e) => { e.stopPropagation(); handleRemoveLogo(); }} className="text-white hover:text-red-400 transition p-2">
                                <Trash2 size={20} />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <ImageIcon size={32} className="mb-2" />
                            <span className="text-sm font-medium">Clique para enviar</span>
                            <span className="text-xs">PNG ou JPG redondo</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Bloco das Cores */}
                    <div className="flex-1 space-y-4">
                      <label className="text-sm font-semibold text-slate-600 dark:text-slate-400 block">Cores do Sistema</label>
                      <div className="flex flex-col gap-4">
                        <div className="flex gap-4">
                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-medium text-slate-500">Principal</span>
                            <div className="flex items-center gap-2">
                              <input type="color" value={tempPrimaryColor} onChange={(e) => setTempPrimaryColor(e.target.value)} disabled={school?.plan !== "Premium" && school?.plan !== "Diamond"} className="w-10 h-10 p-0 border-0 rounded cursor-pointer bg-transparent disabled:opacity-50 disabled:cursor-not-allowed" />
                              <input type="text" maxLength={7} value={tempPrimaryColor} onChange={(e) => setTempPrimaryColor(e.target.value)} disabled={school?.plan !== "Premium" && school?.plan !== "Diamond"} className="w-20 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-600 dark:text-slate-300 font-mono uppercase outline-none focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed" />
                            </div>
                          </div>
                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-medium text-slate-500">Secundária</span>
                            <div className="flex items-center gap-2">
                              <input type="color" value={tempSecondaryColor} onChange={(e) => setTempSecondaryColor(e.target.value)} disabled={school?.plan !== "Premium" && school?.plan !== "Diamond"} className="w-10 h-10 p-0 border-0 rounded cursor-pointer bg-transparent disabled:opacity-50 disabled:cursor-not-allowed" />
                              <input type="text" maxLength={7} value={tempSecondaryColor} onChange={(e) => setTempSecondaryColor(e.target.value)} disabled={school?.plan !== "Premium" && school?.plan !== "Diamond"} className="w-20 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-600 dark:text-slate-300 font-mono uppercase outline-none focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed" />
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 mt-2">
                          <button onClick={handleSaveColors} disabled={school?.plan !== "Premium" && school?.plan !== "Diamond"} className="bg-primary text-white text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
                            Salvar
                          </button>
                          <button onClick={handleResetColors} disabled={school?.plan !== "Premium" && school?.plan !== "Diamond"} className="bg-slate-100 dark:bg-[#2a2a2a] text-slate-700 dark:text-slate-300 text-sm font-medium px-4 py-2 rounded-lg hover:bg-slate-200 dark:hover:bg-[#333333] transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
                            Restaurar Padrão
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. CONFIGURAÇÕES GLOBAIS E API */}
              <div className="relative bg-white dark:bg-[#1a1a1a] rounded-2xl border border-slate-200 dark:border-[#2a2a2a] shadow-sm overflow-hidden flex flex-col">
                {["Basic", "Premium"].includes(school.plan) && (
                  <div className="absolute inset-0 bg-white/60 dark:bg-[#1a1a1a]/80 backdrop-blur-[3px] z-10 flex flex-col items-center justify-center text-center p-6 border border-white/20">
                    <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center text-white mb-3 shadow-sm">
                      <Lock size={24} />
                    </div>
                    <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Integração e Automação Diamond</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 max-w-sm mb-4">Acesse APIs, webhooks e idiomas secundários com o plano Diamond.</p>
                    <button className="bg-slate-900 dark:bg-white dark:text-slate-900 hover:opacity-90 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition">
                      Ver Vantagens do Diamond
                    </button>
                  </div>
                )}

                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                      <Globe size={20} className="text-slate-700 dark:text-slate-400" />
                      Avançado & Integrações
                    </h3>
                    {school.plan === "Diamond" && <span className="bg-slate-800 text-white text-xs font-bold px-3 py-1 rounded-full uppercase">Diamond</span>}
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-semibold text-slate-600 dark:text-slate-400 block mb-2">Idioma do Sistema</label>
                      <select value={school.language || "Português (BR)"} onChange={handleLanguageChange} className="w-full bg-slate-50 dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#333333] rounded-xl p-3 text-slate-700 dark:text-slate-300 outline-none focus:border-primary">
                        <option value="Português (BR)">Português (BR)</option>
                        <option value="English (US)">English (US)</option>
                        <option value="Español (ES)">Español (ES)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-slate-600 dark:text-slate-400 block mb-2 flex items-center gap-2">
                        <Key size={16} /> Chave de API
                      </label>
                      <div className="flex">
                        <input type="text" value={school.apiKey || "Nenhuma chave gerada"} disabled className="w-full bg-slate-50 dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#333333] border-r-0 rounded-l-xl p-3 text-slate-500 font-mono text-sm" />
                        <button onClick={handleGenerateApiKey} className="bg-slate-200 dark:bg-[#2a2a2a] hover:bg-slate-300 dark:hover:bg-[#333333] text-slate-700 dark:text-white px-4 rounded-r-xl font-semibold transition text-sm">
                          Gerar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. BLOCO DE DARK MODE */}
              <div className="p-6 bg-white dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#2a2a2a] rounded-2xl flex flex-col justify-center">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                      <Palette size={20} className="text-primary" />
                      Aparência do Painel
                    </h3>
                    <p className="text-sm text-slate-500">Alternar entre o tema claro e escuro.</p>
                  </div>

                  {school.plan === "Basic" ? (
                    <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-[#2a2a2a] rounded-lg text-slate-400 cursor-not-allowed">
                      <Lock size={16} />
                      <span className="text-sm font-semibold">Exclusivo Premium</span>
                    </div>
                  ) : (
                    <button onClick={() => setIsDarkMode(!isDarkMode)} className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${isDarkMode ? 'bg-primary' : 'bg-slate-300 dark:bg-[#333333]'}`}>
                      <span className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${isDarkMode ? 'translate-x-7' : 'translate-x-1'}`} />
                    </button>
                  )}
                </div>
              </div>


            </div>
          </div>
        )}
      </main>
    </div>
  );
}