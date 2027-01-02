import { useState } from 'react';
import { Stack } from 'masitasui';
import { RatingStars } from '../rating-stars';

export default function BasicRatingStars() {
  const [score, setScore] = useState(4);
  return (
    <Stack gap={3}>
      <RatingStars value={4.9} count={142} showValue readOnly />
      <RatingStars value={score} onValueChange={setScore} readOnly={false} showValue size="lg" />
    </Stack>
  );
}
