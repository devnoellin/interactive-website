/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        wall: {
          base: '#F4EFE2',
          stripe: '#EDE6D6',
        },
        river: {
          DEFAULT: '#5A94BE',
          deep: '#477BA3',
          soft: '#79ACD0',
        },
        kraft: {
          DEFAULT: '#BA9662',
          dark: '#9D7949',
          light: '#CFAF7D',
        },
        papertag: {
          DEFAULT: '#F7E6CB',
          hover: '#FCEFD9',
        },
        brick: {
          DEFAULT: '#B85D43',
          dark: '#8F422D',
        },
        tea: {
          DEFAULT: '#3D6E52',
          light: '#5B8C6E',
        },
        ochre: {
          DEFAULT: '#D4A24C',
          soft: '#E8C57B',
        },
        ink: {
          DEFAULT: '#1E1C1A',
          muted: '#5C554E',
          soft: '#82796F',
        },
      },
      fontFamily: {
        hand: ['"LXGW WenKai TC"', '"Caveat"', '"Kaiti TC"', '"STKaiti"', 'cursive', 'serif'],
        editorial: ['"Noto Serif TC"', '"DM Sans"', 'serif'],
        serif: ['"Noto Serif TC"', '"Songti TC"', '"PMingLiU"', 'serif'],
        sans: ['"DM Sans"', '"PingFang TC"', '"Noto Sans TC"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'paper-tag': '3px 4px 0px rgba(30, 28, 26, 0.22)',
        'paper-tag-lg': '5px 7px 0px rgba(30, 28, 26, 0.22)',
      },
    },
  },
  plugins: [],
};
