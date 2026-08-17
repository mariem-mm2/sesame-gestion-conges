/**
 * SESAME logo — uses the official Logo-SESAME.png from /public
 * variant: 'full' | 'white' | 'icon'
 *   - 'full'  : logo image (colored, for light backgrounds)
 *   - 'white' : logo image with white-tinted container (for dark sidebar)
 *   - 'icon'  : small square logo only
 */
export default function SesameLogoSVG({ className = '', variant = 'full' }) {
  if (variant === 'icon') {
    return (
      <img
        src="/Logo-SESAME.png"
        alt="SESAME"
        className={`h-9 w-9 rounded-lg object-contain ${className}`}
      />
    )
  }

  if (variant === 'white') {
    // On dark background — show logo with a slight brightening filter
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <img
          src="/Logo-SESAME.png"
          alt="SESAME"
          className="h-12 w-auto object-contain brightness-0 invert"
        />
      </div>
    )
  }

  // Default 'full' — colored logo on light background
  return (
    <div className={`flex items-center ${className}`}>
      <img
        src="/Logo-SESAME.png"
        alt="SESAME — School of High-Tech, AI & Management"
        className="h-14 w-auto object-contain"
      />
    </div>
  )
}
