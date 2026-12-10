// Adapted from Aceternity UI "Focus Cards" (https://ui.aceternity.com/components/focus-cards).
// Changes: JSX, cards are router links with a subtitle, solid white title (no gradient text),
// info is always visible on touch screens.
import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

const Card = memo(function Card({ card, index, hovered, setHovered }) {
  return (
    <Link
      to={card.to}
      onMouseEnter={() => setHovered(index)}
      onMouseLeave={() => setHovered(null)}
      className={cn(
        'relative block h-64 w-full overflow-hidden rounded-xl bg-neutral-100 transition-all duration-300 ease-out md:h-80',
        hovered !== null && hovered !== index && 'scale-[0.98] blur-sm'
      )}
    >
      <img src={card.src} alt={card.title} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
      <div
        className={cn(
          'absolute inset-0 flex flex-col justify-end bg-black/55 px-5 py-6 transition-opacity duration-300',
          hovered === index ? 'opacity-100' : 'opacity-100 md:opacity-0'
        )}
      >
        {card.meta && <p className="mb-1 text-xs font-medium uppercase tracking-widest text-white/70">{card.meta}</p>}
        <div className="text-xl font-semibold text-white md:text-2xl">{card.title}</div>
        {card.subtitle && <p className="mt-1 text-sm text-white/80">{card.subtitle}</p>}
      </div>
    </Link>
  );
});

export function FocusCards({ cards, className }) {
  const [hovered, setHovered] = useState(null);
  return (
    <div className={cn('mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 md:grid-cols-3', className)}>
      {cards.map((card, index) => (
        <Card key={card.to} card={card} index={index} hovered={hovered} setHovered={setHovered} />
      ))}
    </div>
  );
}
