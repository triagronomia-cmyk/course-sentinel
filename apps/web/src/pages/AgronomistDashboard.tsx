import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Building2, Settings } from 'lucide-react';
import { apiFetch, type CourseItem, type AppRole } from '../lib/api';

interface Props {
  courses: Array<{ course: CourseItem; role: AppRole }>;
  onEnterCourse: (courseId: string) => void;
}

export const AgronomistDashboard: React.FC<Props> = ({ courses, onEnterCourse }) => {
  return (
    <div className="flex flex-col md:flex-row gap-6 items-start">
      <aside className="w-full md:w-60 bg-white/95 dark:bg-[#111827]/95 border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm shrink-0 overflow-hidden">
        <div className="p-5 border-b border-slate-200/80 dark:border-white/10 flex flex-col items-center text-center">
          <img src="/logo-completo.png" alt="Triagronomia" className="h-20 w-auto object-contain mb-2 dark:brightness-0 dark:invert" />
          <span className="text-sm font-black leading-tight text-[#0A4A2C] dark:text-emerald-400 uppercase tracking-wider">
            PANNELLO DI<br />CONTROLLO
          </span>
          <span className="mt-2 inline-block px-2.5 py-0.5 text-[10px] font-black tracking-widest uppercase rounded-full bg-[#0A4A2C] text-[#D4AF37]">CourseSentinel</span>
        </div>

        <nav className="p-2.5 flex md:block gap-1.5 overflow-x-auto md:space-y-1">
          <button
            type="button"
            className="w-full text-left whitespace-nowrap flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors bg-[#0A4A2C] text-white font-semibold shadow-xs"
          >
            <Building2 className="w-4 h-4" /> Panoramica Campi
          </button>
        </nav>
      </aside>

      <div className="flex-1 min-w-0 space-y-6 w-full">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-extrabold tracking-tight">Panoramica Campi</h1>
          <p className="text-xs opacity-70">Seleziona un campo per aprire la Control Room o configurarne le aree.</p>
        </div>

        {courses.length === 0 ? (
          <div className="card-editorial p-10 text-center text-sm opacity-70">
            Nessun campo assegnato.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {courses.map(({ course }) => {
              const mods = (course.billingNotes || 'OPERATIONS,IRRIGATION_WEATHER,FINANCIAL_CONTROL').split(',');
              return (
                <div key={course.id} className="card-editorial p-5 border-l-4 border-l-[#0A4A2C] space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-display text-lg font-extrabold">{course.name}</h3>
                      <p className="text-xs opacity-70">{course.slug} · {course.country || 'Italia'}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {mods.filter(Boolean).map((m) => (
                      <span key={m} className="px-2 py-1 rounded-lg text-[11px] font-bold border bg-[#0A4A2C] text-white border-[#0A4A2C]">
                        {m}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200/70 dark:border-white/10 text-xs">
                    <button
                      type="button"
                      onClick={() => onEnterCourse(course.id)}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-white/15 flex items-center gap-1 ml-auto font-bold"
                    >
                      Apri Campo <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
