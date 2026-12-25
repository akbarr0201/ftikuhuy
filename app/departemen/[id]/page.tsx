import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getDepartment } from "@/lib/data";

export default async function DepartmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const department = await getDepartment(id);
  if (!department) notFound();
  return <article className="department-page"><Link className="back-link" href="/#departemen"><ArrowLeft size={14} /> Kembali ke struktur</Link><div className="section-kicker">BEM FAKULTAS · DEPARTEMEN</div><h1>{department.name}</h1><p className="article-lead">{department.description}</p><div className="department-cta"><p>Ingin mengetahui program kerja atau berkolaborasi dengan departemen ini?</p><Link className="button button-dark" href="/aspirasi">Hubungi BEM FTIK <ArrowUpRight size={14} /></Link></div></article>;
}
