import React, { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  Award,
  Clock,
  Download,
  FileText,
  Printer,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { getLevelForProgress, TABLE_THEMES } from '../data/tablesData';
import type { AppState } from '../types';
import { getWeakestFacts } from '../utils/mathEngine';

interface ProgressPanelViewProps {
  state: AppState;
  onStartAdaptivePractice: () => void;
  onPracticeTable: (table: number) => void;
  onResetProgress: () => void;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins < 60) return `${mins} min ${secs} s`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hrs} h ${remMins} min`;
}

export const ProgressPanelView: React.FC<ProgressPanelViewProps> = ({
  state,
  onStartAdaptivePractice,
  onPracticeTable,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const tableStatsList = useMemo(
    () => TABLE_THEMES.map((theme) => ({ theme, stat: state.tableStats[theme.table] })),
    [state.tableStats]
  );

  const studiedTablesCount = tableStatsList.filter((t) => t.stat.studiedFacts.length > 0).length;
  const masteredTablesCount = tableStatsList.filter((t) => t.stat.mastered).length;
  const totalAttempts = tableStatsList.reduce((sum, t) => sum + t.stat.attempts, 0);
  const totalCorrect = tableStatsList.reduce((sum, t) => sum + t.stat.correct, 0);
  const globalAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  const weakestFacts = useMemo(() => getWeakestFacts(state.factStats, 8), [state.factStats]);
  const levelInfo = getLevelForProgress(state.points, masteredTablesCount);

  const recommendations = useMemo(() => {
    const recs: string[] = [];
    if (weakestFacts.length > 0) {
      recs.push(
        `Realizar una sesión de refuerzo adaptativo enfocada en ${weakestFacts
          .slice(0, 4)
          .map((f) => `${f.a}×${f.b}`)
          .join(', ')}.`
      );
    }
    const unstudied = tableStatsList.filter((t) => t.stat.studiedFacts.length < 10);
    if (unstudied.length > 0) {
      recs.push(
        `Explorar en el mural visual la Tabla del ${unstudied[0].theme.table} escuchando la narración y observando los grupos de objetos.`
      );
    }
    const almostMastered = tableStatsList.find(
      (t) => !t.stat.mastered && t.stat.evaluationScores.filter((s) => s >= 90).length === 1
    );
    if (almostMastered) {
      recs.push(
        `¡Falta muy poco! Completar una segunda evaluación de 10 preguntas en la Tabla del ${almostMastered.theme.table} para obtener su medalla.`
      );
    } else if (masteredTablesCount < 10) {
      const nextToEval = tableStatsList.find((t) => !t.stat.mastered);
      if (nextToEval) {
        recs.push(
          `Cuando se sienta seguro con la Tabla del ${nextToEval.theme.table}, activar la Evaluación de dominio (10 preguntas).`
        );
      }
    } else {
      recs.push(
        '¡Excelente dominio de las 10 tablas! Mantener la agilidad mental con el Desafío contra reloj de 60 segundos.'
      );
    }
    return recs;
  }, [weakestFacts, tableStatsList, masteredTablesCount]);

  const handleExportCSV = () => {
    const headers = ['Tabla', 'Estudiadas (/10)', 'Intentos', 'Aciertos', 'Precision (%)', 'Evaluaciones >=90%', 'Dominada'];
    const rows = tableStatsList.map(({ theme, stat }) => {
      const acc = stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;
      const passed = stat.evaluationScores.filter((s) => s >= 90).length;
      return [
        theme.name,
        stat.studiedFacts.length,
        stat.attempts,
        stat.correct,
        acc,
        `${Math.min(2, passed)}/2`,
        stat.mastered ? 'Si' : 'No',
      ].join(',');
    });
    const csv = [
      `Informe de Progreso - Aprendo Kids`,
      `Estudiante,${state.studentName || 'Estudiante'}`,
      `Nivel,${levelInfo.title}`,
      `Precision Global,${globalAccuracy}%`,
      `Tablas Dominadas,${masteredTablesCount}/10`,
      `Tiempo de Practica,${formatDuration(state.practiceTimeSeconds)}`,
      '',
      headers.join(','),
      ...rows,
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `progreso-aprendo-kids-${(state.studentName || 'estudiante').toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, 210, 32, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text('Aprendo Kids – Informe de Progreso', 15, 16);
    doc.setFontSize(11);
    doc.text(`Estudiante: ${state.studentName || 'Estudiante'}  |  Nivel: ${levelInfo.title}`, 15, 25);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(12);
    doc.text(`Fecha del informe: ${new Date().toLocaleDateString('es-ES')}`, 15, 44);
    doc.text(`Tablas estudiadas: ${studiedTablesCount}/10   |   Tablas dominadas: ${masteredTablesCount}/10`, 15, 52);
    doc.text(`Precisión global: ${globalAccuracy}%   |   Tiempo de práctica: ${formatDuration(state.practiceTimeSeconds)}`, 15, 60);
    doc.text(`Estrellas: ${state.stars}   |   Puntos: ${state.points}`, 15, 68);

    doc.setFontSize(14);
    doc.text('Progreso individual por tabla', 15, 82);
    doc.setFontSize(10);
    let y = 90;
    tableStatsList.forEach(({ theme, stat }) => {
      const acc = stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;
      const passed = Math.min(2, stat.evaluationScores.filter((s) => s >= 90).length);
      doc.text(
        `${theme.name}: ${stat.studiedFacts.length}/10 estudiadas · Precisión ${acc}% · Evaluaciones ${passed}/2 · ${stat.mastered ? 'DOMINADA' : 'En progreso'}`,
        15,
        y
      );
      y += 7;
    });

    y += 6;
    doc.setFontSize(14);
    doc.text('Multiplicaciones que necesitan refuerzo', 15, y);
    y += 8;
    doc.setFontSize(10);
    if (weakestFacts.length === 0) {
      doc.text('No se registran multiplicaciones con errores frecuentes por el momento.', 15, y);
      y += 7;
    } else {
      weakestFacts.forEach((f) => {
        const acc = Math.round((f.correct / f.attempts) * 100);
        doc.text(`• ${f.a} × ${f.b} = ${f.a * f.b}  (Precisión: ${acc}%, errores: ${f.wrong})`, 15, y);
        y += 6.5;
      });
    }

    y += 6;
    doc.setFontSize(14);
    doc.text('Recomendaciones de práctica', 15, y);
    y += 8;
    doc.setFontSize(10);
    recommendations.forEach((r) => {
      const lines = doc.splitTextToSize(`• ${r}`, 180);
      doc.text(lines, 15, y);
      y += lines.length * 5.5 + 2;
    });

    doc.save(`informe-aprendo-kids-${(state.studentName || 'estudiante').toLowerCase().replace(/\s+/g, '-')}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Mi progreso · Panel para padres y profesores
          </h1>
          <p className="mt-1 text-slate-600">
            Seguimiento detallado del aprendizaje de <strong>{state.studentName || 'Estudiante'}</strong>, tablas dominadas, refuerzos recomendados e historial.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="w-4 h-4" />
            Imprimir
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileText className="w-4 h-4" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={handleExportPDF}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-sm font-bold text-white hover:bg-blue-700"
          >
            <Download className="w-4 h-4" />
            Descargar PDF
          </button>
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Tablas estudiadas</p>
          <p className="mt-1 font-display text-3xl font-bold text-blue-700 tabular-nums">
            {studiedTablesCount} / 10
          </p>
          <p className="text-xs text-slate-500 mt-1">Con al menos 1 operación explorada</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Tablas dominadas</p>
          <p className="mt-1 font-display text-3xl font-bold text-emerald-700 tabular-nums">
            {masteredTablesCount} / 10
          </p>
          <p className="text-xs text-slate-500 mt-1">≥90% en 2 evaluaciones de 10</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Respuestas correctas</p>
          <p className="mt-1 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {globalAccuracy}%
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {totalCorrect} aciertos de {totalAttempts} intentos
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Tiempo de práctica</p>
          <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-amber-600 tabular-nums flex items-center gap-2">
            <Clock className="w-6 h-6 shrink-0" />
            {formatDuration(state.practiceTimeSeconds)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Guardado localmente</p>
        </div>
      </div>

      {/* Individual Table Progress Chart */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Progreso individual por tabla (1 al 10)
            </h2>
            <p className="text-sm text-slate-600">
              Precisión acumulada y estado de evaluaciones de dominio por cada tabla.
            </p>
          </div>
          <TrendingUp className="w-5 h-5 text-blue-600 shrink-0" />
        </div>

        <div className="space-y-3.5">
          {tableStatsList.map(({ theme, stat }) => {
            const acc = stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;
            const passed = Math.min(2, stat.evaluationScores.filter((s) => s >= 90).length);
            return (
              <div key={theme.table} className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
                <div className="sm:col-span-3 flex items-center justify-between sm:justify-start gap-2">
                  <span
                    className="w-7 h-7 rounded-lg text-white font-display text-sm font-bold inline-flex items-center justify-center shrink-0 tabular-nums"
                    style={{ backgroundColor: theme.hex }}
                  >
                    {theme.table}
                  </span>
                  <span className="font-semibold text-sm text-slate-900">{theme.name}</span>
                  {stat.mastered && (
                    <Award className="w-4 h-4 text-emerald-600 shrink-0" aria-label="Dominada" />
                  )}
                </div>

                <div className="sm:col-span-5">
                  <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${stat.attempts > 0 ? Math.max(6, acc) : stat.studiedFacts.length * 4}%`,
                        backgroundColor: theme.hex,
                      }}
                    />
                  </div>
                </div>

                <div className="sm:col-span-4 flex items-center justify-between sm:justify-end gap-3 text-xs text-slate-600 tabular-nums">
                  <span>{stat.attempts > 0 ? `${acc}% precisión` : 'Sin práctica'}</span>
                  <span aria-hidden="true">·</span>
                  <span>Eval: {passed}/2</span>
                  <button
                    type="button"
                    onClick={() => onPracticeTable(theme.table)}
                    className="no-print font-bold text-blue-700 hover:underline"
                  >
                    Practicar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weakest facts + Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Multiplicaciones que necesitan refuerzo
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Detectadas automáticamente por el sistema adaptativo.
              </p>
            </div>
            <Target className="w-5 h-5 text-amber-600 shrink-0" />
          </div>

          {weakestFacts.length === 0 ? (
            <p className="text-sm text-slate-600 py-4">
              ¡Muy bien! Todavía no hay multiplicaciones con errores frecuentes registradas. A medida que practiques, aquí aparecerán las que conviene repasar más.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {weakestFacts.map((fact) => {
                const acc = Math.round((fact.correct / fact.attempts) * 100);
                return (
                  <div
                    key={`${fact.a}x${fact.b}`}
                    className="rounded-xl border border-amber-200 bg-amber-50/60 px-3.5 py-2.5 flex items-center justify-between"
                  >
                    <span className="font-display text-lg font-bold text-slate-900 tabular-nums">
                      {fact.a} × {fact.b} = {fact.a * fact.b}
                    </span>
                    <span className="text-xs font-semibold text-amber-800 tabular-nums">
                      {acc}% ({fact.wrong} err.)
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={onStartAdaptivePractice}
            className="no-print w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Iniciar sesión personalizada de refuerzo
          </button>
        </section>

        <section className="lg:col-span-6 rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Recomendaciones de práctica
          </h2>
          <ul className="space-y-3 text-sm text-slate-700">
            {recommendations.map((rec, idx) => (
              <li
                key={idx}
                className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 leading-relaxed"
              >
                <strong className="text-blue-700 mr-1.5">{idx + 1}.</strong>
                {rec}
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Medallas obtenidas: {masteredTablesCount} de 10</span>
            <span>Trofeos: {state.unlockedTrophies.length}</span>
          </div>
        </section>
      </div>

      {/* Activity History */}
      <section className="rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900">Historial de actividades</h2>
        {state.activityHistory.length === 0 ? (
          <p className="text-sm text-slate-500 py-3">
            Aún no hay sesiones terminadas. Completa una práctica, minijuego o desafío contra reloj para ver tu historial aquí.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pr-4">Fecha</th>
                  <th className="py-2.5 pr-4">Actividad</th>
                  <th className="py-2.5 pr-4 text-right">Puntos</th>
                  <th className="py-2.5 pr-4 text-right">Precisión</th>
                  <th className="py-2.5 text-right">Estrellas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.activityHistory.slice(0, 15).map((act) => (
                  <tr key={act.id} className="text-slate-700">
                    <td className="py-2.5 pr-4 whitespace-nowrap text-xs text-slate-500 tabular-nums">
                      {new Date(act.date).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900">{act.label}</td>
                    <td className="py-2.5 pr-4 text-right tabular-nums">{act.score}</td>
                    <td className="py-2.5 pr-4 text-right tabular-nums">{act.accuracy}%</td>
                    <td className="py-2.5 text-right font-bold text-amber-600 tabular-nums">
                      +{act.starsEarned} ★
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Safe progress reset */}
      <div className="no-print flex justify-end">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-700"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar estadísticas locales
          </button>
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs">
            <span className="font-semibold text-rose-900">
              ¿Reiniciar progreso y medallas de este dispositivo?
            </span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-rose-600 px-3 py-1 font-bold text-white hover:bg-rose-700"
            >
              Sí, reiniciar
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg bg-white px-3 py-1 font-semibold text-slate-700 border border-slate-200"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
