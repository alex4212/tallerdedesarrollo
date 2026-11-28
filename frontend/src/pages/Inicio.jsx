import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchAPI } from '../services/api';
import {
  Home,
  Users,
  Wallet,
  Wrench,
  AlertTriangle,
  ArrowRight,
  Clock,
  CheckCircle2,
  Calendar,
  Sparkles,
  RefreshCw,
  PlusCircle,
  Check,
  X,
  ShieldCheck,
  Send,
  FileText,
  AlertCircle,
  ShoppingCart,
  PieChart,
  Bell
} from 'lucide-react';

export default function Inicio() {
  const [loading, setLoading] = useState(true);
  const [casas, setCasas] = useState([]);
  const [menores, setMenores] = useState([]);
  const [gastos, setGastos] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [turnos, setTurnos] = useState([]);
  const [pestanaBandeja, setPestanaBandeja] = useState('gastos'); // 'gastos' | 'mantenimiento'
  const [procesandoId, setProcesandoId] = useState(null);
  const navigate = useNavigate();

  // Modales de Acción Rápida para Educadora
  const [showModalGasto, setShowModalGasto] = useState(false);
  const [showModalMantenimiento, setShowModalMantenimiento] = useState(false);

  // Modales Emergentes para Administración
  const [showModalSemaforo, setShowModalSemaforo] = useState(false);
  const [showModalBandeja, setShowModalBandeja] = useState(false);

  // Formulario Reportar Gasto (Educadora)
  const [montoGasto, setMontoGasto] = useState('');
  const [descGasto, setDescGasto] = useState('');
  const [catGasto, setCatGasto] = useState('COMESTIBLES');
  const [estGasto, setEstGasto] = useState('');
  const [guardandoGasto, setGuardandoGasto] = useState(false);

  // Formulario Solicitar Mantenimiento (Educadora)
  const [descMantenimiento, setDescMantenimiento] = useState('');
  const [urgenciaMantenimiento, setUrgenciaMantenimiento] = useState('MEDIA');
  const [obsMantenimiento, setObsMantenimiento] = useState('');
  const [guardandoMantenimiento, setGuardandoMantenimiento] = useState(false);

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || {};
    } catch {
      return {};
    }
  })();

  const isAdmin = user.role === 'ADMIN' || user.role === 'Jefa de Aldea';
  const miCasaId = Number(user.houseId || user.casaId || 1);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [resCasas, resMenores, resGastos, resTareas, resTurnos] = await Promise.allSettled([
        fetchAPI('/acogida/casas'),
        fetchAPI('/acogida/menores'),
        fetchAPI('/sostenibilidad/gastos'),
        fetchAPI('/mantenimiento/tareas'),
        fetchAPI('/acogida/turnos/activos'),
      ]);

      setCasas(resCasas.status === 'fulfilled' && Array.isArray(resCasas.value) ? resCasas.value : []);
      setMenores(resMenores.status === 'fulfilled' && Array.isArray(resMenores.value) ? resMenores.value : []);
      setGastos(resGastos.status === 'fulfilled' && Array.isArray(resGastos.value) ? resGastos.value : []);
      setTareas(resTareas.status === 'fulfilled' && Array.isArray(resTareas.value) ? resTareas.value : []);
      if (resTurnos.status === 'fulfilled' && resTurnos.value?.educadorasActivas) {
        setTurnos(resTurnos.value.educadorasActivas);
      }
    } catch (err) {
      console.error('Error al cargar datos del dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // Métricas Globales (Admin)
  const casasAldea = casas.slice(0, 5);
  const capacidadTotal = casasAldea.reduce((acc, c) => acc + (c.capacidad || 0), 0);
  const ocupacionTotal = casasAldea.reduce((acc, c) => acc + (c.ocupacionActual || 0), 0);
  const porcentajeOcupacion = capacidadTotal > 0 ? Math.round((ocupacionTotal / capacidadTotal) * 100) : 0;

  const menoresSinAsignar = menores.filter((m) => !m.casaAsignadaId && m.estado !== 'Egresado').length;
  const menoresActivos = menores.filter((m) => m.estado !== 'Egresado').length;

  const gastosPendientes = gastos.filter((g) => g.estado === 'PENDIENTE');
  const montoPendiente = gastosPendientes.reduce((acc, g) => acc + Number(g.monto || 0), 0);
  const tareasPendientes = tareas.filter((t) => t.estado === 'PENDIENTE');

  // Semáforo de Sobrecupo por Casa (Admin)
  const SEMAFORO_CONFIG = {
    LLENO: {
      label: 'LLENO',
      sublabel: 'Sobrecupo bloqueado',
      color: '#EF4444',
      textColor: '#FCA5A5',
      bg: 'rgba(239, 68, 68, 0.10)',
      border: 'rgba(239, 68, 68, 0.42)',
      badgeBg: 'rgba(239, 68, 68, 0.22)'
    },
    ALERTA: {
      label: 'ALERTA',
      sublabel: 'Al límite de cupos',
      color: '#F59E0B',
      textColor: '#FDE68A',
      bg: 'rgba(245, 158, 11, 0.09)',
      border: 'rgba(245, 158, 11, 0.38)',
      badgeBg: 'rgba(245, 158, 11, 0.22)'
    },
    DISPONIBLE: {
      label: 'DISPONIBLE',
      sublabel: 'Capacidad óptima',
      color: '#10B981',
      textColor: '#6EE7B7',
      bg: 'rgba(16, 185, 129, 0.06)',
      border: 'rgba(16, 185, 129, 0.26)',
      badgeBg: 'rgba(16, 185, 129, 0.20)'
    }
  };

  const casasSemaforo = casasAldea.map((c) => {
    const ocupacion = Number(c.ocupacionActual ?? 0);
    const capacidad = Number(c.capacidad ?? 0);
    const porcentaje = capacidad > 0 ? Math.min(100, Math.round((ocupacion / capacidad) * 100)) : 0;
    const disponibles = Math.max(0, capacidad - ocupacion);
    const estadoSemaforo =
      capacidad > 0 && ocupacion >= capacidad
        ? 'LLENO'
        : porcentaje >= 80
          ? 'ALERTA'
          : 'DISPONIBLE';
    return {
      ...c,
      ocupacion,
      capacidad,
      porcentaje,
      disponibles,
      estadoSemaforo,
      cfg: SEMAFORO_CONFIG[estadoSemaforo]
    };
  });

  const casasLlenasCount = casasSemaforo.filter((c) => c.estadoSemaforo === 'LLENO').length;
  const casasAlertaCount = casasSemaforo.filter((c) => c.estadoSemaforo === 'ALERTA').length;

  // Distribución Presupuestaria Visual: Comestibles vs Aseo y Limpieza (excluye rechazados)
  const gastosPresupuesto = gastos.filter((g) => g.estado !== 'RECHAZADO');
  const gastosComestibles = gastosPresupuesto.filter((g) => g.categoria !== 'ASEO_Y_LIMPIEZA');
  const gastosAseo = gastosPresupuesto.filter((g) => g.categoria === 'ASEO_Y_LIMPIEZA');

  const totalComestibles = gastosComestibles.reduce((acc, g) => acc + Number(g.monto || 0), 0);
  const totalAseo = gastosAseo.reduce((acc, g) => acc + Number(g.monto || 0), 0);
  const aprobadoComestibles = gastosComestibles
    .filter((g) => g.estado === 'APROBADO')
    .reduce((acc, g) => acc + Number(g.monto || 0), 0);
  const aprobadoAseo = gastosAseo
    .filter((g) => g.estado === 'APROBADO')
    .reduce((acc, g) => acc + Number(g.monto || 0), 0);

  const totalPresupuesto = totalComestibles + totalAseo;
  const pctComestibles = totalPresupuesto > 0 ? Math.round((totalComestibles / totalPresupuesto) * 100) : 0;
  const pctAseo = totalPresupuesto > 0 ? 100 - pctComestibles : 0;

  // Datos específicos para Educadora ("Mi Casa")
  const miCasa = casas.find((c) => c.id === miCasaId) || { nombre: `Casa ${miCasaId}`, capacidad: 5, ocupacionActual: 0 };
  const misNinos = menores.filter((m) => m.casaAsignadaId === miCasaId && m.estado !== 'Egresado');
  const misGastos = gastos.filter((g) => g.casaId === miCasaId || g.usuarioId === user.id);
  const misTareas = tareas.filter((t) => t.casaId === miCasaId || t.usuarioId === user.id);

  // Acciones Administrativas de Aprobación
  const handleAprobarRechazarGasto = async (gastoId, nuevoEstado) => {
    setProcesandoId(`gasto-${gastoId}`);
    try {
      await fetchAPI(`/sostenibilidad/gastos/${gastoId}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      await cargarDatos();
    } catch (err) {
      alert(err.message || 'Error al actualizar estado del gasto');
    } finally {
      setProcesandoId(null);
    }
  };

  const handleCambiarEstadoTarea = async (tareaId, nuevoEstado) => {
    setProcesandoId(`tarea-${tareaId}`);
    try {
      await fetchAPI(`/mantenimiento/tareas/${tareaId}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      await cargarDatos();
    } catch (err) {
      alert(err.message || 'Error al actualizar estado de la tarea');
    } finally {
      setProcesandoId(null);
    }
  };

  // Enviar reporte de gasto (Educadora)
  const handleSubmitGasto = async (e) => {
    e.preventDefault();
    if (!montoGasto || isNaN(Number(montoGasto)) || Number(montoGasto) <= 0) {
      return alert('Ingresa un monto válido mayor a 0');
    }
    if (!descGasto.trim()) {
      return alert('Ingresa una descripción del gasto');
    }

    setGuardandoGasto(true);
    try {
      await fetchAPI('/sostenibilidad/gastos', {
        method: 'POST',
        body: JSON.stringify({
          casaId: miCasaId,
          monto: Number(montoGasto),
          descripcion: descGasto.trim(),
          categoria: catGasto,
          establecimiento: estGasto.trim() || null,
        }),
      });
      setShowModalGasto(false);
      setMontoGasto('');
      setDescGasto('');
      setEstGasto('');
      alert('Aviso de gasto enviado exitosamente a Administración.');
      await cargarDatos();
    } catch (err) {
      alert(err.message || 'Error al enviar gasto');
    } finally {
      setGuardandoGasto(false);
    }
  };

  // Enviar alerta de mantenimiento (Educadora)
  const handleSubmitMantenimiento = async (e) => {
    e.preventDefault();
    if (!descMantenimiento.trim()) {
      return alert('Describe la falla o problema en la casa');
    }

    setGuardandoMantenimiento(true);
    try {
      await fetchAPI('/mantenimiento/tareas', {
        method: 'POST',
        body: JSON.stringify({
          casaId: miCasaId,
          descripcion: descMantenimiento.trim(),
          urgencia: urgenciaMantenimiento,
          tipo: 'CORRECTIVO',
          observaciones: obsMantenimiento.trim() || null,
        }),
      });
      setShowModalMantenimiento(false);
      setDescMantenimiento('');
      setObsMantenimiento('');
      alert('Alerta de mantenimiento enviada exitosamente a Administración.');
      await cargarDatos();
    } catch (err) {
      alert(err.message || 'Error al enviar alerta de mantenimiento');
    } finally {
      setGuardandoMantenimiento(false);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* ── Encabezado Principal ── */}
      <div className="glass-container" style={{ padding: '24px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span style={{ fontSize: '0.82rem', color: '#818CF8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            {isAdmin ? 'Dirección General • Aldea SOS Angol' : `Terminal Operativo • Tía ${user.name || 'Educadora'} (${miCasa.nombre})`}
          </span>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-light)', marginTop: '4px' }}>
            Bienvenido(a), {user.name || 'Usuario'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '2px' }}>
            {isAdmin
              ? 'Panel de control y bandeja de aprobación de solicitudes en tiempo real.'
              : `Control de estancia para ${miCasa.nombre}. Emite alertas de mantenimiento y avisos de gastos a administración.`}
          </p>
        </div>
        <button
          onClick={cargarDatos}
          disabled={loading}
          className="btn-primary"
          style={{ width: 'auto', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 18px' }}
        >
          <RefreshCw size={16} className={loading ? 'spin' : ''} /> Actualizar
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          VISTA 1: EDUCADORA ("MI CASA" + BOTONES DE ACCIÓN RÁPIDA)
         ══════════════════════════════════════════════════════════════ */}
      {!isAdmin && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Banner de Acciones Rápidas */}
          <div
            className="glass-container"
            style={{
              padding: '22px 26px',
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(56, 189, 248, 0.08) 100%)',
              borderColor: 'rgba(99, 102, 241, 0.3)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={20} color="#38BDF8" />
                <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'white' }}>
                  Avisos Directos a Administración ({miCasa.nombre})
                </h3>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', margin: '4px 0 0' }}>
                Bajo el principio de mínimo privilegio, registra tus avisos para revisión y consolidación oficial.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setShowModalGasto(true)}
                className="btn-secondary"
                style={{
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(5, 150, 105, 0.3) 100%)',
                  border: '1px solid rgba(52, 211, 153, 0.45)',
                  color: '#A7F3D0',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontWeight: 600,
                  padding: '10px 18px',
                  borderRadius: '10px',
                  boxShadow: '0 4px 14px rgba(16, 185, 129, 0.12)',
                  cursor: 'pointer'
                }}
              >
                <Wallet size={18} color="#34D399" /> Reportar Gasto
              </button>
              <button
                onClick={() => setShowModalMantenimiento(true)}
                className="btn-secondary"
                style={{
                  background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.18) 0%, rgba(217, 119, 6, 0.28) 100%)',
                  border: '1px solid rgba(251, 191, 36, 0.45)',
                  color: '#FDE68A',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontWeight: 600,
                  padding: '10px 18px',
                  borderRadius: '10px',
                  boxShadow: '0 4px 14px rgba(245, 158, 11, 0.12)',
                  cursor: 'pointer'
                }}
              >
                <Wrench size={18} color="#FBBF24" /> Solicitar Mantenimiento
              </button>
            </div>
          </div>

          {/* Niños asignados a Mi Casa (Solo Lectura) */}
          <div className="glass-container" style={{ padding: '24px' }}>
            <div className="flex-between mb-3">
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'white' }}>
                  Niños a tu Cuidado en {miCasa.nombre} ({misNinos.length} de {miCasa.capacidad} cupos)
                </h3>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Visualización de expediente básico sin controles de alteración legal.
                </span>
              </div>
              <span className={`badge ${misNinos.length >= miCasa.capacidad ? 'rechazado' : 'aprobado'}`}>
                {misNinos.length} / {miCasa.capacidad} Niños
              </span>
            </div>

            {misNinos.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No hay niños asignados actualmente a {miCasa.nombre}.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                {misNinos.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '12px',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ color: 'white', fontSize: '0.95rem' }}>{n.nombre}</strong>
                      <span className="badge aprobado" style={{ fontSize: '0.72rem' }}>
                        {n.edad} años
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                      <div><strong>RUT:</strong> {n.rut || 'N/A'}</div>
                      <div><strong>Folio Judicial:</strong> {n.folioLegal || 'N/A'}</div>
                      <div><strong>Ingreso:</strong> {n.fechaIngresoCasa ? new Date(n.fechaIngresoCasa).toLocaleDateString('es-CL') : 'Reciente'}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Historial de Avisos Emitidos por Mi Casa */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {/* Avisos de Gastos Emitidos */}
            <div className="glass-container" style={{ padding: '22px' }}>
              <div className="flex-between mb-3">
                <h4 style={{ margin: 0, fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Wallet size={18} color="#34D399" /> Tus Rendiciones de Gasto
                </h4>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Últimos registros</span>
              </div>
              {misGastos.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>No has emitido solicitudes de gasto.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '240px', overflowY: 'auto' }}>
                  {misGastos.slice(0, 5).map((g) => (
                    <div
                      key={g.id}
                      style={{
                        padding: '10px 12px',
                        background: 'rgba(255,255,255,0.02)',
                        borderRadius: '8px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.82rem'
                      }}
                    >
                      <div>
                        <span style={{ color: 'white', fontWeight: 500, display: 'block' }}>{g.descripcion}</span>
                        <small style={{ color: 'var(--text-muted)' }}>${Number(g.monto).toLocaleString('es-CL')} • {g.categoria}</small>
                      </div>
                      <span className={`badge ${g.estado === 'APROBADO' ? 'aprobado' : g.estado === 'RECHAZADO' ? 'rechazado' : 'pendiente'}`}>
                        {g.estado}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Alertas de Mantenimiento Emitidas */}
            <div className="glass-container" style={{ padding: '22px' }}>
              <div className="flex-between mb-3">
                <h4 style={{ margin: 0, fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Wrench size={18} color="#FBBF24" /> Tus Alertas de Mantenimiento
                </h4>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Últimos tickets</span>
              </div>
              {misTareas.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>No registras problemas de infraestructura pendientes.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '240px', overflowY: 'auto' }}>
                  {misTareas.slice(0, 5).map((t) => (
                    <div
                      key={t.id}
                      style={{
                        padding: '10px 12px',
                        background: 'rgba(255,255,255,0.02)',
                        borderRadius: '8px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.82rem'
                      }}
                    >
                      <div>
                        <span style={{ color: 'white', fontWeight: 500, display: 'block' }}>{t.descripcion}</span>
                        <small style={{ color: 'var(--text-muted)' }}>Urgencia: {t.urgencia || 'MEDIA'}</small>
                      </div>
                      <span className={`badge ${t.estado === 'COMPLETADA' ? 'aprobado' : t.estado === 'EN_PROGRESO' ? 'pendiente' : 'rechazado'}`}>
                        {t.estado}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          VISTA 2: ADMINISTRACIÓN (BANDEJA DE AVISOS + KPIS GLOBALES)
         ══════════════════════════════════════════════════════════════ */}
      {isAdmin && (
        <>
          {/* Tarjetas de Métricas Globales (KPIs) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '18px' }}>
            {/* KPI 1: Ocupación Global */}
            <div className="glass-container" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>Ocupación de Casas</p>
                  <h2 style={{ fontSize: '1.9rem', fontWeight: 700, marginTop: '6px', color: '#38BDF8' }}>
                    {porcentajeOcupacion}%
                  </h2>
                </div>
                <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.15)', color: '#38BDF8' }}>
                  <Home size={22} />
                </div>
              </div>
              <div style={{ marginTop: '12px', background: 'rgba(255,255,255,0.08)', height: '7px', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${Math.min(100, porcentajeOcupacion)}%`, background: '#38BDF8', height: '100%', borderRadius: '4px' }}></div>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                {ocupacionTotal} de {capacidadTotal} cupos ocupados (5 casas)
              </p>
            </div>

            {/* KPI 2: Menores sin Asignar */}
            <div className="glass-container" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>Menores Sin Asignar</p>
                  <h2 style={{ fontSize: '1.9rem', fontWeight: 700, marginTop: '6px', color: menoresSinAsignar > 0 ? '#F59E0B' : '#10B981' }}>
                    {menoresSinAsignar}
                  </h2>
                </div>
                <div style={{ padding: '10px', borderRadius: '10px', background: menoresSinAsignar > 0 ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)', color: menoresSinAsignar > 0 ? '#F59E0B' : '#10B981' }}>
                  <Users size={22} />
                </div>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '27px' }}>
                {menoresActivos} menores activos en la Aldea
              </p>
            </div>

            {/* KPI 3: Gastos Pendientes */}
            <div className="glass-container" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>Avisos de Gastos por Revisar</p>
                  <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginTop: '6px', color: '#A78BFA' }}>
                    ${montoPendiente.toLocaleString('es-CL')}
                  </h2>
                </div>
                <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(167, 139, 250, 0.15)', color: '#A78BFA' }}>
                  <Wallet size={22} />
                </div>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '27px' }}>
                {gastosPendientes.length} solicitud(es) de casas pendientes
              </p>
            </div>

            {/* KPI 4: Mantenimiento Urgente */}
            <div className="glass-container" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>Alertas de Casas Pendientes</p>
                  <h2 style={{ fontSize: '1.9rem', fontWeight: 700, marginTop: '6px', color: tareasPendientes.length > 0 ? '#FB7185' : '#10B981' }}>
                    {tareasPendientes.length}
                  </h2>
                </div>
                <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(251, 113, 133, 0.15)', color: '#FB7185' }}>
                  <Wrench size={22} />
                </div>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '27px' }}>
                {tareas.filter((t) => t.estado === 'COMPLETADA').length} tareas resueltas
              </p>
            </div>
          </div>

          {/* ── ACCESOS EMERGENTES: SEMÁFORO DE CAPACIDAD Y BANDEJA DE AVISOS ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            <button
              type="button"
              onClick={() => setShowModalSemaforo(true)}
              style={{
                textAlign: 'left',
                padding: '18px 22px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.16) 0%, rgba(16, 185, 129, 0.10) 100%)',
                border: `1px solid ${casasLlenasCount > 0 ? 'rgba(239, 68, 68, 0.55)' : casasAlertaCount > 0 ? 'rgba(245, 158, 11, 0.5)' : 'rgba(56, 189, 248, 0.4)'}`,
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
                cursor: 'pointer',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.35)',
                transition: 'transform 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(56, 189, 248, 0.22)', color: '#38BDF8', flexShrink: 0 }}>
                  <Home size={22} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '1.02rem' }}>Monitor de Capacidad por Casa</strong>
                    <span
                      style={{
                        background: casasLlenasCount > 0 ? 'rgba(239, 68, 68, 0.25)' : casasAlertaCount > 0 ? 'rgba(245, 158, 11, 0.25)' : 'rgba(16, 185, 129, 0.22)',
                        color: casasLlenasCount > 0 ? '#FCA5A5' : casasAlertaCount > 0 ? '#FDE68A' : '#6EE7B7',
                        borderRadius: '999px',
                        padding: '2px 9px',
                        fontSize: '0.73rem',
                        fontWeight: 700
                      }}
                    >
                      {casasLlenasCount > 0
                        ? `${casasLlenasCount} al 100%`
                        : casasAlertaCount > 0
                          ? `${casasAlertaCount} en alerta`
                          : `${porcentajeOcupacion}% • Óptimo`}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: '#CBD5E1', display: 'block', marginTop: '3px' }}>
                    Abrir semáforo anti-hacinamiento ({casasAldea.length} casas)
                  </span>
                </div>
              </div>
              <ArrowRight size={18} color="#38BDF8" style={{ flexShrink: 0 }} />
            </button>

            <button
              type="button"
              onClick={() => setShowModalBandeja(true)}
              style={{
                textAlign: 'left',
                padding: '18px 22px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.18) 0%, rgba(167, 139, 250, 0.12) 100%)',
                border: `1px solid ${(gastosPendientes.length + tareasPendientes.length) > 0 ? 'rgba(248, 113, 113, 0.5)' : 'rgba(129, 140, 248, 0.4)'}`,
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
                cursor: 'pointer',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.35)',
                transition: 'transform 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(129, 140, 248, 0.24)', color: '#A5B4FC', flexShrink: 0 }}>
                  <Bell size={22} />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '1.02rem' }}>Bandeja de Avisos y Solicitudes</strong>
                    <span
                      style={{
                        background: (gastosPendientes.length + tareasPendientes.length) > 0 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(16, 185, 129, 0.22)',
                        color: (gastosPendientes.length + tareasPendientes.length) > 0 ? '#FCA5A5' : '#6EE7B7',
                        borderRadius: '999px',
                        padding: '2px 9px',
                        fontSize: '0.73rem',
                        fontWeight: 700
                      }}
                    >
                      {gastosPendientes.length + tareasPendientes.length} pendientes
                    </span>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: '#CBD5E1', display: 'block', marginTop: '3px' }}>
                    Revisar gastos ({gastosPendientes.length}) y mantenimiento ({tareasPendientes.length})
                  </span>
                </div>
              </div>
              <ArrowRight size={18} color="#A5B4FC" style={{ flexShrink: 0 }} />
            </button>
          </div>

          {/* ── DISTRIBUCIÓN PRESUPUESTARIA VISUAL (COMESTIBLES VS ASEO) ── */}
          <div className="glass-container" style={{ padding: '22px 24px' }}>
            <div className="flex-between" style={{ flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.12rem', color: 'var(--text-light)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <PieChart size={19} color="#A78BFA" /> Distribución Presupuestaria: Comestibles vs Aseo y Limpieza
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Transparencia financiera en tiempo real (considera rendiciones aprobadas y pendientes; excluye rechazadas).
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Total Acumulado
                  </span>
                  <strong style={{ fontSize: '1.15rem', color: 'white' }}>
                    ${totalPresupuesto.toLocaleString('es-CL')}
                  </strong>
                </div>
                <button
                  onClick={() => navigate('/dashboard/sostenibilidad')}
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                >
                  Ver detalle <ArrowRight size={14} />
                </button>
              </div>
            </div>

            {/* Barra Comparativa Única */}
            <div style={{ marginBottom: '18px' }}>
              <div
                style={{
                  width: '100%',
                  height: '24px',
                  borderRadius: '999px',
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  overflow: 'hidden',
                  display: 'flex'
                }}
              >
                {totalPresupuesto === 0 ? (
                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)'
                    }}
                  >
                    Sin gastos activos registrados para comparar todavía
                  </div>
                ) : (
                  <>
                    {pctComestibles > 0 && (
                      <div
                        title={`Comestibles: $${totalComestibles.toLocaleString('es-CL')} (${pctComestibles}%)`}
                        style={{
                          width: `${pctComestibles}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #0EA5E9 0%, #38BDF8 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          color: '#082F49',
                          transition: 'width 0.4s ease',
                          overflow: 'hidden',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {pctComestibles >= 12 ? `Comestibles ${pctComestibles}%` : `${pctComestibles}%`}
                      </div>
                    )}
                    {pctAseo > 0 && (
                      <div
                        title={`Aseo y Limpieza: $${totalAseo.toLocaleString('es-CL')} (${pctAseo}%)`}
                        style={{
                          width: `${pctAseo}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #8B5CF6 0%, #A78BFA 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          color: '#1E1B4B',
                          transition: 'width 0.4s ease',
                          overflow: 'hidden',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {pctAseo >= 12 ? `Aseo ${pctAseo}%` : `${pctAseo}%`}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Desglose Comparativo */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
              <div
                style={{
                  background: 'rgba(56, 189, 248, 0.07)',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.18)', color: '#38BDF8' }}>
                    <ShoppingCart size={20} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Comestibles (Alimentación)</span>
                    <strong style={{ fontSize: '1.2rem', color: '#38BDF8' }}>
                      ${totalComestibles.toLocaleString('es-CL')}
                    </strong>
                    <small style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {gastosComestibles.length} registro(s) • Aprobado: ${aprobadoComestibles.toLocaleString('es-CL')}
                    </small>
                  </div>
                </div>
                <span
                  style={{
                    background: 'rgba(56, 189, 248, 0.2)',
                    color: '#7DD3FC',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    fontSize: '0.82rem',
                    fontWeight: 700
                  }}
                >
                  {pctComestibles}%
                </span>
              </div>

              <div
                style={{
                  background: 'rgba(167, 139, 250, 0.07)',
                  border: '1px solid rgba(167, 139, 250, 0.25)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(167, 139, 250, 0.18)', color: '#A78BFA' }}>
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Aseo y Limpieza (Higiene)</span>
                    <strong style={{ fontSize: '1.2rem', color: '#A78BFA' }}>
                      ${totalAseo.toLocaleString('es-CL')}
                    </strong>
                    <small style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {gastosAseo.length} registro(s) • Aprobado: ${aprobadoAseo.toLocaleString('es-CL')}
                    </small>
                  </div>
                </div>
                <span
                  style={{
                    background: 'rgba(167, 139, 250, 0.2)',
                    color: '#DDD6FE',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    fontSize: '0.82rem',
                    fontWeight: 700
                  }}
                >
                  {pctAseo}%
                </span>
              </div>
            </div>
          </div>

          {/* Accesos Rápidos y Turnos de Educadoras */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            <div className="glass-container" style={{ padding: '22px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-light)', marginBottom: '16px' }}>
                Módulos Operacionales
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div onClick={() => navigate('/dashboard/acogida')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Users size={18} color="#38BDF8" />
                    <div>
                      <span style={{ fontSize: '0.88rem', fontWeight: 600, display: 'block' }}>Gestión de Niños y Acogida</span>
                      <small style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>Distribución de casas y menores</small>
                    </div>
                  </div>
                  <ArrowRight size={16} color="var(--text-muted)" />
                </div>
                <div onClick={() => navigate('/dashboard/mantenimiento')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Wrench size={18} color="#FB7185" />
                    <div>
                      <span style={{ fontSize: '0.88rem', fontWeight: 600, display: 'block' }}>Mantenimiento e Infraestructura</span>
                      <small style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>Reparaciones correctivas y preventivas</small>
                    </div>
                  </div>
                  <ArrowRight size={16} color="var(--text-muted)" />
                </div>
                <div onClick={() => navigate('/dashboard/sostenibilidad')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Wallet size={18} color="#A78BFA" />
                    <div>
                      <span style={{ fontSize: '0.88rem', fontWeight: 600, display: 'block' }}>Sostenibilidad y Gastos</span>
                      <small style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>Rendición de boletas y compras</small>
                    </div>
                  </div>
                  <ArrowRight size={16} color="var(--text-muted)" />
                </div>
              </div>
            </div>

            <div className="glass-container" style={{ padding: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-light)' }}>
                  Turnos Activos de Educadoras Hoy
                </h3>
                <span style={{ fontSize: '0.74rem', padding: '3px 8px', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.15)', color: '#34D399', fontWeight: 600 }}>
                  Hoy
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {turnos.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>No hay registros de turno activo.</p>
                ) : (
                  turnos.map((t) => (
                    <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.02)', fontSize: '0.82rem' }}>
                      <span style={{ fontWeight: 500, color: 'var(--text-light)' }}>{t.nombre}</span>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span style={{ color: '#818CF8', fontSize: '0.78rem' }}>{t.casa}</span>
                        <span style={{ fontSize: '0.72rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)', color: 'var(--text-muted)' }}>
                          {t.horario || 'DIURNO'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODAL 1: REPORTAR GASTO (EDUCADORA)
         ══════════════════════════════════════════════════════════════ */}
      {showModalGasto && (
        <div className="modal-overlay" onClick={() => setShowModalGasto(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Wallet size={20} color="#10B981" />
                <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Reportar Gasto de {miCasa.nombre}</h3>
              </div>
              <button className="btn-close" onClick={() => setShowModalGasto(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmitGasto} style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '6px', color: 'var(--text-muted)' }}>
                  Categoría del Gasto:
                </label>
                <select
                  value={catGasto}
                  onChange={(e) => setCatGasto(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#1E293B', border: '1px solid rgba(255,255,255,0.2)', color: 'white', colorScheme: 'dark' }}
                >
                  <option value="COMESTIBLES" style={{ background: '#1E293B', color: 'white' }}>Comestibles (Alimentación)</option>
                  <option value="ASEO_Y_LIMPIEZA" style={{ background: '#1E293B', color: 'white' }}>Aseo y Limpieza</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '6px', color: 'var(--text-muted)' }}>
                  Monto Estimado / Real (CLP):
                </label>
                <input
                  type="number"
                  required
                  placeholder="Ej: 18500"
                  value={montoGasto}
                  onChange={(e) => setMontoGasto(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', color: 'white' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '6px', color: 'var(--text-muted)' }}>
                  Descripción breve:
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Compra de verduras y pan para la semana"
                  value={descGasto}
                  onChange={(e) => setDescGasto(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', color: 'white' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '6px', color: 'var(--text-muted)' }}>
                  Local o Establecimiento (Opcional):
                </label>
                <input
                  type="text"
                  placeholder="Ej: Supermercado Lider Angol"
                  value={estGasto}
                  onChange={(e) => setEstGasto(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', color: 'white' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModalGasto(false)}>
                  Cancelar
                </button>
                <button type="submit" disabled={guardandoGasto} className="btn-primary" style={{ background: '#10B981', borderColor: '#059669' }}>
                  {guardandoGasto ? 'Enviando...' : 'Enviar Aviso a Administración'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODAL 2: SOLICITAR MANTENIMIENTO (EDUCADORA)
         ══════════════════════════════════════════════════════════════ */}
      {showModalMantenimiento && (
        <div className="modal-overlay" onClick={() => setShowModalMantenimiento(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Wrench size={20} color="#F59E0B" />
                <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Reportar Incidencia en {miCasa.nombre}</h3>
              </div>
              <button className="btn-close" onClick={() => setShowModalMantenimiento(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmitMantenimiento} style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '6px', color: 'var(--text-muted)' }}>
                  Nivel de Urgencia:
                </label>
                <select
                  value={urgenciaMantenimiento}
                  onChange={(e) => setUrgenciaMantenimiento(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#1E293B', border: '1px solid rgba(255,255,255,0.2)', color: 'white', colorScheme: 'dark' }}
                >
                  <option value="ALTA" style={{ background: '#1E293B', color: 'white' }}>Alta (Afecta habitabilidad inmediata: agua, gas, luz)</option>
                  <option value="MEDIA" style={{ background: '#1E293B', color: 'white' }}>Media (Reparación necesaria en la semana)</option>
                  <option value="BAJA" style={{ background: '#1E293B', color: 'white' }}>Baja (Mantenimiento menor o estético)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '6px', color: 'var(--text-muted)' }}>
                  Problema o Falla Detectada:
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Fuga de agua en el lavamanos del baño de niños"
                  value={descMantenimiento}
                  onChange={(e) => setDescMantenimiento(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', color: 'white' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', marginBottom: '6px', color: 'var(--text-muted)' }}>
                  Detalles / Observaciones Adicionales:
                </label>
                <textarea
                  rows={3}
                  placeholder="Indica ubicación exacta, si requiere cortar paso de agua o material previo..."
                  value={obsMantenimiento}
                  onChange={(e) => setObsMantenimiento(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', color: 'white', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModalMantenimiento(false)}>
                  Cancelar
                </button>
                <button type="submit" disabled={guardandoMantenimiento} className="btn-primary" style={{ background: '#F59E0B', borderColor: '#D97706' }}>
                  {guardandoMantenimiento ? 'Enviando...' : 'Emitir Alerta a Administración'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODAL 3 (EMERGENTE ADMIN): MONITOR DE CAPACIDAD POR CASA
         ══════════════════════════════════════════════════════════════ */}
      {isAdmin && showModalSemaforo && (
        <div className="modal-overlay" onClick={() => setShowModalSemaforo(false)}>
          <div
            className="modal-content modal-lg"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '980px' }}
          >
            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'white', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <Home size={20} color="#38BDF8" /> Monitor de Capacidad por Casa — Semáforo de Sobrecupo
                  {casasLlenasCount > 0 && (
                    <span
                      style={{
                        background: 'rgba(239, 68, 68, 0.22)',
                        border: '1px solid rgba(239, 68, 68, 0.45)',
                        color: '#FCA5A5',
                        borderRadius: '20px',
                        padding: '2px 10px',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <AlertTriangle size={12} /> {casasLlenasCount} casa(s) al 100%
                    </span>
                  )}
                  {casasAlertaCount > 0 && (
                    <span
                      style={{
                        background: 'rgba(245, 158, 11, 0.22)',
                        border: '1px solid rgba(245, 158, 11, 0.45)',
                        color: '#FDE68A',
                        borderRadius: '20px',
                        padding: '2px 10px',
                        fontSize: '0.74rem',
                        fontWeight: 700
                      }}
                    >
                      {casasAlertaCount} en alerta (≥80%)
                    </span>
                  )}
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Control anti-hacinamiento en tiempo real: sincronizado con el bloqueo transaccional en asignación de menores.
                </p>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setShowModalSemaforo(false)}
                aria-label="Cerrar monitor de capacidad"
              >
                <X size={20} />
              </button>
            </div>

            {/* Leyenda del Semáforo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.78rem', color: 'var(--text-muted)', flexWrap: 'wrap', marginBottom: '18px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }} />
                Disponible (&lt;80%)
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#F59E0B', display: 'inline-block' }} />
                Alerta (80–99%)
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#EF4444', display: 'inline-block' }} />
                Lleno (100%)
              </span>
            </div>

            {casasSemaforo.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No hay casas registradas para monitorear.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '14px' }}>
                {casasSemaforo.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setShowModalSemaforo(false);
                      navigate('/dashboard/acogida');
                    }}
                    title="Ver detalle y asignar menores en Acogida"
                    style={{
                      background: c.cfg.bg,
                      border: `1px solid ${c.cfg.border}`,
                      borderRadius: '14px',
                      padding: '16px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      transition: 'transform 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            background: c.cfg.color,
                            boxShadow: `0 0 8px ${c.cfg.color}`,
                            display: 'inline-block'
                          }}
                        />
                        <strong style={{ color: 'white', fontSize: '0.96rem' }}>{c.nombre}</strong>
                      </div>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: c.cfg.textColor,
                          background: c.cfg.badgeBg,
                          padding: '2px 8px',
                          borderRadius: '999px'
                        }}
                      >
                        {c.porcentaje}%
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                      <div>
                        <span style={{ fontSize: '1.35rem', fontWeight: 700, color: 'white' }}>{c.ocupacion}</span>
                        <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}> / {c.capacidad} cupos</span>
                      </div>
                      <span style={{ fontSize: '0.72rem', color: c.cfg.textColor, fontWeight: 700 }}>
                        {c.cfg.label}
                      </span>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.08)', height: '8px', borderRadius: '999px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${c.porcentaje}%`,
                          height: '100%',
                          background: c.cfg.color,
                          borderRadius: '999px',
                          transition: 'width 0.4s ease'
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                      <span>{c.disponibles > 0 ? `${c.disponibles} libre(s)` : 'Sin cupos'}</span>
                      <span>{c.cfg.sublabel}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODAL 4 (EMERGENTE ADMIN): BANDEJA DE AVISOS Y SOLICITUDES
         ══════════════════════════════════════════════════════════════ */}
      {isAdmin && showModalBandeja && (
        <div className="modal-overlay" onClick={() => setShowModalBandeja(false)}>
          <div
            className="modal-content modal-lg"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '980px' }}
          >
            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'white', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <Bell size={20} color="#A5B4FC" /> Bandeja de Avisos y Solicitudes de Casas
                  <span
                    style={{
                      background: 'rgba(239, 68, 68, 0.2)',
                      border: '1px solid rgba(239, 68, 68, 0.4)',
                      color: '#F87171',
                      borderRadius: '20px',
                      padding: '2px 10px',
                      fontSize: '0.75rem',
                      fontWeight: 700
                    }}
                  >
                    {gastosPendientes.length + tareasPendientes.length} pendientes
                  </span>
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Revisa, valida y aprueba en tiempo real las solicitudes emitidas por las tías de casa.
                </p>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setShowModalBandeja(false)}
                aria-label="Cerrar bandeja de avisos"
              >
                <X size={20} />
              </button>
            </div>

            {/* Selector de Pestañas */}
            <div style={{ display: 'inline-flex', gap: '8px', background: 'rgba(255,255,255,0.06)', padding: '4px', borderRadius: '8px', marginBottom: '18px' }}>
              <button
                onClick={() => setPestanaBandeja('gastos')}
                style={{
                  background: pestanaBandeja === 'gastos' ? '#6366F1' : 'transparent',
                  color: 'white',
                  border: 'none',
                  padding: '6px 14px',
                  borderRadius: '6px',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  fontWeight: 600,
                  transition: 'all 0.2s'
                }}
              >
                Avisos de Gastos ({gastosPendientes.length})
              </button>
              <button
                onClick={() => setPestanaBandeja('mantenimiento')}
                style={{
                  background: pestanaBandeja === 'mantenimiento' ? '#6366F1' : 'transparent',
                  color: 'white',
                  border: 'none',
                  padding: '6px 14px',
                  borderRadius: '6px',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  fontWeight: 600,
                  transition: 'all 0.2s'
                }}
              >
                Alertas Mantenimiento ({tareasPendientes.length})
              </button>
            </div>

            {/* TAB 1: AVISOS DE GASTOS */}
            {pestanaBandeja === 'gastos' && (
              <div>
                {gastosPendientes.length === 0 ? (
                  <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <CheckCircle2 size={32} color="#10B981" style={{ margin: '0 auto 8px', display: 'block' }} />
                    No hay solicitudes de gastos pendientes de aprobación. Todas las casas están al día.
                  </div>
                ) : (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Casa de Origen</th>
                          <th>Educadora que Reporta</th>
                          <th>Categoría</th>
                          <th>Detalle del Gasto</th>
                          <th>Monto</th>
                          <th style={{ textAlign: 'right' }}>Aprobación Oficial</th>
                        </tr>
                      </thead>
                      <tbody>
                        {gastosPendientes.map((g) => (
                          <tr key={g.id}>
                            <td>
                              <span style={{ fontWeight: 600, color: '#38BDF8', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                <Home size={15} /> {g.casaNombre || `Casa ${g.casaId}`}
                              </span>
                            </td>
                            <td>{g.reportadoPor || 'Tía de Turno'}</td>
                            <td>
                              <span className={`badge ${g.categoria === 'COMESTIBLES' ? 'aprobado' : 'pendiente'}`}>
                                {g.categoria}
                              </span>
                            </td>
                            <td>
                              <span style={{ color: 'white', fontWeight: 500 }}>{g.descripcion}</span>
                              {g.establecimiento && <small style={{ color: 'var(--text-muted)', display: 'block' }}>Local: {g.establecimiento}</small>}
                            </td>
                            <td style={{ fontWeight: 700, color: '#34D399', fontSize: '0.95rem' }}>
                              ${Number(g.monto).toLocaleString('es-CL')}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: '8px' }}>
                                <button
                                  onClick={() => handleAprobarRechazarGasto(g.id, 'APROBADO')}
                                  disabled={procesandoId === `gasto-${g.id}`}
                                  className="btn-primary"
                                  style={{ width: 'auto', background: '#10B981', borderColor: '#059669', padding: '6px 12px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                  title="Aprobar e integrar al presupuesto oficial"
                                >
                                  <Check size={14} /> Aprobar
                                </button>
                                <button
                                  onClick={() => handleAprobarRechazarGasto(g.id, 'RECHAZADO')}
                                  disabled={procesandoId === `gasto-${g.id}`}
                                  className="btn-secondary"
                                  style={{ color: '#F87171', borderColor: 'rgba(239, 68, 68, 0.4)', padding: '6px 10px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                  title="Rechazar solicitud"
                                >
                                  <X size={14} /> Rechazar
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: ALERTAS DE MANTENIMIENTO */}
            {pestanaBandeja === 'mantenimiento' && (
              <div>
                {tareasPendientes.length === 0 ? (
                  <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <CheckCircle2 size={32} color="#10B981" style={{ margin: '0 auto 8px', display: 'block' }} />
                    No hay alertas de mantenimiento pendientes. La infraestructura está en óptimas condiciones.
                  </div>
                ) : (
                  <div className="table-container">
                    <table>
                      <thead>
                        <tr>
                          <th>Casa de Origen</th>
                          <th>Educadora que Reporta</th>
                          <th>Urgencia</th>
                          <th>Falla / Problema Reportado</th>
                          <th>Fecha</th>
                          <th style={{ textAlign: 'right' }}>Gestión de Ticket</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tareasPendientes.map((t) => (
                          <tr key={t.id}>
                            <td>
                              <span style={{ fontWeight: 600, color: '#FB7185', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                <Home size={15} /> {t.casaNombre || `Casa ${t.casaId}`}
                              </span>
                            </td>
                            <td>{t.reportadoPor || 'Tía de Casa'}</td>
                            <td>
                              <span
                                className={`badge ${
                                  t.urgencia === 'ALTA' ? 'rechazado' : t.urgencia === 'MEDIA' ? 'pendiente' : 'aprobado'
                                }`}
                              >
                                {t.urgencia || 'MEDIA'}
                              </span>
                            </td>
                            <td>
                              <span style={{ color: 'white', fontWeight: 500 }}>{t.descripcion}</span>
                              {t.observaciones && <small style={{ color: 'var(--text-muted)', display: 'block' }}>Obs: {t.observaciones}</small>}
                            </td>
                            <td>{t.created_at ? new Date(t.created_at).toLocaleDateString('es-CL') : 'Hoy'}</td>
                            <td style={{ textAlign: 'right' }}>
                              <select
                                value={t.estado}
                                disabled={procesandoId === `tarea-${t.id}`}
                                onChange={(e) => handleCambiarEstadoTarea(t.id, e.target.value)}
                                style={{
                                  background: '#1E293B',
                                  border: '1px solid rgba(255,255,255,0.2)',
                                  color: 'white',
                                  colorScheme: 'dark',
                                  padding: '6px 10px',
                                  borderRadius: '6px',
                                  fontSize: '0.8rem',
                                  cursor: 'pointer'
                                }}
                              >
                                <option value="PENDIENTE" style={{ background: '#1E293B', color: 'white' }}>Pendiente</option>
                                <option value="EN_PROGRESO" style={{ background: '#1E293B', color: 'white' }}>En Proceso</option>
                                <option value="COMPLETADA" style={{ background: '#1E293B', color: 'white' }}>Resuelto / Completada</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
