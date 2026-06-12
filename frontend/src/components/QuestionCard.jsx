export default function QuestionCard({ icon, title, description, isSelected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-5 rounded-2xl flex items-center gap-4 transition-all duration-200 group active:scale-[0.98] ${
        isSelected
          ? 'bg-primary text-on-primary shadow-lg shadow-primary/20'
          : 'bg-surface-container-lowest hover:bg-surface-container-low'
      }`}
    >
      <div
        className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
          isSelected
            ? 'bg-white/20 text-white'
            : 'bg-secondary-container text-on-secondary-container'
        }`}
      >
        <span className="material-symbols-outlined text-3xl">{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <h3
          className={`title-md mb-0.5 ${
            isSelected ? 'text-white' : 'text-on-surface'
          }`}
        >
          {title}
        </h3>
        <p
          className={`body-sm ${
            isSelected ? 'text-white/80' : 'text-on-surface-variant'
          }`}
        >
          {description}
        </p>
      </div>
      <span
        className={`material-symbols-outlined transition-colors shrink-0 ${
          isSelected
            ? 'text-white'
            : 'text-outline-variant group-hover:text-primary'
        }`}
        style={
          isSelected
            ? { fontVariationSettings: "'FILL' 1" }
            : undefined
        }
      >
        {isSelected ? 'check_circle' : 'chevron_right'}
      </span>
    </button>
  );
}
