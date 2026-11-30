export const metadata = {
  title: '기년회',
  description: '올해의 장면을 카드로 모아 세 장의 교훈과 내년의 첫 행동을 남기는 개인 기년회.',
  icons: { icon: '/calendar.svg' },
};

const styles = [
  'styles.css', 'theme.css', 'motion.css', 'settings-timer.css',
  'card-art.css', 'result-print.css', 'experience.css', 'revision.css',
];

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <meta name="theme-color" content="#183139" />
        {styles.map((style) => <link key={style} rel="stylesheet" href={`/${style}`} />)}
      </head>
      <body>{children}</body>
    </html>
  );
}
