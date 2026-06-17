import type { Route } from "./+types/home";
import Navbar from "~/components/Navbar";
import ResumeCard from "~/components/ResumeCard";
import { ResumeSkeleton } from "~/components/Skeleton";
import {usePuterStore} from "~/lib/puter";
import {Link, useNavigate} from "react-router";
import {useEffect} from "react";
import { useResumes } from "~/hooks/useResumes";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Resumind | AI Resume Analyzer" },
    { name: "description", content: "Smart, AI-powered ATS feedback for your dream job! Instantly get actionable tips and score your resume." },
    { property: "og:title", content: "Resumind | AI Resume Analyzer" },
    { property: "og:description", content: "Get instant AI-powered ATS feedback and line-by-line resume reviews." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: "Resumind | AI Resume Analyzer" },
  ];
}

export default function Home() {
  const { auth, isLoading } = usePuterStore();
  const navigate = useNavigate();
  const { resumes, loading: loadingResumes, deleteResume } = useResumes();

  useEffect(() => {
    if(!isLoading && !auth.isAuthenticated) navigate('/auth?next=/', { replace: true });
  }, [isLoading, auth.isAuthenticated, navigate])

  const avgScore = resumes.length > 0
    ? Math.round(resumes.reduce((acc, r) => acc + (r.feedback?.ATS?.score || r.feedback?.overallScore || 0), 0) / resumes.length)
    : 0;

  return <main className="bg-[url('/images/bg-main.svg')] bg-cover min-h-screen">
    <Navbar />

    <section className="main-section">
      <div className="page-heading py-16 animate-in fade-in duration-700">
        <h1>Track Your Applications & Resume Ratings</h1>
        {!loadingResumes && resumes?.length === 0 ? (
            <h2 className="text-gray-500">Welcome to your dashboard. Get started by uploading a document.</h2>
        ): (
          <h2>Review your submissions and check AI-powered feedback.</h2>
        )}
      </div>

      <div className="w-full max-w-6xl mx-auto py-12 px-6 grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in duration-1000 delay-300">
        <div className="flex flex-col items-center text-center p-8 bg-white/50 backdrop-blur-sm rounded-3xl border border-gray-100 shadow-sm hover:bg-white transition-colors duration-300">
            <div className="text-5xl mb-4">🤖</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">AI-Powered Analysis</h3>
            <p className="text-gray-500 text-lg">Get instant, comprehensive ATS scoring directly from our advanced AI model.</p>
        </div>
        <div className="flex flex-col items-center text-center p-8 bg-white/50 backdrop-blur-sm rounded-3xl border border-gray-100 shadow-sm hover:bg-white transition-colors duration-300">
            <div className="text-5xl mb-4">📝</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Actionable Feedback</h3>
            <p className="text-gray-500 text-lg">Receive granular, line-by-line tips on how to improve your tone, structure, and skills.</p>
        </div>
        <div className="flex flex-col items-center text-center p-8 bg-white/50 backdrop-blur-sm rounded-3xl border border-gray-100 shadow-sm hover:bg-white transition-colors duration-300">
            <div className="text-5xl mb-4">📥</div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Export to PDF</h3>
            <p className="text-gray-500 text-lg">Download beautifully formatted, professional reports of your resume feedback to share.</p>
        </div>
      </div>

      {!loadingResumes && resumes.length > 0 && (
        <div className="flex flex-row justify-center gap-8 w-full max-w-4xl mx-auto mb-12 animate-in slide-in-from-bottom-8 duration-700">
            <div className="flex flex-col items-center bg-white rounded-3xl p-8 shadow-sm border border-gray-100 w-1/3 hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                <span className="text-5xl font-bold text-gradient">{resumes.length}</span>
                <span className="text-gray-500 font-medium mt-3 text-lg">Total Analyzed</span>
            </div>
            <div className="flex flex-col items-center bg-white rounded-3xl p-8 shadow-sm border border-gray-100 w-1/3 hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                <span className="text-5xl font-bold text-gradient">{avgScore}<span className="text-2xl text-gray-400">/100</span></span>
                <span className="text-gray-500 font-medium mt-3 text-lg">Average Score</span>
            </div>
        </div>
      )}

      {loadingResumes && (
          <div className="resumes-section">
              <ResumeSkeleton />
              <ResumeSkeleton />
              <ResumeSkeleton />
          </div>
      )}

      {!loadingResumes && resumes.length > 0 && (
        <div className="resumes-section">
          {resumes.map((resume) => (
              <ResumeCard key={resume.id} resume={resume} onDelete={deleteResume} />
          ))}
        </div>
      )}

      {!loadingResumes && resumes?.length === 0 && (
          <div className="flex flex-col items-center justify-center mt-12 mb-20 p-12 bg-white rounded-3xl border border-gray-100 shadow-sm max-w-2xl mx-auto text-center animate-in zoom-in-95 duration-500">
            <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
                <svg className="w-12 h-12 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No Resumes Analyzed Yet</h3>
            <p className="text-gray-500 text-lg mb-8 max-w-md">Upload your first resume to instantly receive an AI-powered ATS score, structural review, and actionable feedback.</p>
            <Link to="/upload" className="primary-button text-lg font-semibold px-8 py-4 shadow-lg shadow-indigo-500/30 hover:scale-105 transition-transform duration-300">
              Upload Your First Resume
            </Link>
          </div>
      )}
    </section>
  </main>
}
