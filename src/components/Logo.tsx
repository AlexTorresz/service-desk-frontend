interface LogoProps {
  lightText?: boolean;
}

export function Logo({ lightText = false }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width="36"
        height="36"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="10" fill="#1E293B" />
        <path
          d="M20 7L30 11.5V19.5C30 25.8 25.7 31.4 20 33C14.3 31.4 10 25.8 10 19.5V11.5L20 7Z"
          stroke="#3B82F6"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M14.5 20.5H17.5L19.5 16L21.5 24L23.5 20.5H26"
          stroke="#10B981"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`text-lg font-bold tracking-tight ${
            lightText ? 'text-white' : 'text-slate-900'
          }`}
        >
          Service<span className="text-blue-500">Desk</span>
        </span>
        <span
          className={`text-[10px] font-medium uppercase tracking-widest mt-0.5 ${
            lightText ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          AI Triage
        </span>
      </div>
    </div>
  );
}
