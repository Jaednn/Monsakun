// Maskot burung Sakun (flat SVG sederhana, mudah diubah warnanya saat live coding).
// Prop mood: "ramah" | "cobaLagi" | "senang"
export default function Mascot({ mood = 'ramah', size = 56, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Maskot Sakun"
    >
      <ellipse cx="32" cy="57" rx={mood === 'senang' ? 14 : 16} ry="3.8" fill="#E2E8F0" />
      <path
        d="M27 14C25 7 31 5 33 11C35 6 41 8 38 15"
        stroke="#0284C7"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="34" r="21" fill="#38BDF8" stroke="#0284C7" strokeWidth="3" />
      <ellipse cx="32" cy="40" rx="13" ry="11" fill="#FEF9C3" />

      {/* Sayap */}
      {mood === 'senang' ? (
        <>
          <path d="M13 28C5 21 5 33 13 36" fill="#0EA5E9" stroke="#0284C7" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M51 28C59 21 59 33 51 36" fill="#0EA5E9" stroke="#0284C7" strokeWidth="2.5" strokeLinejoin="round" />
        </>
      ) : mood === 'cobaLagi' ? (
        <>
          <path d="M12 31C7 34 7 43 14 43" fill="#0EA5E9" stroke="#0284C7" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M52 29C56 23 60 26 56 34" fill="#0EA5E9" stroke="#0284C7" strokeWidth="2.5" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <path d="M12 31C7 34 7 43 14 43" fill="#0EA5E9" stroke="#0284C7" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M52 31C57 34 57 43 50 43" fill="#0EA5E9" stroke="#0284C7" strokeWidth="2.5" strokeLinejoin="round" />
        </>
      )}

      {/* Ekspresi mata & alis */}
      {mood === 'senang' ? (
        <>
          <path d="M19.5 29C21.5 25 26.5 25 28.5 29" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <path d="M35.5 29C37.5 25 42.5 25 44.5 29" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          {mood === 'cobaLagi' && (
            <>
              <path d="M20 24L27 25.5" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M44 23L37 26" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
            </>
          )}
          <circle cx="24" cy="29.5" r="3.9" fill="#1E293B" />
          <circle cx="40" cy="29.5" r="3.9" fill="#1E293B" />
          <circle cx="25.3" cy="28.1" r="1.35" fill="#FFFFFF" />
          <circle cx="41.3" cy="28.1" r="1.35" fill="#FFFFFF" />
        </>
      )}

      {/* Pipi & paruh */}
      <circle cx="19.2" cy="35.2" r="3.1" fill="#FDA4AF" opacity="0.82" />
      <circle cx="44.8" cy="35.2" r="3.1" fill="#FDA4AF" opacity="0.82" />
      {mood === 'cobaLagi' ? (
        <ellipse cx="32" cy="36.5" rx="4.2" ry="3.3" fill="#FB923C" stroke="#EA580C" strokeWidth="1.8" />
      ) : (
        <path d="M27.2 33.2L32 40.2L36.8 33.2Z" fill="#FB923C" stroke="#EA580C" strokeWidth="1.8" strokeLinejoin="round" />
      )}

      {/* Kaki */}
      <path
        d="M24 54L21 58M24 54L26 58M40 54L38 58M40 54L43 58"
        stroke="#EA580C"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Aksen suasana */}
      {mood === 'cobaLagi' && (
        <>
          <circle cx="51" cy="14" r="6" fill="#FDE047" stroke="#D97706" strokeWidth="2" />
          <path d="M49.5 12.6C49.5 11.4 52.5 11.4 52.5 12.8C52.5 13.7 51 14 51 14.9" stroke="#92400E" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="51" cy="17.2" r="0.9" fill="#92400E" />
        </>
      )}
      {mood === 'senang' && (
        <>
          <path d="M10 12L11.6 15.6L15.2 17.2L11.6 18.8L10 22.4L8.4 18.8L4.8 17.2L8.4 15.6L10 12Z" fill="#FACC15" stroke="#D97706" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M54 10L55.3 13L58.3 14.3L55.3 15.6L54 18.6L52.7 15.6L49.7 14.3L52.7 13L54 10Z" fill="#FACC15" stroke="#D97706" strokeWidth="1.2" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}
