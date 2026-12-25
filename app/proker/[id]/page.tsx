import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, CircleCheck, CircleDot, CircleDashed } from "lucide-react";
import { getProgram, formatDate, programStatusNames } from "@/lib/data";

export default async function ProgramPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const program = await getProgram(id);
  if (!program) notFound();
  const department = Array.isArray(program.departments) ? program.departments[0]?.name : (program.departments as { name?: string } | null)?.name;
  const icons = { todo: CircleDashed, in_progress: CircleDot, done: CircleCheck };
  return <article className="program-public"><Link className="back-link" href="/#agenda"><ArrowLeft size={14} /> Kembali ke program kerja</Link><div className="section-kicker">{department || "BEM FTIK"} · PROGRAM KERJA</div><h1>{program.name}</h1><p className="article-lead">{program.description || "Informasi program kerja BEM FTIK."}</p><div className="public-program-meta"><span><CalendarDays size={15} /> {formatDate(program.starts_at)}{program.ends_at ? ` – ${formatDate(program.ends_at)}` : ""}</span><span>{program.progress}% progres · {programStatusNames[program.status] ?? program.status}</span></div><div className="progress-track"><span style={{ width: `${program.progress}%` }} /></div><h2>Perkembangan tugas</h2><div className="public-task-list">{program.program_tasks.length ? program.program_tasks.map((task: { id: string; title: string; due_at: string | null; status: string }) => { const Icon = icons[task.status as keyof typeof icons] ?? CircleDashed; return <div key={task.id}><Icon size={17} /><span><b>{task.title}</b><small>{task.due_at ? `Tenggat ${formatDate(task.due_at)}` : "Pembaruan progres program"}</small></span></div>; }) : <p>Rincian tugas belum dipublikasikan.</p>}</div></article>;
}
