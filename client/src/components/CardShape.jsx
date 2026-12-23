// Bentuk SVG kartu & slot Monsakun agar persis seperti desain Figma:
// - jenis="kejadian": kotak biru sudut bulat dengan tab kecil di sisi kiri
// - jenis="hasil": pita kuning sudut kiri bulat dengan ujung lancip di sisi kanan
export default function CardShape({
  jenis = 'kejadian',
  dashed = false,
  selected = false,
  className = '',
  children,
}) {
  const isHasil = jenis === 'hasil';

  const path = isHasil
    ? 'M 18 2 H 168 Q 178 2 185 10 L 213 44 Q 218 52 213 60 L 185 94 Q 178 102 168 102 H 18 Q 2 102 2 86 V 18 Q 2 2 18 2 Z'
    : 'M 26 2 H 202 Q 218 2 218 18 V 86 Q 218 102 202 102 H 26 Q 10 102 10 86 V 68 H 6 Q 2 68 2 63 V 41 Q 2 36 6 36 H 10 V 18 Q 10 2 26 2 Z';

  const fill = isHasil
    ? dashed
      ? '#FFFBEB'
      : '#FEF3C7'
    : dashed
    ? '#F0F9FF'
    : '#E0F2FE';

  const stroke = isHasil
    ? selected
      ? '#D97706'
      : '#F59E0B'
    : selected
    ? '#0284C7'
    : '#38BDF8';

  const shadowClass = dashed
    ? ''
    : isHasil
    ? selected
      ? 'drop-shadow-[0_4px_0_#D97706]'
      : 'drop-shadow-[0_4px_0_rgba(245,158,11,0.55)]'
    : selected
    ? 'drop-shadow-[0_4px_0_#0284C7]'
    : 'drop-shadow-[0_4px_0_rgba(56,189,248,0.55)]';

  const paddingClass = isHasil
    ? 'pl-3.5 pr-9 py-3'
    : 'pl-6 pr-3.5 py-3';

  return (
    <div className={`relative ${shadowClass} ${className}`}>
      <svg
        viewBox="0 0 220 104"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <path
          d={path}
          fill={fill}
          stroke={stroke}
          strokeWidth={selected ? 3.5 : 2}
          strokeDasharray={dashed ? '7 6' : undefined}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className={`relative z-10 ${paddingClass}`}>{children}</div>
    </div>
  );
}
