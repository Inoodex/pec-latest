"use client";
import { useState } from "react";
import CareerModal from "@/components/careerModal";
import AgentForm from "@/components/agentForm";

const Career = () => {
    const [open, setOpen] = useState(false);
    const [agentOpen, setAgentOpen] = useState(false);

    return (
        <div className="relative flex min-h-[calc(100vh-176px)] items-center overflow-hidden bg-[#f7f9fc] px-4 py-10 pt-28 text-center lg:min-h-[620px] lg:py-14">
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-[url('/images/blog-background.png')] bg-cover bg-center"
            />
            <div className="absolute inset-0 bg-white/20" />
            <div className="absolute left-[-180px] top-[-140px] h-[420px] w-[420px] rounded-full border border-brand-primary/[0.08]" />
            <div className="absolute bottom-[-220px] right-[-150px] h-[520px] w-[520px] rounded-full border border-brand-primary/[0.06]" />

            <div className="relative mx-auto w-full max-w-5xl px-2">
                <div className="mx-auto mb-7 max-w-2xl">
                    <p className="mx-auto mb-4 w-fit rounded-full border border-brand-primary/10 bg-white/90 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-primary shadow-sm">
                        Career & Partnership
                    </p>
                    <h1 className="text-3xl font-bold text-slate-900 md:text-4xl">
                        Build Your Future With PECEDU
                    </h1>
                    <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600 md:text-base">
                        Explore professional opportunities or grow together as a trusted education partner.
                    </p>
                </div>

                <div className="mx-auto grid max-w-4xl grid-cols-1 items-stretch gap-5 md:grid-cols-2">
                    <div className="flex min-h-[220px] flex-col rounded-xl border border-white/80 bg-white/95 px-6 py-7 shadow-[0_24px_55px_-32px_rgba(15,23,42,0.42)] backdrop-blur-sm md:px-7 lg:min-h-[230px]">
                        <h2 className="mb-3 text-2xl text-slate-900 font-bold">
                            Become an Agent
                        </h2>
                        <p className="mx-auto mb-5 max-w-md text-sm leading-6 text-slate-700">
                            Partner with us to grow your business — get
                            exclusive access to leads, marketing support, and
                            partner benefits. Join our network of trusted
                            education consultants.
                        </p>
                        <div className="mt-auto flex justify-center">
                            <button
                                onClick={() => setAgentOpen(true)}
                                className="rounded-md bg-brand-primary px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-16px_rgba(15,23,42,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-accent"
                            >
                                Explore Opportunities
                            </button>
                        </div>
                    </div>

                    <div className="flex min-h-[220px] flex-col rounded-xl border border-white/80 bg-white/95 px-6 py-7 shadow-[0_24px_55px_-32px_rgba(15,23,42,0.42)] backdrop-blur-sm md:px-7 lg:min-h-[230px]">
                        <h2 className="mb-3 text-2xl font-bold text-slate-900">
                            Career Opportunity
                        </h2>
                        <p className="mx-auto mb-5 max-w-md text-sm leading-6 text-slate-700">
                            {`We're`} hiring passionate people — check current
                            openings and apply to join our team. We value
                            ambition, professionalism, and a drive to help
                            students succeed.
                        </p>
                        <div className="mt-auto flex justify-center">
                            <button
                                onClick={() => setOpen(true)}
                                className="rounded-md bg-brand-primary px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-16px_rgba(15,23,42,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-accent"
                            >
                                View Openings
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <CareerModal open={open} onClose={() => setOpen(false)} />

            {agentOpen && (
                <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                        onClick={() => setAgentOpen(false)}
                    />
                    <div className="relative w-full max-w-3xl mx-auto">
                        <div className="rounded-xl shadow-lg max-h-[90vh] overflow-y-auto scroll-none bg-white">
                            <button
                                onClick={() => setAgentOpen(false)}
                                className="absolute h-9 w-9 text-gray-700 flex items-center justify-center top-4 right-4 z-50 bg-white rounded-full p-2"
                            >
                                ✕
                            </button>
                            <div className="pt-6">
                                <AgentForm />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Career;
