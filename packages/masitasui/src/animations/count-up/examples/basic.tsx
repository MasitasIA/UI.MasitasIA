import { CountUp } from '../count-up';

export default function CountUpBasicExample() {
  return (
    <div style={{ fontFamily: 'var(--ms-font-display)', fontSize: 28 }}>
      <CountUp to={98450} suffix=" PTS" />
    </div>
  );
}
