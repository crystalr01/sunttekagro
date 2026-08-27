import { Star } from 'lucide-react';

const StarRating = ({ rating, size = 13 }) => {
  const stars = Array.from({ length: 5 }, (_, i) => {
    const filled = i < Math.floor(rating);
    const half = !filled && i < rating;
    return { filled, half };
  });

  return (
    <div className="stars-row" aria-label={`${rating} out of 5 stars`}>
      {stars.map((s, i) => (
        <Star
          key={i}
          size={size}
          fill={s.filled ? '#F5A623' : 'none'}
          stroke={s.filled || s.half ? '#F5A623' : '#DDD'}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
};

export default StarRating;
