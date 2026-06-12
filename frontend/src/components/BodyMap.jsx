import { useState } from 'react';
import { useTriageStore } from '../store/triageStore';

/* ── Region definitions with SVG path data ── */
const FRONT_REGIONS = [
  {
    id: 'head',
    label: 'Head',
    icon: 'psychology',
    d: 'M185,30 C185,13 200,2 215,2 C230,2 245,13 245,30 L245,55 C245,72 230,83 215,83 C200,83 185,72 185,55 Z',
  },
  {
    id: 'neck',
    label: 'Neck',
    icon: 'air',
    d: 'M200,83 L230,83 L235,108 L195,108 Z',
  },
  {
    id: 'chest-left',
    label: 'Left Chest',
    icon: 'monitor_heart',
    d: 'M160,108 L215,108 L215,170 L155,170 C152,150 155,130 160,108 Z',
  },
  {
    id: 'chest-right',
    label: 'Right Chest',
    icon: 'monitor_heart',
    d: 'M215,108 L270,108 C275,130 278,150 275,170 L215,170 Z',
  },
  {
    id: 'upper-abdomen',
    label: 'Upper Abdomen',
    icon: 'gastroenterology',
    d: 'M155,170 L275,170 L270,220 L160,220 Z',
  },
  {
    id: 'lower-abdomen',
    label: 'Lower Abdomen',
    icon: 'settings_accessibility',
    d: 'M160,220 L270,220 L265,270 L165,270 Z',
  },
  {
    id: 'left-shoulder',
    label: 'Left Shoulder',
    icon: 'accessibility_new',
    d: 'M120,108 L160,108 C155,130 152,150 150,160 L115,140 Z',
  },
  {
    id: 'right-shoulder',
    label: 'Right Shoulder',
    icon: 'accessibility_new',
    d: 'M270,108 L310,108 L315,140 L280,160 C278,150 275,130 270,108 Z',
  },
  {
    id: 'left-arm',
    label: 'Left Arm',
    icon: 'pan_tool',
    d: 'M115,140 L150,160 L140,250 L130,320 L105,320 L100,250 Z',
  },
  {
    id: 'right-arm',
    label: 'Right Arm',
    icon: 'pan_tool',
    d: 'M280,160 L315,140 L330,250 L325,320 L300,320 L290,250 Z',
  },
  {
    id: 'left-hip',
    label: 'Left Hip',
    icon: 'directions_walk',
    d: 'M165,270 L215,270 L215,300 L160,300 Z',
  },
  {
    id: 'right-hip',
    label: 'Right Hip',
    icon: 'directions_walk',
    d: 'M215,270 L265,270 L270,300 L215,300 Z',
  },
  {
    id: 'left-leg',
    label: 'Left Leg',
    icon: 'sprint',
    d: 'M160,300 L215,300 L210,420 L200,480 L180,480 L165,420 Z',
  },
  {
    id: 'right-leg',
    label: 'Right Leg',
    icon: 'sprint',
    d: 'M215,300 L270,300 L265,420 L250,480 L230,480 L220,420 Z',
  },
];

const BACK_REGIONS = [
  {
    id: 'head-back',
    label: 'Head (Back)',
    icon: 'psychology',
    d: 'M185,30 C185,13 200,2 215,2 C230,2 245,13 245,30 L245,55 C245,72 230,83 215,83 C200,83 185,72 185,55 Z',
  },
  {
    id: 'neck-back',
    label: 'Neck (Back)',
    icon: 'air',
    d: 'M200,83 L230,83 L235,108 L195,108 Z',
  },
  {
    id: 'upper-back',
    label: 'Upper Back',
    icon: 'airline_seat_flat',
    d: 'M155,108 L275,108 C278,150 278,155 275,170 L155,170 C152,155 152,150 155,108 Z',
  },
  {
    id: 'lower-back',
    label: 'Lower Back',
    icon: 'airline_seat_recline_normal',
    d: 'M155,170 L275,170 L270,240 L160,240 Z',
  },
  {
    id: 'left-shoulder-back',
    label: 'Left Shoulder',
    icon: 'accessibility_new',
    d: 'M120,108 L155,108 C152,130 150,145 148,160 L115,140 Z',
  },
  {
    id: 'right-shoulder-back',
    label: 'Right Shoulder',
    icon: 'accessibility_new',
    d: 'M275,108 L310,108 L315,140 L282,160 C280,145 278,130 275,108 Z',
  },
  {
    id: 'left-arm-back',
    label: 'Left Arm',
    icon: 'pan_tool',
    d: 'M115,140 L148,160 L140,250 L130,320 L105,320 L100,250 Z',
  },
  {
    id: 'right-arm-back',
    label: 'Right Arm',
    icon: 'pan_tool',
    d: 'M282,160 L315,140 L330,250 L325,320 L300,320 L290,250 Z',
  },
  {
    id: 'buttocks',
    label: 'Hip / Buttocks',
    icon: 'event_seat',
    d: 'M160,240 L270,240 L270,300 L160,300 Z',
  },
  {
    id: 'left-leg-back',
    label: 'Left Leg',
    icon: 'sprint',
    d: 'M160,300 L215,300 L210,420 L200,480 L180,480 L165,420 Z',
  },
  {
    id: 'right-leg-back',
    label: 'Right Leg',
    icon: 'sprint',
    d: 'M215,300 L270,300 L265,420 L250,480 L230,480 L220,420 Z',
  },
];

export default function BodyMap() {
  const [view, setView] = useState('front');
  const selectedRegions = useTriageStore((s) => s.answers.bodyRegions);
  const toggleRegion = useTriageStore((s) => s.toggleBodyRegion);

  const regions = view === 'front' ? FRONT_REGIONS : BACK_REGIONS;

  return (
    <div className="page-enter">
      {/* View Toggle */}
      <div className="flex justify-center mb-6">
        <div className="bg-surface-container-high p-1 rounded-full flex items-center gap-1">
          <button
            onClick={() => setView('front')}
            className={`px-6 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
              view === 'front'
                ? 'bg-surface-container-lowest text-primary shadow-sm'
                : 'text-on-surface-variant hover:bg-surface-container-highest'
            }`}
          >
            Front
          </button>
          <button
            onClick={() => setView('back')}
            className={`px-6 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
              view === 'back'
                ? 'bg-surface-container-lowest text-primary shadow-sm'
                : 'text-on-surface-variant hover:bg-surface-container-highest'
            }`}
          >
            Back
          </button>
        </div>
      </div>

      {/* SVG Body Map */}
      <div className="relative w-full bg-surface-container-low rounded-[2.5rem] overflow-hidden"
           style={{ aspectRatio: '3/5' }}>
        {/* Decorative grid */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: 'radial-gradient(var(--color-primary) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <svg
          viewBox="0 0 430 500"
          className="w-full h-full relative z-10"
          style={{ touchAction: 'manipulation' }}
        >
          {/* Outline silhouette for context */}
          <ellipse
            cx="215" cy="42" rx="32" ry="42"
            fill="none"
            stroke="var(--color-outline-variant)"
            strokeWidth="1.5"
            opacity="0.3"
          />
          <path
            d="M195,83 L195,108 L120,108 L100,250 L105,320 L130,320 L140,250 L155,170 L155,108 L195,108"
            fill="none"
            stroke="var(--color-outline-variant)"
            strokeWidth="1"
            opacity="0.15"
          />
          <path
            d="M235,83 L235,108 L310,108 L330,250 L325,320 L300,320 L290,250 L275,170 L275,108 L235,108"
            fill="none"
            stroke="var(--color-outline-variant)"
            strokeWidth="1"
            opacity="0.15"
          />
          <path
            d="M155,108 L275,108 L275,270 L270,300 L270,420 L250,480 L230,480 L220,420 L215,300 L210,420 L200,480 L180,480 L165,420 L160,300 L160,270 L155,108"
            fill="none"
            stroke="var(--color-outline-variant)"
            strokeWidth="1"
            opacity="0.15"
          />

          {/* Interactive regions */}
          {regions.map((region) => {
            const isSelected = selectedRegions.includes(region.id);
            return (
              <g key={region.id} onClick={() => toggleRegion(region.id)} style={{ cursor: 'pointer' }}>
                {/* Hit area path */}
                <path
                  d={region.d}
                  fill={isSelected ? 'rgba(0, 77, 117, 0.18)' : 'rgba(0, 77, 117, 0.03)'}
                  stroke={isSelected ? 'var(--color-primary)' : 'rgba(0, 77, 117, 0.15)'}
                  strokeWidth={isSelected ? '2.5' : '1.5'}
                  rx="8"
                  className="transition-all duration-200"
                  style={{ filter: isSelected ? 'drop-shadow(0 0 6px rgba(0, 77, 117, 0.25))' : 'none' }}
                />

                {/* Pulse ring when selected */}
                {isSelected && (
                  <path
                    d={region.d}
                    fill="none"
                    stroke="var(--color-primary)"
                    strokeWidth="1"
                    opacity="0.4"
                    className="pulse-ring"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Title overlay */}
        <div className="absolute top-4 left-5 z-20">
          <span className="text-[10px] uppercase font-bold tracking-widest text-on-surface-variant bg-surface-container-lowest/80 px-2 py-1 rounded-md">
            {view === 'front' ? 'Anterior View' : 'Posterior View'}
          </span>
        </div>
      </div>

      {/* Selected regions list */}
      {selectedRegions.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {selectedRegions.map((id) => {
            const region = [...FRONT_REGIONS, ...BACK_REGIONS].find((r) => r.id === id);
            return (
              <button
                key={id}
                onClick={() => toggleRegion(id)}
                className="inline-flex items-center gap-1.5 bg-primary text-on-primary px-3 py-1.5 rounded-full text-xs font-semibold active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                  {region?.icon || 'location_on'}
                </span>
                {region?.label || id}
                <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>
                  close
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
