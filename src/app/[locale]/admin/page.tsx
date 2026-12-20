'use client';

import React, { useEffect, useState } from 'react';
import {
  FolderKanban,
  MessageSquare,
  Award,
  Code2,
  FileText,
  Briefcase,
  MessageCircle,
  ArrowRight,
  UserCircle,
  Database,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface DashboardCounts {
  projects: number;
  publishedProjects: number;
  messages: number;
  unreadMessages: number;
  certificates: number;
  skills: number;
  blogPosts: number;
  experience: number;
  activeChats: number;
}

const INITIAL_COUNTS: DashboardCounts = {
  projects: 0,
  publishedProjects: 0,
  messages: 0,
  unreadMessages: 0,
  certificates: 0,
  skills: 0,
  blogPosts: 0,
  experience: 0,
  activeChats: 0,
};

export default function AdminDashboard() {
  const pathname = usePathname();
  const locale = pathname.split('/')[1] || 'es';
  const [counts, setCounts] = useState<DashboardCounts>(INITIAL_COUNTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadSummary = async () => {
      try {
        const [
          projectsRes,
          publishedProjectsRes,
          messagesRes,
          unreadMessagesRes,
          certificatesRes,
          skillsRes,
          blogRes,
          experienceRes,
          chatsRes,
        ] = await Promise.all([
          supabase.from('projects').select('*', { count: 'exact', head: true }),
          supabase.from('projects').select('*', { count: 'exact', head: true }).eq('status', 'published'),
          supabase.from('contact_messages').select('*', { count: 'exact', head: true }),
          supabase.from('contact_messages').select('*', { count: 'exact', head: true }).eq('status', 'unread'),
          supabase.from('certificates').select('*', { count: 'exact', head: true }),
          supabase.from('skills').select('*', { count: 'exact', head: true }),
          supabase.from('blog_posts').select('*', { count: 'exact', head: true }),
          supabase.from('experience').select('*', { count: 'exact', head: true }),
          supabase.from('live_chats').select('*', { count: 'exact', head: true }).eq('status', 'active'),
        ]);

        if (!active) return;

        setCounts({
          projects: projectsRes.count ?? 0,
          publishedProjects: publishedProjectsRes.count ?? 0,
          messages: messagesRes.count ?? 0,
          unreadMessages: unreadMessagesRes.count ?? 0,
          certificates: certificatesRes.count ?? 0,
          skills: skillsRes.count ?? 0,
          blogPosts: blogRes.count ?? 0,
          experience: experienceRes.count ?? 0,
          activeChats: chatsRes.count ?? 0,
        });
      } catch (err) {
        console.error('Error loading dashboard counts:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSummary();
    return () => {
      active = false;
    };
  }, []);

  const stats = [
    {
      label: 'Proyectos Publicados',
      value: counts.publishedProjects,
      sublabel: `${counts.projects} en total`,
      icon: FolderKanban,
      color: 'text-blue-400',
      bg: 'bg-blue-400/10',
    },
    {
      label: 'Mensajes Recibidos',
      value: counts.messages,
      sublabel: counts.unreadMessages > 0 ? `${counts.unreadMessages} sin leer` : 'Todos leídos',
      icon: MessageSquare,
      color: 'text-emerald-400',
      bg: 'bg-emerald-400/10',
    },
    {
      label: 'Certificados',
      value: counts.certificates,
      sublabel: `${counts.skills} habilidades registradas`,
      icon: Award,
      color: 'text-amber-400',
      bg: 'bg-amber-400/10',
    },
  ];

  const breakdown = [
    { label: 'Habilidades Técnicas', value: counts.skills, href: `/${locale}/admin/skills`, icon: Code2 },
    { label: 'Experiencia Laboral', value: counts.experience, href: `/${locale}/admin/experience`, icon: Briefcase },
    { label: 'Artículos de Blog', value: counts.blogPosts, href: `/${locale}/admin/blog`, icon: FileText },
    { label: 'Chats Activos', value: counts.activeChats, href: `/${locale}/admin/chat`, icon: MessageCircle },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-wider text-black dark:text-white">Bienvenido, AKASHI</h1>
          <p className="text-black/60 dark:text-white/60 mt-2 tracking-wide">
            Resumen en tiempo real de tu portafolio conectado a Supabase.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 self-start sm:self-auto">
          <Database size={14} />
          <span>Supabase conectado</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="p-6 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 flex items-center justify-between hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          >
            <div>
              <p className="text-black/60 dark:text-white/60 text-sm font-medium mb-1 tracking-wide">{stat.label}</p>
              <p className="text-4xl font-bold tabular-nums text-black dark:text-white">
                {loading ? '—' : stat.value}
              </p>
              <p className="text-xs text-black/50 dark:text-white/45 mt-1.5 tabular-nums">
                {loading ? 'Consultando...' : stat.sublabel}
              </p>
            </div>
            <div className={`p-4 rounded-xl ${stat.bg}`}>
              <stat.icon size={28} className={stat.color} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10">
          <h3 className="text-lg font-semibold mb-4 border-b border-black/10 dark:border-white/10 pb-4 tracking-wide text-black/80 dark:text-white/80">
            Acciones Rápidas
          </h3>
          <div className="space-y-3">
            <Link
              href={`/${locale}/admin/projects`}
              className="flex items-center justify-between p-4 rounded-xl bg-white/50 dark:bg-black/40 hover:bg-black/5 dark:hover:bg-white/10 border border-black/5 dark:border-white/5 hover:border-black/10 dark:hover:border-white/10 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <FolderKanban size={20} />
                </div>
                <div>
                  <p className="font-medium text-black dark:text-white">Gestionar Proyectos</p>
                  <p className="text-xs text-black/50 dark:text-white/45">Añade, edita o elimina proyectos</p>
                </div>
              </div>
              <ArrowRight size={18} className="text-black/30 dark:text-white/30 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
            </Link>

            <Link
              href={`/${locale}/admin/about`}
              className="flex items-center justify-between p-4 rounded-xl bg-white/50 dark:bg-black/40 hover:bg-black/5 dark:hover:bg-white/10 border border-black/5 dark:border-white/5 hover:border-black/10 dark:hover:border-white/10 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-lg bg-blue-500/20 text-blue-400">
                  <UserCircle size={20} />
                </div>
                <div>
                  <p className="font-medium text-black dark:text-white">Actualizar Perfil</p>
                  <p className="text-xs text-black/50 dark:text-white/45">Edita tu bio, avatar y CVs</p>
                </div>
              </div>
              <ArrowRight size={18} className="text-black/30 dark:text-white/30 group-hover:text-blue-500 dark:group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
            </Link>

            <Link
              href={`/${locale}/admin/certificates`}
              className="flex items-center justify-between p-4 rounded-xl bg-white/50 dark:bg-black/40 hover:bg-black/5 dark:hover:bg-white/10 border border-black/5 dark:border-white/5 hover:border-black/10 dark:hover:border-white/10 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-lg bg-yellow-500/20 text-yellow-500">
                  <Award size={20} />
                </div>
                <div>
                  <p className="font-medium text-black dark:text-white">Gestionar Certificados</p>
                  <p className="text-xs text-black/50 dark:text-white/45">Sube y organiza tus certificados</p>
                </div>
              </div>
              <ArrowRight size={18} className="text-black/30 dark:text-white/30 group-hover:text-yellow-500 dark:group-hover:text-yellow-400 group-hover:translate-x-1 transition-all" />
            </Link>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10">
          <h3 className="text-lg font-semibold mb-4 border-b border-black/10 dark:border-white/10 pb-4 tracking-wide text-black/80 dark:text-white/80">
            Estado del Contenido
          </h3>
          <div className="space-y-3">
            {breakdown.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center justify-between p-3.5 rounded-xl bg-white/50 dark:bg-black/40 hover:bg-black/5 dark:hover:bg-white/10 border border-black/5 dark:border-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <item.icon size={18} className="text-black/60 dark:text-white/60" />
                  <span className="text-sm font-medium text-black dark:text-white">{item.label}</span>
                </div>
                <span className="text-sm font-bold tabular-nums px-2.5 py-0.5 rounded-md bg-black/5 dark:bg-white/10 text-black dark:text-white">
                  {loading ? '—' : item.value}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
