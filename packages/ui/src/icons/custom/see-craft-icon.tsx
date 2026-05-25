import { useId, type SVGProps } from "react"

type SeeCraftIconProps = SVGProps<SVGSVGElement> & {
  title?: string
}

export function SeeCraftIcon({ title, ...props }: SeeCraftIconProps) {
  const filterId = useId()

  return (
    <svg
      width="182"
      height="259"
      viewBox="0 0 182 259"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <rect
        x="59.9932"
        y="258.953"
        width="100"
        height="100"
        rx="50"
        transform="rotate(-90 59.9932 258.953)"
        fill="#212529"
      />
      <rect
        x="79.9927"
        y="238.953"
        width="60"
        height="60"
        rx="30"
        transform="rotate(-90 79.9927 238.953)"
        fill="black"
      />
      <rect
        x="79.9927"
        y="198.952"
        width="20"
        height="20"
        rx="10"
        transform="rotate(-90 79.9927 198.952)"
        fill="white"
      />
      <rect
        x="2.56055"
        y="238.209"
        width="252"
        height="30"
        rx="15"
        transform="rotate(-66.5902 2.56055 238.209)"
        fill="#343A40"
      />
      <g filter={`url(#${filterId})`}>
        <rect
          y="78.0035"
          width="85"
          height="161"
          rx="17"
          transform="rotate(-66.5902 0 78.0035)"
          fill="#6C757D"
        />
      </g>
      <defs>
        <filter
          id={filterId}
          x="1.35059"
          y="5.35065"
          width="178.817"
          height="139.269"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="4" />
          <feGaussianBlur stdDeviation="2" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
          />
          <feBlend
            mode="normal"
            in2="BackgroundImageFix"
            result="effect1_dropShadow"
          />
          <feBlend
            mode="normal"
            in="SourceGraphic"
            in2="effect1_dropShadow"
            result="shape"
          />
        </filter>
      </defs>
    </svg>
  )
}
