import { ArrowUpRight, BellRing, Users } from 'lucide-react'

const BARS = [38, 55, 42, 68, 52, 80, 64]

const css = `
@keyframes cf-in{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}
@keyframes cf-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes cf-drift{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(14px,-10px) scale(1.1)}}
@keyframes cf-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes cf-rise{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes cf-ring{from{stroke-dashoffset:100}to{stroke-dashoffset:26}}
@keyframes cf-pulse{0%,100%{opacity:.35;transform:scale(1)}50%{opacity:.9;transform:scale(2.2)}}
@keyframes cf-twinkle{0%,100%{opacity:.15}50%{opacity:.9}}
.cf-card{animation:cf-in .7s ease-out both,cf-float 7s ease-in-out infinite;animation-delay:var(--d,0s),calc(var(--d,0s) + .7s)}
.cf-orb{animation:cf-drift 11s ease-in-out infinite;animation-delay:var(--d,0s)}
.cf-line{stroke-dasharray:1;animation:cf-draw 1.6s .5s ease-out both}
.cf-bar{transform-origin:bottom;animation:cf-rise .8s ease-out both;animation-delay:var(--d,0s)}
.cf-ringp{stroke-dasharray:100;animation:cf-ring 1.6s .6s ease-out both}
.cf-pulse{transform-box:fill-box;transform-origin:center;animation:cf-pulse 2.4s ease-in-out infinite}
.cf-twinkle{animation:cf-twinkle 3.2s ease-in-out infinite;animation-delay:var(--d,0s)}
@media (prefers-reduced-motion:reduce){.cf-card,.cf-orb,.cf-line,.cf-bar,.cf-ringp,.cf-pulse,.cf-twinkle{animation:none!important}.cf-line,.cf-ringp{stroke-dashoffset:0}.cf-ringp{stroke-dashoffset:26}}
`

const glass = 'border border-white/25 bg-white/[0.12] backdrop-blur-xl shadow-[0_20px_50px_-12px_rgba(30,10,90,0.55)]'

/** Decorative hero art. Place inside a `relative overflow-hidden` hero. Shapes only, no real data. */
export function HeroVisual() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] overflow-hidden lg:block">
      <style>{css}</style>

      {/* dot grid + light streak */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,.4) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
          maskImage: 'radial-gradient(ellipse at 60% 50%, #000 0%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 60% 50%, #000 0%, transparent 70%)',
        }}
      />
      <div className="absolute -top-24 left-1/3 h-[150%] w-24 rotate-[18deg] bg-gradient-to-b from-white/15 to-transparent blur-2xl" />

      {/* glowing orbs */}
      <div className="cf-orb absolute -right-10 -top-12 size-56 rounded-full bg-fuchsia-400/45 blur-3xl" />
      <div className="cf-orb absolute bottom-[-40px] left-8 size-48 rounded-full bg-sky-300/40 blur-3xl" style={{ '--d': '-4s' } as React.CSSProperties} />
      <div className="cf-orb absolute right-1/3 top-1/3 size-32 rounded-full bg-indigo-200/30 blur-2xl" style={{ '--d': '-7s' } as React.CSSProperties} />

      {/* sparkles */}
      {[['12%', '18%', '0s'], ['78%', '12%', '1s'], ['90%', '60%', '2s'], ['30%', '86%', '1.5s'], ['58%', '8%', '.5s']].map(([l, t, d]) => (
        <span key={l + t} className="cf-twinkle absolute size-1 rounded-full bg-white" style={{ left: l, top: t, '--d': d } as React.CSSProperties} />
      ))}

      {/* card stack */}
      <div className="absolute right-6 top-1/2 h-[300px] w-[440px] -translate-y-1/2 origin-right lg:scale-[0.8] xl:scale-100">
        {/* back card for depth */}
        <div className="cf-card absolute left-8 top-6" style={{ '--d': '.1s' } as React.CSSProperties}>
          <div className="h-44 w-72 -rotate-6 rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-sm" />
        </div>

        {/* main chart card */}
        <div className={`cf-card absolute left-14 top-12 w-[300px] rounded-2xl p-4 ${glass}`} style={{ '--d': '.25s' } as React.CSSProperties}>
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-white/20"><Users className="size-4 text-white" /></span>
            <div className="space-y-1.5">
              <div className="h-2 w-24 rounded-full bg-white/70" />
              <div className="h-1.5 w-14 rounded-full bg-white/30" />
            </div>
            <span className="ml-auto flex h-5 w-12 items-center justify-center rounded-full border border-emerald-200/40 bg-emerald-300/25">
              <ArrowUpRight className="size-3 text-emerald-100" />
            </span>
          </div>

          <div className="relative mt-4 h-[104px]">
            <div className="absolute inset-0 flex items-end gap-2">
              {BARS.map((h, i) => (
                <div
                  key={i}
                  className="cf-bar flex-1 rounded-t-md bg-gradient-to-t from-white/5 to-white/30"
                  style={{ height: `${h}%`, '--d': `${0.4 + i * 0.08}s` } as React.CSSProperties}
                />
              ))}
            </div>
            <svg viewBox="0 0 268 104" className="absolute inset-0 size-full overflow-visible">
              <defs>
                <linearGradient id="cf-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity=".35" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="cf-stroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#c7d2fe" />
                  <stop offset="1" stopColor="#fff" />
                </linearGradient>
              </defs>
              <path d="M0 84 C28 80 40 58 70 62 S118 78 144 48 S198 36 222 24 S250 12 262 8 L262 104 L0 104 Z" fill="url(#cf-area)" />
              <path className="cf-line" pathLength={1} d="M0 84 C28 80 40 58 70 62 S118 78 144 48 S198 36 222 24 S250 12 262 8" fill="none" stroke="url(#cf-stroke)" strokeWidth="2.5" strokeLinecap="round" />
              <circle className="cf-pulse" cx="262" cy="8" r="4" fill="#fff" />
              <circle cx="262" cy="8" r="3.5" fill="#fff" />
            </svg>
          </div>
        </div>

        {/* progress ring card */}
        <div className={`cf-card absolute right-0 top-1 flex size-[92px] items-center justify-center rounded-2xl ${glass}`} style={{ '--d': '.5s' } as React.CSSProperties}>
          <svg viewBox="0 0 72 72" className="size-[68px] -rotate-90">
            <defs>
              <linearGradient id="cf-ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff" />
                <stop offset="1" stopColor="#7dd3fc" />
              </linearGradient>
            </defs>
            <circle cx="36" cy="36" r="28" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="7" />
            <circle className="cf-ringp" pathLength={100} cx="36" cy="36" r="28" fill="none" stroke="url(#cf-ring)" strokeWidth="7" strokeLinecap="round" />
          </svg>
          <span className="absolute flex size-8 items-center justify-center rounded-full bg-white/20"><span className="size-2.5 rounded-full bg-white" /></span>
        </div>

        {/* customers card */}
        <div className={`cf-card absolute bottom-3 left-0 w-44 rounded-xl p-3 ${glass}`} style={{ '--d': '.7s' } as React.CSSProperties}>
          <div className="flex items-center">
            <span className="size-7 rounded-full bg-gradient-to-br from-pink-300 to-rose-400 ring-2 ring-white/50" />
            <span className="-ml-2 size-7 rounded-full bg-gradient-to-br from-amber-200 to-orange-400 ring-2 ring-white/50" />
            <span className="-ml-2 size-7 rounded-full bg-gradient-to-br from-sky-300 to-indigo-400 ring-2 ring-white/50" />
            <span className="-ml-2 flex size-7 items-center justify-center rounded-full bg-white/25 text-[11px] font-semibold text-white ring-2 ring-white/40">+</span>
          </div>
          <div className="mt-2.5 space-y-1.5">
            <div className="h-1.5 w-28 rounded-full bg-white/50" />
            <div className="h-1.5 w-16 rounded-full bg-white/25" />
          </div>
        </div>

        {/* reminder chip */}
        <div className={`cf-card absolute bottom-10 right-3 flex items-center gap-2.5 rounded-full py-2 pl-2 pr-4 ${glass}`} style={{ '--d': '.9s' } as React.CSSProperties}>
          <span className="relative flex size-7 items-center justify-center rounded-full bg-white/25">
            <BellRing className="size-3.5 text-white" />
            <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-amber-300 ring-2 ring-white/40" />
          </span>
          <div className="space-y-1.5">
            <div className="h-1.5 w-16 rounded-full bg-white/60" />
            <div className="h-1.5 w-10 rounded-full bg-white/25" />
          </div>
        </div>
      </div>
    </div>
  )
}
