import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { Award, CheckCircle2, Download, Eye, Lock, Printer } from 'lucide-react';
import { APP_IMAGES, TABLE_THEMES } from '../data/tablesData';
import type { AppState } from '../types';

interface DiplomaViewProps {
  state: AppState;
  onPracticeTable: (table: number) => void;
}

export const DiplomaView: React.FC<DiplomaViewProps> = ({ state, onPracticeTable }) => {
  const [previewSample, setPreviewSample] = useState(false);
  const [medalErr, setMedalErr] = useState(false);

  const masteredTables = TABLE_THEMES.filter((t) => state.tableStats[t.table]?.mastered);
  const isUnlocked = masteredTables.length === 10;
  const showCertificate = isUnlocked || previewSample;

  const formattedDate = new Date(state.masteredAllDate || Date.now()).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const studentDisplay = state.studentName || 'Estudiante Campeón';

  const handleDownloadPDF = async () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const w = 297;
    const h = 210;

    // Warm cream background
    doc.setFillColor(255, 252, 244);
    doc.rect(0, 0, w, h, 'F');

    // Outer Royal Blue Frame
    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(4);
    doc.rect(10, 10, w - 20, h - 20);

    // Inner Golden Accent Frame
    doc.setDrawColor(245, 158, 11);
    doc.setLineWidth(1.5);
    doc.rect(16, 16, w - 32, h - 32);

    // Embed official Aprendo Kids logo in PDF (with clean fallback)
    let logoAdded = false;
    try {
      const resp = await fetch(APP_IMAGES.logo);
      const blob = await resp.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      doc.addImage(dataUrl, 'JPEG', w / 2 - 15, 19, 30, 30);
      logoAdded = true;
    } catch {
      logoAdded = false;
    }

    if (!logoAdded) {
      doc.setFillColor(37, 99, 235);
      doc.roundedRect(w / 2 - 42, 22, 84, 13, 4, 4, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('APRENDO KIDS', w / 2, 30.5, { align: 'center' });
    }

    // Certificate heading
    doc.setTextColor(180, 83, 9);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('DIPLOMA DE RECONOCIMIENTO', w / 2, logoAdded ? 55 : 49, { align: 'center' });

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(28);
    doc.text('Maestro de las tablas de multiplicar', w / 2, logoAdded ? 68 : 65, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(13);
    doc.setTextColor(71, 85, 105);
    doc.text('Se otorga con orgullo el presente diploma a:', w / 2, 80, { align: 'center' });

    // Student Name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(34);
    doc.setTextColor(37, 99, 235);
    doc.text(studentDisplay, w / 2, 100, { align: 'center' });

    // Divider line
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.7);
    doc.line(70, 106, w - 70, 106);

    // Congratulatory message
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12.5);
    doc.setTextColor(51, 65, 85);
    const congrats =
      'Por haber aprendido, practicado y dominado con dedicación y alegría las diez tablas de multiplicar del 1 al 10 en «Aprendo Kids – La aventura de multiplicar». ¡Sigue brillando en tus estudios!';
    const wrapped = doc.splitTextToSize(congrats, 210);
    doc.text(wrapped, w / 2, 118, { align: 'center' });

    // Golden Seal Circle
    doc.setFillColor(251, 191, 36);
    doc.setDrawColor(180, 83, 9);
    doc.setLineWidth(1.5);
    doc.circle(w / 2, 157, 17, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(120, 53, 15);
    doc.text('TABLAS', w / 2, 154, { align: 'center' });
    doc.text('1 AL 10', w / 2, 160, { align: 'center' });
    doc.text('100%', w / 2, 166, { align: 'center' });

    // Signatures & Date
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.5);
    doc.line(35, 168, 105, 168);
    doc.line(w - 105, 168, w - 35, 168);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text(formattedDate, 70, 164, { align: 'center' });
    doc.text('Multi · Mascota Aprendo Kids', w - 70, 164, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Fecha de finalización', 70, 174, { align: 'center' });
    doc.text('Sello oficial de Aprendo Kids', w - 70, 174, { align: 'center' });

    if (!isUnlocked) {
      doc.setFontSize(9);
      doc.setTextColor(180, 83, 9);
      doc.text('Vista previa de muestra · Completa las 10 tablas para obtener el diploma oficial', w / 2, 188, {
        align: 'center',
      });
    }

    doc.save(
      `diploma-maestro-tablas-${studentDisplay.toLowerCase().replace(/\s+/g, '-')}.pdf`
    );
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">Mi diploma personalizado</h1>
          <p className="mt-1 text-slate-600">
            Domina las 10 tablas de multiplicar para desbloquear tu diploma oficial listo para imprimir y descargar en PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isUnlocked && (
            <button
              type="button"
              onClick={() => setPreviewSample((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Eye className="w-4 h-4" />
              {previewSample ? 'Ocultar vista previa' : 'Ver vista previa del diploma'}
            </button>
          )}
          {showCertificate && (
            <>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Printer className="w-4 h-4" />
                Imprimir
              </button>
              <button
                type="button"
                onClick={handleDownloadPDF}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors"
              >
                <Download className="w-4 h-4" />
                Descargar PDF
              </button>
            </>
          )}
        </div>
      </div>

      {/* Progress Checklist when not yet 10/10 */}
      {!isUnlocked && (
        <section className="no-print rounded-3xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Llevas {masteredTables.length} de 10 tablas dominadas
                </h2>
                <p className="text-sm text-slate-600">
                  Supera dos evaluaciones de 10 preguntas (≥90%) en cada tabla para desbloquear tu diploma oficial.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {TABLE_THEMES.map((theme) => {
              const stat = state.tableStats[theme.table];
              const passed = Math.min(2, stat.evaluationScores.filter((s) => s >= 90).length);
              return (
                <button
                  key={theme.table}
                  type="button"
                  onClick={() => onPracticeTable(theme.table)}
                  className={`rounded-2xl border p-3 text-left transition-all ${
                    stat.mastered
                      ? 'border-emerald-300 bg-emerald-50/70'
                      : 'border-slate-200 bg-slate-50 hover:border-blue-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-base font-bold text-slate-900">
                      Tabla {theme.table}
                    </span>
                    {stat.mastered ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <span className="text-xs font-bold text-slate-500 tabular-nums">
                        {passed}/2
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {stat.mastered ? '¡Completada!' : 'Tocar para evaluar'}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Printable / Visual Official Diploma */}
      {showCertificate && (
        <section
          aria-label="Diploma de Maestro de las tablas de multiplicar"
          className="print-only-card mx-auto max-w-4xl rounded-3xl bg-[#FFFCF4] border-8 border-blue-600 p-4 sm:p-6 shadow-md"
        >
          <div className="rounded-2xl border-2 border-amber-400 p-6 sm:p-10 text-center space-y-6 relative overflow-hidden">
            {/* Brand Header */}
            <div className="flex flex-col items-center gap-2">
              <img
                src={APP_IMAGES.logo}
                alt="Logotipo oficial de Aprendo Kids"
                referrerPolicy="no-referrer"
                className="h-24 sm:h-28 w-auto object-contain mix-blend-multiply"
              />
              <p className="text-xs font-bold tracking-widest uppercase text-amber-700 mt-1">
                Diploma de Reconocimiento
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 text-balance">
                Maestro de las tablas de multiplicar
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Se otorga con orgullo este reconocimiento oficial a:
              </p>
            </div>

            <div className="py-2">
              <p className="font-display text-4xl sm:text-5xl font-bold text-blue-700">
                {studentDisplay}
              </p>
              <div className="mx-auto mt-3 h-0.5 w-64 bg-amber-300" />
            </div>

            <p className="mx-auto max-w-2xl text-sm sm:text-base text-slate-700 leading-relaxed">
              Por haber aprendido, comprendido y dominado las diez tablas de multiplicar del 1 al 10 con entusiasmo, perseverancia y alegría en <strong>Aprendo Kids – La aventura de multiplicar</strong>. ¡Felicitaciones por este gran logro!
            </p>

            {/* Golden Medal & Signatures */}
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 items-center gap-6">
              <div className="space-y-1">
                <p className="font-display text-base font-bold text-slate-900">{formattedDate}</p>
                <div className="mx-auto h-px w-40 bg-slate-300" />
                <p className="text-xs text-slate-500">Fecha de finalización</p>
              </div>

              <div className="flex justify-center">
                <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-amber-300 bg-white shadow-sm flex items-center justify-center">
                  {!medalErr ? (
                    <img
                      src={APP_IMAGES.diplomaMedal}
                      alt="Medalla dorada de reconocimiento Aprendo Kids"
                      referrerPolicy="no-referrer"
                      onError={() => setMedalErr(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Award className="w-14 h-14 text-amber-500" />
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <p className="font-display text-base font-bold text-slate-900">
                  Multi · Aprendo Kids
                </p>
                <div className="mx-auto h-px w-40 bg-slate-300" />
                <p className="text-xs text-slate-500">Sello de reconocimiento</p>
              </div>
            </div>

            {!isUnlocked && (
              <p className="no-print text-xs font-semibold text-amber-700 pt-2">
                Vista previa de muestra · Domina las 10 tablas para convertirlo en tu diploma oficial
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
