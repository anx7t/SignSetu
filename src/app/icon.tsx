import { ImageResponse } from 'next/og'

export const size = { width: 192, height: 192 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: 192,
        height: 192,
        background: '#1B2A6B',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 36,
      }}
    >
      <div style={{ fontSize: 68, color: '#FFFFFF', fontWeight: 900, lineHeight: 1 }}>
        SS
      </div>
      <div style={{ fontSize: 18, color: '#93C5FD', fontWeight: 600, letterSpacing: 3, marginTop: 6 }}>
        ISL
      </div>
    </div>,
    { width: 192, height: 192 },
  )
}
