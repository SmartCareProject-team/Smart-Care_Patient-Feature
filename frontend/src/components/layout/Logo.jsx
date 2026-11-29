// SmartCare wordmark: one word, set in Bricolage Grotesque, no icon.
export default function Logo({ inverse = false, size = 'md' }) {
  const sizes = { md: 'text-[23px]', lg: 'text-[28px]' };
  return (
    <span
      className={`font-brand leading-none font-bold tracking-[-0.045em] ${sizes[size]} ${inverse ? 'text-white' : 'text-brand-800'}`}
      style={{ fontVariationSettings: '"wdth" 92' }}
    >
      SmartCare
    </span>
  );
}
