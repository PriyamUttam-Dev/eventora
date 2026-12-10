// Adapted from Aceternity UI "Input" (https://ui.aceternity.com/components/signup-form).
// The hover ring that follows the cursor is split out as <InputGlow> so the same effect
// wraps inputs, textareas and selects across the app.
import { forwardRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue } from 'motion/react';
import { cn } from '../../lib/utils';

export function InputGlow({ children, className, error = false, radius = 100 }) {
  const [visible, setVisible] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const color = error ? '#f43f5e' : '#3b82f6';

  function handleMouseMove({ currentTarget, clientX, clientY }) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <motion.div
      style={{
        background: useMotionTemplate`radial-gradient(${visible ? radius + 'px' : '0px'} circle at ${mouseX}px ${mouseY}px, ${color}, transparent 80%)`,
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      className={cn('group/input relative rounded-lg p-[2px] transition duration-300', className)}
    >
      {children}
    </motion.div>
  );
}

export const Input = forwardRef(function Input({ className, type, ...props }, ref) {
  return (
    <InputGlow>
      <input ref={ref} type={type} className={cn('input', className)} {...props} />
    </InputGlow>
  );
});

export function Label({ className, ...props }) {
  return <label className={cn('text-sm font-medium leading-none text-neutral-900', className)} {...props} />;
}
