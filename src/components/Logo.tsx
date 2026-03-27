import { Brain } from 'lucide-react';

interface LogoProps {
  className?: string;
  iconSize?: number;
  showText?: boolean;
}

const Logo = ({ className = "flex items-center gap-2", iconSize = 20, showText = true }: LogoProps) => {
  return (
    <div className={className}>
      <div 
        className="rounded-lg flex items-center justify-center overflow-hidden" 
        style={{ 
          background: 'var(--gradient-primary)',
          width: iconSize * 1.6,
          height: iconSize * 1.6
        }}
      >
        <img 
          src="/src/assets/logo.png" 
          alt="Coursiq" 
          className="w-full h-full object-cover"
          onError={(e) => {
            // Fallback to Brain icon if logo.png is missing
            e.currentTarget.style.display = 'none';
            e.currentTarget.parentElement?.classList.add('p-1');
            const icon = e.currentTarget.parentElement?.querySelector('.fallback-icon') as HTMLElement;
            if (icon) icon.style.display = 'block';
          }}
        />
        <Brain className="fallback-icon hidden text-primary-foreground" size={iconSize} />
      </div>
      {showText && <span className="gradient-text font-display font-bold text-xl">Coursiq</span>}
    </div>
  );
};

export default Logo;
