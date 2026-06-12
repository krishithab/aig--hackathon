export default function FhirPreview({ payload }) {
  if (!payload) return null;

  const formatJson = (obj, indent = 0) => {
    const pad = '  '.repeat(indent);
    if (Array.isArray(obj)) {
      if (obj.length === 0) return '[]';
      const items = obj.map((item) => formatJson(item, indent + 1));
      return `[\n${items.join(',\n')}\n${pad}]`;
    }
    if (typeof obj === 'object' && obj !== null) {
      const entries = Object.entries(obj);
      if (entries.length === 0) return '{}';
      const lines = entries.map(
        ([key, val]) => `${pad}  "${key}": ${formatJson(val, indent + 1)}`
      );
      return `{\n${lines.join(',\n')}\n${pad}}`;
    }
    if (typeof obj === 'string') return `"${obj}"`;
    return String(obj);
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <h3 className="font-[var(--font-headline)] title-md text-primary">
          FHIR Transmission Preview
        </h3>
        <span className="text-[10px] bg-surface-container-highest text-on-surface-variant px-2 py-1 rounded font-bold uppercase">
          R4 Resource
        </span>
      </div>

      <div className="bg-surface-container-highest/50 border border-outline-variant/15 rounded-2xl p-5 overflow-x-auto no-scrollbar">
        <pre className="font-mono text-[11px] leading-relaxed text-on-surface-variant whitespace-pre">
          {formatJson(payload)}
        </pre>
      </div>

      <p className="text-[11px] text-on-surface-variant px-2 italic">
        This JSON structure ensures your data is compatible with any ABDM-enabled
        hospital system.
      </p>
    </section>
  );
}
